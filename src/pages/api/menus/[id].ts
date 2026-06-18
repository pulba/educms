import type { APIRoute } from "astro";
import { db } from "@/db";
import { menus } from "@/db/schema";
import { eq } from "drizzle-orm";

export const PUT: APIRoute = async ({ params, request }) => {
  try {
    const { id } = params;
    if (!id) return new Response("ID is required", { status: 400 });

    const body = await request.json();
    const { label, href, parentId, sortOrder, isActive } = body;

    const result = await db.update(menus)
      .set({
        ...(label && { label }),
        ...(href && { href }),
        parentId: parentId === undefined ? undefined : parentId,
        ...(sortOrder !== undefined && { sortOrder }),
        ...(isActive !== undefined && { isActive }),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(menus.id, parseInt(id)))
      .returning();

    if (result.length === 0) {
      return new Response("Menu not found", { status: 404 });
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

    const result = await db.delete(menus)
      .where(eq(menus.id, parseInt(id)))
      .returning();

    if (result.length === 0) {
      return new Response("Menu not found", { status: 404 });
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
