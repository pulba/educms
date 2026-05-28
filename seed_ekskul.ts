import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

async function seed() {
  console.log("Seeding Extracurriculars...");

  const ekskuls = [
    {
      name: "Gerakan Pramuka",
      slug: "pramuka",
      category: "Organisasi",
      short_description: "Membentuk karakter, kemandirian, dan jiwa kepemimpinan melalui kegiatan kepramukaan.",
      description: "Ekstrakurikuler Pramuka (Praja Muda Karana) adalah kegiatan ekstrakurikuler wajib yang ditujukan untuk melatih kemandirian, kedisiplinan, kerja sama, dan kecintaan pada alam. Kegiatan meliputi latihan rutin, perkemahan, penjelajahan alam, hingga partisipasi dalam Jambore. Selain itu, anggota Pramuka juga dilatih keterampilan tali-temali (pioneering), sandi, dan pertolongan pertama (P3K).",
      coach_name: "Budi Santoso, M.Pd.",
      contact_person: "Kak Budi",
      contact_whatsapp: "081234567890",
      schedule: "Setiap Jumat, 15:00 - 17:00 WIB",
      image_url: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?q=80&w=1000&auto=format&fit=crop",
      is_active: 1,
      sort_order: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      name: "Klub Bola Basket",
      slug: "basket",
      category: "Olahraga",
      short_description: "Wadah bagi siswa-siswi yang memiliki minat dan bakat dalam olahraga bola basket.",
      description: "Klub Bola Basket sekolah kami aktif berpartisipasi dalam kompetisi antar sekolah di tingkat kota maupun provinsi. Latihan meliputi fisik, taktik permainan, dan kerja sama tim. Siswa tidak hanya dilatih untuk mahir bermain, namun juga menjunjung tinggi sportivitas dan nilai solidaritas antar pemain.",
      coach_name: "Rudi Hermawan, S.Or.",
      contact_person: "Rudi",
      contact_whatsapp: "081298765432",
      schedule: "Selasa & Kamis, 15:30 - 17:30 WIB",
      image_url: "https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=1000&auto=format&fit=crop",
      is_active: 1,
      sort_order: 2,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      name: "Tari Tradisional Nusantara",
      slug: "tari-tradisional",
      category: "Kesenian",
      short_description: "Melestarikan budaya bangsa melalui seni tari tradisional dari berbagai daerah di Indonesia.",
      description: "Ekskul Tari Tradisional merupakan ruang bagi siswa untuk belajar, mengembangkan, serta mementaskan berbagai macam tarian khas Nusantara seperti Tari Saman, Tari Piring, dan Tari Jaipong. Anggota sering tampil di berbagai acara resmi sekolah maupun festival budaya di tingkat regional. Bergabung bersama kami untuk merawat kekayaan kesenian Indonesia.",
      coach_name: "Siti Aminah, S.Sn.",
      contact_person: "Ibu Siti",
      contact_whatsapp: "085612341234",
      schedule: "Setiap Rabu, 14:00 - 16:00 WIB",
      image_url: "https://images.unsplash.com/photo-1563214537-a128dfacde82?q=80&w=1000&auto=format&fit=crop",
      is_active: 1,
      sort_order: 3,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      name: "Kelompok Ilmiah Remaja (KIR)",
      slug: "kir",
      category: "Akademik",
      short_description: "Tempat berkumpulnya siswa yang menyukai penelitian, sains, dan eksperimen ilmu pengetahuan.",
      description: "Kelompok Ilmiah Remaja (KIR) mengajak siswa untuk berpikir kritis, analitis, dan solutif terhadap permasalahan di sekitar. Anggota dilatih metode penelitian yang benar, melakukan eksperimen, penulisan makalah, hingga mempresentasikan hasil karya ilmiah mereka. Kami aktif mengirim perwakilan dalam Olimpiade Sains dan lomba inovasi pelajar.",
      coach_name: "Dr. Hendra Gunawan",
      contact_person: "Fikri (Ketua KIR)",
      contact_whatsapp: "089533334444",
      schedule: "Setiap Senin, 15:00 - 16:30 WIB",
      image_url: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1000&auto=format&fit=crop",
      is_active: 1,
      sort_order: 4,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      name: "Paskibra",
      slug: "paskibra",
      category: "Organisasi",
      short_description: "Membina disiplin, mental baja, dan baris-berbaris bagi calon Pasukan Pengibar Bendera.",
      description: "Ekstrakurikuler Paskibra fokus pada Peraturan Baris Berbaris (PBB) dan tata upacara bendera. Ekskul ini melatih fisik yang kuat, kedisiplinan tingkat tinggi, tanggung jawab, dan nasionalisme. Anggota Paskibra bertugas pada upacara hari Senin, peringatan hari besar nasional, dan berpeluang diseleksi mewakili kota/kabupaten pada upacara 17 Agustus.",
      coach_name: "Briptu Andi Susanto",
      contact_person: "Kak Andi",
      contact_whatsapp: "082155556666",
      schedule: "Senin & Rabu, 15:30 - 17:30 WIB",
      image_url: "https://images.unsplash.com/photo-1510626176961-4b57d4fbad03?q=80&w=1000&auto=format&fit=crop",
      is_active: 1,
      sort_order: 5,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  for (const ekskul of ekskuls) {
    await client.execute({
      sql: `INSERT INTO extracurriculars 
            (name, slug, category, short_description, description, coach_name, contact_person, contact_whatsapp, schedule, image_url, is_active, sort_order, created_at, updated_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        ekskul.name,
        ekskul.slug,
        ekskul.category,
        ekskul.short_description,
        ekskul.description,
        ekskul.coach_name,
        ekskul.contact_person,
        ekskul.contact_whatsapp,
        ekskul.schedule,
        ekskul.image_url,
        ekskul.is_active,
        ekskul.sort_order,
        ekskul.created_at,
        ekskul.updated_at
      ]
    });
    console.log(`Inserted: ${ekskul.name}`);
  }

  console.log("Seeding complete!");
}

seed().catch(console.error).finally(() => process.exit(0));
