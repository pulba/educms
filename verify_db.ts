import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

async function verify() {
  console.log("=== Verifying Database ===\n");

  // 1. Check extracurriculars columns
  const schema = await client.execute("PRAGMA table_info(extracurriculars)");
  const cols = schema.rows.map((r: any) => r[1]);
  console.log("Extracurriculars columns:", cols.join(", "));
  console.log("  achievements_count exists:", cols.includes("achievements_count"));
  console.log("  achievements_list exists:", cols.includes("achievements_list"));

  // 2. Check school_profile terminology column
  const profileSchema = await client.execute("PRAGMA table_info(school_profile)");
  const profileCols = profileSchema.rows.map((r: any) => r[1]);
  console.log("\nSchool_profile has terminology:", profileCols.includes("terminology"));

  // 3. Check actual data
  const data = await client.execute("SELECT id, name, slug, achievements_count, achievements_list FROM extracurriculars");
  console.log("\nExtracurriculars data:");
  for (const row of data.rows) {
    console.log(`  [${row[0]}] ${row[1]} (slug: ${row[2]}) - achievements: ${row[3]}`);
  }

  // 4. Check terminology in school_profile
  const profile = await client.execute("SELECT terminology FROM school_profile LIMIT 1");
  const termValue = profile.rows[0]?.[0];
  console.log("\nTerminology value:", termValue ? "SET (" + String(termValue).substring(0, 80) + "...)" : "NULL (will use defaults)");
}

verify().catch(console.error).finally(() => process.exit(0));
