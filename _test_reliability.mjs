import { createClient } from '@libsql/client';
import * as jose from 'jose';
import dotenv from 'dotenv';
dotenv.config();

const BASE = 'http://localhost:4321';
const client = createClient({ url: process.env.TURSO_CONNECTION_URL, authToken: process.env.TURSO_AUTH_TOKEN });
const SECRET = new TextEncoder().encode(process.env.SESSION_SECRET);

async function makeCookie() {
  const row = await client.execute(`SELECT id, email, uid, role, session_version FROM users WHERE role = 'admin' LIMIT 1`);
  if (!row.rows[0]) throw new Error("No admin found");
  const o = row.rows[0];
  return await new jose.SignJWT({ userId: o.id, email: o.email, uid: o.uid, role: o.role, sv: Number(o.session_version) })
    .setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('1h')
    .setSubject(o.email).setIssuer('educms').setAudience('educms-admin')
    .sign(SECRET);
}

async function req(method, path, cookie, body) {
  const h = {};
  if (cookie) h['Cookie'] = `educms_session=${cookie}`;
  
  let b = undefined;
  if (body instanceof FormData) {
    b = body;
  } else if (body) {
    h['Content-Type'] = 'application/json';
    b = JSON.stringify(body);
  }
  
  const opts = { method, headers: h, body: b };
  const r = await fetch(`${BASE}${path}`, opts);
  let d; try { d = await r.json(); } catch { d = null; }
  return { status: r.status, data: d };
}

async function run() {
  console.log('\n🔬 PHASE 4: RELIABILITY RUNTIME VALIDATION\n');
  const cookie = await makeCookie();

  // --- TEST 1: Atomic Transaction Reorder ---
  console.log('Testing atomic transaction (galleries/reorder)...');
  // Insert dummy galleries
  const g1 = await client.execute(`INSERT INTO galleries (image_url, alt_text, sort_order) VALUES ('http://test1', 'Test 1', 1) RETURNING id`);
  const g2 = await client.execute(`INSERT INTO galleries (image_url, alt_text, sort_order) VALUES ('http://test2', 'Test 2', 2) RETURNING id`);
  const id1 = g1.rows[0].id;
  const id2 = g2.rows[0].id;

  // Attempt partial reorder: First valid, second invalid (triggers throw)
  const r1 = await req('PUT', '/api/galleries/reorder', cookie, {
    items: [
      { id: id1, sortOrder: 99 },
      { id: 999999, sortOrder: 100 }
    ]
  });

  const p1_fail = r1.status === 500;
  // Verify rollback: id1 should still have sort_order = 1
  const check1 = await client.execute(`SELECT sort_order FROM galleries WHERE id = ${id1}`);
  const p1_rollback = check1.rows[0].sort_order === 1;
  console.log(`${p1_fail && p1_rollback ? '✅' : '❌'} 1. Atomic Transaction -> Partial failure rolled back successfully`);

  // Cleanup
  await client.execute(`DELETE FROM galleries WHERE id IN (${id1}, ${id2})`);

  // --- TEST 2: Upload Compensating Action ---
  console.log('Testing upload compensating action...');
  // Note: We patched upload.ts to throw if file.name === "forced_fail.jpg"
  const base64Pixel = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
  const buffer = Buffer.from(base64Pixel, 'base64');
  const file = new File([buffer], 'forced_fail.jpg', { type: 'image/jpeg' });
  const formData = new FormData();
  formData.append('file', file);
  
  const r2 = await req('POST', '/api/upload', cookie, formData);
  const p2 = r2.status === 500;
  
  // Since compensating action logs to console, the user gets 500 fast.
  // We can't strictly verify Cloudinary via API here without an admin token, but the console output of the server will show:
  // "[Compensating Action] Rolling back Cloudinary upload..."
  
  console.log(`${p2 ? '✅' : '❌'} 2. Upload Compensation -> User gets 500 fast (check server console for compensating action log)`);

  console.log(`\n══════════════════════════════════════════`);
  console.log(`  VALIDATION COMPLETE`);
  console.log(`══════════════════════════════════════════\n`);
}

run().catch(e => { console.error('Fatal:', e); process.exit(1); });
