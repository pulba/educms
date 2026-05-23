import { createClient } from "@libsql/client";
import 'dotenv/config';

const client = createClient({
  url: process.env.TURSO_CONNECTION_URL || '',
  authToken: process.env.TURSO_AUTH_TOKEN || '',
});

const osisData = [
  {
    name: "Bima Arya Putra",
    position: "Ketua OSIS",
    photo: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400&h=533",
    description: "Berkomitmen untuk memimpin OSIS dengan integritas dan menginisiasi program-program kreatif yang membangun karakter siswa."
  },
  {
    name: "Nadia Larasati",
    position: "Wakil Ketua OSIS",
    photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400&h=533",
    description: "Mendukung ketua dalam pelaksanaan program kerja dan memastikan aspirasi seluruh siswa dapat tersalurkan dengan baik."
  },
  {
    name: "Rizky Firmansyah",
    position: "Sekretaris I",
    photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400&h=533",
    description: "Bertanggung jawab atas administrasi kegiatan, surat-menyurat, dan dokumentasi rapat pengurus OSIS."
  },
  {
    name: "Alya Putri",
    position: "Sekretaris II",
    photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=400&h=533",
    description: "Membantu Sekretaris I dalam pengelolaan arsip dan pencatatan notulensi setiap kegiatan organisasi."
  },
  {
    name: "Kevin Pratama",
    position: "Bendahara I",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400&h=533",
    description: "Mengelola keuangan OSIS dengan transparan dan bertanggung jawab atas penyusunan laporan keuangan kegiatan."
  },
  {
    name: "Siti Rahmawati",
    position: "Bendahara II",
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400&h=533",
    description: "Mendukung pengelolaan dana kegiatan dan membantu penggalangan dana kewirausahaan siswa."
  },
  {
    name: "Reza Mahendra",
    position: "Koord. Bidang Olahraga",
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400&h=533",
    description: "Menginisiasi pertandingan persahabatan, class meeting, dan mempromosikan gaya hidup sehat di kalangan siswa."
  },
  {
    name: "Dinda Kirana",
    position: "Koord. Bidang Kesenian",
    photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400&h=533",
    description: "Menyelenggarakan pentas seni, lomba kreativitas, dan mendukung pengembangan bakat seni siswa secara menyeluruh."
  }
];

async function seedOsis() {
  console.log("Menghapus data OSIS lama...");
  await client.execute("DELETE FROM osis_members;");
  
  console.log("Menyisipkan data pengurus OSIS baru...");
  for (const member of osisData) {
    await client.execute({
      sql: "INSERT INTO osis_members (name, position, photo, description) VALUES (?, ?, ?, ?)",
      args: [member.name, member.position, member.photo, member.description]
    });
    console.log(`- Inserted: ${member.name} (${member.position})`);
  }
  console.log("Seeding selesai!");
}

seedOsis().catch(console.error).finally(() => process.exit(0));
