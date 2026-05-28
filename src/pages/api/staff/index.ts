import type { APIRoute } from "astro";
import { db } from "@/db";
import { staff } from "@/db/schema";

export const GET: APIRoute = async () => {
  try {
    const allStaff = await db.select().from(staff);
    return new Response(JSON.stringify(allStaff), {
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
    const { name, title, subject, imageUrl, bio, sortOrder, category } = body;

    if (!name || !title || !imageUrl) {
      return new Response("Nama, jabatan, dan foto wajib diisi", { status: 400 });
    }

    const result = await db.insert(staff).values({
      name,
      title,
      subject: subject || null,
      imageUrl,
      bio: bio || null,
      sortOrder: sortOrder || 0,
      category: category || "Guru",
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
