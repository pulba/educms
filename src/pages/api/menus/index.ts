import type { APIRoute } from "astro";
import { db } from "@/db";
import { menus } from "@/db/schema";
import { asc } from "drizzle-orm";

export const GET: APIRoute = async () => {
  try {
    const allMenus = await db.select().from(menus).orderBy(asc(menus.sortOrder));
    return new Response(JSON.stringify(allMenus), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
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
    const { label, href, parentId, sortOrder, isActive } = body;

    if (!label || !href) {
      return new Response("Label and Href are required", { status: 400 });
    }

    const result = await db.insert(menus).values({
      label,
      href,
      parentId: parentId || null,
      sortOrder: sortOrder || 0,
      isActive: isActive ?? true,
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
