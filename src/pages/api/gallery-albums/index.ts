import type { APIRoute } from "astro";
import { db } from "@/db";
import { galleryAlbums } from "@/db/schema";
import { desc } from "drizzle-orm";

export const GET: APIRoute = async () => {
  try {
    const albums = await db.select().from(galleryAlbums).orderBy(desc(galleryAlbums.createdAt));
    return new Response(JSON.stringify(albums), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { name, slug, description, coverImageUrl } = body;

    if (!name || !slug) {
      return new Response("Name and Slug are required", { status: 400 });
    }

    const result = await db.insert(galleryAlbums).values({
      name,
      slug,
      description: description || null,
      coverImageUrl: coverImageUrl || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }).returning();

    return new Response(JSON.stringify(result[0]), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};
