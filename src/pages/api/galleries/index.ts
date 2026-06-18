import type { APIRoute } from "astro";
import { db } from "@/db";
import { galleries } from "@/db/schema";
import { asc, eq } from "drizzle-orm";

export const GET: APIRoute = async ({ url }) => {
  try {
    const albumId = url.searchParams.get("albumId");
    let query = db.select().from(galleries).orderBy(asc(galleries.sortOrder));
    
    if (albumId) {
      // @ts-ignore
      query = query.where(eq(galleries.albumId, parseInt(albumId)));
    }
    
    const all = await query;
    return new Response(JSON.stringify(all), {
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
    const result = await db.insert(galleries).values({
      albumId: body.albumId || null,
      imageUrl: body.imageUrl,
      altText: body.altText || "",
      category: body.category || "Umum",
      span: body.span || "small",
      sortOrder: body.sortOrder || 0,
      isFeatured: body.isFeatured || false,
    }).returning();

    return new Response(JSON.stringify(result[0]), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response("Failed to create gallery item", { status: 500 });
  }
};
