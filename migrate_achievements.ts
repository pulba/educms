import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

async function migrate() {
  console.log("Adding achievement columns to extracurriculars table...");
  console.log("Database URL:", process.env.TURSO_CONNECTION_URL);
  
  // Run each ALTER TABLE independently so one failure doesn't block the other
  const alterStatements = [
    `ALTER TABLE extracurriculars ADD COLUMN achievements_count INTEGER DEFAULT 0;`,
    `ALTER TABLE extracurriculars ADD COLUMN achievements_list TEXT;`,
  ];

  for (const sql of alterStatements) {
    try {
      await client.execute(sql);
      console.log(`  OK: ${sql.substring(0, 80)}`);
    } catch (error: any) {
      if (error.message?.includes("duplicate column name")) {
        console.log(`  SKIP (already exists): ${sql.substring(0, 80)}`);
      } else {
        console.error(`  FAIL: ${sql.substring(0, 80)}`);
        console.error(`  Error: ${error.message}`);
      }
    }
  }

  // Also add terminology column to school_profile if missing
  try {
    await client.execute(`ALTER TABLE school_profile ADD COLUMN terminology TEXT;`);
    console.log("  OK: Added terminology column to school_profile");
  } catch (error: any) {
    if (error.message?.includes("duplicate column name")) {
      console.log("  SKIP (already exists): terminology column in school_profile");
    } else {
      console.error("  FAIL adding terminology:", error.message);
    }
  }

  // Verify columns
  console.log("\nVerifying extracurriculars table schema...");
  const result = await client.execute("PRAGMA table_info(extracurriculars)");
  const columns = result.rows.map((r: any) => r.name || r[1]);
  console.log("Columns:", columns.join(", "));

  console.log("\nMigration complete.");
}

migrate().catch(console.error).finally(() => process.exit(0));
