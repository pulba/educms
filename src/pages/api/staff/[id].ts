import type { APIRoute } from "astro";
import { db } from "@/db";
import { staff } from "@/db/schema";
import { eq } from "drizzle-orm";

export const PUT: APIRoute = async ({ params, request }) => {
  try {
    const id = parseInt(params.id!);
    const body = await request.json();
    const { name, title, subject, imageUrl, bio, sortOrder, category } = body;

    const result = await db
      .update(staff)
      .set({
        name,
        title,
        subject: subject || null,
        imageUrl,
        bio: bio || null,
        sortOrder: sortOrder ?? undefined,
        category: category || undefined,
      })
      .where(eq(staff.id, id))
      .returning();

    if (result.length === 0) {
      return new Response("Staff not found", { status: 404 });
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
    const id = parseInt(params.id!);

    const result = await db
      .delete(staff)
      .where(eq(staff.id, id))
      .returning();

    if (result.length === 0) {
      return new Response("Staff not found", { status: 404 });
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
