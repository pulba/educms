import type { APIRoute } from "astro";
import { db } from "@/db";
import { majors } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export const GET: APIRoute = async () => {
  try {
    const allMajors = await db.select().from(majors).orderBy(desc(majors.sortOrder), desc(majors.createdAt));
    return new Response(JSON.stringify(allMajors), {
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
      name, slug, excerpt, content, thumbnail, 
      seoTitle, seoDescription, isActive, sortOrder 
    } = body;

    // Validation
    if (!name || !slug) {
      return new Response("Nama dan slug wajib diisi", { status: 400 });
    }

    const result = await db.insert(majors).values({
      name,
      slug,
      excerpt: excerpt || null,
      content: content || null,
      thumbnail: thumbnail || null,
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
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
    if (error?.message?.includes("UNIQUE constraint failed")) {
      return new Response("Slug sudah digunakan", { status: 400 });
    }
    return new Response("Internal Server Error", { status: 500 });
  }
};
