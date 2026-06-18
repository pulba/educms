import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

// Import new sub-components
import { NewsToolbar } from "./NewsToolbar";
import { NewsListRow } from "./NewsListRow";
import { NewsPagination } from "./NewsPagination";

interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  status: string | null;
  featuredImage: string | null;
  tags: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  deletedAt?: string | null;
  authorId?: string | null;
  authorName?: string | null;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PostsTableProps {
  initialData?: {
    data: Post[];
    pagination: PaginationInfo;
    trashCount?: number;
  };
  userRole?: string;
  userId?: string;
}

export function PostsTable({ initialData, userRole = "viewer", userId = "" }: PostsTableProps) {
  const canAdd = userRole === "admin" || userRole === "editor" || userRole === "author";
  const [posts, setPosts] = useState<Post[]>(initialData?.data || []);
  const [pagination, setPagination] = useState<PaginationInfo>(
    initialData?.pagination || {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    }
  );
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(!initialData);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "trash">("all");
  const [trashCount, setTrashCount] = useState(initialData?.trashCount || 0);

  // Skip only the very first mount if SSR data was provided
  const isFirstMount = React.useRef(!!initialData);
  const isFirstTabMount = React.useRef(!!initialData);

  const fetchPosts = async (page = 1, tab?: "all" | "trash") => {
    setIsLoading(true);
    try {
      const currentTab = tab ?? activeTab;
      const params = new URLSearchParams();
      params.set("page", page.toString());
      params.set("limit", "10");
      if (search) params.set("search", search);
      if (currentTab === "trash") {
        params.set("trash", "true");
      }

      const res = await fetch(`/api/posts?${params}`);
      const data = await res.json();
      setPosts(data.data);
      setPagination(data.pagination);
      setTrashCount(data.trashCount || 0);
    } catch (error) {
      toast.error("Gagal memuat data berita");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch when search changes (debounced)
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    const timer = setTimeout(() => {
      fetchPosts(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch immediately when tab changes (skip first mount if SSR data exists)
  useEffect(() => {
    if (isFirstTabMount.current) {
      isFirstTabMount.current = false;
      return;
    }
    fetchPosts(1, activeTab);
  }, [activeTab]);

  // Soft delete (move to trash)
  const handleSoftDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      const isPermanent = activeTab === "trash";
      const url = isPermanent
        ? `/api/posts/${deleteId}?permanent=true`
        : `/api/posts/${deleteId}`;
      const res = await fetch(url, { method: "DELETE" });
      if (res.ok) {
        toast.success(isPermanent ? "Berita dihapus permanen" : "Berita dipindahkan ke Trash");
        fetchPosts(pagination.page);
      } else {
        toast.error("Gagal menghapus berita");
      }
    } catch {
      toast.error("Gagal menghapus berita");
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  // Restore from trash
  const handleRestore = async (id: number) => {
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore" }),
      });
      if (res.ok) {
        toast.success("Berita berhasil dipulihkan");
        fetchPosts(pagination.page);
      } else {
        toast.error("Gagal memulihkan berita");
      }
    } catch {
      toast.error("Gagal memulihkan berita");
    }
  };

  const handleEdit = (id: number) => {
    window.location.href = `/admin/posts/${id}`;
  };

  const handlePreview = (id: number) => {
    const post = posts.find(p => p.id === id);
    if (post) {
      window.open(`/posts/${post.slug}`, '_blank');
    }
  };

  return (
    <div className="space-y-[var(--admin-gap)] w-full max-w-full min-w-0">
      <NewsToolbar 
        search={search}
        onSearchChange={setSearch}
        onAddClick={() => window.location.href = '/admin/posts/new'}
        canAdd={canAdd}
      />

      {/* Tabs: All / Trash */}
      <div className="flex items-center gap-1 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("all")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "all"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          Semua
        </button>
        <button
          onClick={() => setActiveTab("trash")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "trash"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <span className="material-symbols-outlined text-base">delete</span>
          Trash
          <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center ${trashCount > 0 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
            {trashCount}
          </span>
        </button>
      </div>

      <div className="admin-card !p-0 overflow-hidden w-full max-w-full min-w-0">
        <div className="overflow-x-auto no-scrollbar w-full">
          <table className="w-full text-left border-collapse table-to-card min-w-0">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                  <span className="inline-flex items-center gap-1">
                    Judul Berita
                    <span className="material-symbols-outlined text-[14px] text-slate-400">arrow_downward</span>
                  </span>
                </th>
                <th className="px-6 py-4 text-[10px] text-slate-500 font-bold uppercase tracking-wider w-28">Status</th>
                <th className="px-6 py-4 text-[10px] text-slate-500 font-bold uppercase tracking-wider w-28">Tanggal</th>
                <th className="px-6 py-4 text-[10px] text-slate-500 font-bold uppercase tracking-wider text-right w-36">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <Loader2 className="h-10 w-10 animate-spin mx-auto text-blue-900 opacity-20" />
                    <p className="mt-4 text-slate-400 font-medium">Memuat data berita...</p>
                  </td>
                </tr>
              ) : posts.length > 0 ? (
                posts.map((post) => (
                  <NewsListRow 
                    key={post.id}
                    item={post}
                    onEdit={handleEdit}
                    onDelete={setDeleteId}
                    onPreview={handlePreview}
                    onRestore={handleRestore}
                    isTrash={activeTab === "trash"}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center text-slate-400">
                    {activeTab === "trash" ? (
                      <>
                        <span className="material-symbols-outlined text-5xl opacity-10 mb-3 block">delete_sweep</span>
                        <p className="font-medium">Trash kosong</p>
                        <p className="text-sm mt-1">Tidak ada berita yang dihapus.</p>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-5xl opacity-10 mb-3 block">newspaper</span>
                        <p className="font-medium">Belum ada berita ditemukan.</p>
                      </>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <NewsPagination 
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          itemsShown={posts.length}
          onPageChange={fetchPosts}
        />
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {activeTab === "trash" ? "Hapus Permanen?" : "Pindahkan ke Trash?"}
            </DialogTitle>
            <DialogDescription>
              {activeTab === "trash"
                ? "Tindakan ini tidak dapat dibatalkan. Berita akan dihapus secara permanen dari database."
                : "Berita akan dipindahkan ke Trash. Anda bisa memulihkannya kapan saja."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={handleSoftDelete}
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {activeTab === "trash" ? "Hapus Permanen" : "Pindahkan ke Trash"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
