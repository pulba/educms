import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

async function checkThumbnails() {
  const result = await client.execute(
    "SELECT id, title, featured_image FROM posts WHERE featured_image IS NULL OR featured_image = '' OR featured_image = 'null'"
  );

  if (result.rows.length === 0) {
    console.log("Semua artikel sudah memiliki thumbnail.");
  } else {
    console.log(`Ditemukan ${result.rows.length} artikel tanpa thumbnail:`);
    result.rows.forEach(row => {
      console.log(`- ID: ${row.id} | Judul: ${row.title}`);
    });
  }
}

checkThumbnails().catch(console.error).finally(() => process.exit(0));
