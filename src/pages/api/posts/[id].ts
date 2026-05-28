import type { APIRoute } from "astro";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { eq } from "drizzle-orm";

export const GET: APIRoute = async ({ params }) => {
  try {
    const id = parseInt(params.id!);
    const post = await db.select().from(posts).where(eq(posts.id, id)).limit(1);

    if (post.length === 0) {
      return new Response("Post not found", { status: 404 });
    }

    return new Response(JSON.stringify(post[0]), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};

export const PUT: APIRoute = async ({ params, request }) => {
  try {
    const id = parseInt(params.id!);
    const body = await request.json();

    const {
      title,
      slug,
      content,
      excerpt,
      status: newStatus,
      featuredImage,
      tags,
      metaDescription,
      metaKeywords,
    } = body;

    const now = new Date().toISOString();

    // Fetch current post to detect state transitions
    const current = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    if (current.length === 0) {
      return new Response("Post not found", { status: 404 });
    }
    const currentStatus = current[0].status;

    // Build update payload
    const updateData: Record<string, any> = {
      title,
      slug,
      content: content || null,
      excerpt: excerpt || null,
      status: newStatus || "draft",
      featuredImage: featuredImage || null,
      tags: tags || null,
      metaDescription: metaDescription || null,
      metaKeywords: metaKeywords || null,
      updatedAt: now,
    };

    // Publish transition: set publishedAt
    if (newStatus === "published" && currentStatus !== "published") {
      updateData.publishedAt = now;
    }

    // Unpublish transition: clear publishedAt
    if (newStatus === "draft" && currentStatus === "published") {
      updateData.publishedAt = null;
    }

    const result = await db
      .update(posts)
      .set(updateData)
      .where(eq(posts.id, id))
      .returning();

    if (result.length === 0) {
      return new Response("Post not found", { status: 404 });
    }

    return new Response(JSON.stringify(result[0]), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    if (error.message?.includes("UNIQUE")) {
      return new Response("Slug sudah digunakan", { status: 409 });
    }
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};

// DELETE: Soft delete (move to trash) or permanent delete
export const DELETE: APIRoute = async ({ params, url }) => {
  try {
    const id = parseInt(params.id!);
    const permanent = url.searchParams.get("permanent") === "true";

    if (permanent) {
      // Permanent delete from database
      const result = await db
        .delete(posts)
        .where(eq(posts.id, id))
        .returning();

      if (result.length === 0) {
        return new Response("Post not found", { status: 404 });
      }

      return new Response(JSON.stringify({ success: true, permanent: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      // Soft delete: set deletedAt timestamp
      const now = new Date().toISOString();
      const result = await db
        .update(posts)
        .set({ deletedAt: now })
        .where(eq(posts.id, id))
        .returning();

      if (result.length === 0) {
        return new Response("Post not found", { status: 404 });
      }

      return new Response(JSON.stringify({ success: true, permanent: false }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};

// PATCH: Restore from trash
export const PATCH: APIRoute = async ({ params, request }) => {
  try {
    const id = parseInt(params.id!);
    const body = await request.json().catch(() => ({}));

    if (body.action === "restore") {
      const result = await db
        .update(posts)
        .set({ deletedAt: null })
        .where(eq(posts.id, id))
        .returning();

      if (result.length === 0) {
        return new Response("Post not found", { status: 404 });
      }

      return new Response(JSON.stringify({ success: true, restored: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response("Invalid action", { status: 400 });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};
