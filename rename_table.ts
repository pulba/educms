import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || '',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

async function renameTable() {
  console.log("Renaming table 'osis' to 'osis_members'...");
  try {
    await client.execute("ALTER TABLE osis RENAME TO osis_members;");
    console.log("Table renamed successfully.");
  } catch (err: any) {
    if (err.message.includes("no such table")) {
      console.log("Table 'osis' does not exist. It might have been renamed already or not created.");
      
      // Let's create it if it doesn't exist
      await client.execute(`
        CREATE TABLE IF NOT EXISTS osis_members (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          position TEXT,
          photo TEXT,
          description TEXT
        );
      `);
      console.log("Table 'osis_members' created successfully.");
    } else {
      console.error("Error renaming table:", err);
    }
  }
}

renameTable().catch(console.error).finally(() => process.exit(0));
