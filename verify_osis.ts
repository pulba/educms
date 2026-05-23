import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || '',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

async function verify() {
  // Check what tables exist
  const tables = await client.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;");
  console.log("=== Tables in database ===");
  tables.rows.forEach(r => console.log(`  - ${r.name}`));

  // Check osis_members
  console.log("\n=== osis_members data ===");
  try {
    const result = await client.execute("SELECT * FROM osis_members;");
    console.log(`Found ${result.rows.length} rows:`);
    result.rows.forEach(r => console.log(`  [${r.id}] ${r.name} - ${r.position}`));
  } catch (err: any) {
    console.error("Error querying osis_members:", err.message);
  }

  // Check if old 'osis' table still exists
  console.log("\n=== checking old 'osis' table ===");
  try {
    const result = await client.execute("SELECT * FROM osis;");
    console.log(`Old 'osis' table still exists with ${result.rows.length} rows`);
  } catch (err: any) {
    console.log("Old 'osis' table does NOT exist (expected):", err.message);
  }
}

verify().catch(console.error).finally(() => process.exit(0));
