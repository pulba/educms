import React, { useState, useEffect } from "react";
import { ChevronRight, ChevronLeft, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { MediaPickerDialog } from "./MediaPickerDialog";
import { TerminologyStudio } from "./TerminologyStudio";
import { BrandingStudio } from "./BrandingStudio";

// ─── Image Upload ───
function ImageUpload({ value, onChange, label }: { value: string; onChange: (url: string) => void; label: string }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold text-slate-700">{label}</Label>
      {value ? (
        <div className="space-y-2">
          <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center h-36">
            <img src={value} alt="Preview" className="max-h-full max-w-full object-contain p-2" />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" className="flex-1 font-bold rounded-xl" onClick={() => setPickerOpen(true)}>
              Ganti Gambar
            </Button>
            <Button type="button" variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50 font-bold rounded-xl" onClick={() => onChange("")}>
              Hapus
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="w-full border-2 border-dashed border-slate-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/30 transition-all block"
        >
          <p className="text-sm font-medium text-blue-600">Pilih Gambar</p>
          <p className="text-xs text-slate-400 mt-1">Dari Media Library atau upload baru</p>
        </button>
      )}
      <MediaPickerDialog open={pickerOpen} onOpenChange={setPickerOpen} onSelect={onChange} title={`Pilih ${label}`} />
    </div>
  );
}

