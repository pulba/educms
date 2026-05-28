import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

const seoPosts = [
  {
    title: 'Prestasi Gemilang: Tim Robotik Sekolah Menangkan Juara 1 Tingkat Nasional',
    slug: 'prestasi-gemilang-tim-robotik-juara-1-tingkat-nasional',
    content: "<h2>Kebanggaan bagi Seluruh Warga Sekolah</h2><p>Tim Robotik kebanggaan sekolah kita kembali menorehkan prestasi gemilang di tingkat nasional. Pada kompetisi <strong>Indonesian Youth Robotics Competition 2026</strong> yang diselenggarakan pada akhir pekan lalu, tim yang terdiri dari 5 siswa berbakat berhasil meraih Juara 1 mengalahkan puluhan sekolah unggulan lainnya dari seluruh penjuru Nusantara.</p><h3>Persiapan Panjang Berbuah Manis</h3><p>Kemenangan ini bukanlah sesuatu yang instan. Selama 6 bulan terakhir, di bawah bimbingan Bapak Budi Susanto, tim telah melakukan riset intensif, merakit komponen, hingga melakukan uji coba ratusan kali. Robot ciptaan mereka yang diberi nama \"EcoBot-26\" didesain khusus untuk membantu pengelolaan sampah anorganik secara otomatis, sebuah inovasi yang selaras dengan nilai-nilai kepedulian lingkungan.</p><h3>Harapan Kedepan</h3><p>Kami berharap prestasi ini menjadi motivasi bagi siswa-siswi lainnya untuk terus berinovasi dan tidak takut bermimpi besar. Sekolah akan terus memberikan dukungan penuh melalui penyediaan fasilitas laboratorium yang memadai dan program ekstrakurikuler yang berkualitas.</p><p>Mari kita beri ucapan selamat yang paling meriah untuk Tim Robotik kita! Maju terus pendidikan Indonesia!</p>",
    excerpt: 'Tim Robotik sekolah berhasil meraih Juara 1 di kompetisi Indonesian Youth Robotics Competition 2026 dengan inovasi robot pengelola sampah.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?q=80&w=1000&auto=format&fit=crop',
    tags: 'Prestasi, Robotik, Ekstrakurikuler, Teknologi, Berita Utama',
    metaDescription: 'Tim Robotik sekolah sukses raih Juara 1 di tingkat nasional dengan inovasi EcoBot-26. Baca selengkapnya kisah inspiratif mereka di sini.',
    metaKeywords: 'prestasi sekolah, tim robotik, juara nasional, ekstrakurikuler, inovasi siswa, ecobot',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Informasi Lengkap Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027',
    slug: 'informasi-lengkap-ppdb-2026-2027',
    content: "<h2>Pendaftaran PPDB Segera Dibuka!</h2><p>Bagi para orang tua dan calon siswa yang sedang menantikan informasi terkait <strong>Penerimaan Peserta Didik Baru (PPDB)</strong>, kami dengan bangga mengumumkan bahwa pendaftaran untuk tahun ajaran 2026/2027 akan resmi dibuka bulan depan. Mari bergabung menjadi bagian dari komunitas belajar yang inovatif, berkarakter, dan berprestasi.</p><h3>Jalur Pendaftaran yang Tersedia</h3><ul><li><strong>Jalur Prestasi:</strong> Diperuntukkan bagi siswa yang memiliki prestasi akademik maupun non-akademik di tingkat kota, provinsi, hingga nasional.</li><li><strong>Jalur Zonasi:</strong> Memprioritaskan calon siswa yang berdomisili di sekitar lingkungan sekolah untuk mendukung pemerataan pendidikan.</li><li><strong>Jalur Afirmasi:</strong> Memberikan kesempatan bagi siswa dari keluarga ekonomi kurang mampu yang terdaftar dalam program pemerintah.</li><li><strong>Jalur Pindah Tugas Orang Tua:</strong> Dikhususkan bagi calon siswa yang orang tuanya mengalami perpindahan tugas kerja.</li></ul><h3>Persyaratan Umum</h3><p>Berikut adalah beberapa dokumen persyaratan yang harus disiapkan secara digital:</p><ol><li>Scan Kartu Keluarga (KK) terbaru.</li><li>Scan Akta Kelahiran.</li><li>Surat Keterangan Lulus dari sekolah asal (jika sudah ada).</li><li>Sertifikat prestasi (khusus jalur prestasi).</li></ol><h3>Jadwal Penting</h3><p>Pendaftaran online akan dimulai pada <strong>15 Juni 2026</strong>. Pastikan Anda terus memantau website dan media sosial resmi kami agar tidak tertinggal informasi terbaru mengenai tahapan seleksi.</p>",
    excerpt: 'Pendaftaran PPDB Tahun Ajaran 2026/2027 segera dibuka. Ketahui jalur pendaftaran, persyaratan, dan jadwal lengkapnya.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1000&auto=format&fit=crop',
    tags: 'PPDB, Informasi, Pengumuman, Pendaftaran',
    metaDescription: 'Panduan lengkap Pendaftaran PPDB 2026/2027. Cek syarat, jalur zonasi & prestasi, serta jadwal pendaftaran siswa baru secara online.',
    metaKeywords: 'ppdb 2026, penerimaan siswa baru, daftar sekolah, jalur prestasi, jalur zonasi, informasi pendaftaran',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Meningkatkan Kesadaran Lingkungan Melalui Program Sekolah Hijau',
    slug: 'meningkatkan-kesadaran-lingkungan-program-sekolah-hijau',
    content: "<h2>Komitmen Menuju Lingkungan Asri</h2><p>Perubahan iklim dan masalah sampah menjadi isu global yang tidak bisa diabaikan. Merespons tantangan tersebut, sekolah kami meluncurkan <strong>Program Sekolah Hijau (Green School Program)</strong> yang bertujuan untuk membentuk karakter siswa yang peduli, berbudaya, dan mencintai lingkungan sekitar.</p><h3>Kegiatan Utama Program</h3><p>Program ini mencakup beberapa kegiatan rutin yang wajib diikuti oleh seluruh warga sekolah:</p><ul><li><strong>Jumat Bersih & Hijau:</strong> Rutinitas membersihkan area sekolah dan menanam pohon setiap Jumat pagi.</li><li><strong>Bank Sampah Siswa:</strong> Mendorong siswa untuk memilah sampah dari rumah dan menyetorkannya ke bank sampah sekolah untuk didaur ulang.</li><li><strong>Pengurangan Plastik Sekali Pakai:</strong> Kampanye wajib membawa tumbler dan kotak bekal sendiri ke kantin.</li></ul><h3>Manfaat Edukatif</h3><p>Melalui program ini, siswa tidak hanya belajar mengenai teori pelestarian lingkungan di dalam kelas, tetapi juga mempraktikkannya secara nyata. Kami percaya bahwa kebiasaan kecil seperti membuang sampah pada tempatnya dan merawat tanaman akan menumbuhkan rasa tanggung jawab yang besar ketika mereka terjun ke masyarakat.</p><p>Mari kita bersama-sama mewujudkan bumi yang lebih hijau, dimulai dari halaman sekolah kita!</p>",
    excerpt: 'Peluncuran Program Sekolah Hijau untuk menumbuhkan karakter siswa yang peduli lingkungan melalui Jumat Bersih dan Bank Sampah.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=1000&auto=format&fit=crop',
    tags: 'Lingkungan, Program Sekolah, Karakter Siswa, Go Green',
    metaDescription: 'Kenali lebih dekat Program Sekolah Hijau yang mendidik siswa untuk cinta lingkungan dengan bank sampah dan kampanye anti plastik.',
    metaKeywords: 'sekolah hijau, green school, pendidikan lingkungan, bank sampah, peduli bumi, karakter siswa',
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Sukses Menggelar Pameran Seni dan Budaya Karya Siswa 2026',
    slug: 'sukses-menggelar-pameran-seni-dan-budaya-siswa-2026',
    content: "<h2>Ajang Apresiasi Kreativitas</h2><p>Pekan lalu, halaman dan aula utama sekolah disulap menjadi sebuah galeri seni yang megah dalam rangka <strong>Pameran Seni dan Budaya Tahunan 2026</strong>. Acara ini merupakan puncak dari pembelajaran mata pelajaran Seni Budaya dan Prakarya (SBdP), di mana ratusan karya terbaik siswa dipamerkan secara terbuka untuk publik.</p><h3>Beragam Karya Memukau</h3><p>Para pengunjung yang terdiri dari orang tua siswa, komite sekolah, hingga masyarakat umum disuguhkan dengan berbagai mahakarya. Mulai dari lukisan kanvas, patung dari bahan daur ulang, fotografi, hingga pentas tari tradisional dan musik kontemporer di panggung utama.</p><p>Salah satu karya yang paling menyita perhatian adalah instalasi seni bertajuk <em>\"Harmoni dalam Kebinekaan\"</em> karya kelas XII yang menggabungkan elemen batik nusantara dengan pencahayaan modern.</p><h3>Membangun Kepercayaan Diri</h3><p>Pameran ini tidak sekadar menjadi ajang pamer, namun lebih pada wadah edukasi untuk menghargai proses kreatif. Dengan menampilkan karyanya di depan umum, para siswa belajar untuk membangun kepercayaan diri, menerima apresiasi, sekaligus kritik yang membangun.</p><p>Terima kasih kepada seluruh pihak yang telah menyukseskan acara ini. Sampai jumpa di pameran seni tahun depan yang pastinya akan lebih spektakuler!</p>",
    excerpt: 'Ratusan karya seni memukau hasil kreativitas siswa dipamerkan dalam ajang Pameran Seni dan Budaya Tahunan 2026.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?q=80&w=1000&auto=format&fit=crop',
    tags: 'Seni, Budaya, Pameran, Acara Sekolah, Kreativitas',
    metaDescription: 'Liputan lengkap kesuksesan Pameran Seni dan Budaya Siswa 2026. Menampilkan lukisan, karya daur ulang, hingga pentas tari memukau.',
    metaKeywords: 'pameran seni sekolah, acara budaya siswa, kreativitas anak, pentas seni, karya seni daur ulang',
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Pelatihan Literasi Digital Bagi Guru: Menyongsong Era Pendidikan 5.0',
    slug: 'pelatihan-literasi-digital-bagi-guru-pendidikan-5-0',
    content: "<h2>Meningkatkan Kompetensi Pendidik</h2><p>Dalam rangka menyongsong era pendidikan modern, sekolah kembali mengadakan kegiatan <strong>Pelatihan Literasi Digital untuk Guru</strong>. Kegiatan yang berlangsung selama tiga hari ini bertujuan untuk membekali tenaga pendidik dengan kemampuan memanfaatkan berbagai platform pembelajaran digital terkini yang interaktif dan inovatif.</p><h3>Fokus Materi Pelatihan</h3><p>Materi yang disampaikan dalam pelatihan sangat komprehensif, mencakup:</p><ul><li>Pemanfaatan Artificial Intelligence (AI) secara etis dalam penyusunan modul ajar.</li><li>Desain media pembelajaran interaktif menggunakan Canva for Education.</li><li>Manajemen kelas virtual dan asesmen digital yang efektif.</li><li>Keamanan siber dasar untuk melindungi data pribadi dan siswa.</li></ul><h3>Transformasi Metode Belajar</h3><p>Kepala Sekolah dalam sambutannya menekankan bahwa teknologi tidak akan pernah menggantikan peran guru, namun guru yang menggunakan teknologi akan menggantikan mereka yang tidak. Harapannya, hasil dari pelatihan ini dapat segera diimplementasikan di ruang-ruang kelas, sehingga proses belajar mengajar menjadi lebih relevan dan menyenangkan bagi Generasi Z.</p><p>Terus berinovasi, Bapak/Ibu Guru hebat!</p>",
    excerpt: 'Sekolah adakan Pelatihan Literasi Digital bagi seluruh tenaga pendidik guna mengoptimalkan pemanfaatan teknologi dalam pembelajaran.',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1000&auto=format&fit=crop',
    tags: 'Guru, Pelatihan, Literasi Digital, Teknologi, Pendidikan',
    metaDescription: 'Meningkatkan kualitas guru melalui Pelatihan Literasi Digital untuk menyongsong era Pendidikan 5.0 dengan pemanfaatan AI dan media interaktif.',
    metaKeywords: 'pelatihan guru, literasi digital, pendidikan 5.0, inovasi pembelajaran, ai untuk guru',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

async function seed() {
  console.log("Menghapus data berita (posts) lama...");
  await client.execute("DELETE FROM posts;");
  
  console.log("Menyisipkan data berita (posts) baru yang SEO-friendly...");
  
  const insertSql = "INSERT INTO posts (title, slug, content, excerpt, status, featured_image, tags, meta_description, meta_keywords, created_at, updated_at, author_id, view_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

  for (const post of seoPosts) {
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
        post.updatedAt,
        "admin", // default author
        Math.floor(Math.random() * 500) + 50 // random views
      ]
    });
    console.log("- Inserted: " + post.title);
  }
  
  console.log("Seeding berita selesai! 🎉");
}

seed().catch(console.error).finally(() => process.exit(0));
