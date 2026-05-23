import type { APIRoute } from "astro";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

/**
 * POST /api/posts/[id]/view
 * Lightweight view counter increment.
 * Public endpoint — no auth required.
 * 
 * Anti-spam strategy:
 * - IP-based throttle via in-memory Map (Cloudflare-compatible)
 * - 60-second cooldown per IP per post
 * - No localStorage dependency
 * - No session dependency
 */

// In-memory throttle map: key = "ip:postId", value = timestamp
const viewThrottle = new Map<string, number>();
const THROTTLE_WINDOW_MS = 60_000; // 60 seconds

// Cleanup old entries every 5 minutes to prevent memory leak
setInterval(() => {
  const now = Date.now();
  for (const [key, ts] of viewThrottle) {
    if (now - ts > THROTTLE_WINDOW_MS * 2) {
      viewThrottle.delete(key);
    }
  }
}, 300_000);

export const POST: APIRoute = async ({ params, request }) => {
  try {
    const id = parseInt(params.id!);
    if (isNaN(id)) {
      return new Response(JSON.stringify({ error: "Invalid post ID" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Extract IP for throttling
    const ip =
      request.headers.get("cf-connecting-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const throttleKey = `${ip}:${id}`;
    const lastView = viewThrottle.get(throttleKey);
    const now = Date.now();

    if (lastView && now - lastView < THROTTLE_WINDOW_MS) {
      // Silently accept but don't increment — no error to the client
      return new Response(JSON.stringify({ ok: true, throttled: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Atomic increment
    await db
      .update(posts)
      .set({ viewCount: sql`COALESCE(${posts.viewCount}, 0) + 1` })
      .where(eq(posts.id, id));

    // Record throttle
    viewThrottle.set(throttleKey, now);

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[posts/view]", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
