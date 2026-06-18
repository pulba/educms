import type { APIRoute } from "astro";
import { db } from "@/db";
import { galleryAlbums } from "@/db/schema";
import { eq } from "drizzle-orm";

export const PUT: APIRoute = async ({ params, request }) => {
  try {
    const { id } = params;
    if (!id) return new Response("ID is required", { status: 400 });

    const body = await request.json();
    const { name, slug, description, coverImageUrl } = body;

    const result = await db.update(galleryAlbums)
      .set({
        ...(name && { name }),
        ...(slug && { slug }),
        description: description === undefined ? undefined : description,
        coverImageUrl: coverImageUrl === undefined ? undefined : coverImageUrl,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(galleryAlbums.id, parseInt(id)))
      .returning();

    if (result.length === 0) {
      return new Response("Album not found", { status: 404 });
    }

    return new Response(JSON.stringify(result[0]), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};

export const DELETE: APIRoute = async ({ params }) => {
  try {
    const { id } = params;
    if (!id) return new Response("ID is required", { status: 400 });

    const result = await db.delete(galleryAlbums)
      .where(eq(galleryAlbums.id, parseInt(id)))
      .returning();

    if (result.length === 0) {
      return new Response("Album not found", { status: 404 });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};
