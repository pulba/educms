import type { APIRoute } from "astro";
import { db } from "@/db";
import { posts, users } from "@/db/schema";
import { eq, like, and, desc, sql, isNull, isNotNull, count } from "drizzle-orm";

export const GET: APIRoute = async ({ url, locals }) => {
  try {
    const search = url.searchParams.get("search") || "";
    const status = url.searchParams.get("status") || "";
    const trash = url.searchParams.get("trash") === "true";
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "20");
    const offset = (page - 1) * limit;

    // Build conditions
    const conditions = [];

    // Trash filter: show deleted or non-deleted
    if (trash) {
      conditions.push(isNotNull(posts.deletedAt));
    } else {
      conditions.push(isNull(posts.deletedAt));
    }

    if (search) {
      conditions.push(like(posts.title, `%${search}%`));
    }
    if (status && !trash) {
      conditions.push(eq(posts.status, status as "draft" | "published" | "archived"));
    }

    // Public headless read protection: If not logged in, force published and past publishedAt
    const isAdmin = !!locals.user;
    if (!isAdmin) {
      conditions.push(eq(posts.status, "published"));
      const now = new Date().toISOString();
      conditions.push(sql`${posts.publishedAt} <= ${now} OR ${posts.publishedAt} IS NULL`);
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get posts with author info
    const allPosts = await db
      .select({
        id: posts.id,
        title: posts.title,
        slug: posts.slug,
        excerpt: posts.excerpt,
        status: posts.status,
        featuredImage: posts.featuredImage,
        tags: posts.tags,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        deletedAt: posts.deletedAt,
        publishedAt: posts.publishedAt,
        categoryId: posts.categoryId,
        authorName: users.displayName,
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .where(whereClause)
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    // Get total count
    const countResult = await db
      .select({ count: count() })
      .from(posts)
      .where(whereClause);

    const total = countResult[0]?.count || 0;

    // Get trash count (for badge)
    const trashCountResult = await db
      .select({ count: count() })
      .from(posts)
      .where(isNotNull(posts.deletedAt));

    const trashCount = trashCountResult[0]?.count || 0;

    return new Response(
      JSON.stringify({
        data: allPosts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        trashCount,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const body = await request.json();
    const {
      title,
      slug,
      content,
      excerpt,
      status: postStatus,
      featuredImage,
      tags,
      categoryId,
      publishedAt,
      metaDescription,
      metaKeywords,
    } = body;

    if (!title || !slug) {
      return new Response("Title and slug are required", { status: 400 });
    }

    const now = new Date().toISOString();
    const authorId = locals.user?.id || null;
    const finalStatus = postStatus || "draft";

    const result = await db
      .insert(posts)
      .values({
        title,
        slug,
        content: content || null,
        excerpt: excerpt || null,
        status: finalStatus,
        authorId,
        featuredImage: featuredImage || null,
        tags: tags || null,
        categoryId: categoryId ? parseInt(categoryId) : null,
        metaDescription: metaDescription || null,
        metaKeywords: metaKeywords || null,
        createdAt: now,
        updatedAt: now,
        publishedAt: publishedAt || (finalStatus === "published" ? now : null),
      })
      .returning();

    return new Response(JSON.stringify(result[0]), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    if (error.code === "SQLITE_CONSTRAINT" || error.message?.includes("UNIQUE") || error.cause?.message?.includes("UNIQUE") || error.cause?.code === "SQLITE_CONSTRAINT") {
      return new Response("Slug sudah digunakan", { status: 409 });
    }
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};
