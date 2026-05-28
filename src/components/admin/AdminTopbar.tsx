import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AdminTopbarProps {
  userName?: string;
  userRole?: string;
  userPhoto?: string;
}

export function AdminTopbar({ userName = "Admin Profile", userRole = "Super Admin", userPhoto }: AdminTopbarProps) {
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/admin/login';
    } catch (error) {
      console.error("Gagal logout", error);
    }
  };

  return (
    <header className="flex justify-between items-center h-16 px-4 md:px-8 sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-300 z-40 w-full max-w-full overflow-hidden shrink-0">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('toggle-admin-sidebar'))}
          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg lg:hidden shrink-0"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>

        {/* Breadcrumb / context area — intentionally empty for now */}
        <div className="hidden sm:block" />
      </div>

      <div className="flex items-center gap-2 sm:gap-6 shrink-0 min-w-0">
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          <a href="/" target="_blank" title="Visit Site" className="relative p-2 text-slate-600 hover:bg-slate-100 hover:text-blue-600 rounded-full transition-colors flex items-center justify-center">
            <span className="material-symbols-outlined">globe</span>
          </a>
          <button className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors hidden xs:flex">
            <span className="material-symbols-outlined">help</span>
          </button>
        </div>

        <div className="h-8 w-[1px] bg-slate-200 shrink-0"></div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center gap-3 cursor-pointer min-w-0 hover:bg-slate-50 py-1 pl-3 pr-1 -mr-1 rounded-full transition-colors">
              <div className="text-right hidden sm:block min-w-0 max-w-[150px]">
                <p className="text-sm font-semibold text-slate-900 truncate">{userName}</p>
                <p className="text-xs text-slate-500 truncate capitalize">{userRole}</p>
              </div>
              <div className="w-10 h-10 rounded-full border-2 border-blue-100 overflow-hidden bg-slate-100 flex items-center justify-center shrink-0">
                {userPhoto ? (
                  <img src={userPhoto} alt={userName} className="w-full h-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-slate-400">person</span>
                )}
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 mt-2 rounded-xl shadow-lg border-slate-200">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none text-slate-900">{userName}</p>
                <p className="text-xs leading-none text-slate-500">{userRole}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <a href="/admin/profile" className="cursor-pointer flex items-center py-2">
                <span className="material-symbols-outlined mr-2 text-[18px]">person</span>
                Profil Anda
              </a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer py-2">
              <span className="material-symbols-outlined mr-2 text-[18px]">logout</span>
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
