# Project Summary: School CMS Dashboard

Admin dashboard untuk pengelolaan konten website sekolah.

## 1. Tentang Project
Sistem manajemen konten (CMS) khusus sekolah untuk mengelola:
- Berita & Pengumuman.
- Profil Sekolah (Visi, Misi, Sejarah).
- Data Guru & Staff.
- Galeri Foto & Media Library.
- Banner & Pengaturan Website.

## 2. Tech Stack
- **Core:** [Astro 5](https://astro.build/) (Hybrid Rendering).
- **UI:** React 19, Tailwind CSS, Radix UI, Lucide Icons.
- **State & Data:** TanStack Query (React Query), React Hook Form, Zod (Validation).
- **Database:** Drizzle ORM, LibSQL (SQLite/Cloudflare D1).
- **Editor:** Tiptap (Rich Text Editor).
- **Auth:** Jose (JWT), Middleware based.
- **Infrastructure:** Cloudflare Pages, Wrangler, Upstash (Redis/Ratelimit), Cloudinary/Firebase (Media).

## 3. Struktur Folder
```text
dashboard/
├── drizzle/            # Migrasi database
├── public/             # Asset statis (logo, favicon)
├── src/
│   ├── components/     # UI Components (React & Astro)
│   ├── db/             # Schema database & konfigurasi Drizzle
│   ├── hooks/          # Custom React hooks
│   ├── layouts/        # Template layout halaman
│   ├── lib/            # Utility functions & API clients
│   ├── pages/          # Routing (File-based routing Astro)
│   ├── styles/         # Global CSS & Tailwind config
│   └── middleware.ts   # Auth check & request interceptor
├── scripts/            # Utility scripts (migration, seeding)
└── wrangler.toml       # Konfigurasi Cloudflare
```

## 4. Penjelasan File Kunci
- `src/pages/`: Berisi halaman `.astro` dan endpoint API.
- `src/db/schema.ts`: Definisi tabel database (Berita, Guru, User, dll).
- `src/middleware.ts`: Menangani proteksi route (cek login/JWT).
- `astro.config.mjs`: Konfigurasi utama Astro & integrasi (React, Tailwind, Cloudflare).
- `drizzle.config.ts`: Konfigurasi ORM untuk sinkronisasi database.

## 5. Aliran Data
1. **Request:** User akses halaman -> `middleware.ts` cek auth.
2. **View:** Astro render layout & komponen React di `src/pages`.
3. **Interaksi:** Komponen React (Client-side) kirim data via `fetch` ke API endpoints di `src/pages/api/`.
4. **Processing:** API endpoint validasi data (Zod) -> eksekusi query via **Drizzle ORM**.
5. **Persistence:** Data disimpan di **LibSQL/Cloudflare D1**.
6. **Response:** Data dikirim balik ke UI -> TanStack Query update state -> UI re-render.
