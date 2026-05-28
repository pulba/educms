import type { APIRoute } from "astro";
import { db } from "@/db";
import { extracurriculars } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export const GET: APIRoute = async () => {
  try {
    const allExtracurriculars = await db.select().from(extracurriculars).orderBy(desc(extracurriculars.sortOrder), desc(extracurriculars.createdAt));
    return new Response(JSON.stringify(allExtracurriculars), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "private, max-age=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { 
      name, slug, category, shortDescription, description, 
      coachName, contactPerson, contactWhatsapp, schedule, 
      imageUrl, isActive, sortOrder, achievementsCount, achievementsList
    } = body;

    // Validation
    if (!name || !slug) {
      return new Response("Nama dan slug wajib diisi", { status: 400 });
    }

    const result = await db.insert(extracurriculars).values({
      name,
      slug,
      category: category || "Umum",
      shortDescription: shortDescription || null,
      description: description || null,
      coachName: coachName || null,
      contactPerson: contactPerson || null,
      contactWhatsapp: contactWhatsapp || null,
      schedule: schedule || null,
      imageUrl: imageUrl || null,
      achievementsCount: achievementsCount || 0,
      achievementsList: achievementsList || null,
      isActive: isActive !== undefined ? isActive : true,
      sortOrder: sortOrder || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }).returning();

    return new Response(JSON.stringify(result[0]), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error(error);
    // Unique constraint error check for slug
    if (error?.message?.includes("UNIQUE constraint failed")) {
      return new Response("Slug sudah digunakan", { status: 400 });
    }
    return new Response("Internal Server Error", { status: 500 });
  }
};
