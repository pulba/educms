import React, { useState, useEffect, useCallback, useMemo, memo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Loader2, UploadCloud, Trash2, Copy, Search, Image as ImageIcon, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { getOptimizedMediaUrl } from "@/lib/cloudinary";
import { format } from "date-fns";
import { id } from "date-fns/locale/id";
import { MediaGridSkeleton } from "./AdminSkeletons";
import { compressImage } from "@/lib/compress-image";

interface MediaItem {
  id: number;
  name: string;
  url: string;
  type: string | null;
  size: number | null;
  uploadedBy: string | null;
  createdAt: string | null;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ─── Memoized Grid Item ───────────────────────────────────────────
const MediaGridItem = memo(function MediaGridItem({
  item,
  isSelected,
  onClick,
}: {
  item: MediaItem;
  isSelected: boolean;
  onClick: (item: MediaItem) => void;
}) {
  return (
    <button 
      onClick={() => onClick(item)}
      className={`group relative rounded-md border bg-card text-card-foreground shadow-sm overflow-hidden text-left transition-all ${
        isSelected ? "ring-2 ring-blue-600 scale-[0.98]" : "hover:border-slate-300"
      }`}
    >
      <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden">
        {item.type?.startsWith("image") ? (
          <img
            src={getOptimizedMediaUrl(item.url, 400)}
            alt={item.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <FileText className="h-12 w-12 text-muted-foreground opacity-50" />
        )}
      </div>
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-2 pt-8 opacity-0 group-hover:opacity-100 transition-opacity flex items-end">
        <p className="text-white text-xs truncate drop-shadow-sm font-medium">{item.name}</p>
      </div>
    </button>
  );
});

function formatBytes(bytes: number | null) {
  if (!bytes) return "Unknown";
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

// ─── Main Component ───────────────────────────────────────────────
export function MediaManager({ userRole = "viewer" }: { userRole?: string }) {
  const canUpload = userRole === "admin" || userRole === "editor" || userRole === "author";
  const canDelete = userRole === "admin" || userRole === "editor";
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 30, total: 0, totalPages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);

  // Delete dialog
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [dependencyConflict, setDependencyConflict] = useState<{module: string, title: string}[] | null>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchMedia = useCallback(async (page = 1, searchTerm = "") => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page.toString());
      params.set("limit", "30");
      if (searchTerm) params.set("search", searchTerm);

      const res = await fetch(`/api/media?${params}`);
      const data = await res.json();
      setMedia(data.data);
      setPagination(data.pagination);
    } catch {
      toast.error("Gagal memuat media");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch on mount and when search/page changes
  useEffect(() => {
    fetchMedia(1, debouncedSearch);
  }, [debouncedSearch, fetchMedia]);

  const goToPage = useCallback((page: number) => {
    fetchMedia(page, debouncedSearch);
  }, [fetchMedia, debouncedSearch]);

  const handleUpload = useCallback(async (file: File) => {
    setIsUploading(true);
    try {
      // Compress image before upload (browser-side)
      const compressed = await compressImage(file);
      const originalKB = (file.size / 1024).toFixed(0);
      const compressedKB = (compressed.size / 1024).toFixed(0);

      if (compressed.size < file.size) {
        const savings = ((1 - compressed.size / file.size) * 100).toFixed(0);
        toast.info(`Dikompres: ${originalKB}KB → ${compressedKB}KB (${savings}% lebih kecil)`);
      }

      // Preserve original filename (compressImage returns blob without name)
      const originalName = file.name.replace(/\.\w+$/, '.webp');
      const namedFile = new File([compressed], originalName, { type: compressed.type });

      const formData = new FormData();
      formData.append("file", namedFile);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload gagal");
      const uploadResult = await res.json();

      // Optimistically add new item to grid immediately
      const newItem: MediaItem = {
        id: uploadResult.id,
        name: originalName,
        url: uploadResult.url,
        type: "image",
        size: namedFile.size,
        uploadedBy: null,
        createdAt: new Date().toISOString(),
      };
      setMedia(prev => [newItem, ...prev]);
      setPagination(prev => ({ ...prev, total: prev.total + 1 }));

      toast.success("File berhasil diupload");
    } catch {
      toast.error("Gagal upload file");
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleDelete = useCallback(async () => {
    if (!deleteId || isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/media/${deleteId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));

      if (res.status === 409) {
        setDependencyConflict(data.dependencies || []);
        setDeleteId(null);
        return;
      }

      if (res.ok) {
        if (data.isOrphanRecovered) {
          toast.success("Orphan Cleanup: File dibersihkan dari database.");
        } else {
          toast.success("File berhasil dihapus dari cloud & database.");
        }
        fetchMedia(pagination.page, debouncedSearch);
        setDeleteId(null);
        if (selectedMedia?.id === deleteId) {
          setSelectedMedia(null);
        }
      } else {
        toast.error(data.error || "Gagal menghapus file");
      }
    } catch {
      toast.error("Terjadi kesalahan jaringan");
    } finally {
      setIsDeleting(false);
    }
  }, [deleteId, isDeleting, fetchMedia, pagination.page, debouncedSearch]);

  const handleCopy = useCallback((url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("URL berhasil disalin");
  }, []);

  const handleDeleteClick = useCallback((id: number) => {
    setDeleteId(id);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header & Upload */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Media Library</h1>
          <p className="text-muted-foreground text-sm">
            Kelola semua aset gambar dan file yang diupload.{" "}
            <span className="text-xs text-slate-400">({pagination.total} file)</span>
          </p>
        </div>
        {canUpload && (
        <div>
          <label className="cursor-pointer">
            <Button asChild disabled={isUploading}>
              <span>
                {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UploadCloud className="mr-2 h-4 w-4" />}
                Upload File
              </span>
            </Button>
            <input type="file" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleUpload(file); e.target.value = ""; }} />
          </label>
        </div>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Cari nama file..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="animate-in fade-in duration-500">
          <MediaGridSkeleton />
        </div>
      ) : media.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg p-12 text-center text-muted-foreground">
          <ImageIcon className="mx-auto h-12 w-12 opacity-20 mb-4" />
          <p className="text-lg font-medium text-foreground">Media Kosong</p>
          <p className="text-sm">{search ? "Tidak ada file yang cocok." : "Belum ada file yang diupload."}</p>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row items-start gap-6">
          <div className="flex-1 w-full space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {media.map((item) => (
                <MediaGridItem
                  key={item.id}
                  item={item}
                  isSelected={selectedMedia?.id === item.id}
                  onClick={setSelectedMedia}
                />
              ))}
            </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t pt-4">
              <p className="text-sm text-muted-foreground">
                Halaman {pagination.page} dari {pagination.totalPages} ({pagination.total} file)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => goToPage(pagination.page - 1)}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Sebelumnya
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => goToPage(pagination.page + 1)}
                >
                  Selanjutnya <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
          </div>

          {/* Right Sidebar Details */}
          {selectedMedia && (
            <div className="w-full lg:w-80 shrink-0 border bg-card rounded-xl p-4 space-y-5 shadow-sm sticky top-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Detail Gambar</h3>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedMedia(null)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <div className="aspect-square bg-slate-100 rounded-lg overflow-hidden border flex items-center justify-center">
                {selectedMedia.type?.startsWith("image") ? (
                  <img
                    src={getOptimizedMediaUrl(selectedMedia.url, 400)}
                    alt={selectedMedia.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <FileText className="h-16 w-16 text-slate-300" />
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground font-medium mb-1">Nama File</p>
                  <p className="text-sm font-medium break-all">{selectedMedia.name}</p>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium mb-1">Ukuran</p>
                    <p className="text-sm">{formatBytes(selectedMedia.size)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium mb-1">Diunggah Pada</p>
                    <p className="text-sm">{selectedMedia.createdAt ? format(new Date(selectedMedia.createdAt), "dd MMM yyyy", { locale: id }) : "-"}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground font-medium mb-1">URL</p>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={selectedMedia.url} 
                      readOnly 
                      className="flex-1 text-xs px-3 py-2 bg-slate-50 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" 
                      onClick={(e) => (e.target as HTMLInputElement).select()}
                    />
                    <Button variant="secondary" size="icon" className="shrink-0" onClick={() => handleCopy(selectedMedia.url)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {canDelete && (
                <div className="pt-4 border-t">
                  <Button 
                    variant="destructive" 
                    className="w-full" 
                    onClick={() => handleDeleteClick(selectedMedia.id)}
                    disabled={isDeleting && deleteId === selectedMedia.id}
                  >
                    {isDeleting && deleteId === selectedMedia.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                    Hapus Permanen
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Delete Dialog */}
      <Dialog open={deleteId !== null} onOpenChange={() => { if (!isDeleting) setDeleteId(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus File?</DialogTitle>
            <DialogDescription>
              Tindakan ini akan menghapus file dari database dan Cloudinary secara permanen.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)} disabled={isDeleting}>Batal</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Hapus File
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dependency Conflict Dialog */}
      <Dialog open={dependencyConflict !== null} onOpenChange={() => setDependencyConflict(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              Penghapusan Ditolak
            </DialogTitle>
            <DialogDescription>
              File media ini masih digunakan secara aktif oleh sistem. Anda harus mengganti atau menghapus referensinya terlebih dahulu.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <h4 className="text-sm font-semibold mb-2 text-foreground">Daftar Penggunaan:</h4>
            <ul className="space-y-2 max-h-48 overflow-y-auto border p-2 rounded-md bg-muted/30">
              {dependencyConflict?.map((dep, idx) => (
                <li key={idx} className="text-sm flex flex-col bg-card border p-2 rounded shadow-sm">
                  <span className="font-semibold text-primary">{dep.module}</span>
                  <span className="text-muted-foreground">{dep.title}</span>
                </li>
              ))}
            </ul>
          </div>
          <DialogFooter>
            <Button onClick={() => setDependencyConflict(null)}>Mengerti</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

