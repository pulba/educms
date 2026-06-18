import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  ImageIcon,
  Search,
  Users,
  Activity,
  CheckCircle2,
} from "lucide-react";
import { MediaPickerDialog } from "./MediaPickerDialog";
import { toast } from "sonner";
import { StatCardsSkeleton, TableSkeleton } from "./AdminSkeletons";

interface Extracurricular {
  id: number;
  name: string;
  slug: string;
  category: string | null;
  shortDescription: string | null;
  description: string | null;
  coachName: string | null;
  contactPerson: string | null;
  contactWhatsapp: string | null;
  schedule: string | null;
  imageUrl: string | null;
  achievementsCount: number | null;
  achievementsList: string | null;
  isActive: boolean;
  sortOrder: number | null;
  createdAt: string | null;
  updatedAt: string | null;
}

const emptyForm: Omit<Extracurricular, "id" | "createdAt" | "updatedAt"> = {
  name: "",
  slug: "",
  category: "Umum",
  shortDescription: "",
  description: "",
  coachName: "",
  contactPerson: "",
  contactWhatsapp: "",
  schedule: "",
  imageUrl: "",
  achievementsCount: 0,
  achievementsList: "",
  isActive: true,
  sortOrder: 0,
};

export function ExtracurricularManager({ userRole = "viewer" }: { userRole?: string }) {
  const canEdit = userRole === "admin" || userRole === "editor";
  const [extracurriculars, setExtracurriculars] = useState<Extracurricular[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Dialog states
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  // Delete states
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchExtracurriculars = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await fetch("/api/extracurriculars");
      const data = await res.json();
      setExtracurriculars(data);
    } catch {
      toast.error("Gagal memuat data ekstrakurikuler");
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExtracurriculars();
  }, []);

  const generateSlug = (text: string) => {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setForm(prev => ({
      ...prev,
      name: val,
      slug: !editingId ? generateSlug(val) : prev.slug // auto generate slug only on create
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEditForm = (item: Extracurricular) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      slug: item.slug,
      category: item.category || "Umum",
      shortDescription: item.shortDescription || "",
      description: item.description || "",
      coachName: item.coachName || "",
      contactPerson: item.contactPerson || "",
      contactWhatsapp: item.contactWhatsapp || "",
      schedule: item.schedule || "",
      imageUrl: item.imageUrl || "",
      achievementsCount: item.achievementsCount || 0,
      achievementsList: item.achievementsList || "",
      isActive: item.isActive,
      sortOrder: item.sortOrder || 0,
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("Nama dan Slug wajib diisi");
      return;
    }

    setIsSaving(true);
    try {
      const url = editingId ? `/api/extracurriculars/${editingId}` : "/api/extracurriculars";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Gagal menyimpan");
      }

      toast.success(
        editingId
          ? "Data ekskul berhasil diperbarui"
          : "Ekskul baru berhasil ditambahkan"
      );
      setFormOpen(false);
      fetchExtracurriculars();
    } catch (err: any) {
      toast.error(err.message || "Gagal menyimpan data");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/extracurriculars/${deleteId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Data ekskul berhasil dihapus");
        fetchExtracurriculars();
      } else {
        toast.error("Gagal menghapus data");
      }
    } catch {
      toast.error("Gagal menghapus data");
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  const toggleActiveStatus = async (item: Extracurricular, checked: boolean) => {
    // Optimistic Update
    setExtracurriculars((prev) =>
      prev.map((e) => (e.id === item.id ? { ...e, isActive: checked } : e))
    );

    try {
      const res = await fetch(`/api/extracurriculars/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...item, isActive: checked }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Status ${item.name} diperbarui`);
      fetchExtracurriculars(true);
    } catch {
      // Revert if request fails
      setExtracurriculars((prev) =>
        prev.map((e) => (e.id === item.id ? { ...e, isActive: !checked } : e))
      );
      toast.error("Gagal memperbarui status");
    }
  };

  const categoriesList = useMemo(() => {
    const cats = new Set(extracurriculars.map(e => e.category).filter(Boolean));
    return ["Umum", "Olahraga", "Akademik", "Kesenian", "Organisasi", "Teknologi", "Keagamaan", ...Array.from(cats)];
  }, [extracurriculars]);

  // Unique categories for the dropdown without duplicates
  const uniqueCategories = Array.from(new Set(categoriesList));

  const stats = useMemo(() => {
    const total = extracurriculars.length;
    const active = extracurriculars.filter(s => s.isActive).length;
    return { total, active };
  }, [extracurriculars]);

  const filteredItems = extracurriculars.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "all" || s.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 p-6 lg:p-8 bg-slate-50/30 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Ekstrakurikuler</h2>
          <p className="text-slate-500 font-medium">Kelola daftar dan profil ekstrakurikuler sekolah.</p>
        </div>
        {canEdit && (
        <Button onClick={openAddForm} className="bg-blue-700 hover:bg-blue-800 shadow-md transition-all h-11 px-6 rounded-xl gap-2 font-semibold">
          <Plus className="h-5 w-5" />
          Tambah Ekskul
        </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-8 animate-in fade-in duration-500">
          <StatCardsSkeleton />
          <TableSkeleton rows={6} cols={5} />
        </div>
      ) : (
      <>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-sm flex items-center gap-4 transition-all hover:shadow-md">
          <div className="w-12 h-12 bg-blue-50 text-blue-700 flex items-center justify-center rounded-xl">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Ekskul</p>
            <p className="text-2xl font-black text-slate-900">{stats.total}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-sm flex items-center gap-4 transition-all hover:shadow-md">
          <div className="w-12 h-12 bg-green-50 text-green-600 flex items-center justify-center rounded-xl">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Aktif</p>
            <p className="text-2xl font-black text-slate-900">{stats.active}</p>
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl border border-slate-300 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/30">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Cari nama ekskul..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-10 bg-white border-slate-300 rounded-xl text-sm focus:ring-blue-500"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px] bg-white h-10 rounded-xl">
                <SelectValue placeholder="Filter Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                {uniqueCategories.map(cat => (
                  <SelectItem key={cat} value={cat as string}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className="w-full overflow-x-auto">
          <Table style={{ minWidth: "900px" }}>
            <TableHeader>
              <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-slate-500">Info Utama</TableHead>
                <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-slate-500">Kategori</TableHead>
                <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-slate-500">Pembina / Kontak</TableHead>
                <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-slate-500">Status</TableHead>
                <TableHead className="px-6 py-4 text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-400 font-medium">
                    {search ? "Data tidak ditemukan." : "Belum ada data."}
                  </TableCell>
                </TableRow>
              ) : (
                filteredItems.map((item) => (
                  <TableRow key={item.id} className="hover:bg-blue-50/30 transition-colors group">
                    <TableCell className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-12 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <Activity className="h-6 w-6 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{item.name}</p>
                          <p className="text-xs text-slate-400 font-medium line-clamp-1 max-w-[250px]">{item.shortDescription || "—"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-5">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700">
                        {item.category || "Umum"}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-5">
                      <p className="text-sm font-bold text-slate-600">{item.coachName || "—"}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                        {item.contactPerson ? `${item.contactPerson} (${item.contactWhatsapp})` : "Tanpa Kontak"}
                      </p>
                    </TableCell>
                    <TableCell className="px-6 py-5">
                      <Switch 
                        checked={item.isActive} 
                        onCheckedChange={(checked) => toggleActiveStatus(item, checked)}
                        disabled={!canEdit}
                      />
                    </TableCell>
                    <TableCell className="px-6 py-5 text-right">
                      {canEdit && (
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-9 w-9 text-slate-400 hover:text-blue-700 hover:bg-blue-50 rounded-xl"
                          onClick={() => openEditForm(item)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-9 w-9 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl"
                          onClick={() => setDeleteId(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      </>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-[700px] rounded-[2rem] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {editingId ? "Edit Ekstrakurikuler" : "Tambah Ekskul Baru"}
            </DialogTitle>
            <DialogDescription className="font-medium text-slate-500">
              Lengkapi profil kegiatan ekstrakurikuler.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-6 py-4">
            {/* Photo Section */}
            <div className="col-span-2 flex items-center gap-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="w-32 h-24 rounded-xl overflow-hidden bg-white border border-slate-200 shadow-sm flex items-center justify-center shrink-0">
                {form.imageUrl ? (
                  <img src={form.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="h-8 w-8 text-slate-300" />
                )}
              </div>
              <div className="space-y-3 flex-1">
                <Label className="text-sm font-bold text-slate-700">Logo / Foto Kegiatan Utama</Label>
                <div className="flex gap-2">
                  <label className="cursor-pointer">
                    <Button type="button" variant="outline" size="sm" onClick={() => setMediaPickerOpen(true)} className="rounded-xl border-slate-300 font-bold">
                      <Plus className="mr-2 h-4 w-4" /> Pilih dari Media
                    </Button>
                  </label>
                  {form.imageUrl && (
                    <Button type="button" variant="ghost" size="sm" className="rounded-xl text-red-600 font-bold" onClick={() => setForm((prev) => ({ ...prev, imageUrl: "" }))}>
                      Hapus
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nama Ekstrakurikuler *</Label>
              <Input
                placeholder="Misal: Pramuka, Basket"
                value={form.name}
                className="rounded-xl h-11"
                onChange={handleNameChange}
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Slug *</Label>
              <Input
                placeholder="pramuka"
                value={form.slug}
                className="rounded-xl h-11"
                onChange={(e) => setForm(prev => ({...prev, slug: e.target.value}))}
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Kategori</Label>
              <Select value={form.category || "Umum"} onValueChange={(val) => setForm(prev => ({ ...prev, category: val }))}>
                <SelectTrigger className="rounded-xl h-11">
                  <SelectValue placeholder="Pilih Kategori" />
                </SelectTrigger>
                <SelectContent>
                  {uniqueCategories.map(cat => (
                    <SelectItem key={cat} value={cat as string}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nama Pembina</Label>
              <Input
                placeholder="Misal: Budi Santoso, S.Pd"
                value={form.coachName || ""}
                className="rounded-xl h-11"
                onChange={(e) => setForm(prev => ({...prev, coachName: e.target.value}))}
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Deskripsi Singkat (Short Desc)</Label>
              <Input
                placeholder="Ringkasan tentang kegiatan ini..."
                value={form.shortDescription || ""}
                className="rounded-xl h-11"
                onChange={(e) => setForm(prev => ({...prev, shortDescription: e.target.value}))}
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Deskripsi Lengkap</Label>
              <Textarea
                placeholder="Jelaskan lebih detail..."
                rows={4}
                value={form.description || ""}
                className="rounded-xl resize-none"
                onChange={(e) => setForm(prev => ({...prev, description: e.target.value}))}
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Kontak Person</Label>
              <Input
                placeholder="Nama Pengurus/Kontak"
                value={form.contactPerson || ""}
                className="rounded-xl h-11"
                onChange={(e) => setForm(prev => ({...prev, contactPerson: e.target.value}))}
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Kontak Whatsapp</Label>
              <Input
                placeholder="0812xxxxxx"
                value={form.contactWhatsapp || ""}
                className="rounded-xl h-11"
                onChange={(e) => setForm(prev => ({...prev, contactWhatsapp: e.target.value}))}
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Jadwal Latihan</Label>
              <Input
                placeholder="Setiap Sabtu, 15:00 - 17:00"
                value={form.schedule || ""}
                className="rounded-xl h-11"
                onChange={(e) => setForm(prev => ({...prev, schedule: e.target.value}))}
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Urutan Tampil (Sort Order)</Label>
              <Input
                type="number"
                value={form.sortOrder || 0}
                className="rounded-xl h-11"
                onChange={(e) => setForm(prev => ({...prev, sortOrder: parseInt(e.target.value)}))}
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Jumlah Prestasi</Label>
              <Input
                type="number"
                value={form.achievementsCount || 0}
                className="rounded-xl h-11"
                onChange={(e) => setForm(prev => ({...prev, achievementsCount: parseInt(e.target.value)}))}
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Daftar Prestasi</Label>
              <Textarea
                placeholder="Misal:&#10;- Juara 1 Tingkat Nasional 2023&#10;- Harapan 1 Lomba Kota 2022"
                rows={4}
                value={form.achievementsList || ""}
                className="rounded-xl resize-none"
                onChange={(e) => setForm(prev => ({...prev, achievementsList: e.target.value}))}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setFormOpen(false)} className="rounded-xl font-bold text-slate-500">
              Batal
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="bg-blue-700 hover:bg-blue-800 rounded-xl font-bold px-8">
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingId ? "Simpan Perubahan" : "Terbitkan Ekskul"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="rounded-[2rem] sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-red-600">Hapus Data?</DialogTitle>
            <DialogDescription className="font-medium">
              Data ekstrakurikuler ini akan dihapus secara permanen dari sistem.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button variant="ghost" onClick={() => setDeleteId(null)} className="rounded-xl font-bold">Batal</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting} className="rounded-xl font-bold px-8 bg-red-600 hover:bg-red-700">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Ya, Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <MediaPickerDialog
        open={mediaPickerOpen}
        onOpenChange={setMediaPickerOpen}
        onSelect={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
        title="Pilih Gambar/Logo"
      />
    </div>
  );
}
