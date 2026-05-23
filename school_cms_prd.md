# Struktur Besar Aplikasi Admin CMS Sekolah

## Prinsip Desain
- **User Friendly:** Mudah dipahami operator TU, guru, atau admin awam.
- **Visual Clean:** Putih, icon jelas, font besar, jarak lega, warna status kontras.
- **Layout:** Sidebar kiri (permanen) + Topbar + Content Area.

## Rencana Halaman

### 1. Dashboard Utama
- **Atas:** Card statistik (Total Berita, Draft, Galeri, Pending).
- **Tengah:** List Aktivitas Terbaru (Admin logs).
- **Kanan:** Quick Action (+ Tambah Berita, + Upload Banner, + Buat Pengumuman).
- **Bawah:** Berita Populer.

### 2. UI Modul Berita
- **Daftar Berita:** Filter (Search, Kategori, Status, Tanggal) + Tabel (Thumbnail, Judul, Penulis, Status, Tanggal, Aksi).
- **Form Edit Berita:** 
    - Kolom Kiri: Judul, Slug, Rich Text Editor (Word-style), Upload Thumbnail.
    - Kolom Kanan: Pengaturan (Status, Kategori, Tag, Penulis, Jadwal, SEO, Tombol Publish).

### 3. Halaman Profil Sekolah
- Model section form (bukan tabel).
- Card-card terpisah untuk Sambutan, Visi Misi, Sejarah, Fasilitas.

### 4. Guru & Staff
- Table hybrid dengan foto.
- Form tambah: Foto (drag upload), Nama, NIP, Jabatan, Mapel, Deskripsi.

### 5. Galeri Foto
- Masonry gallery manager (Visual).
- Folder album: Wisuda, MPLS, dll.

### 6. Media Library
- File manager style.
- Folder kiri, grid gambar kanan.

### 7. Banner, Menu, & Pengaturan
- Banner: Drag & drop sorting.
- Menu: Visual tree builder.
- Pengaturan: Tabs untuk Logo, Favicon, Kontak, Sosmed.

## Fitur UX Wajib
- Autosave draft.
- Toast notifications.
- Confirm dialogs.
- Breadcrumbs.
- Loading indicators.