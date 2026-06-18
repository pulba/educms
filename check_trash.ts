import { db } from './src/db';
import { posts } from './src/db/schema';
import { isNotNull, sql } from 'drizzle-orm';

async function run() {
  const t = await db.select({ count: sql<number>`count(*)` }).from(posts).where(isNotNull(posts.deletedAt));
  console.log('trashCount:', t[0].count);
}

run();
