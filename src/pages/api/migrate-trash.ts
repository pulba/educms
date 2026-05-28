import type { APIRoute } from "astro";
import { db } from "@/db";
import { sql } from "drizzle-orm";

// One-time migration: Add deleted_at column to posts table
export const GET: APIRoute = async () => {
  try {
    await db.run(sql`ALTER TABLE posts ADD COLUMN deleted_at TEXT`);
    return new Response(JSON.stringify({ success: true, message: "Column deleted_at added to posts" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    // Column may already exist
    if (error.message?.includes("duplicate column")) {
      return new Response(JSON.stringify({ success: true, message: "Column already exists" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    console.error("Migration error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
};
