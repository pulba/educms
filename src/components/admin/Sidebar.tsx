import React, { useState, useEffect, useMemo } from 'react';
import { cn } from "@/lib/utils";
import { toast } from 'sonner';
import { getHiddenMenuPaths, type Role } from "@/lib/rbac";
import { getSchoolTerminology, type TerminologyData } from "@/lib/terminology";

interface SubMenuItem {
  id: string;
  title: string;
  href: string;
  icon: string;
  termKey?: string;
}

interface MenuGroup {
  id: string;
  title: string;
  icon: string;
  items: SubMenuItem[];
}

type MenuItem = SubMenuItem | MenuGroup;

const MENU_STRUCTURE: MenuItem[] = [
  { id: "dashboard", title: "Dashboard", href: "/admin", icon: "dashboard" },
  {
    id: "content",
    title: "Konten Website",
    icon: "language",
    items: [
      { id: "posts", title: "Berita", href: "/admin/posts", icon: "news" },
      { id: "announcements", title: "Pengumuman", href: "/admin/announcements", icon: "campaign" },
      { id: "banners", title: "Banner & Gallery", href: "/admin/banners", icon: "view_carousel" },
      { id: "menus", title: "Menu Website", href: "/admin/menus", icon: "menu" },
    ]
  },
  {
    id: "academic",
    title: "Data Akademik",
    icon: "school",
    items: [
      { id: "staff", title: "Guru & Staff", href: "/admin/staff", icon: "group", termKey: "teacher" },
      { id: "osis", title: "Pengurus OSIS", href: "/admin/osis", icon: "groups" },
      { id: "ekstrakurikuler", title: "Ekstrakurikuler", href: "/admin/ekstrakurikuler", icon: "sports_basketball", termKey: "extracurricular" },
      { id: "majors", title: "Jurusan", href: "/admin/majors", icon: "account_tree", termKey: "major" },
      { id: "admissions", title: "Pendaftaran", href: "/admin/admissions", icon: "school", termKey: "admissions" },
    ]
  },
  { id: "inbox", title: "Pesan Masuk", href: "/admin/inbox", icon: "mail" },
  { id: "media", title: "Media Library", href: "/admin/media", icon: "image" },
  {
    id: "system",
    title: "Sistem",
    icon: "settings",
    items: [
      { id: "users", title: "Pengguna & Akses", href: "/admin/users", icon: "admin_panel_settings" },
      { id: "settings", title: "Profil & Pengaturan", href: "/admin/settings", icon: "settings" },
    ]
  }
];

