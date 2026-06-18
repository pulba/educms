import type { APIRoute } from "astro";
import { db } from "@/db";
import { announcements } from "@/db/schema";
import { eq, or } from "drizzle-orm";

export const PUT: APIRoute = async ({ params, request }) => {
  try {
    const idStr = params.id!;
    const idNum = parseInt(idStr);
    const idFilter = isNaN(idNum) ? eq(announcements.id, idStr as any) : or(eq(announcements.id, idNum), eq(announcements.id, idStr as any));
    const body = await request.json();

    // Build sparse update — only include fields actually sent
    const updates: Record<string, any> = {};
    if ("title" in body) updates.title = body.title;
    if ("content" in body) updates.content = body.content;
    if ("isActive" in body) updates.isActive = body.isActive;
    if ("expiresAt" in body) updates.expiresAt = body.expiresAt || null;

    const result = await db
      .update(announcements)
      .set(updates)
      .where(idFilter)
      .returning();

    if (result.length === 0) {
      return new Response("Announcement not found", { status: 404 });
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
    const idStr = params.id!;
    const idNum = parseInt(idStr);
    const idFilter = isNaN(idNum) ? eq(announcements.id, idStr as any) : or(eq(announcements.id, idNum), eq(announcements.id, idStr as any));

    const result = await db
      .delete(announcements)
      .where(idFilter)
      .returning();

    if (result.length === 0) {
      return new Response("Announcement not found", { status: 404 });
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
