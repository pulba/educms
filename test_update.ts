import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

async function run() {
  const initial = await client.execute("SELECT id, expires_at FROM announcements LIMIT 1;");
  console.log("Initial row:", initial.rows[0]);

  if (initial.rows.length > 0) {
    const targetId = initial.rows[0].id;
    console.log(`\n=== Testing Update for ID ${targetId} ===`);
    
    // Simulate updating expires_at to a test date
    const testDate = "2026-06-30T15:00:00.000Z";
    await client.execute({
      sql: "UPDATE announcements SET title = ?, content = ?, is_active = ?, expires_at = ? WHERE id = ?",
      args: ["Test Title", "Test Content", 1, testDate, targetId]
    });
    
    const verified = await client.execute({
      sql: "SELECT id, expires_at FROM announcements WHERE id = ?",
      args: [targetId]
    });
    console.log("Verified after update:", verified.rows[0]);

    // Let's also check what happens if we set it to null
    await client.execute({
      sql: "UPDATE announcements SET expires_at = ? WHERE id = ?",
      args: [null, targetId]
    });

    const verifiedNull = await client.execute({
      sql: "SELECT id, expires_at FROM announcements WHERE id = ?",
      args: [targetId]
    });
    console.log("Verified after setting to null:", verifiedNull.rows[0]);
  }
}

run().catch(console.error).finally(() => process.exit(0));
