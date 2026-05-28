import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

const banners = [
  {
    title: 'Selamat Datang di SMA Harapan Bangsa',
    subtitle: 'Membentuk Generasi Pemimpin Masa Depan',
    description: 'Kami berkomitmen memberikan pendidikan karakter dan akademik berstandar internasional untuk mempersiapkan siswa bersaing secara global dalam balutan nilai budaya luhur.',
    imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1920&auto=format&fit=crop', // Gedung/Sekolah
    primaryCtaText: 'Profil Sekolah',
    primaryCtaHref: '/profil',
    primaryCtaIcon: 'building',
    secondaryCtaText: 'Hubungi Kami',
    secondaryCtaHref: '/kontak',
    sortOrder: 1,
    isActive: 1
  },
  {
    title: 'Penerimaan Peserta Didik Baru (PPDB)',
    subtitle: 'Tahun Ajaran 2026/2027',
    description: 'Pendaftaran gelombang pertama telah dibuka. Mari bergabung bersama kami dan raih mimpimu melalui fasilitas modern dan tenaga pendidik yang profesional.',
    imageUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=1920&auto=format&fit=crop', // Siswa belajar
    primaryCtaText: 'Daftar Sekarang',
    primaryCtaHref: '/ppdb',
    primaryCtaIcon: 'user-plus',
    secondaryCtaText: 'Informasi Jalur',
    secondaryCtaHref: '/ppdb/informasi',
    sortOrder: 2,
    isActive: 1
  },
  {
    title: 'Prestasi Tanpa Batas',
    subtitle: 'Eksplorasi Minat dan Bakatmu',
    description: 'Melalui lebih dari 15 program ekstrakurikuler pilihan, kami mewadahi setiap potensi siswa, baik di bidang olahraga, sains, hingga kesenian, agar mereka dapat bersinar di panggung nasional.',
    imageUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=1920&auto=format&fit=crop', // Olahraga/Ekskul
    primaryCtaText: 'Lihat Ekstrakurikuler',
    primaryCtaHref: '/ekstrakurikuler',
    primaryCtaIcon: 'star',
    secondaryCtaText: 'Galeri Prestasi',
    secondaryCtaHref: '/prestasi',
    sortOrder: 3,
    isActive: 1
  }
];

async function seed() {
  console.log("Menghapus data banner lama yang teksnya belum sesuai...");
  await client.execute("DELETE FROM banners;");
  
  console.log("Menyisipkan 3 banner baru dengan teks yang tepat...");
  
  const insertSql = `
    INSERT INTO banners (
      title, subtitle, description, image_url, 
      primary_cta_text, primary_cta_href, primary_cta_icon,
      secondary_cta_text, secondary_cta_href,
      sort_order, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  for (const banner of banners) {
    await client.execute({
      sql: insertSql,
      args: [
        banner.title,
        banner.subtitle,
        banner.description,
        banner.imageUrl,
        banner.primaryCtaText,
        banner.primaryCtaHref,
        banner.primaryCtaIcon,
        banner.secondaryCtaText,
        banner.secondaryCtaHref,
        banner.sortOrder,
        banner.isActive
      ]
    });
    console.log("- Inserted Banner: " + banner.title);
  }
  
  console.log("Pembaruan banner selesai! 🎉");
}

seed().catch(console.error).finally(() => process.exit(0));
