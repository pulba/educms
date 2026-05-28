import type { APIRoute } from "astro";
import { db } from "@/db";
import { media } from "@/db/schema";
import { checkMediaOperationRateLimit, getUploadCost } from "@/lib/ratelimit";

export const POST: APIRoute = async ({ request, locals }) => {
  let uploadedPublicId: string | null = null;

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return new Response("No file provided", { status: 400 });
    }

    // Rate limit check (session-based, weighted by file size)
    const userId = locals.user?.id;
    if (userId) {
      const cost = getUploadCost(file.size);
      const rl = await checkMediaOperationRateLimit(userId, cost, "upload");
      if (!rl.allowed) return rl.response!;
    }

    const cloudName = import.meta.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = import.meta.env.CLOUDINARY_API_KEY;
    const apiSecret = import.meta.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error("Missing Cloudinary credentials in env");
    }

    // Generate signature using Web Crypto API (Cloudflare Worker compatible)
    const timestamp = Math.round(new Date().getTime() / 1000).toString();
    const folder = "school-cms";
    const strToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;

    const encoder = new TextEncoder();
    const data = encoder.encode(strToSign);
    const hashBuffer = await crypto.subtle.digest('SHA-1', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    // Upload to Cloudinary via REST API (multipart/form-data)
    const uploadFd = new FormData();
    uploadFd.append("file", file); // pass binary file directly!
    uploadFd.append("folder", folder);
    uploadFd.append("timestamp", timestamp);
    uploadFd.append("api_key", apiKey);
    uploadFd.append("signature", signature);

    const cloudinaryResponse = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
      method: 'POST',
      body: uploadFd
    });

    const result = await cloudinaryResponse.json();

    if (!cloudinaryResponse.ok) {
      throw new Error(`Cloudinary upload failed: ${result.error?.message || cloudinaryResponse.statusText}`);
    }
    
    uploadedPublicId = result.public_id;

    // Save to database
    const now = new Date().toISOString();
    const authorId = locals.user?.id || null;

    const dbMedia = await db.insert(media).values({
      name: file.name,
      url: result.secure_url,
      publicId: result.public_id,
      type: result.resource_type,
      size: result.bytes,
      uploadedBy: authorId,
      createdAt: now,
    }).returning();

    return new Response(
      JSON.stringify({
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        id: dbMedia[0].id,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Upload error:", error);
    
    // Compensating Action: Cleanup orphan file in Cloudinary if DB insert fails
    if (uploadedPublicId) {
      console.log(`[Compensating Action] Rolling back Cloudinary upload: ${uploadedPublicId}`);
      try {
        const cloudName = import.meta.env.CLOUDINARY_CLOUD_NAME;
        const apiKey = import.meta.env.CLOUDINARY_API_KEY;
        const apiSecret = import.meta.env.CLOUDINARY_API_SECRET;
        const timestamp = Math.round(new Date().getTime() / 1000).toString();
        const strToSign = `public_id=${uploadedPublicId}&timestamp=${timestamp}${apiSecret}`;
        
        const encoder = new TextEncoder();
        const hashBuffer = await crypto.subtle.digest('SHA-1', encoder.encode(strToSign));
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

        const destroyFd = new FormData();
        destroyFd.append("public_id", uploadedPublicId);
        destroyFd.append("timestamp", timestamp);
        destroyFd.append("api_key", apiKey);
        destroyFd.append("signature", signature);

        fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
          method: 'POST',
          body: destroyFd
        }).catch(err => console.error(`[Compensating Action Failed] Orphan file left in Cloudinary: ${uploadedPublicId}`, err));
      } catch (err) {
        console.error(`[Compensating Action Failed] Orphan file left in Cloudinary: ${uploadedPublicId}`, err);
      }
    }

    return new Response("Upload failed", { status: 500 });
  }
};
