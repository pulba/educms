import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

const articles = [
  // ==========================================
  // KATEGORI: AKADEMIK (5 Artikel)
  // ==========================================
  {
    title: 'Sukses Pelaksanaan Ujian Sekolah Berstandar Nasional 2026',
    slug: 'sukses-pelaksanaan-ujian-sekolah-berstandar-nasional-2026',
    content: `<h2>Persiapan Matang Berbuah Sukses</h2><p>Pelaksanaan Ujian Sekolah Berstandar Nasional (USBN) tahun 2026 telah berjalan dengan lancar dan sukses. Sebanyak 350 siswa kelas XII mengikuti ujian ini dengan antusiasme yang tinggi dan persiapan yang sangat matang berkat program pemantapan materi yang diselenggarakan sekolah.</p><h3>Ujian Berbasis Komputer</h3><p>Tahun ini, sekolah sepenuhnya menerapkan ujian berbasis komputer (CBT) yang memastikan transparansi dan kecepatan dalam pengolahan nilai. Tim IT sekolah memastikan server berjalan tanpa kendala selama sepekan pelaksanaan.</p>`,
    excerpt: 'Pelaksanaan USBN 2026 berjalan lancar dengan sistem ujian berbasis komputer yang efisien.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1000&auto=format&fit=crop',
    tags: 'Akademik, Ujian, Pendidikan, Prestasi',
    metaDescription: 'Pelaksanaan Ujian Sekolah Berstandar Nasional (USBN) 2026 sukses diselenggarakan menggunakan sistem CBT dengan persiapan matang.',
    metaKeywords: 'USBN 2026, ujian sekolah, CBT, akademik, pendidikan',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Siswa SMA Harapan Bangsa Juarai Olimpiade Sains Tingkat Provinsi',
    slug: 'juara-olimpiade-sains-provinsi-2026',
    content: `<h2>Prestasi Membanggakan di Bidang Sains</h2><p>Dua siswa kebanggaan kita, Budi dan Siti, berhasil membawa pulang medali emas dan perak pada ajang Olimpiade Sains Tingkat Provinsi 2026 untuk mata pelajaran Fisika dan Biologi. Mereka menyisihkan ratusan peserta dari berbagai sekolah unggulan lainnya.</p><h3>Dukungan Penuh Sekolah</h3><p>Kepala Sekolah menyampaikan rasa bangganya dan menegaskan bahwa sekolah akan terus memfasilitasi siswa-siswi berprestasi melalui klub sains intensif.</p>`,
    excerpt: 'Dua siswa berhasil meraih medali emas dan perak di Olimpiade Sains Tingkat Provinsi.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1000&auto=format&fit=crop',
    tags: 'Akademik, Olimpiade Sains, Prestasi',
    metaDescription: 'Siswa SMA Harapan Bangsa raih medali emas dan perak di ajang Olimpiade Sains Tingkat Provinsi 2026. Baca kisah inspiratifnya.',
    metaKeywords: 'olimpiade sains, juara sains, prestasi sekolah, fisika, biologi',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Penerapan Kurikulum Merdeka Terbukti Tingkatkan Kreativitas Siswa',
    slug: 'penerapan-kurikulum-merdeka-tingkatkan-kreativitas',
    content: `<h2>Pembelajaran yang Lebih Fleksibel</h2><p>Evaluasi tengah semester menunjukkan bahwa penerapan Kurikulum Merdeka telah berdampak positif terhadap tingkat kreativitas dan partisipasi aktif siswa di kelas. Guru-guru melaporkan bahwa metode project-based learning membuat siswa lebih kritis.</p><h3>Fokus pada Karakter</h3><p>Selain akademik, penguatan profil pelajar Pancasila menjadi salah satu fokus utama yang terus dikembangkan di setiap mata pelajaran.</p>`,
    excerpt: 'Evaluasi menunjukkan Kurikulum Merdeka sukses meningkatkan partisipasi dan kreativitas siswa di kelas.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=1000&auto=format&fit=crop',
    tags: 'Akademik, Kurikulum Merdeka, Pendidikan',
    metaDescription: 'Dampak positif Kurikulum Merdeka dalam meningkatkan kreativitas siswa melalui metode project-based learning di sekolah.',
    metaKeywords: 'kurikulum merdeka, metode pembelajaran, pendidikan, kreativitas siswa',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Pelatihan Guru: Mengoptimalkan Pembelajaran Berbasis Proyek',
    slug: 'pelatihan-guru-pembelajaran-berbasis-proyek',
    content: `<h2>Tingkatkan Kompetensi Pendidik</h2><p>Sebanyak 50 guru mengikuti workshop intensif bertajuk "Optimalisasi Project-Based Learning (PBL) di Era Digital". Kegiatan ini menghadirkan narasumber dari universitas terkemuka untuk berbagi strategi implementasi kelas yang interaktif.</p><h3>Antusiasme Peserta</h3><p>Para guru sangat antusias dan langsung mempraktikkan penyusunan modul ajar berbasis proyek yang akan diterapkan pada semester depan.</p>`,
    excerpt: 'Sekolah menggelar workshop bagi puluhan guru untuk mengoptimalkan metode Project-Based Learning.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1000&auto=format&fit=crop',
    tags: 'Akademik, Guru, Pelatihan',
    metaDescription: 'Pelatihan Project-Based Learning untuk guru guna meningkatkan kualitas pendidikan di era digital. Simak selengkapnya.',
    metaKeywords: 'pelatihan guru, project based learning, workshop, pendidikan',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Kunjungan Edukasi Kelas XI ke Museum Nasional Indonesia',
    slug: 'kunjungan-edukasi-ke-museum-nasional',
    content: `<h2>Belajar Sejarah Langsung di Lapangan</h2><p>Siswa kelas XI jurusan IPS mengadakan kunjungan edukasi ke Museum Nasional Indonesia sebagai bagian dari pembelajaran mata pelajaran Sejarah. Kunjungan ini bertujuan agar siswa dapat melihat langsung artefak sejarah bangsa.</p><h3>Pengalaman Berharga</h3><p>Siswa diberikan tugas membuat makalah berdasarkan observasi mereka terhadap koleksi zaman prasejarah hingga masa kemerdekaan.</p>`,
    excerpt: 'Siswa kelas XI jurusan IPS mengunjungi Museum Nasional untuk pembelajaran sejarah yang interaktif.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1566378246598-5b11a0d486cc?q=80&w=1000&auto=format&fit=crop',
    tags: 'Akademik, Kunjungan Edukasi, Sejarah',
    metaDescription: 'Kegiatan kunjungan edukasi siswa kelas XI ke Museum Nasional Indonesia. Belajar sejarah langsung dengan mengamati artefak peninggalan.',
    metaKeywords: 'kunjungan edukasi, museum nasional, study tour, belajar sejarah',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },

  // ==========================================
  // KATEGORI: EKSTRAKURIKULER (5 Artikel)
  // ==========================================
  {
    title: 'Tim Basket Sekolah Raih Gelar Juara di Turnamen Antar Pelajar',
    slug: 'tim-basket-sekolah-raih-gelar-juara',
    content: `<h2>Pertandingan Final yang Menegangkan</h2><p>Tim Basket putra sekolah berhasil keluar sebagai juara pertama dalam turnamen bergengsi "Student Basketball League 2026". Di babak final, tim kita mengalahkan juara bertahan dengan skor tipis 65-62.</p><h3>Kerja Keras Tim Basket</h3><p>Kemenangan ini tak lepas dari latihan keras setiap sore dan strategi jitu dari pelatih. Kapten tim, Rio, juga dinobatkan sebagai MVP (Most Valuable Player) dalam turnamen tersebut.</p>`,
    excerpt: 'Tim basket sekolah sukses menjuarai turnamen Student Basketball League 2026 setelah laga final yang dramatis.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=1000&auto=format&fit=crop',
    tags: 'Ekstrakurikuler, Basket, Olahraga, Prestasi',
    metaDescription: 'Kisah sukses tim basket sekolah meraih gelar juara pertama di turnamen Student Basketball League 2026. Rio terpilih jadi MVP!',
    metaKeywords: 'tim basket sekolah, juara basket, turnamen antar pelajar, olahraga siswa',
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Pentas Seni Teater Sekolah Pukau Ratusan Penonton',
    slug: 'pentas-seni-teater-sekolah-memukau',
    content: `<h2>Adaptasi Cerita Rakyat yang Modern</h2><p>Ekstrakurikuler Teater "Citra Rasa" sukses menggelar pentas tahunan bertajuk "Bawang Merah Bawang Putih: A New Era". Penampilan memukau selama dua jam ini berhasil mengundang decak kagum ratusan penonton di aula utama.</p><h3>Dedikasi Anggota Teater</h3><p>Seluruh properti panggung, naskah, hingga tata rias dikerjakan secara mandiri oleh anggota ekskul. Hal ini melatih kemandirian dan kerjasama tim.</p>`,
    excerpt: 'Pentas tahunan ekskul Teater sukses memukau penonton dengan adaptasi cerita rakyat nusantara.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1507676184212-d0330a15673c?q=80&w=1000&auto=format&fit=crop',
    tags: 'Ekstrakurikuler, Seni, Teater, Budaya',
    metaDescription: 'Pentas seni teater Bawang Merah Bawang Putih persembahan ekstrakurikuler teater sekolah sukses hibur ratusan penonton.',
    metaKeywords: 'pentas seni teater, ekstrakurikuler seni, teater sekolah, kreativitas siswa',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Pelantikan Anggota Baru Pramuka Ambalan 2026',
    slug: 'pelantikan-anggota-baru-pramuka-2026',
    content: `<h2>Membangun Karakter Melalui Kepramukaan</h2><p>Akhir pekan lalu, kegiatan Perkemahan Sabtu Minggu (Persami) dalam rangka pelantikan anggota baru Pramuka Ambalan berjalan sukses. Sebanyak 120 siswa kelas X resmi bergabung.</p><h3>Ragam Kegiatan Persami</h3><p>Selain materi kepemimpinan, para peserta juga mengikuti kegiatan halang rintang, api unggun, dan renungan malam yang mempererat jiwa korsa dan rasa persaudaraan.</p>`,
    excerpt: 'Kegiatan Persami pelantikan anggota baru Pramuka sukses diselenggarakan akhir pekan lalu.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1523496922380-91d5afba98a3?q=80&w=1000&auto=format&fit=crop',
    tags: 'Ekstrakurikuler, Pramuka, Persami',
    metaDescription: 'Liputan kegiatan Persami pelantikan 120 anggota baru ekstrakurikuler Pramuka Ambalan tahun 2026.',
    metaKeywords: 'pramuka sekolah, persami, pelantikan anggota, ekstrakurikuler kepramukaan',
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Ekskul Jurnalistik Luncurkan Majalah Dinding Edisi Digital',
    slug: 'ekskul-jurnalistik-luncurkan-mading-digital',
    content: `<h2>Inovasi Mading di Era Modern</h2><p>Mengikuti perkembangan zaman, ekstrakurikuler Jurnalistik sekolah meluncurkan Majalah Dinding (Mading) berbasis digital bernama "Suara Sekolah e-Zine". Mading digital ini dapat diakses oleh seluruh siswa melalui smartphone.</p><h3>Konten Menarik</h3><p>Edisi perdana ini mengangkat tema kesehatan mental pelajar dan memuat artikel opini, cerpen, fotografi, serta liputan kegiatan sekolah terbaru yang ditulis langsung oleh tim redaksi siswa.</p>`,
    excerpt: 'Ekstrakurikuler Jurnalistik merilis Mading Digital pertama mereka yang bisa diakses dari smartphone.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=1000&auto=format&fit=crop',
    tags: 'Ekstrakurikuler, Jurnalistik, Literasi',
    metaDescription: 'Ekstrakurikuler Jurnalistik berinovasi dengan meluncurkan mading sekolah edisi digital "Suara Sekolah e-Zine".',
    metaKeywords: 'ekskul jurnalistik, mading sekolah, majalah digital, literasi sekolah',
    createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Kompetisi Paduan Suara Antar Kelas Meriahkan Hari Guru',
    slug: 'kompetisi-paduan-suara-hari-guru',
    content: `<h2>Persembahan Terbaik untuk Guru</h2><p>Sebagai bentuk perayaan Hari Guru Nasional, ekstrakurikuler Paduan Suara mengadakan kompetisi antar kelas. Setiap kelas diwajibkan menyanyikan Hymne Guru dan satu lagu daerah.</p><h3>Suasana Haru dan Gembira</h3><p>Penampilan memukau dari para siswa membuat banyak guru terharu. Pemenang kompetisi tahun ini diraih oleh kelas XI IPA 2 dengan aransemen vokal yang sangat harmonis.</p>`,
    excerpt: 'Lomba Paduan Suara antar kelas diselenggarakan untuk memeriahkan peringatan Hari Guru Nasional.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1481504930113-d34938a1cf31?q=80&w=1000&auto=format&fit=crop',
    tags: 'Ekstrakurikuler, Paduan Suara, Acara Sekolah',
    metaDescription: 'Kemeriahan kompetisi paduan suara antar kelas dalam rangka peringatan Hari Guru Nasional di sekolah.',
    metaKeywords: 'paduan suara sekolah, hari guru, lomba paduan suara, ekstrakurikuler musik',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },

  // ==========================================
  // KATEGORI: PENGUMUMAN (5 Artikel)
  // ==========================================
  {
    title: 'Pengumuman Libur Hari Raya Idul Fitri 1447 H',
    slug: 'pengumuman-libur-idul-fitri-1447-h',
    content: `<h2>Libur Bersama dan Cuti Sekolah</h2><p>Diberitahukan kepada seluruh siswa, guru, dan staf sekolah, bahwa libur dalam rangka Hari Raya Idul Fitri 1447 H akan dimulai pada tanggal 20 Maret 2026 hingga 4 April 2026. Kegiatan belajar mengajar akan aktif kembali pada hari Senin, 6 April 2026.</p><h3>Pesan Kepala Sekolah</h3><p>Kami mengucapkan Selamat Hari Raya Idul Fitri, mohon maaf lahir dan batin. Manfaatkan waktu libur ini untuk berkumpul bersama keluarga tercinta dan tetap menjaga kesehatan.</p>`,
    excerpt: 'Informasi mengenai jadwal libur sekolah menyambut Hari Raya Idul Fitri 1447 H.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1588693959306-45bc4935ef74?q=80&w=1000&auto=format&fit=crop',
    tags: 'Pengumuman, Libur, Idul Fitri',
    metaDescription: 'Pengumuman resmi jadwal libur bersama Hari Raya Idul Fitri 1447 H untuk seluruh warga sekolah.',
    metaKeywords: 'pengumuman sekolah, libur idul fitri, jadwal libur sekolah, cuti bersama',
    createdAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Informasi Pendaftaran Ulang Bagi Siswa Kelas X dan XI',
    slug: 'informasi-pendaftaran-ulang-siswa-x-xi',
    content: `<h2>Prosedur Daftar Ulang Semester Genap</h2><p>Diingatkan kembali kepada orang tua/wali murid kelas X dan XI bahwa jadwal daftar ulang untuk semester genap tahun ajaran 2025/2026 dilaksanakan pada tanggal 10 - 15 Januari 2026. Proses daftar ulang dapat dilakukan secara online melalui portal resmi sekolah.</p><h3>Syarat Daftar Ulang</h3><p>Pastikan untuk mengunggah bukti pelunasan administrasi dan formulir pemutakhiran data siswa yang telah ditandatangani.</p>`,
    excerpt: 'Jadwal dan prosedur pendaftaran ulang semester genap bagi siswa kelas X dan XI.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=1000&auto=format&fit=crop',
    tags: 'Pengumuman, Daftar Ulang, Administrasi',
    metaDescription: 'Informasi lengkap terkait jadwal dan syarat daftar ulang online semester genap bagi siswa kelas X dan XI.',
    metaKeywords: 'daftar ulang sekolah, pengumuman akademik, pendaftaran siswa, portal sekolah',
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Perubahan Jadwal Kegiatan Belajar Mengajar Selama Bulan Ramadhan',
    slug: 'perubahan-jadwal-belajar-selama-ramadhan',
    content: `<h2>Jam Belajar Dipersingkat</h2><p>Menyambut bulan suci Ramadhan, terdapat penyesuaian jam kegiatan belajar mengajar (KBM). Selama Ramadhan, sekolah akan dimulai pada pukul 07.30 WIB dan diakhiri pada pukul 13.00 WIB. Setiap jam pelajaran akan dikurangi 10 menit dari jadwal reguler.</p><h3>Kegiatan Kerohanian</h3><p>Sekolah juga mengadakan kegiatan pesantren kilat setiap hari Jumat untuk mendalami nilai-nilai keagamaan.</p>`,
    excerpt: 'Penyesuaian jam belajar mengajar di sekolah selama bulan Ramadhan dan info pesantren kilat.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1555146039-446782ffce1e?q=80&w=1000&auto=format&fit=crop',
    tags: 'Pengumuman, Jadwal, Ramadhan, Akademik',
    metaDescription: 'Pengumuman perubahan jam kegiatan belajar mengajar (KBM) dan jadwal pesantren kilat selama bulan suci Ramadhan.',
    metaKeywords: 'jadwal sekolah ramadhan, pengumuman jam belajar, pesantren kilat, jadwal KBM',
    createdAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Pengambilan Buku Laporan Hasil Belajar (Rapor) Semester Ganjil',
    slug: 'pengambilan-rapor-semester-ganjil',
    content: `<h2>Undangan Kepada Wali Murid</h2><p>Diberitahukan bahwa pembagian Buku Laporan Hasil Belajar (Rapor) Semester Ganjil akan diselenggarakan pada hari Sabtu, 20 Desember 2025 mulai pukul 08.00 hingga 11.30 WIB di ruang kelas masing-masing. Kehadiran orang tua/wali murid sangat diharapkan karena akan diadakan sesi konsultasi dengan wali kelas terkait perkembangan akademik siswa.</p>`,
    excerpt: 'Undangan bagi wali murid untuk pembagian rapor semester ganjil dan konsultasi guru.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1000&auto=format&fit=crop',
    tags: 'Pengumuman, Rapor, Akademik',
    metaDescription: 'Informasi pengambilan buku laporan hasil belajar (Rapor) semester ganjil bagi orang tua/wali murid.',
    metaKeywords: 'pembagian rapor, pengumuman pengambilan rapor, hasil belajar siswa, undangan wali murid',
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Larangan Membawa Kendaraan Bermotor Bagi Siswa Tanpa SIM',
    slug: 'larangan-membawa-kendaraan-bermotor',
    content: `<h2>Menjaga Keselamatan Bersama</h2><p>Sebagai bentuk kepedulian sekolah terhadap keselamatan siswa, pihak sekolah secara tegas mengingatkan bahwa <strong>siswa yang belum memiliki Surat Izin Mengemudi (SIM) dilarang keras membawa kendaraan bermotor ke lingkungan sekolah.</strong></p><h3>Sanksi Kedisiplinan</h3><p>Bekerja sama dengan kepolisian sektor setempat, sekolah akan melakukan razia rutin. Siswa yang melanggar akan dikenakan sanksi kedisiplinan dan orang tua akan dipanggil ke sekolah. Kami menghimbau siswa untuk menggunakan fasilitas transportasi umum atau diantar oleh wali.</p>`,
    excerpt: 'Teguran dan larangan keras bagi siswa untuk tidak membawa kendaraan bermotor jika belum memiliki SIM.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1000&auto=format&fit=crop',
    tags: 'Pengumuman, Peraturan Sekolah, Keselamatan',
    metaDescription: 'Peraturan tegas dari sekolah mengenai larangan membawa kendaraan bermotor bagi siswa yang belum mengantongi SIM C.',
    metaKeywords: 'larangan bawa motor, peraturan sekolah, kedisiplinan siswa, pengumuman tata tertib',
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

async function seed() {
  console.log("Menghapus data berita (posts) lama...");
  await client.execute("DELETE FROM posts;");
  
  console.log("Menyisipkan 15 data berita dengan 3 kategori berbeda...");
  
  const insertSql = "INSERT INTO posts (title, slug, content, excerpt, status, featured_image, tags, meta_description, meta_keywords, created_at, updated_at, author_id, view_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

  for (const post of articles) {
    await client.execute({
      sql: insertSql,
      args: [
        post.title,
        post.slug,
        post.content,
        post.excerpt,
        post.status,
        post.featuredImage,
        post.tags,
        post.metaDescription,
        post.metaKeywords,
        post.createdAt,
        post.createdAt, // updated_at same as created_at
        "admin",
        Math.floor(Math.random() * 500) + 50
      ]
    });
    console.log("- Inserted: " + post.title + " (Kategori: " + post.tags.split(',')[0] + ")");
  }
  
  console.log("Seeding 15 berita selesai! 🎉");
}

seed().catch(console.error).finally(() => process.exit(0));
