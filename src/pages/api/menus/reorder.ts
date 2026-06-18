import type { APIRoute } from "astro";
import { db } from "@/db";
import { menus } from "@/db/schema";
import { eq } from "drizzle-orm";

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { items } = body; // Array of { id, sortOrder, parentId }

    if (!Array.isArray(items)) {
      return new Response("Items array is required", { status: 400 });
    }

    // Use a transaction for reordering
    await db.transaction(async (tx) => {
      for (const item of items) {
        await tx.update(menus)
          .set({ 
            sortOrder: item.sortOrder,
            parentId: item.parentId !== undefined ? item.parentId : undefined,
            updatedAt: new Date().toISOString()
          })
          .where(eq(menus.id, item.id));
      }
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};
