import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

const announcements = [
  {
    title: 'Pendaftaran Ekstrakurikuler Wajib Pramuka Diperpanjang',
    content: 'Bagi seluruh siswa kelas X yang belum melakukan pendaftaran ekstrakurikuler wajib Pramuka, batas akhir pendaftaran diperpanjang hingga hari Jumat, 31 Mei 2026 pukul 15.00 WIB melalui portal siswa. Harap segera mendaftar!',
    isActive: 1, // true in SQLite boolean
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // Expires in 7 days
  },
  {
    title: 'Pengumpulan Pas Foto untuk Kartu Pelajar (Cetak Ulang)',
    content: 'Diberitahukan kepada siswa kelas XI yang kehilangan atau kartu pelajarnya rusak, pengumpulan file pas foto berlatar belakang merah paling lambat diserahkan ke bagian Tata Usaha pada tanggal 2 Juni 2026.',
    isActive: 1,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Perubahan Ruang Ujian Praktek Kimia Kelas XII',
    content: 'Mohon perhatian siswa kelas XII MIPA 1 dan 2, jadwal ujian praktek Kimia hari Kamis akan dipindahkan dari Laboratorium Kimia 1 ke Laboratorium Terpadu Gedung C. Waktu pelaksanaan tetap sesuai jadwal awal.',
    isActive: 1,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // Expires in 2 days
  },
  {
    title: 'Pemeliharaan Server E-Learning Sekolah',
    content: 'Akan dilakukan pemeliharaan rutin pada server E-Learning sekolah pada hari Sabtu malam, tanggal 30 Mei 2026 mulai pukul 22.00 hingga 02.00 WIB. Akses ke materi pembelajaran dan pengumpulan tugas akan dibekukan sementara pada jam tersebut.',
    isActive: 1,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Seleksi Tim Paduan Suara untuk Upacara 17 Agustus',
    content: 'Dibuka audisi anggota paduan suara untuk menjadi petugas upacara peringatan HUT Kemerdekaan RI. Audisi akan dilaksanakan di Aula Serbaguna pada hari Selasa, 3 Juni 2026. Siswa yang berminat harap menghubungi Pembina OSIS.',
    isActive: 1,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

async function seed() {
  console.log("Menghapus data pengumuman (announcements) lama...");
  await client.execute("DELETE FROM announcements;");
  
  console.log("Menyisipkan 5 pengumuman aktif baru...");
  
  const insertSql = "INSERT INTO announcements (title, content, is_active, created_at, expires_at) VALUES (?, ?, ?, ?, ?)";

  for (const ann of announcements) {
    await client.execute({
      sql: insertSql,
      args: [
        ann.title,
        ann.content,
        ann.isActive,
        ann.createdAt,
        ann.expiresAt
      ]
    });
    console.log("- Inserted: " + ann.title);
  }
  
  console.log("Seeding pengumuman selesai! 🎉");
}

seed().catch(console.error).finally(() => process.exit(0));
