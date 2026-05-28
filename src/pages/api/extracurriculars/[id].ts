import type { APIRoute } from "astro";
import { db } from "@/db";
import { extracurriculars } from "@/db/schema";
import { eq } from "drizzle-orm";

export const PUT: APIRoute = async ({ params, request }) => {
  try {
    const { id } = params;
    if (!id) return new Response("ID tidak ditemukan", { status: 400 });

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

    const result = await db.update(extracurriculars)
      .set({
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
        updatedAt: new Date().toISOString(),
      })
      .where(eq(extracurriculars.id, parseInt(id, 10)))
      .returning();

    if (result.length === 0) {
      return new Response("Ekstrakurikuler tidak ditemukan", { status: 404 });
    }

    return new Response(JSON.stringify(result[0]), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error(error);
    if (error?.message?.includes("UNIQUE constraint failed")) {
      return new Response("Slug sudah digunakan", { status: 400 });
    }
    return new Response("Internal Server Error", { status: 500 });
  }
};

export const DELETE: APIRoute = async ({ params }) => {
  try {
    const { id } = params;
    if (!id) return new Response("ID tidak ditemukan", { status: 400 });

    const result = await db.delete(extracurriculars)
      .where(eq(extracurriculars.id, parseInt(id, 10)))
      .returning();

    if (result.length === 0) {
      return new Response("Ekstrakurikuler tidak ditemukan", { status: 404 });
    }

    return new Response(JSON.stringify({ success: true, deletedId: id }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};
