import type { APIRoute } from "astro";
import { db } from "@/db";
import { schoolProfile } from "@/db/schema";
import { eq } from "drizzle-orm";

export const GET: APIRoute = async () => {
  try {
    const allProfiles = await db.select().from(schoolProfile).limit(1);
    
    let profileData = {};
    if (allProfiles.length > 0) {
      // Map Drizzle result (camelCase or snake_case depending on schema definition)
      // Drizzle returns camelCase keys as defined in schema.ts
      const row = allProfiles[0];
      profileData = row;
      
      // Parse terminology if it exists and is a string
      if (typeof row.terminology === 'string' && row.terminology.trim() !== '') {
        try {
          (profileData as any).terminology = JSON.parse(row.terminology);
        } catch (e) {
          console.error("Error parsing terminology JSON in GET API", e);
        }
      }
    }

    return new Response(JSON.stringify(profileData), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json() as Record<string, any>;
    
    // We expect the frontend to send camelCase keys that match our schema.ts
    // or we just pass the object directly to drizzle.
    
    // Filter out id just in case
    const { id, terminology, ...updateData } = body;
    
    // Convert terminology object to string if it is an object
    const finalUpdateData = { ...updateData };
    if (terminology !== undefined) {
      if (typeof terminology === 'object') {
        finalUpdateData.terminology = JSON.stringify(terminology);
      } else {
        finalUpdateData.terminology = terminology;
      }
    }

    const existing = await db.select().from(schoolProfile).limit(1);

    if (existing.length > 0) {
      await db
        .update(schoolProfile)
        .set(finalUpdateData)
        .where(eq(schoolProfile.id, existing[0].id));
    } else {
      await db.insert(schoolProfile).values(updateData as any);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
  }
};
