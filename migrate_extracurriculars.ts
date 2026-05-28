import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

async function migrate() {
  console.log("Creating extracurriculars table...");
  
  await client.execute(`DROP TABLE IF EXISTS extracurriculars;`);
  
  await client.execute(`
    CREATE TABLE extracurriculars (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      category TEXT DEFAULT 'Umum',
      short_description TEXT,
      description TEXT,
      coach_name TEXT,
      contact_person TEXT,
      contact_whatsapp TEXT,
      schedule TEXT,
      image_url TEXT,
      is_active INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0,
      created_at TEXT,
      updated_at TEXT
    );
  `);
  
  console.log("Migration complete.");
}

migrate().catch(console.error).finally(() => process.exit(0));