export function Sidebar({ className, userRole = "viewer", schoolLogo = "", schoolName = "Admin Panel" }: { className?: string; userRole?: string; schoolLogo?: string; schoolName?: string }) {
  const [currentPath, setCurrentPath] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [terminology, setTerminology] = useState<TerminologyData | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Fetch terminology
  useEffect(() => {
    fetch('/api/profile')
      .then(res => res.json())
      .then(data => {
        if (data && data.terminology) {
          const termStr = typeof data.terminology === 'string'
            ? data.terminology
            : JSON.stringify(data.terminology);
          setTerminology(getSchoolTerminology(termStr));
        }
      })
      .catch(console.error);
  }, []);

  // Filter menu items based on user role and map dynamic labels
  const hiddenPaths = useMemo(() => getHiddenMenuPaths(userRole as Role), [userRole]);
  const visibleMenuItems = useMemo(() => {
    return MENU_STRUCTURE
      .map(menu => {
        if ('href' in menu) {
          if (hiddenPaths.has(menu.href)) return null;
          let title = menu.title;
          if (menu.termKey && terminology) {
            const dict = terminology.dictionary as any;
            if (dict[menu.termKey]?.label) title = dict[menu.termKey].label;
          }
          return { ...menu, title };
        }

        const visibleItems = menu.items
          .filter(item => !hiddenPaths.has(item.href))
          .map(item => {
            let title = item.title;
            if (item.termKey && terminology) {
              const dict = terminology.dictionary as any;
              if (dict[item.termKey]?.label) title = dict[item.termKey].label;
            }
            return { ...item, title };
          });

        if (visibleItems.length === 0) return null;

        return {
          ...menu,
          items: visibleItems
        };
      })
      .filter(Boolean) as MenuItem[];
  }, [hiddenPaths, terminology]);

  // ponytail: auto-expand active group on path or menu list change. single open ID state.
  useEffect(() => {
    if (!currentPath) return;
    const activeGroup = visibleMenuItems.find(menu => 
      'items' in menu && menu.items.some(item => currentPath === item.href || (item.href !== '/admin' && currentPath.startsWith(item.href)))
    );
    if (activeGroup) {
      setOpenMenuId(activeGroup.id);
    }
  }, [currentPath, visibleMenuItems]);

  useEffect(() => {
    const root = document.documentElement;
    if (isMobileOpen) {
      root.setAttribute('data-sidebar-state', 'mobile-open');
    } else if (window.innerWidth < 1024) {
      root.setAttribute('data-sidebar-state', 'mobile-closed');
    } else if (!isSidebarOpen) {
      root.setAttribute('data-sidebar-state', 'collapsed');
    } else {
      root.setAttribute('data-sidebar-state', 'expanded');
    }
  }, [isSidebarOpen, isMobileOpen]);

  useEffect(() => {
    // Set active path, removing trailing slash if any
    const path = window.location.pathname;
    setCurrentPath(path);

    // Auto-close mobile menu on path change
    setIsMobileOpen(false);
  }, []);

  useEffect(() => {
    // Listen for custom Astro navigation event to update path
    const handleAstroNavigate = () => {
      setCurrentPath(window.location.pathname);
      setIsMobileOpen(false);
    };
    document.addEventListener('astro:page-load', handleAstroNavigate);

    const handleToggle = () => setIsMobileOpen(prev => !prev);
    const handleResize = () => {
      const width = window.innerWidth;
      if (width >= 1024) {
        setIsMobileOpen(false);
      }
    };

    window.addEventListener('toggle-admin-sidebar', handleToggle);
    window.addEventListener('resize', handleResize);

    // Initialize resize state once on first mount (will be persisted by ViewTransitions)
    handleResize();

    return () => {
      document.removeEventListener('astro:page-load', handleAstroNavigate);
      window.removeEventListener('toggle-admin-sidebar', handleToggle);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[60] lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 h-full bg-white border-r border-slate-200 transition-all duration-300 ease-in-out flex flex-col z-[70] shadow-xl lg:shadow-none shrink-0",
          isSidebarOpen ? "w-64" : "w-16",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          className
        )}
      >
        {/* Header Sidebar */}
        <div
          className={cn(
            "flex items-center p-3 h-16 shrink-0",
            isSidebarOpen ? "justify-between" : "justify-center"
          )}
        >
          {/* Logo (Hanya tampil saat terbuka) */}
          {isSidebarOpen && (
            <div className="flex items-center gap-3 px-2 animate-in fade-in duration-200">
              {schoolLogo ? (
                <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center shrink-0 border border-slate-100 bg-slate-50">
                  <img src={schoolLogo} alt="Logo" className="w-full h-full object-contain" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-lg bg-blue-900 flex items-center justify-center text-white shrink-0">
                  <span className="material-symbols-outlined text-[18px]">school</span>
                </div>
              )}
              <div className="overflow-hidden whitespace-nowrap">
                <h2 className="text-lg font-bold text-blue-900 leading-tight truncate max-w-[140px]" title={schoolName}>{schoolName}</h2>
                <p className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">School CMS</p>
              </div>
            </div>
          )}

          {/* Tombol Toggle dengan Tooltip Hover */}
          {/* Disembunyikan di ukuran mobile/tablet karena navigasinya lewat AdminTopbar */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="hidden lg:flex group relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors focus:outline-none items-center justify-center shrink-0"
          >
            {/* Modern Sidebar Toggle Icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <path d="M9 3v18" />
            </svg>

            {/* Tooltip Absolute (Hanya muncul saat di-hover) */}
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md shadow-sm opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50">
              {isSidebarOpen ? 'Tutup sidebar' : 'Buka sidebar'}
            </div>
          </button>
        </div>

        {/* Menu Navigasi */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 space-y-1 no-scrollbar">
          {visibleMenuItems.map((menu) => {
            const isGroup = 'items' in menu;

            if (!isGroup) {
              const item = menu as SubMenuItem;
              const isActive = currentPath === item.href || (item.href !== '/admin' && currentPath.startsWith(item.href));

              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center py-3 transition-colors group relative rounded-none",
                    isActive
                      ? "bg-slate-100 text-slate-900 font-semibold border-r-4 border-blue-900"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                    !isSidebarOpen ? "justify-center px-0" : "px-6 gap-3"
                  )}
                >
                  <span className="material-symbols-outlined text-[20px] shrink-0">{item.icon}</span>

                  {isSidebarOpen && (
                    <span className="text-sm font-medium whitespace-nowrap animate-in fade-in duration-200">
                      {item.title}
                    </span>
                  )}

                  {!isSidebarOpen && (
                    <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md shadow-sm opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50">
                      {item.title}
                    </div>
                  )}
                </a>
              );
            } else {
              const group = menu as MenuGroup;
              const isOpen = openMenuId === group.id;
              const hasActiveChild = group.items.some(item => currentPath === item.href || (item.href !== '/admin' && currentPath.startsWith(item.href)));

              const toggleGroup = () => {
                if (!isSidebarOpen) {
                  setIsSidebarOpen(true);
                  setOpenMenuId(group.id);
                } else {
                  setOpenMenuId(openMenuId === group.id ? null : group.id);
                }
              };

              return (
                <div key={group.id} className="space-y-1">
                  <button
                    onClick={toggleGroup}
                    className={cn(
                      "flex items-center w-full py-3 transition-colors group relative rounded-none",
                      hasActiveChild && !isOpen
                        ? "bg-slate-50 text-slate-900 font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                      !isSidebarOpen ? "justify-center px-0" : "px-6 gap-3"
                    )}
                  >
                    <span className="material-symbols-outlined text-[20px] shrink-0">{group.icon}</span>

                    {isSidebarOpen && (
                      <>
                        <span className="text-sm font-medium text-left flex-1 whitespace-nowrap animate-in fade-in duration-200">
                          {group.title}
                        </span>
                        <span className={cn(
                          "material-symbols-outlined text-[18px] transition-transform duration-200 shrink-0",
                          isOpen && "rotate-180"
                        )}>
                          expand_more
                        </span>
                      </>
                    )}

                    {!isSidebarOpen && (
                      <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md shadow-sm opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50">
                        {group.title}
                      </div>
                    )}
                  </button>

                  {isSidebarOpen && (
                    <div 
                      className={cn(
                        "grid transition-all duration-300 ease-in-out overflow-hidden bg-slate-50/50",
                        isOpen ? "opacity-100" : "opacity-0"
                      )}
                      style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                    >
                      <div className="min-h-0 overflow-hidden space-y-1 py-1">
                        {group.items.map((item) => {
                          const isActive = currentPath === item.href || (item.href !== '/admin' && currentPath.startsWith(item.href));

                          return (
                            <a
                              key={item.href}
                              href={item.href}
                              className={cn(
                                "flex items-center py-2.5 transition-colors group relative gap-3 pl-12 pr-6 rounded-none",
                                isActive
                                  ? "bg-slate-100 text-slate-900 font-semibold border-r-4 border-blue-900"
                                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                              )}
                            >
                              <span className="material-symbols-outlined text-[18px] shrink-0">{item.icon}</span>
                              <span className="text-sm font-medium whitespace-nowrap">
                                {item.title}
                              </span>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            }
          })}
        </nav>
      </aside>
    </>
  );
}
