import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Heading2,
  Heading3,
  Quote,
  Undo,
  Redo,
  Code,
  Minus,
  Save,
  Send,
  ArrowLeft,
  Loader2,
  Settings,
  ImageIcon,
  FileCode,
  Pencil,
  ExternalLink,
  CircleAlert,
  Check,
  CloudOff,
  Cloud,
} from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/slugify";
import { CategoryManager } from "./CategoryManager";
import { MediaPickerDialog } from "./MediaPickerDialog";

// ─── Types ───────────────────────────────────────────────────────
interface PostEditorProps {
  postId?: number;
}

interface Category {
  id: number;
  name: string;
  slug: string;
}

type SaveIndicator = "idle" | "unsaved" | "saving" | "saved" | "error";

const postSchema = z.object({
  title: z.string().min(1, "Judul wajib diisi"),
  slug: z.string().min(1, "Slug wajib diisi"),
  excerpt: z.string().optional(),
  categoryId: z.union([z.string(), z.number()]).optional(),
  publishedAt: z.string().optional(),
  tags: z.string().optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.string().optional(),
});

type PostFormData = z.infer<typeof postSchema>;

// ─── Date formatter ──────────────────────────────────────────────
function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

// ─── Editor Metrics ──────────────────────────────────────────────
function EditorMetrics({
  editor,
  htmlMode,
  htmlContent,
}: {
  editor: any;
  htmlMode: boolean;
  htmlContent: string;
}) {
  const metrics = useMemo(() => {
    let text = "";
    if (htmlMode) {
      text = htmlContent.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    } else if (editor) {
      text = editor.getText();
    }
    const words = text ? text.split(/\s+/).filter((w: string) => w.length > 0).length : 0;
    const characters = text.length;
    const readTime = Math.max(1, Math.ceil(words / 200));
    return { words, characters, readTime };
  }, [editor?.getText(), htmlMode, htmlContent]);

  return (
    <div className="editor-metrics">
      <span>{metrics.words.toLocaleString()} kata</span>
      <span>{metrics.characters.toLocaleString()} karakter</span>
      <span>{metrics.readTime} menit baca</span>
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────
export function PostEditor({ postId }: PostEditorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState("draft");
  const [featuredImage, setFeaturedImage] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
  const [autoSlug, setAutoSlug] = useState(true);

  // Timestamps from server
  const [createdAt, setCreatedAt] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);

  // HTML mode toggle
  const [htmlMode, setHtmlMode] = useState(false);
  const [htmlContent, setHtmlContent] = useState("");

  // Media picker states
  const [thumbnailPickerOpen, setThumbnailPickerOpen] = useState(false);
  const [contentImagePickerOpen, setContentImagePickerOpen] = useState(false);

  // Ref to bypass beforeunload during intentional redirect
  const isNavigatingRef = useRef(false);

  // ─── Save indicator & autosave ────────────────────────────────
  const [saveIndicator, setSaveIndicator] = useState<SaveIndicator>("idle");
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastSavedSnapshotRef = useRef<string>("");
  const isInitialLoadRef = useRef(true);

  // Unpublish confirm dialog
  const [showUnpublishConfirm, setShowUnpublishConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    getValues,
    formState: { errors },
  } = useForm<PostFormData>({
    defaultValues: {
      title: "",
      slug: "",
      categoryId: "",
      publishedAt: "",
      excerpt: "",
      tags: "",
      metaDescription: "",
      metaKeywords: "",
    },
  });

  const title = watch("title");

  // Auto-generate slug from title
  useEffect(() => {
    if (autoSlug && title) {
      setValue("slug", slugify(title));
    }
  }, [title, autoSlug, setValue]);

  // Tiptap editor with Image extension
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
        class: "prose prose-sm max-w-none focus:outline-none",
      },
    },
    onUpdate: () => {
      if (!isInitialLoadRef.current) {
        markUnsaved();
      }
    },
  });

  // Fetch categories
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories)
      .catch(() => {});
  }, [categoryManagerOpen]);

  // Load existing post data if editing
  useEffect(() => {
    if (!postId) return;
    setIsLoading(true);
    fetch(`/api/posts/${postId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Post not found");
        return res.json();
      })
      .then((data) => {
        setValue("title", data.title || "");
        setValue("slug", data.slug || "");
        setValue("excerpt", data.excerpt || "");
        setValue("categoryId", data.categoryId || "");
        if (data.publishedAt || data.published_at) {
          const d = new Date(data.publishedAt || data.published_at);
          // format local datetime for input YYYY-MM-DDTHH:mm
          const tzOffset = d.getTimezoneOffset() * 60000;
          const localISOTime = new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
          setValue("publishedAt", localISOTime);
        } else {
          setValue("publishedAt", "");
        }
        setValue("tags", data.tags || "");
        setValue("metaDescription", data.metaDescription || data.meta_description || "");
        setValue("metaKeywords", data.metaKeywords || data.meta_keywords || "");
        setStatus(data.status || "draft");
        setFeaturedImage(data.featuredImage || data.featured_image || "");
        setCreatedAt(data.createdAt || data.created_at || null);
        setUpdatedAt(data.updatedAt || data.updated_at || null);
        // keep publishedAt state for fallback/display
        setPublishedAt(data.publishedAt || data.published_at || null);
        setAutoSlug(false);
        if (editor && data.content) {
          editor.commands.setContent(data.content);
        }
        // Take initial snapshot
        setTimeout(() => {
          lastSavedSnapshotRef.current = buildSnapshot(data);
          isInitialLoadRef.current = false;
        }, 100);
      })
      .catch(() => toast.error("Gagal memuat berita"))
      .finally(() => setIsLoading(false));
  }, [postId, editor]);

  // ─── Snapshot for diff check ──────────────────────────────────
  const buildSnapshot = useCallback(
    (overrideData?: any) => {
      const formData = overrideData || getValues();
      const content = htmlMode
        ? htmlContent
        : editor?.getHTML() || "";
      return JSON.stringify({
        title: formData.title || "",
        slug: formData.slug || "",
        categoryId: formData.categoryId || "",
        publishedAt: formData.publishedAt || "",
        excerpt: formData.excerpt || "",
        tags: formData.tags || "",
        metaDescription: formData.metaDescription || "",
        metaKeywords: formData.metaKeywords || "",
        content,
        featuredImage,
      });
    },
    [getValues, editor, htmlMode, htmlContent, featuredImage]
  );

  const hasChanges = useCallback(() => {
    return buildSnapshot() !== lastSavedSnapshotRef.current;
  }, [buildSnapshot]);

  // ─── Mark unsaved & schedule autosave ─────────────────────────
  const markUnsaved = useCallback(() => {
    if (isInitialLoadRef.current) return;
    setSaveIndicator("unsaved");
    scheduleAutosave();
  }, []);

  // Watch form fields for changes (except content which is handled by onUpdate)
  const watchedTitle = watch("title");
  const watchedSlug = watch("slug");
  const watchedExcerpt = watch("excerpt");
  const watchedCategoryId = watch("categoryId");
  const watchedPublishedAt = watch("publishedAt");
  const watchedTags = watch("tags");
  const watchedMetaDesc = watch("metaDescription");
  const watchedMetaKw = watch("metaKeywords");

  useEffect(() => {
    if (!isInitialLoadRef.current) {
      markUnsaved();
    }
  }, [watchedTitle, watchedSlug, watchedExcerpt, watchedCategoryId, watchedPublishedAt, watchedTags, watchedMetaDesc, watchedMetaKw, featuredImage]);

  // ─── Autosave with debounce + cancellation ────────────────────
  const scheduleAutosave = useCallback(() => {
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }
    autosaveTimerRef.current = setTimeout(() => {
      if (postId) {
        performSave("autosave");
      }
    }, 3000);
  }, [postId]);

  // ─── Unsaved changes protection ───────────────────────────────
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isNavigatingRef.current) return;
      if (saveIndicator === "unsaved" || saveIndicator === "saving") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [saveIndicator]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  // ─── HTML Mode Toggle Logic ───────────────────────────────────
  const switchToHtmlMode = useCallback(() => {
    if (!editor) return;
    setHtmlContent(editor.getHTML());
    setHtmlMode(true);
  }, [editor]);

  const switchToVisualMode = useCallback(() => {
    if (!editor) return;
    editor.commands.setContent(htmlContent);
    setHtmlMode(false);
  }, [editor, htmlContent]);

  // ─── Insert Image from Media Library ──────────────────────────
  const handleInsertContentImage = useCallback(
    (url: string) => {
      if (!editor) return;
      if (htmlMode) {
        editor.commands.setContent(htmlContent);
        setHtmlMode(false);
      }
      editor.chain().focus().setImage({ src: url }).run();
      setContentImagePickerOpen(false);
    },
    [editor, htmlMode, htmlContent]
  );

  // ─── Thumbnail from Media Library ─────────────────────────────
  const handleSelectThumbnail = useCallback((url: string) => {
    setFeaturedImage(url);
    setThumbnailPickerOpen(false);
  }, []);

  // ─── Core save function ───────────────────────────────────────
  const performSave = useCallback(
    async (
      mode: "manual" | "autosave" | "publish" | "unpublish",
      formData?: PostFormData
    ) => {
      const data = formData || getValues();

      // Diff check: skip autosave if nothing changed
      if (mode === "autosave" && !hasChanges()) {
        return;
      }

      // Validate required fields for non-autosave
      if (!data.title && mode !== "autosave") {
        toast.error("Judul wajib diisi");
        return;
      }

      // Cancel pending request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      // Cancel pending autosave timer
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsSaving(true);
      setSaveIndicator("saving");

      // Determine target status
      let targetStatus = status;
      if (mode === "publish") targetStatus = "published";
      if (mode === "unpublish") targetStatus = "draft";

      // Get content
      let content = "";
      if (htmlMode) {
        content = htmlContent;
      } else {
        content = editor?.getHTML() || "";
      }

      // Handle custom publishedAt, format it to ISO string for backend
      let isoPublishedAt = undefined;
      if (data.publishedAt) {
        // Assume data.publishedAt is local time YYYY-MM-DDTHH:mm
        isoPublishedAt = new Date(data.publishedAt).toISOString();
      }

      const body = {
        ...data,
        content,
        status: targetStatus,
        publishedAt: isoPublishedAt,
        featuredImage: featuredImage || null,
      };

      try {
        const url = postId ? `/api/posts/${postId}` : "/api/posts";
        const method = postId ? "PUT" : "POST";

        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: controller.signal,
        });

        if (res.status === 409) {
          toast.error("Slug sudah digunakan, pilih slug lain");
          setSaveIndicator("error");
          return;
        }

        if (!res.ok) throw new Error("Failed to save");

        const savedPost = await res.json();

        // Update local state from server response
        setStatus(savedPost.status || targetStatus);
        if (savedPost.createdAt || savedPost.created_at) {
          setCreatedAt(savedPost.createdAt || savedPost.created_at);
        }
        setUpdatedAt(savedPost.updatedAt || savedPost.updated_at || new Date().toISOString());
        if (savedPost.publishedAt || savedPost.published_at) {
          setPublishedAt(savedPost.publishedAt || savedPost.published_at);
        }
        if (mode === "unpublish") {
          setPublishedAt(null);
        }

        // Update snapshot
        lastSavedSnapshotRef.current = buildSnapshot(data);
        setSaveIndicator("saved");

        // Toast only for manual actions, not autosave
        if (mode === "publish") {
          toast.success("Berita berhasil dipublish! Konten sekarang live.");
        } else if (mode === "unpublish") {
          toast.success("Berita di-unpublish. Kembali ke draft.");
        } else if (mode === "manual") {
          toast.success("Draft tersimpan");
        }
        // autosave → no toast, just indicator update

        // Redirect to edit page if new post
        if (!postId && savedPost.id) {
          isNavigatingRef.current = true;
          window.location.href = `/admin/posts/${savedPost.id}`;
        }
      } catch (err: any) {
        if (err.name === "AbortError") return; // Cancelled, ignore
        toast.error("Gagal menyimpan berita");
        setSaveIndicator("error");
      } finally {
        setIsSaving(false);
      }
    },
    [editor, status, featuredImage, postId, htmlMode, htmlContent, getValues, hasChanges, buildSnapshot]
  );

  // ─── Action handlers ─────────────────────────────────────────
  const handleSaveDraft = useCallback(() => {
    handleSubmit((data) => performSave("manual", data))();
  }, [handleSubmit, performSave]);

  const handlePublish = useCallback(async () => {
    // Flush pending autosave first, then publish
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    handleSubmit((data) => performSave("publish", data))();
  }, [handleSubmit, performSave]);

  const handleUnpublish = useCallback(() => {
    setShowUnpublishConfirm(false);
    handleSubmit((data) => performSave("unpublish", data))();
  }, [handleSubmit, performSave]);

  // ─── Save Indicator Component ─────────────────────────────────
  const SaveStatusIndicator = () => {
    const config: Record<SaveIndicator, { icon: React.ReactNode; text: string; className: string }> = {
      idle: { icon: <Cloud className="h-3.5 w-3.5" />, text: "", className: "text-slate-400" },
      unsaved: { icon: <CircleAlert className="h-3.5 w-3.5" />, text: "Belum disimpan", className: "text-amber-500" },
      saving: { icon: <Loader2 className="h-3.5 w-3.5 animate-spin" />, text: "Menyimpan...", className: "text-blue-500" },
      saved: { icon: <Check className="h-3.5 w-3.5" />, text: "Tersimpan otomatis", className: "text-green-600" },
      error: { icon: <CloudOff className="h-3.5 w-3.5" />, text: "Gagal menyimpan", className: "text-red-500" },
    };
    const c = config[saveIndicator];
    if (saveIndicator === "idle") return null;
    return (
      <span className={`flex items-center gap-1.5 text-xs font-medium ${c.className} transition-all`}>
        {c.icon}
        {c.text}
      </span>
    );
  };

  // ─── Loading state ────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const isPublished = status === "published";

  return (
    <div className="space-y-4">
      {/* ─── Header ──────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <a href="/admin/posts">
              <ArrowLeft className="h-4 w-4" />
            </a>
          </Button>
          <div>
            <h1 className="text-xl font-bold">
              {postId ? "Edit Berita" : "Buat Berita Baru"}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant="outline"
                className={
                  isPublished
                    ? "bg-green-100 text-green-800 border-green-200"
                    : "bg-yellow-100 text-yellow-800 border-yellow-200"
                }
              >
                {isPublished ? "Published" : "Draft"}
              </Badge>
              <SaveStatusIndicator />
            </div>
          </div>
        </div>

        {/* ─── State-aware action buttons ───────────────────── */}
        <div className="flex items-center gap-2">
          {/* Save button — always visible */}
          <Button
            variant="outline"
            onClick={handleSaveDraft}
            disabled={isSaving}
          >
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="mr-2 h-4 w-4" />
            {isPublished ? "Simpan" : "Simpan Draft"}
          </Button>

          {isPublished ? (
            <>
              {/* Unpublish */}
              <Button
                variant="outline"
                className="border-amber-300 text-amber-700 hover:bg-amber-50"
                onClick={() => setShowUnpublishConfirm(true)}
                disabled={isSaving}
              >
                Unpublish
              </Button>
              {/* Preview Draft */}
              <Button variant="outline" asChild>
                <a
                  href={`/berita/${watch("slug") || "preview"}?preview=true`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Preview
                </a>
              </Button>
            </>
          ) : (
            <>
              {/* Preview Draft */}
              <Button variant="outline" asChild>
                <a
                  href={`/berita/${watch("slug") || "preview"}?preview=true`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Preview
                </a>
              </Button>
              {/* Publish */}
              <Button
                onClick={handlePublish}
                disabled={isSaving}
              >
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <Send className="mr-2 h-4 w-4" />
                Publish
              </Button>
            </>
          )}
        </div>
      </div>

      <Separator />

      {/* ─── Two column layout ───────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column — Main content */}
        <div className="lg:col-span-2 space-y-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Judul Berita</Label>
            <Input
              id="title"
              placeholder="Masukkan judul berita..."
              className="text-lg font-semibold"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Slug */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="slug">Slug (URL)</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={() => setAutoSlug(!autoSlug)}
              >
                {autoSlug ? "Edit Manual" : "Auto Generate"}
              </Button>
            </div>
            <Input
              id="slug"
              placeholder="judul-berita"
              disabled={autoSlug}
              {...register("slug")}
            />
            {errors.slug && (
              <p className="text-sm text-destructive">{errors.slug.message}</p>
            )}
          </div>

          {/* Tiptap Editor — Document Canvas */}
          <div className="space-y-2">
            <Label>Konten</Label>
            <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              {/* Toolbar — refined, subtle */}
              <div className="editor-toolbar">
                {/* Primary: Formatting */}
                {!htmlMode && (
                  <>
                    <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("bold") ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleBold().run()} title="Bold">
                      <Bold className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("italic") ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleItalic().run()} title="Italic">
                      <Italic className="h-4 w-4" />
                    </Button>
                    <Separator orientation="vertical" className="h-6 mx-0.5" />
                    <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("heading", { level: 2 }) ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} title="Heading 2">
                      <Heading2 className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("heading", { level: 3 }) ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} title="Heading 3">
                      <Heading3 className="h-4 w-4" />
                    </Button>
                    <Separator orientation="vertical" className="h-6 mx-0.5" />
                    <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("bulletList") ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleBulletList().run()} title="Bullet List">
                      <List className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("orderedList") ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleOrderedList().run()} title="Numbered List">
                      <ListOrdered className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 ${editor?.isActive("blockquote") ? "bg-slate-200" : ""}`} onClick={() => editor?.chain().focus().toggleBlockquote().run()} title="Quote">
                      <Quote className="h-4 w-4" />
                    </Button>
                    <Separator orientation="vertical" className="h-6 mx-0.5" />
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => setContentImagePickerOpen(true)} title="Sisipkan Gambar">
                      <ImageIcon className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => editor?.chain().focus().setHorizontalRule().run()} title="Garis Pemisah">
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Separator orientation="vertical" className="h-6 mx-0.5" />
                    {/* Secondary: Code & technical */}
                    <Button type="button" variant="ghost" size="icon" className={`h-8 w-8 text-slate-400 ${editor?.isActive("codeBlock") ? "bg-slate-200 text-slate-700" : ""}`} onClick={() => editor?.chain().focus().toggleCodeBlock().run()} title="Code Block">
                      <Code className="h-3.5 w-3.5" />
                    </Button>
                    <Separator orientation="vertical" className="h-6 mx-0.5" />
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-slate-400" onClick={() => editor?.chain().focus().undo().run()} title="Undo">
                      <Undo className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-slate-400" onClick={() => editor?.chain().focus().redo().run()} title="Redo">
                      <Redo className="h-3.5 w-3.5" />
                    </Button>
                  </>
                )}

                {/* Spacer */}
                <div className="flex-1" />

                {/* HTML / Visual Toggle — secondary */}
                <Button
                  type="button"
                  variant={htmlMode ? "default" : "ghost"}
                  size="sm"
                  className="h-7 gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-600"
                  onClick={htmlMode ? switchToVisualMode : switchToHtmlMode}
                >
                  {htmlMode ? (
                    <><Pencil className="h-3 w-3" /> Visual</>
                  ) : (
                    <><FileCode className="h-3 w-3" /> HTML</>
                  )}
                </Button>
              </div>

              {/* Editor Canvas */}
              <div className="editor-canvas">
                {htmlMode ? (
                  <textarea
                    className="html-source-editor w-full min-h-[500px]"
                    value={htmlContent}
                    onChange={(e) => {
                      setHtmlContent(e.target.value);
                      markUnsaved();
                    }}
                    spellCheck={false}
                    placeholder="<p>Tulis HTML di sini...</p>"
                  />
                ) : (
                  <EditorContent editor={editor} />
                )}
              </div>

              {/* Metrics Bar */}
              <EditorMetrics editor={editor} htmlMode={htmlMode} htmlContent={htmlContent} />
            </div>
          </div>
        </div>

        {/* ─── Right column — Sidebar ────────────────────────── */}
        <div className="space-y-4">
          {/* Publish Panel */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Status & Informasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Tanggal Publikasi Input */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground font-normal">Tanggal Publikasi / Jadwal</Label>
                <Input
                  type="datetime-local"
                  className="h-8 text-xs"
                  {...register("publishedAt")}
                />
              </div>

              <Separator />

              {/* Dates & Author info */}
              {postId && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Dibuat</span>
                    <span className="text-xs text-slate-600">{formatDate(createdAt)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Diperbarui</span>
                    <span className="text-xs text-slate-600">{formatDate(updatedAt)}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Thumbnail */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Thumbnail</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {featuredImage ? (
                <div className="relative rounded-md overflow-hidden group">
                  <img
                    src={featuredImage}
                    alt="Thumbnail"
                    className="w-full h-32 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setThumbnailPickerOpen(true)}
                    >
                      Ganti
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => setFeaturedImage("")}
                    >
                      Hapus
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setThumbnailPickerOpen(true)}
                  className="w-full border-2 border-dashed rounded-md p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors"
                >
                  <ImageIcon className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Klik untuk pilih dari Media Library
                  </p>
                </button>
              )}
            </CardContent>
          </Card>

          {/* Categories & Tags */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Pengaturan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Kategori</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-xs h-6"
                    onClick={() => setCategoryManagerOpen(true)}
                  >
                    <Settings className="mr-1 h-3 w-3" />
                    Kelola
                  </Button>
                </div>
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  {...register("categoryId")}
                >
                  <option value="">Pilih Kategori...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <div className="flex flex-col gap-2">
                  <Input
                    id="tags"
                    placeholder="Contoh: pendidikan, sekolah, wisuda"
                    {...register("tags")}
                  />
                  {watchedTags && (
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {watchedTags
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean)
                        .map((tag, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs font-normal">
                            {tag}
                          </Badge>
                        ))}
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Pisahkan dengan koma
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Excerpt */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Ringkasan</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Ringkasan singkat berita ini..."
                rows={3}
                {...register("excerpt")}
              />
            </CardContent>
          </Card>

          {/* SEO */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">SEO</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="metaDescription">Meta Description</Label>
                <Textarea
                  id="metaDescription"
                  placeholder="Deskripsi untuk mesin pencari..."
                  rows={2}
                  {...register("metaDescription")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="metaKeywords">Meta Keywords</Label>
                <Input
                  id="metaKeywords"
                  placeholder="keyword1, keyword2"
                  {...register("metaKeywords")}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ─── Unpublish Confirm Dialog ────────────────────────── */}
      {showUnpublishConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowUnpublishConfirm(false)}
          />
          <div className="relative bg-white rounded-xl shadow-2xl border border-slate-200 p-6 max-w-sm w-full mx-4 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-base font-bold text-slate-900">
              Unpublish artikel ini?
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              Artikel akan kembali menjadi draft dan tidak tampil di website publik.
            </p>
            <div className="flex justify-end gap-2 mt-5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowUnpublishConfirm(false)}
              >
                Batal
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={handleUnpublish}
                disabled={isSaving}
              >
                {isSaving && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
                Unpublish
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Modals ──────────────────────────────────────────── */}
      <CategoryManager
        open={categoryManagerOpen}
        onOpenChange={setCategoryManagerOpen}
      />
      <MediaPickerDialog
        open={thumbnailPickerOpen}
        onOpenChange={setThumbnailPickerOpen}
        onSelect={handleSelectThumbnail}
        title="Pilih Thumbnail"
      />
      <MediaPickerDialog
        open={contentImagePickerOpen}
        onOpenChange={setContentImagePickerOpen}
        onSelect={handleInsertContentImage}
        title="Sisipkan Gambar ke Konten"
      />
    </div>
  );
}
