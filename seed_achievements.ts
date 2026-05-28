import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

async function seedAchievements() {
  console.log("Updating achievements...");

  await client.execute(`UPDATE extracurriculars SET achievements_count = 3, achievements_list = '- Juara 1 Lomba Ketangkasan Baris Berbaris (LKBB) Tingkat Provinsi 2023
- Juara Umum Jambore Daerah 2022
- Penghargaan Gudep Tergiat Tingkat Kota 2021' WHERE slug = 'pramuka'`);

  await client.execute(`UPDATE extracurriculars SET achievements_count = 2, achievements_list = '- Juara 1 DBL (Developmental Basketball League) Regional 2023
- Peringkat 3 Kejuaraan Walikota Cup 2022' WHERE slug = 'basket'`);

  await client.execute(`UPDATE extracurriculars SET achievements_count = 1, achievements_list = '- Penampilan Terbaik Festival Tari Kreasi Daerah 2023' WHERE slug = 'tari-tradisional'`);

  await client.execute(`UPDATE extracurriculars SET achievements_count = 4, achievements_list = '- Medali Emas Olimpiade Sains Nasional (OSN) Biologi 2023
- Juara 2 Lomba Karya Tulis Ilmiah Nasional 2023
- Finalis ISPO (Indonesian Science Project Olympiad) 2022
- Juara 1 Cerdas Cermat Sains Tingkat Kota 2022' WHERE slug = 'kir'`);

  await client.execute(`UPDATE extracurriculars SET achievements_count = 2, achievements_list = '- Pasukan Pengibar Bendera Pusaka (Paskibraka) Tingkat Nasional 2023 (1 Orang)
- Juara 1 Formasi Pengibaran Bendera Tingkat Kota 2022' WHERE slug = 'paskibra'`);

  console.log("Achievements updated.");
}

seedAchievements().catch(console.error).finally(() => process.exit(0));
