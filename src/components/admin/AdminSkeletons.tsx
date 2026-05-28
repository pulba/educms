import { Skeleton } from "@/components/ui/skeleton";

/**
 * Skeleton loading states for all admin pages.
 * These provide a polished loading experience instead of spinner-only states.
 */

/** Skeleton for stat cards row (used in staff, dashboard, etc.) */
export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <Skeleton className="w-12 h-12 rounded-xl" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-14" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Skeleton for table rows (used in staff, posts, etc.) */
export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Toolbar skeleton */}
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-72 rounded-xl" />
          <Skeleton className="h-10 w-20 rounded-xl" />
        </div>
        <Skeleton className="h-8 w-48 rounded-xl" />
      </div>
      {/* Table header skeleton */}
      <div className="border-b bg-slate-50/50 px-8 py-4 flex gap-6">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-3 rounded" style={{ width: `${60 + Math.random() * 60}px` }} />
        ))}
      </div>
      {/* Table rows skeleton */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div key={rowIdx} className="flex items-center gap-6 px-8 py-5 border-b border-slate-50 last:border-0">
          {/* Avatar */}
          <div className="flex items-center gap-4 w-56">
            <Skeleton className="w-14 h-14 rounded-full shrink-0" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
          {/* Other columns */}
          {Array.from({ length: cols - 2 }).map((_, colIdx) => (
            <div key={colIdx} className="flex-1">
              <Skeleton className="h-4 w-full max-w-24" />
            </div>
          ))}
          {/* Actions */}
          <div className="flex gap-2 ml-auto">
            <Skeleton className="h-8 w-8 rounded-xl" />
            <Skeleton className="h-8 w-8 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Skeleton for card grid (used in announcements, banners, etc.) */
export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 space-y-3">
            <div className="flex justify-between items-start">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-3 w-48" />
          </div>
          <div className="px-6 pb-4 space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <div className="px-6 py-3 border-t bg-slate-50/50 flex justify-between items-center">
            <Skeleton className="h-5 w-24 rounded-full" />
            <div className="flex gap-1">
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Skeleton for inbox / master-detail (used in inbox page) */
export function InboxSkeleton() {
  return (
    <div className="flex h-[calc(100vh-140px)] bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      {/* Left column - message list */}
      <div className="w-full md:w-[380px] border-r flex flex-col">
        {/* Toolbar */}
        <div className="p-4 border-b bg-slate-50/50 flex items-center gap-4">
          <Skeleton className="h-9 w-48 rounded-lg" />
          <Skeleton className="h-10 flex-1 rounded-xl" />
        </div>
        {/* Messages */}
        <div className="flex-1 divide-y divide-slate-100">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="p-4 space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-12" />
              </div>
              <Skeleton className="h-3 w-48" />
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </div>
      </div>
      {/* Right column - placeholder */}
      <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-slate-50/30">
        <Skeleton className="w-24 h-24 rounded-3xl mb-6" />
        <Skeleton className="h-5 w-32 mb-2" />
        <Skeleton className="h-3 w-48" />
      </div>
    </div>
  );
}

/** Skeleton for media grid (used in media page) */
export function MediaGridSkeleton() {
  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex justify-between items-center">
        <Skeleton className="h-10 w-72 rounded-xl" />
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>
      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array.from({ length: 15 }).map((_, i) => (
          <div key={i} className="rounded-xl overflow-hidden border border-slate-200 bg-white">
            <Skeleton className="aspect-square w-full" />
            <div className="p-3 space-y-1.5">
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-2.5 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton for settings page */
export function SettingsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Tab bar */}
      <Skeleton className="h-10 w-96 rounded-lg" />
      {/* Settings form */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        ))}
        <Skeleton className="h-10 w-32 rounded-xl" />
      </div>
    </div>
  );
}

/** Generic page-level skeleton with header + content */
export function PageSkeleton() {
  return (
    <div className="space-y-8 p-6 lg:p-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-11 w-36 rounded-xl" />
      </div>
      <StatCardsSkeleton />
      <TableSkeleton />
    </div>
  );
}
