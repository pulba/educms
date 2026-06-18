import type { APIRoute } from "astro";
import { db } from "@/db";
import { majors } from "@/db/schema";
import { eq } from "drizzle-orm";

export const PUT: APIRoute = async ({ params, request }) => {
  try {
    const { id } = params;
    if (!id) return new Response("ID tidak ditemukan", { status: 400 });

    const body = await request.json();
    const { 
      name, slug, excerpt, content, thumbnail, 
      seoTitle, seoDescription, isActive, sortOrder 
    } = body;

    // Validation
    if (!name || !slug) {
      return new Response("Nama dan slug wajib diisi", { status: 400 });
    }

    const result = await db.update(majors)
      .set({
        name,
        slug,
        excerpt: excerpt || null,
        content: content || null,
        thumbnail: thumbnail || null,
        seoTitle: seoTitle || null,
        seoDescription: seoDescription || null,
        isActive: isActive !== undefined ? isActive : true,
        sortOrder: sortOrder || 0,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(majors.id, parseInt(id, 10)))
      .returning();

    if (result.length === 0) {
      return new Response("Jurusan tidak ditemukan", { status: 404 });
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

    const result = await db.delete(majors)
      .where(eq(majors.id, parseInt(id, 10)))
      .returning();

    if (result.length === 0) {
      return new Response("Jurusan tidak ditemukan", { status: 404 });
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
