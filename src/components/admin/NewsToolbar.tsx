import React from 'react';

interface NewsToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  onAddClick: () => void;
  canAdd?: boolean;
  statusFilter?: string;
  onStatusChange?: (val: string) => void;
}

export function NewsToolbar({ search, onSearchChange, onAddClick, canAdd = true }: NewsToolbarProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full max-w-full min-w-0">
      {/* Search */}
      <div className="relative flex-1 min-w-0">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
        <input 
          className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm" 
          placeholder="Cari judul berita..." 
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {/* Add Button */}
      {canAdd && (
        <button 
          onClick={onAddClick}
          className="w-full sm:w-auto bg-blue-900 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-blue-800 transition-all flex items-center justify-center active:scale-95 shrink-0 whitespace-nowrap text-sm gap-1.5"
        >
          <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'wght' 600" }}>add</span>
          Tambah Berita
        </button>
      )}
    </div>
  );
}
