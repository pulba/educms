import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

async function migrate() {
  console.log("Adding category_id column to posts table...");
  console.log("Database URL:", process.env.TURSO_CONNECTION_URL);

  try {
    await client.execute(
      `ALTER TABLE posts ADD COLUMN category_id INTEGER;`
    );
    console.log("  OK: Added category_id column to posts");
  } catch (error: any) {
    if (error.message?.includes("duplicate column name")) {
      console.log("  SKIP (already exists): category_id column in posts");
    } else {
      console.error("  FAIL:", error.message);
    }
  }

  // Verify columns
  console.log("\nVerifying posts table schema...");
  const result = await client.execute("PRAGMA table_info(posts)");
  const columns = result.rows.map((r: any) => r.name || r[1]);
  console.log("Columns:", columns.join(", "));

  console.log("\nMigration complete.");
}

migrate().catch(console.error).finally(() => process.exit(0));
