"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  Moon,
  Plus,
  Sun,
} from "lucide-react";
import { useAdminTheme } from "./AdminThemeProvider";

interface AdminTopbarProps {
  onOpenMobileMenu?: () => void;
}

export default function AdminTopbar({ onOpenMobileMenu }: AdminTopbarProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useAdminTheme();

  const getPageTitle = (path: string) => {
    if (path === "/admin") return "الرئيسية";
    if (path.startsWith("/admin/articles")) return "المقالات";
    if (path.startsWith("/admin/clients")) return "العملاء";
    if (path.startsWith("/admin/services")) return "الخدمات";
    if (path.startsWith("/admin/leads")) return "طلبات الخدمات";
    if (path.startsWith("/admin/seo-geo")) return "SEO & GEO";
    if (path.startsWith("/admin/users")) return "المستخدمون";
    if (path.startsWith("/admin/settings")) return "الإعدادات";
    return "لوحة التحكم";
  };

  return (
    <header className="h-16 bg-white dark:bg-[#070709] border-b border-slate-200/80 dark:border-zinc-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-20 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.03)] transition-colors duration-200">
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-zinc-800"
            aria-label="فتح القائمة الجانبية"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <h1 className="text-sm sm:text-base font-bold text-[#071A36] dark:text-white truncate">
          {getPageTitle(pathname)}
        </h1>
        <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full galaxy-badge-aurora text-[11px] font-bold shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
          <span>متصل</span>
        </span>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Quick Dark / Light Mode Switcher */}
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-all duration-200 shadow-xs active:scale-95 text-xs font-bold"
          title={theme === "dark" ? "التبديل إلى الوضع النهاري (Light Mode)" : "التبديل إلى الوضع الليلي (Dark Mode)"}
          aria-label="تبديل مظهر لوحة التحكم (Dark/Light)"
        >
          {theme === "dark" ? (
            <>
              <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
              <span className="hidden md:inline">الوضع النهاري</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-[#0A4C95]" />
              <span className="hidden md:inline">الوضع الليلي</span>
            </>
          )}
        </button>

        <Link
          href="/admin/clients"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl galaxy-badge-nebula text-xs font-bold transition-all hover:opacity-90"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>عميل</span>
        </Link>

        <Link
          href="/admin/articles/new"
          className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl galaxy-badge text-xs font-bold transition-all hover:opacity-90"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>مقال</span>
        </Link>

        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block" />

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full galaxy-badge text-white flex items-center justify-center font-bold text-xs shadow-sm">
            NV
          </div>
          <span className="text-xs font-bold text-[#071A36] dark:text-slate-200 hidden md:inline">
            الأدمن
          </span>
        </div>
      </div>
    </header>
  );
}
