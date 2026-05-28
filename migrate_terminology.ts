import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

async function migrate() {
  console.log("Adding terminology column to school_profile...");
  
  try {
    await client.execute(`ALTER TABLE school_profile ADD COLUMN terminology TEXT;`);
    console.log("Migration complete.");
  } catch (error: any) {
    if (error.message.includes("duplicate column name")) {
      console.log("Column terminology already exists.");
    } else {
      console.error(error);
    }
  }
}

migrate().catch(console.error).finally(() => process.exit(0));
