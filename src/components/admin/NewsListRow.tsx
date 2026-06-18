import React from 'react';
import { NewsStatusBadge } from "./NewsStatusBadge";

interface NewsItem {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  featuredImage: string | null;
  status: string | null;
  authorId?: string | null;
  authorName?: string | null;
  createdAt: string | null;
  deletedAt?: string | null;
  category?: string;
}

interface NewsListRowProps {
  item: NewsItem;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onPreview: (id: number) => void;
  onRestore?: (id: number) => void;
  isTrash?: boolean;
}

export function NewsListRow({ item, onEdit, onDelete, onPreview, onRestore, isTrash = false }: NewsListRowProps) {
  const formattedDate = item.createdAt ? new Date(item.createdAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }) : "—";

  const editUrl = `/admin/posts/${item.id}`;

  return (
    <tr className="hover:bg-blue-50/30 transition-colors group border-b border-slate-100 last:border-0 relative block lg:table-row">

      {/* ========================================= */}
      {/* MOBILE / TABLET CARD LAYOUT               */}
      {/* ========================================= */}
      <td className="lg:hidden block p-4 sm:p-5 border-none" colSpan={4}>
        <div className="space-y-3">
          {/* Title */}
          <a
            href={isTrash ? undefined : editUrl}
            className={`block min-w-0 ${isTrash ? 'cursor-default' : 'group/title cursor-pointer'}`}
            title={isTrash ? undefined : "Edit berita"}
          >
            <div className="flex gap-3 items-start">
              {/* Thumbnail */}
              <div className="w-16 h-12 shrink-0 bg-slate-100 rounded overflow-hidden flex items-center justify-center border border-slate-200 mt-0.5">
                {item.featuredImage ? (
                  <img src={item.featuredImage} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-slate-300">image</span>
                )}
              </div>
              
              {/* Text */}
              <div className="min-w-0 flex-1">
                <span
                  className={`block text-xs md:text-sm font-semibold leading-snug min-w-0 ${isTrash ? 'text-slate-500' : 'text-slate-800 group-hover/title:text-blue-700 transition-colors'}`}
                  style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical' as const,
                    overflow: 'hidden',
                  }}
                >
                  {item.title}
                </span>
                {item.excerpt && (
                  <span 
                    className="block text-[10px] sm:text-xs text-slate-500 mt-1"
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 1,
                      WebkitBoxOrient: 'vertical' as const,
                      overflow: 'hidden',
                    }}
                  >
                    {item.excerpt}
                  </span>
                )}
              </div>
            </div>
          </a>

          {/* Status & Date */}
          <div className="flex items-center gap-2">
            <NewsStatusBadge status={item.status ?? "draft"} />
            <span className="text-[10px] text-slate-400">•</span>
            <span className="text-[10px] sm:text-xs text-slate-500 font-medium">{formattedDate}</span>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-100/60">
            {isTrash ? (
              <>
                <button onClick={() => onRestore?.(item.id)} className="h-8 px-3 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 rounded-lg border border-slate-100 transition-all active:scale-95 text-xs font-medium gap-1.5" title="Pulihkan">
                  <span className="material-symbols-outlined text-base">restore</span>
                  Pulihkan
                </button>
                <button onClick={() => onDelete(item.id)} className="h-8 px-3 flex items-center justify-center text-red-500 hover:bg-red-50 rounded-lg border border-slate-100 transition-all active:scale-95 text-xs font-medium gap-1.5" title="Hapus Permanen">
                  <span className="material-symbols-outlined text-base">delete_forever</span>
                  Hapus
                </button>
              </>
            ) : (
              <>
                <button onClick={() => onPreview(item.id)} className="h-9 w-9 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-100 transition-all active:scale-95" title="Preview">
                  <span className="material-symbols-outlined text-lg">visibility</span>
                </button>
                <button onClick={() => onEdit(item.id)} className="h-9 w-9 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-100 transition-all active:scale-95" title="Edit">
                  <span className="material-symbols-outlined text-lg">edit</span>
                </button>
                <button onClick={() => onDelete(item.id)} className="h-9 w-9 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-slate-100 transition-all active:scale-95" title="Hapus">
                  <span className="material-symbols-outlined text-lg">delete</span>
                </button>
              </>
            )}
          </div>
        </div>
      </td>

      {/* ========================================= */}
      {/* DESKTOP TABLE LAYOUT                        */}
      {/* ========================================= */}

      {/* Title */}
      <td className="hidden lg:table-cell px-6 py-4 min-w-0 align-middle">
        <a
          href={isTrash ? undefined : editUrl}
          className={`block min-w-0 ${isTrash ? 'cursor-default' : 'group/title cursor-pointer'}`}
          title={isTrash ? undefined : "Edit berita"}
        >
          <div className="flex gap-4 items-center">
            {/* Thumbnail */}
            <div className="w-16 h-11 shrink-0 bg-slate-100 rounded overflow-hidden flex items-center justify-center border border-slate-200">
              {item.featuredImage ? (
                <img src={item.featuredImage} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="material-symbols-outlined text-slate-300 text-xl">image</span>
              )}
            </div>

            {/* Text */}
            <div className="min-w-0 flex-1">
              <span
                className={`block text-sm font-semibold leading-snug min-w-0 ${isTrash ? 'text-slate-500' : 'text-slate-800 group-hover/title:text-blue-700 transition-colors'}`}
                style={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical' as const, overflow: 'hidden' }}
              >
                {item.title}
              </span>
              {item.excerpt && (
                <span 
                  className="block text-xs text-slate-500 mt-1"
                  style={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical' as const, overflow: 'hidden' }}
                >
                  {item.excerpt}
                </span>
              )}
            </div>
          </div>
        </a>
      </td>

      {/* Status */}
      <td className="hidden lg:table-cell px-6 py-4 w-28 align-middle">
        <NewsStatusBadge status={item.status ?? "draft"} />
      </td>

      {/* Date */}
      <td className="hidden lg:table-cell px-6 py-4 text-sm text-slate-500 font-medium whitespace-nowrap w-28 align-middle">
        {formattedDate}
      </td>

      {/* Actions */}
      <td className="hidden lg:table-cell px-6 py-4 text-right w-36 align-middle">
        <div className="flex justify-end gap-1.5">
          {isTrash ? (
            <>
              <button onClick={() => onRestore?.(item.id)} className="h-8 px-2.5 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 rounded-lg border border-slate-100 transition-all text-xs font-medium gap-1" title="Pulihkan">
                <span className="material-symbols-outlined text-base">restore</span>
                Pulihkan
              </button>
              <button onClick={() => onDelete(item.id)} className="h-8 w-8 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-slate-100 transition-all" title="Hapus Permanen">
                <span className="material-symbols-outlined text-lg">delete_forever</span>
              </button>
            </>
          ) : (
            <>
              <button onClick={() => onPreview(item.id)} className="h-8 w-8 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-100 transition-all" title="Preview">
                <span className="material-symbols-outlined text-lg">visibility</span>
              </button>
              <button onClick={() => onEdit(item.id)} className="h-8 w-8 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-100 transition-all" title="Edit">
                <span className="material-symbols-outlined text-lg">edit</span>
              </button>
              <button onClick={() => onDelete(item.id)} className="h-8 w-8 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-slate-100 transition-all" title="Hapus">
                <span className="material-symbols-outlined text-lg">delete</span>
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
