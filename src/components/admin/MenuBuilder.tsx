import React, { useState, useEffect, useMemo } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { 
  Plus, 
  GripVertical, 
  Pencil, 
  Trash2, 
  Save, 
  Loader2, 
  Link as LinkIcon,
  ChevronRight,
  ChevronDown,
  Eye,
  EyeOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface MenuItem {
  id: number;
  label: string;
  href: string;
  parentId: number | null;
  sortOrder: number;
  isActive: boolean;
  children?: MenuItem[];
}

interface SortableItemProps {
  item: MenuItem;
  onEdit: (item: MenuItem) => void;
  onDelete: (id: number) => void;
  onToggle: (id: number, current: boolean) => void;
  onAddSub: (parentId: number) => void;
  depth?: number;
}

function SortableMenuItem({ item, onEdit, onDelete, onToggle, onAddSub, depth = 0 }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    marginLeft: `${depth * 24}px`,
  };

  return (
    <div ref={setNodeRef} style={style} className="group mb-2">
      <div className={`flex items-center gap-3 p-3 bg-white border rounded-xl shadow-sm transition-all hover:border-blue-200 ${!item.isActive ? 'bg-slate-50 opacity-75' : ''}`}>
        <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600">
          <GripVertical size={18} />
        </button>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 truncate">{item.label}</span>
            {!item.isActive && <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-bold uppercase">Hidden</span>}
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-400 truncate">
            <LinkIcon size={10} />
            <span>{item.href}</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50" onClick={() => onAddSub(item.id)} title="Tambah Sub-menu">
            <Plus size={16} />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-600 hover:bg-slate-100" onClick={() => onEdit(item) }>
            <Pencil size={16} />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600" onClick={() => onToggle(item.id, item.isActive)}>
            {item.isActive ? <Eye size={16} /> : <EyeOff size={16} />}
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600" onClick={() => onDelete(item.id)}>
            <Trash2 size={16} />
          </Button>
        </div>
      </div>
      
      {item.children && item.children.length > 0 && (
        <div className="mt-2">
          {item.children.map(child => (
            <SortableMenuItem 
              key={child.id} 
              item={child} 
              onEdit={onEdit} 
              onDelete={onDelete} 
              onToggle={onToggle}
              onAddSub={onAddSub}
              depth={depth + 1} 
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function MenuBuilder({ userRole = "viewer" }: { userRole?: string }) {
  const canEdit = userRole === "admin" || userRole === "editor";
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Form states
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ label: "", href: "", parentId: null as number | null, isActive: true });
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const fetchMenus = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/menus");
      const data = await res.json();
      setMenus(data);
    } catch {
      toast.error("Gagal memuat menu");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  // Build tree structure for display
  const menuTree = useMemo(() => {
    const map = new Map<number, MenuItem>();
    const roots: MenuItem[] = [];

    menus.forEach(item => {
      map.set(item.id, { ...item, children: [] });
    });

    menus.forEach(item => {
      const node = map.get(item.id)!;
      if (item.parentId && map.has(item.parentId)) {
        map.get(item.parentId)!.children!.push(node);
      } else {
        roots.push(node);
      }
    });

    return roots;
  }, [menus]);

  const handleSave = async () => {
    if (!form.label.trim() || !form.href.trim()) {
      toast.error("Label dan Link wajib diisi");
      return;
    }

    setIsSaving(true);
    try {
      const url = editingId ? `/api/menus/${editingId}` : "/api/menus";
      const method = editingId ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          sortOrder: editingId ? undefined : menus.filter(m => m.parentId === form.parentId).length
        }),
      });

      if (!res.ok) throw new Error();
      
      toast.success(editingId ? "Menu diperbarui" : "Menu ditambahkan");
      setFormOpen(false);
      fetchMenus();
    } catch {
      toast.error("Gagal menyimpan menu");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/menus/${deleteId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Menu dihapus");
      fetchMenus();
    } catch {
      toast.error("Gagal menghapus menu");
    } finally {
      setDeleteId(null);
    }
  };

  const toggleStatus = async (id: number, current: boolean) => {
    try {
      await fetch(`/api/menus/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !current }),
      });
      fetchMenus();
    } catch {
      toast.error("Gagal mengubah status");
    }
  };

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = menus.findIndex(m => m.id === active.id);
    const newIndex = menus.findIndex(m => m.id === over.id);
    
    const reordered = arrayMove(menus, oldIndex, newIndex);
    setMenus(reordered);

    // Prepare items for reorder API
    const items = reordered.map((m, i) => ({
      id: m.id,
      sortOrder: i,
      parentId: m.parentId // In this simple version, we don't change parentId via drag
    }));

    try {
      await fetch("/api/menus/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
    } catch {
      toast.error("Gagal menyimpan urutan");
      fetchMenus();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Builder Menu Website</h1>
          <p className="text-slate-500 text-sm">Struktur navigasi utama untuk situs web sekolah.</p>
        </div>
        {canEdit && (
          <Button onClick={() => { setEditingId(null); setForm({ label: "", href: "", parentId: null, isActive: true }); setFormOpen(true); }} className="bg-blue-900 hover:bg-blue-800 rounded-xl px-6 h-12 font-bold gap-2 shadow-lg shadow-blue-900/10">
            <Plus size={18} /> Tambah Menu Utama
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : menus.length === 0 ? (
        <div className="border-2 border-dashed rounded-2xl p-12 text-center text-slate-400">
          <LinkIcon size={48} className="mx-auto mb-4 opacity-20" />
          <p className="font-bold text-slate-600">Belum ada menu</p>
          <p className="text-sm">Mulai buat struktur navigasi website Anda.</p>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={menus.map(m => m.id)} strategy={verticalListSortingStrategy}>
            <div className="max-w-3xl">
              {menuTree.map(item => (
                <SortableMenuItem 
                  key={item.id} 
                  item={item} 
                  onEdit={(item) => { setEditingId(item.id); setForm({ label: item.label, href: item.href, parentId: item.parentId, isActive: item.isActive }); setFormOpen(true); }}
                  onDelete={setDeleteId}
                  onToggle={toggleStatus}
                  onAddSub={(parentId) => { setEditingId(null); setForm({ label: "", href: "", parentId, isActive: true }); setFormOpen(true); }}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900">
              {editingId ? "Edit Menu" : "Tambah Menu Baru"}
            </DialogTitle>
            <DialogDescription>
              {form.parentId ? `Menambahkan sub-menu untuk item ID: ${form.parentId}` : "Menambahkan item navigasi utama."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="menu-label" className="font-bold text-slate-700">Label Menu</Label>
              <Input id="menu-label" placeholder="Contoh: Profil Sekolah" value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} className="rounded-xl h-12 border-slate-200 focus:ring-blue-900" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="menu-href" className="font-bold text-slate-700">Link / URL</Label>
              <Input id="menu-href" placeholder="Contoh: /profil atau https://..." value={form.href} onChange={e => setForm({ ...form, href: e.target.value })} className="rounded-xl h-12 border-slate-200 focus:ring-blue-900" />
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="space-y-0.5">
                <Label htmlFor="menu-active" className="font-bold text-slate-900">Status Aktif</Label>
                <p className="text-xs text-slate-500">Tampilkan menu ini di website.</p>
              </div>
              <Switch id="menu-active" checked={form.isActive} onCheckedChange={checked => setForm({ ...form, isActive: checked })} />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setFormOpen(false)} className="rounded-xl h-12 font-bold">Batal</Button>
            <Button onClick={handleSave} disabled={isSaving} className="bg-blue-900 hover:bg-blue-800 rounded-xl px-8 h-12 font-bold gap-2 shadow-lg shadow-blue-900/10">
              {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
              Simpan Menu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900">Hapus Menu?</DialogTitle>
            <DialogDescription>
              Tindakan ini akan menghapus item menu secara permanen. Jika menu memiliki sub-menu, sub-menu tersebut akan menjadi menu utama atau kehilangan induknya.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeleteId(null)} className="rounded-xl h-12 font-bold">Batal</Button>
            <Button variant="destructive" onClick={handleDelete} className="rounded-xl px-8 h-12 font-bold shadow-lg shadow-red-900/10">Hapus Permanen</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
