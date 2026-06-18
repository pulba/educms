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
import { Switch } from "@/components/ui/switch";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  ImageIcon,
  Search,
  BookOpen,
  CheckCircle2,
  Bold,
  Italic,
  List,
  ListOrdered,
  Heading2,
  Heading3,
  Quote,
  Undo,
  Redo,
  Minus,
} from "lucide-react";
import { MediaPickerDialog } from "./MediaPickerDialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { StatCardsSkeleton, TableSkeleton } from "./AdminSkeletons";

interface Major {
  id: number;
  name: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  thumbnail: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isActive: boolean;
  sortOrder: number | null;
  createdAt: string | null;
  updatedAt: string | null;
}

const emptyForm = {
  name: "",
  slug: "",
  excerpt: "",
  content: "",
  thumbnail: "",
  seoTitle: "",
  seoDescription: "",
  isActive: true,
  sortOrder: 0,
};

export function MajorManager({ userRole = "viewer" }: { userRole?: string }) {
  const canEdit = userRole === "admin" || userRole === "editor";
  const [majorsList, setMajorsList] = useState<Major[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Dialog states
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  // Delete states
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Tiptap editor setup
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        HTMLAttributes: {
          class: "editor-image",
        },
      }),
    ],
    content: "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none focus:outline-none min-h-[250px] max-h-[350px] overflow-y-auto px-4 py-3",
      },
    },
  });

  const fetchMajors = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await fetch("/api/majors");
      const data = await res.json();
      setMajorsList(data);
    } catch {
      toast.error("Gagal memuat data jurusan");
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMajors();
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
    editor?.commands.setContent("");
    setFormOpen(true);
  };

  const openEditForm = (item: Major) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      slug: item.slug,
      excerpt: item.excerpt || "",
      content: item.content || "",
      thumbnail: item.thumbnail || "",
      seoTitle: item.seoTitle || "",
      seoDescription: item.seoDescription || "",
      isActive: item.isActive,
      sortOrder: item.sortOrder || 0,
    });
    editor?.commands.setContent(item.content || "");
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("Nama dan Slug wajib diisi");
      return;
    }

    const editorContent = editor?.getHTML() || "";
    const payload = {
      ...form,
      content: editorContent,
    };

    setIsSaving(true);
    try {
      const url = editingId ? `/api/majors/${editingId}` : "/api/majors";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Gagal menyimpan");
      }

      toast.success(
        editingId
          ? "Data jurusan berhasil diperbarui"
          : "Jurusan baru berhasil ditambahkan"
      );
      setFormOpen(false);
      fetchMajors();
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
      const res = await fetch(`/api/majors/${deleteId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Data jurusan berhasil dihapus");
        fetchMajors();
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

  const toggleActiveStatus = async (item: Major, checked: boolean) => {
    // Optimistic Update
    setMajorsList((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, isActive: checked } : m))
    );

    try {
      const res = await fetch(`/api/majors/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...item, isActive: checked }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Status ${item.name} diperbarui`);
      fetchMajors(true);
    } catch {
      // Revert if request fails
      setMajorsList((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, isActive: !checked } : m))
      );
      toast.error("Gagal memperbarui status");
    }
  };

  const stats = useMemo(() => {
    const total = majorsList.length;
    const active = majorsList.filter(s => s.isActive).length;
    return { total, active };
  }, [majorsList]);

  const filteredItems = majorsList.filter((s) => {
    return s.name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-8 p-6 lg:p-8 bg-slate-50/30 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Jurusan Sekolah</h2>
          <p className="text-slate-500 font-medium">Kelola profil jurusan/kompetensi keahlian akademik sekolah.</p>
        </div>
        {canEdit && (
          <Button onClick={openAddForm} className="bg-blue-700 hover:bg-blue-800 shadow-md transition-all h-11 px-6 rounded-xl gap-2 font-semibold">
            <Plus className="h-5 w-5" />
            Tambah Jurusan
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
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Jurusan</p>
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
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Cari nama jurusan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-10 bg-white border-slate-300 rounded-xl text-sm focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Table */}
            <div className="w-full overflow-x-auto">
              <Table style={{ minWidth: "900px" }}>
                <TableHeader>
                  <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                    <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-slate-500">Info Utama</TableHead>
                    <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-slate-500">Ringkasan</TableHead>
                    <TableHead className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-slate-500">Urutan</TableHead>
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
                            <div className="w-16 h-12 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
                              {item.thumbnail ? (
                                <img src={item.thumbnail} alt={item.name} className="w-full h-full object-cover" />
                              ) : (
                                <BookOpen className="h-6 w-6 text-slate-400" />
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{item.name}</p>
                              <p className="text-xs text-slate-400 font-mono">/{item.slug}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-5">
                          <p className="text-sm text-slate-600 line-clamp-2 max-w-[400px]">{item.excerpt || "—"}</p>
                        </TableCell>
                        <TableCell className="px-6 py-5 font-semibold text-slate-700">
                          {item.sortOrder || 0}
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
        <DialogContent className="sm:max-w-[850px] rounded-[2rem] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {editingId ? "Edit Jurusan" : "Tambah Jurusan Baru"}
            </DialogTitle>
            <DialogDescription className="font-medium text-slate-500">
              Lengkapi profil jurusan dan detail informasi akademik.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-6 py-4">
            {/* Photo Section */}
            <div className="col-span-2 flex items-center gap-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="w-32 h-24 rounded-xl overflow-hidden bg-white border border-slate-200 shadow-sm flex items-center justify-center shrink-0">
                {form.thumbnail ? (
                  <img src={form.thumbnail} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="h-8 w-8 text-slate-300" />
                )}
              </div>
              <div className="space-y-3 flex-1">
                <Label className="text-sm font-bold text-slate-700">Foto Utama Jurusan / Thumbnail</Label>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setMediaPickerOpen(true)} className="rounded-xl border-slate-300 font-bold">
                    <Plus className="mr-2 h-4 w-4" /> Pilih dari Media
                  </Button>
                  {form.thumbnail && (
                    <Button type="button" variant="ghost" size="sm" className="rounded-xl text-red-600 font-bold" onClick={() => setForm(prev => ({ ...prev, thumbnail: "" }))}>
                      Hapus
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nama Jurusan *</Label>
              <Input
                placeholder="Misal: Rekayasa Perangkat Lunak"
                value={form.name}
                className="rounded-xl h-11"
                onChange={handleNameChange}
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Slug (URL) *</Label>
              <Input
                placeholder="rekayasa-perangkat-lunak"
                value={form.slug}
                className="rounded-xl h-11"
                onChange={(e) => setForm(prev => ({ ...prev, slug: e.target.value }))}
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Ringkasan (Excerpt)</Label>
              <Textarea
                placeholder="Deskripsi singkat untuk ringkasan di daftar jurusan..."
                rows={2}
                value={form.excerpt}
                className="rounded-xl resize-none"
                onChange={(e) => setForm(prev => ({ ...prev, excerpt: e.target.value }))}
              />
            </div>

            {/* Tiptap Rich Text Editor */}
            <div className="space-y-2 col-span-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Konten / Deskripsi Detail</Label>
              <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm bg-white">
                <div className="flex flex-wrap items-center gap-0.5 p-2 bg-slate-50 border-b border-slate-100">
                  <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("bold") ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleBold().run()} title="Bold">
                    <Bold className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("italic") ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleItalic().run()} title="Italic">
                    <Italic className="h-4 w-4" />
                  </Button>
                  <Separator orientation="vertical" className="h-6 mx-1" />
                  <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("heading", { level: 2 }) ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} title="Heading 2">
                    <Heading2 className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("heading", { level: 3 }) ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} title="Heading 3">
                    <Heading3 className="h-4 w-4" />
                  </Button>
                  <Separator orientation="vertical" className="h-6 mx-1" />
                  <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("bulletList") ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleBulletList().run()} title="Bullet List">
                    <List className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("orderedList") ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleOrderedList().run()} title="Numbered List">
                    <ListOrdered className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("blockquote") ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleBlockquote().run()} title="Quote">
                    <Quote className="h-4 w-4" />
                  </Button>
                  <Separator orientation="vertical" className="h-6 mx-1" />
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => editor?.chain().focus().setHorizontalRule().run()} title="Garis Pemisah">
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Separator orientation="vertical" className="h-6 mx-1" />
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-slate-400" onClick={() => editor?.chain().focus().undo().run()} title="Undo">
                    <Undo className="h-3.5 w-3.5" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-slate-400" onClick={() => editor?.chain().focus().redo().run()} title="Redo">
                    <Redo className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="bg-white border-t border-slate-50 min-h-[250px]">
                  <EditorContent editor={editor} />
                </div>
              </div>
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Urutan Tampil (Sort Order)</Label>
              <Input
                type="number"
                value={form.sortOrder}
                className="rounded-xl h-11"
                onChange={(e) => setForm(prev => ({ ...prev, sortOrder: parseInt(e.target.value) || 0 }))}
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">SEO Title</Label>
              <Input
                placeholder="Leave empty for auto title"
                value={form.seoTitle}
                className="rounded-xl h-11"
                onChange={(e) => setForm(prev => ({ ...prev, seoTitle: e.target.value }))}
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">SEO Description</Label>
              <Textarea
                placeholder="Leave empty for auto description"
                rows={2}
                value={form.seoDescription}
                className="rounded-xl resize-none"
                onChange={(e) => setForm(prev => ({ ...prev, seoDescription: e.target.value }))}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setFormOpen(false)} className="rounded-xl font-bold text-slate-500">
              Batal
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="bg-blue-700 hover:bg-blue-800 rounded-xl font-bold px-8">
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingId ? "Simpan Perubahan" : "Terbitkan Jurusan"}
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
              Data jurusan ini akan dihapus secara permanen dari sistem.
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
        onSelect={(url) => setForm((prev) => ({ ...prev, thumbnail: url }))}
        title="Pilih Thumbnail Jurusan"
      />
    </div>
  );
}
