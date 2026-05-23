import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./src/db/schema";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || '',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

const db = drizzle(client, { schema });

async function verifyBrandingPersistence() {
  console.log("Fetching latest school profile from Turso DB...");
  const data = await db.select().from(schema.schoolProfile).limit(1);
  if (data.length > 0) {
    const row = data[0];
    const brandingFields = [
      'themeColorPrimary',
      'themeColorBackground',
      'themeColorSurface',
      'themeColorText',
      'themeColorHeading',
      'themeColorLink',
      'themeColorLinkHover',
      'themeColorBorder',
      'themeColorAccent',
      'themeColorBadge',
      'themeColorSecondary',
      'themeColorTertiary',
      'themeColorNeutral'
    ];
    
    const result: Record<string, any> = {};
    for (const key of brandingFields) {
        if (key in row) {
            result[key] = (row as any)[key];
        }
    }
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log("No profile found.");
  }
}

verifyBrandingPersistence().catch(console.error).finally(() => process.exit(0));
