import type { APIRoute } from "astro";
import { db } from "@/db";
import { media, posts, pages, banners, galleries, staff, osisMembers, users, schoolProfile } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { checkMediaOperationRateLimit } from "@/lib/ratelimit";

export const DELETE: APIRoute = async ({ params, locals }) => {
  try {
    const id = parseInt(params.id!);
    const authorId = locals.user?.id || null;

    // Rate limit check (session-based, cost=1 for delete)
    if (authorId) {
      const rl = await checkMediaOperationRateLimit(authorId, 1, "delete");
      if (!rl.allowed) return rl.response!;
    }

    // 1. Fetch media record
    const targetMediaRows = await db.select().from(media).where(eq(media.id, id)).limit(1);
    if (targetMediaRows.length === 0) {
      return new Response("Media not found", { status: 404 });
    }
    const targetMedia = targetMediaRows[0];
    const targetUrl = targetMedia.url;
    const targetPublicId = targetMedia.publicId;

    // 2. Full Usage Scanner (Dependency Map)
    const dependencies: { module: string, title: string }[] = [];

    const [
      postsUsage,
      pagesUsage,
      bannersUsage,
      galleriesUsage,
      staffUsage,
      osisUsage,
      usersUsage,
      profileUsage
    ] = await Promise.all([
      db.select({ id: posts.id, title: posts.title }).from(posts).where(eq(posts.featuredImage, targetUrl)),
      db.select({ id: pages.id, title: pages.title }).from(pages).where(eq(pages.featuredImage, targetUrl)),
      db.select({ id: banners.id, title: banners.title }).from(banners).where(eq(banners.imageUrl, targetUrl)),
      db.select({ id: galleries.id, title: galleries.altText }).from(galleries).where(eq(galleries.imageUrl, targetUrl)),
      db.select({ id: staff.id, title: staff.name }).from(staff).where(eq(staff.imageUrl, targetUrl)),
      db.select({ id: osisMembers.id, title: osisMembers.name }).from(osisMembers).where(eq(osisMembers.photo, targetUrl)),
      db.select({ id: users.id, title: users.email }).from(users).where(eq(users.photoUrl, targetUrl)),
      db.select().from(schoolProfile).where(
        or(
          eq(schoolProfile.schoolLogo, targetUrl),
          eq(schoolProfile.schoolFavicon, targetUrl),
          eq(schoolProfile.historyImage, targetUrl),
          eq(schoolProfile.profileHeroImage, targetUrl),
          eq(schoolProfile.principalImage, targetUrl)
        )
      ).limit(1)
    ]);

    postsUsage.forEach(r => dependencies.push({ module: "Berita", title: r.title }));
    pagesUsage.forEach(r => dependencies.push({ module: "Halaman", title: r.title }));
    bannersUsage.forEach(r => dependencies.push({ module: "Hero Banner", title: r.title }));
    galleriesUsage.forEach(r => dependencies.push({ module: "Galeri", title: r.title }));
    staffUsage.forEach(r => dependencies.push({ module: "Guru & Staf", title: r.title }));
    osisUsage.forEach(r => dependencies.push({ module: "OSIS", title: r.title }));
    usersUsage.forEach(r => dependencies.push({ module: "Pengguna", title: r.title }));
    if (profileUsage.length > 0) {
      dependencies.push({ module: "School Profile", title: "Pengaturan Website" });
    }

    // 3. Explainable Delete Conflict
    if (dependencies.length > 0) {
      return new Response(JSON.stringify({
        error: "Gambar masih digunakan oleh modul lain.",
        dependencies
      }), {
        status: 409,
        headers: { "Content-Type": "application/json" }
      });
    }

    // 4. ORDER OF DESTRUCTION & STRICT DESTROY RESPONSE POLICY
    let isOrphanRecovered = false;

    if (targetPublicId) {
      const cloudName = import.meta.env.CLOUDINARY_CLOUD_NAME;
      const apiKey = import.meta.env.CLOUDINARY_API_KEY;
      const apiSecret = import.meta.env.CLOUDINARY_API_SECRET;
      
      const timestamp = Math.round(new Date().getTime() / 1000).toString();
      const strToSign = `public_id=${targetPublicId}&timestamp=${timestamp}${apiSecret}`;
      
      const encoder = new TextEncoder();
      const hashBuffer = await crypto.subtle.digest('SHA-1', encoder.encode(strToSign));
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      const destroyFd = new FormData();
      destroyFd.append("public_id", targetPublicId);
      destroyFd.append("timestamp", timestamp);
      destroyFd.append("api_key", apiKey);
      destroyFd.append("signature", signature);

      const type = targetMedia.type || "image";

      const cloudinaryResponse = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${type}/destroy`, {
        method: 'POST',
        body: destroyFd
      });

      const cloudinaryResult = await cloudinaryResponse.json();
      
      if (cloudinaryResult.result === "ok") {
        isOrphanRecovered = false; // Normal success
      } else if (cloudinaryResult.result === "not found") {
        isOrphanRecovered = true; // DB has it, Cloudinary doesn't
      } else {
        throw new Error(`Cloudinary destroy failed: ${cloudinaryResult.result}`);
      }
    } else {
      isOrphanRecovered = true;
    }

    // 5. Delete from DB
    await db.delete(media).where(eq(media.id, id));

    return new Response(JSON.stringify({ success: true, isOrphanRecovered }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("Media DELETE error:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
};
