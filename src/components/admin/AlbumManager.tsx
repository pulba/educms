import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Folder, 
  MoreVertical, 
  Pencil, 
  Trash2, 
  Image as ImageIcon,
  Loader2,
  ChevronRight,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { MediaPickerDialog } from "./MediaPickerDialog";

interface Album {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  createdAt: string;
}

export function AlbumManager({ onSelectAlbum }: { onSelectAlbum: (album: Album) => void }) {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Form states
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", description: "", coverImageUrl: "" });
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetchAlbums = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/gallery-albums");
      const data = await res.json();
      setAlbums(data);
    } catch {
      toast.error("Gagal memuat album");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, []);

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  };

  const handleNameChange = (name: string) => {
    setForm(prev => ({ ...prev, name, slug: generateSlug(name) }));
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("Nama dan Slug wajib diisi");
      return;
    }

    setIsSaving(true);
    try {
      const url = editingId ? `/api/gallery-albums/${editingId}` : "/api/gallery-albums";
      const method = editingId ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error();
      
      toast.success(editingId ? "Album diperbarui" : "Album dibuat");
      setFormOpen(false);
      fetchAlbums();
    } catch {
      toast.error("Gagal menyimpan album");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/gallery-albums/${deleteId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Album dihapus");
      fetchAlbums();
    } catch {
      toast.error("Gagal menghapus album");
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-slate-900">Album Galeri</h2>
        <Button onClick={() => { setEditingId(null); setForm({ name: "", slug: "", description: "", coverImageUrl: "" }); setFormOpen(true); }} size="sm" className="bg-blue-900 hover:bg-blue-800 rounded-lg font-bold gap-2">
          <Plus size={16} /> Tambah Album
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : albums.length === 0 ? (
        <div className="border-2 border-dashed rounded-2xl p-12 text-center text-slate-400">
          <Folder size={48} className="mx-auto mb-4 opacity-20" />
          <p className="font-bold text-slate-600">Belum ada album</p>
          <p className="text-sm">Buat album untuk mengelompokkan foto galeri.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {albums.map(album => (
            <div key={album.id} className="group relative bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all hover:border-blue-200">
              <div className="aspect-video bg-slate-100 relative overflow-hidden">
                {album.coverImageUrl ? (
                  <img src={album.coverImageUrl} alt={album.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <ImageIcon size={48} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <Button onClick={() => onSelectAlbum(album)} size="sm" className="w-full bg-white text-blue-900 hover:bg-blue-50 font-bold gap-2">
                    Buka Album <ChevronRight size={16} />
                  </Button>
                </div>
              </div>
              
              <div className="p-4">
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 truncate">{album.name}</h3>
                    <p className="text-xs text-slate-500 line-clamp-1">{album.description || "Tidak ada deskripsi"}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                        <MoreVertical size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => { setEditingId(album.id); setForm({ name: album.name, slug: album.slug, description: album.description || "", coverImageUrl: album.coverImageUrl || "" }); setFormOpen(true); }}>
                        <Pencil className="mr-2 h-4 w-4" /> Edit Album
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => setDeleteId(album.id)}>
                        <Trash2 className="mr-2 h-4 w-4" /> Hapus Album
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900">
              {editingId ? "Edit Album" : "Tambah Album Baru"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="font-bold text-slate-700 text-xs uppercase tracking-wider">Sampul Album</Label>
              {form.coverImageUrl ? (
                <div className="relative rounded-xl overflow-hidden border group aspect-video max-h-40 bg-slate-100">
                  <img src={form.coverImageUrl} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button variant="secondary" size="sm" onClick={() => setMediaPickerOpen(true)}>Ganti Sampul</Button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => setMediaPickerOpen(true)} className="w-full border-2 border-dashed rounded-xl p-6 flex flex-col items-center hover:border-blue-500/50 hover:bg-blue-50/30 transition-all bg-slate-50">
                  <ImageIcon className="h-6 w-6 text-slate-300 mb-2" />
                  <span className="text-xs font-bold text-blue-700">Pilih Sampul</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label htmlFor="album-name" className="font-bold text-slate-700 text-xs uppercase tracking-wider">Nama Album</Label>
                <Input id="album-name" placeholder="Contoh: Wisuda 2024" value={form.name} onChange={e => handleNameChange(e.target.value)} className="rounded-xl h-11 border-slate-200 focus:ring-blue-900" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="album-slug" className="font-bold text-slate-700 text-xs uppercase tracking-wider">Slug (URL)</Label>
                <Input id="album-slug" placeholder="wisuda-2024" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} className="rounded-xl h-11 border-slate-200 focus:ring-blue-900 text-xs font-mono" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="album-desc" className="font-bold text-slate-700 text-xs uppercase tracking-wider">Deskripsi</Label>
              <Textarea id="album-desc" placeholder="Tulis deskripsi singkat..." value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} className="rounded-xl border-slate-200 focus:ring-blue-900 min-h-[80px]" rows={2} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setFormOpen(false)} className="rounded-xl h-12 font-bold">Batal</Button>
            <Button onClick={handleSave} disabled={isSaving} className="bg-blue-900 hover:bg-blue-800 rounded-xl px-8 h-12 font-bold gap-2 shadow-lg shadow-blue-900/10">
              {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
              {editingId ? "Simpan Perubahan" : "Buat Album"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <MediaPickerDialog open={mediaPickerOpen} onOpenChange={setMediaPickerOpen} onSelect={url => setForm(p => ({ ...p, coverImageUrl: url }))} title="Pilih Sampul Album" />

      {/* Delete Confirmation */}
      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900">Hapus Album?</DialogTitle>
            <DialogDescription>
              Tindakan ini akan menghapus album secara permanen. Foto-foto di dalamnya tidak akan terhapus, tetapi tidak akan lagi terasosiasi dengan album ini.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeleteId(null)} className="rounded-xl h-12 font-bold">Batal</Button>
            <Button variant="destructive" onClick={handleDelete} className="rounded-xl px-8 h-12 font-bold shadow-lg shadow-red-900/10">Hapus Album</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