// ─── Field Components ───
function TextField({ label, hint, value, onChange, placeholder, mono }: {
  label: string; hint?: string; value: string; onChange: (v: string) => void; placeholder?: string; mono?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-semibold text-slate-800">{label}</Label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`h-11 border-slate-200 focus:border-blue-500 focus:ring-blue-500/10 ${mono ? "font-mono text-xs" : ""}`}
      />
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

function TextAreaField({ label, hint, value, onChange, placeholder, rows, mono }: {
  label: string; hint?: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; mono?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-semibold text-slate-800">{label}</Label>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows || 3}
        className={`border-slate-200 focus:border-blue-500 ${mono ? "font-mono text-xs" : ""}`}
      />
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

// ─── Section Definitions ───
const SETTINGS_GROUPS = [
  {
    items: [
      { id: "identity", title: "Identitas Sekolah", description: "Nama, logo, favicon, dan informasi dasar sekolah", icon: "school" },
      { id: "principal", title: "Kepala Sekolah", description: "Informasi, foto, dan sambutan kepala sekolah", icon: "person" },
      { id: "academic", title: "Visi, Misi & Sejarah", description: "Narasi akademik dan sejarah perjalanan sekolah", icon: "history_edu" },
      { id: "contact", title: "Kontak & Sosial Media", description: "Alamat, telepon, email, dan tautan media sosial", icon: "share" },
      { id: "appearance", title: "Tampilan & Branding", description: "Warna tema, hero profil, dan konfigurasi visual", icon: "palette" },
      { id: "terminology", title: "Kamus Terminologi", description: "Atur istilah sistem (contoh: PPDB vs SPMB)", icon: "translate" },
    ],
  },
];

const VALID_SECTIONS = SETTINGS_GROUPS.flatMap(g => g.items.map(i => i.id));

function getSectionTitle(id: string) {
  for (const g of SETTINGS_GROUPS) {
    for (const i of g.items) {
      if (i.id === id) return i.title;
    }
  }
  return "Pengaturan";
}

// ─── Main Component ───
interface SettingsHubProps {
  userRole?: string;
}

export function SettingsHub({ userRole = "viewer" }: SettingsHubProps) {
  const [activeSection, setActiveSection] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "");
      return VALID_SECTIONS.includes(hash) ? hash : null;
    }
    return null;
  });

  const [data, setData] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      setActiveSection(VALID_SECTIONS.includes(hash) ? hash : null);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    fetch("/api/profile")
      .then(res => res.json())
      .then(d => setData(d || {}))
      .catch(() => toast.error("Gagal memuat pengaturan"))
      .finally(() => setIsLoading(false));
  }, []);

  const navigateTo = (sectionId: string | null) => {
    if (sectionId) {
      window.location.hash = sectionId;
    } else {
      history.pushState(null, "", window.location.pathname);
    }
    setActiveSection(sectionId);
    window.scrollTo(0, 0);
  };

  const updateField = (key: string, value: any) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      toast.success("Pengaturan berhasil disimpan!");
    } catch {
      toast.error("Gagal menyimpan pengaturan");
    } finally {
      setIsSaving(false);
    }
  };

  // Loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-slate-300" />
      </div>
    );
  }

  // ─── Detail View ───
  if (activeSection) {
    const sectionTitle = getSectionTitle(activeSection);

    return (
      <div className="w-full mx-auto pb-12 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigateTo(null)}
              className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <h1 className="text-xl font-bold text-slate-900">{sectionTitle}</h1>
          </div>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-5 h-10 rounded-lg text-sm gap-2"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan
          </Button>
        </div>

        {/* Form Content */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 sm:p-8 space-y-8">
            {activeSection === "identity" && <IdentityForm data={data} updateField={updateField} />}
            {activeSection === "contact" && <ContactForm data={data} updateField={updateField} />}
            {activeSection === "principal" && <PrincipalForm data={data} updateField={updateField} />}
            {activeSection === "academic" && <AcademicForm data={data} updateField={updateField} />}
            {activeSection === "appearance" && <AppearanceForm data={data} updateField={updateField} />}
            {activeSection === "terminology" && <TerminologyStudio data={data} updateField={updateField} />}
          </div>
        </div>
      </div>
    );
  }

  // ─── Hub Index View ───
  return (
    <div className="w-full mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pengaturan</h1>
        <p className="text-slate-500 text-sm mt-1">Kelola konfigurasi dan preferensi website sekolah.</p>
      </div>

      <div className="space-y-8">
        {SETTINGS_GROUPS.map((group, gi) => (
          <div key={gi}>
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {group.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className="w-full flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors text-left group"
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 group-hover:bg-blue-50 transition-colors">
                    <span className="material-symbols-outlined text-xl text-slate-500 group-hover:text-blue-600 transition-colors">
                      {item.icon}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 transition-colors">{item.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{item.description}</p>
                  </div>
                  <ChevronRight size={18} className="text-slate-300 group-hover:text-slate-500 shrink-0 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// Section Forms
// ═══════════════════════════════════════════

function IdentityForm({ data, updateField }: { data: Record<string, any>; updateField: (k: string, v: any) => void }) {
  return (
    <>
      <div>
        <h2 className="text-lg font-bold text-slate-900">Informasi Dasar</h2>
        <p className="text-sm text-slate-500 mt-1">Nama sekolah, deskripsi, dan identitas legal.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <TextField label="Nama Sekolah" value={data.schoolName || ""} onChange={(v) => updateField("schoolName", v)} placeholder="SMA Negeri 1 Jakarta" />
        <TextField label="Tahun Berdiri" value={data.foundedYear || ""} onChange={(v) => updateField("foundedYear", v)} placeholder="1960" />
      </div>

      <TextAreaField label="Deskripsi Singkat (Moto)" value={data.shortDescription || ""} onChange={(v) => updateField("shortDescription", v)} placeholder="Masukkan moto atau deskripsi singkat sekolah..." />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <TextField label="NPSN" value={data.npsn || ""} onChange={(v) => updateField("npsn", v)} />
        <TextField label="Akreditasi" value={data.accreditation || ""} onChange={(v) => updateField("accreditation", v)} />
        <TextField label="Kurikulum" value={data.curriculum || ""} onChange={(v) => updateField("curriculum", v)} />
      </div>

      <div className="flex items-center space-x-2 pt-4 border-t border-slate-100">
        <Switch
          id="enable-majors"
          checked={data.enableMajors !== undefined ? data.enableMajors : true}
          onCheckedChange={(c) => updateField("enableMajors", c)}
        />
        <Label htmlFor="enable-majors" className="font-semibold text-slate-800 cursor-pointer">
          Aktifkan Fitur Jurusan
        </Label>
      </div>

      <hr className="border-slate-100" />

      <div>
        <h2 className="text-lg font-bold text-slate-900">Logo & Favicon</h2>
        <p className="text-sm text-slate-500 mt-1">Gambar identitas yang ditampilkan di website.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <ImageUpload label="Logo Utama" value={data.schoolLogo || ""} onChange={(url) => updateField("schoolLogo", url)} />
        <ImageUpload label="Favicon (Icon Browser)" value={data.schoolFavicon || ""} onChange={(url) => updateField("schoolFavicon", url)} />
      </div>
    </>
  );
}

function ContactForm({ data, updateField }: { data: Record<string, any>; updateField: (k: string, v: any) => void }) {
  const socialFields = [
    { key: "socialFacebook", label: "Facebook", hint: "URL halaman Facebook sekolah", placeholder: "https://facebook.com/..." },
    { key: "socialInstagram", label: "Instagram", hint: "URL profil Instagram sekolah", placeholder: "https://instagram.com/..." },
    { key: "socialYoutube", label: "YouTube", hint: "URL channel YouTube sekolah", placeholder: "https://youtube.com/@..." },
    { key: "socialTiktok", label: "TikTok", hint: "URL profil TikTok sekolah", placeholder: "https://tiktok.com/@..." },
    { key: "socialTwitter", label: "X / Twitter", hint: "URL profil X/Twitter sekolah", placeholder: "https://x.com/..." },
    { key: "socialWhatsapp", label: "WhatsApp", hint: "Nomor WhatsApp sekolah (format 628xxx)", placeholder: "628xxxxxxxxxx" },
    { key: "socialTelegram", label: "Telegram", hint: "URL grup Telegram sekolah", placeholder: "https://t.me/..." },
  ];

  return (
    <>
      <div>
        <h2 className="text-lg font-bold text-slate-900">Kontak & Alamat</h2>
        <p className="text-sm text-slate-500 mt-1">Informasi kontak resmi dan lokasi sekolah.</p>
      </div>

      <TextAreaField label="Alamat Lengkap" value={data.address || ""} onChange={(v) => updateField("address", v)} placeholder="Jl. Contoh No. 123..." />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <TextField label="Telepon" value={data.phone || ""} onChange={(v) => updateField("phone", v)} placeholder="(021) 123-4567" />
        <TextField label="Email Resmi" value={data.email || ""} onChange={(v) => updateField("email", v)} placeholder="info@sekolah.sch.id" />
      </div>

      <TextField label="Google Maps Embed URL" value={data.googleMapsEmbedUrl || ""} onChange={(v) => updateField("googleMapsEmbedUrl", v)} placeholder="https://google.com/maps/embed?..." mono hint="URL embed dari Google Maps untuk menampilkan peta lokasi." />

      <hr className="border-slate-100" />

      <div>
        <h2 className="text-lg font-bold text-slate-900">Sosial Media</h2>
        <p className="text-sm text-slate-500 mt-1">Tautan ke akun media sosial resmi sekolah.</p>
      </div>

      <div className="space-y-6">
        {socialFields.map((f) => (
          <TextField key={f.key} label={f.label} hint={f.hint} value={data[f.key] || ""} onChange={(v) => updateField(f.key, v)} placeholder={f.placeholder} />
        ))}
      </div>
    </>
  );
}

function PrincipalForm({ data, updateField }: { data: Record<string, any>; updateField: (k: string, v: any) => void }) {
  return (
    <>
      <div>
        <h2 className="text-lg font-bold text-slate-900">Informasi Kepala Sekolah</h2>
        <p className="text-sm text-slate-500 mt-1">Data kepala sekolah yang ditampilkan di halaman profil.</p>
      </div>

      <TextField label="Nama Lengkap" value={data.principalName || ""} onChange={(v) => updateField("principalName", v)} placeholder="Dr. H. Nama Lengkap, M.Pd" />
      <TextField label="Label Jabatan" value={data.principalSignature || ""} onChange={(v) => updateField("principalSignature", v)} placeholder="Kepala Sekolah" />

      <TextAreaField label="Kutipan Singkat (Quote)" value={data.principalQuote || ""} onChange={(v) => updateField("principalQuote", v)} placeholder="Masukkan kutipan inspiratif dari kepala sekolah..." />

      <ImageUpload label="Foto Kepala Sekolah" value={data.principalImage || ""} onChange={(url) => updateField("principalImage", url)} />

      <hr className="border-slate-100" />

      <TextAreaField
        label="Sambutan Lengkap"
        hint='Masukkan dalam format JSON Array: ["Paragraf 1", "Paragraf 2", ...]'
        value={data.principalMessage || ""}
        onChange={(v) => updateField("principalMessage", v)}
        placeholder='["Paragraf 1", "Paragraf 2"]'
        rows={6}
        mono
      />
    </>
  );
}

function AcademicForm({ data, updateField }: { data: Record<string, any>; updateField: (k: string, v: any) => void }) {
  return (
    <>
      <div>
        <h2 className="text-lg font-bold text-slate-900">Visi & Misi</h2>
        <p className="text-sm text-slate-500 mt-1">Visi dan misi sekolah yang ditampilkan di halaman profil.</p>
      </div>

      <TextAreaField label="Visi Utama" value={data.visionText || ""} onChange={(v) => updateField("visionText", v)} placeholder="Masukkan visi sekolah..." rows={4} />

      <TextAreaField
        label="Misi"
        hint='Masukkan dalam format JSON Array: ["Misi 1", "Misi 2", ...]'
        value={data.missionItems || ""}
        onChange={(v) => updateField("missionItems", v)}
        placeholder='["Misi 1", "Misi 2"]'
        rows={5}
        mono
      />

      <hr className="border-slate-100" />

      <div>
        <h2 className="text-lg font-bold text-slate-900">Sejarah Sekolah</h2>
        <p className="text-sm text-slate-500 mt-1">Narasi sejarah perjalanan sekolah.</p>
      </div>

      <TextAreaField label="Narasi Sejarah" value={data.historyText || ""} onChange={(v) => updateField("historyText", v)} placeholder="Tuliskan sejarah perjalanan sekolah..." rows={8} />
      <ImageUpload label="Foto Sejarah Utama" value={data.historyImage || ""} onChange={(url) => updateField("historyImage", url)} />
    </>
  );
}

function AppearanceForm({ data, updateField }: { data: Record<string, any>; updateField: (k: string, v: any) => void }) {
  return (
    <>
      <div>
        <h2 className="text-lg font-bold text-slate-900">Hero Halaman Profil</h2>
        <p className="text-sm text-slate-500 mt-1">Pengaturan hero banner di halaman profil sekolah.</p>
      </div>

      <TextField label="Judul Hero" value={data.profileHeroTitle || ""} onChange={(v) => updateField("profileHeroTitle", v)} />
      <TextAreaField label="Subjudul Hero" value={data.profileHeroSubtitle || ""} onChange={(v) => updateField("profileHeroSubtitle", v)} rows={2} />
      <ImageUpload label="Gambar Background Hero" value={data.profileHeroImage || ""} onChange={(url) => updateField("profileHeroImage", url)} />

      <hr className="border-slate-100" />

      <div>
        <h2 className="text-lg font-bold text-slate-900">Warna Tema</h2>
        <p className="text-sm text-slate-500 mt-1">Pilih preset atau kustomisasi warna website publik.</p>
      </div>

      <BrandingStudio data={data} updateField={updateField} />
    </>
  );
}
