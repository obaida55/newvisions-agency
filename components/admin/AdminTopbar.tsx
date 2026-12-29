"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  Sun,
} from "lucide-react";
import { useAdminTheme } from "./AdminThemeProvider";
import type { UserRole } from "@/lib/auth";

interface AdminTopbarProps {
  userRole?: UserRole;
  userName?: string;
  onOpenMobileMenu?: () => void;
}

export default function AdminTopbar({
  userRole = "ADMIN",
  userName,
  onOpenMobileMenu,
}: AdminTopbarProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useAdminTheme();
  const [refreshingSnapshot, setRefreshingSnapshot] = useState(false);
  const [snapToast, setSnapToast] = useState<{ ok: boolean; text: string } | null>(null);

  const canRefreshSnapshot = ["ADMIN", "EDITOR", "SEO_SPECIALIST"].includes(userRole);

  const handleManualSnapshotRefresh = async () => {
    setRefreshingSnapshot(true);
    setSnapToast(null);
    try {
      const res = await fetch("/api/admin/snapshot", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.snapshotUpdated) {
        setSnapToast({
          ok: false,
          text: data.error || "فشل تحديث نسخة الموقع. النسخة القديمة ما زالت فعّالة.",
        });
      } else {
        setSnapToast({
          ok: true,
          text: `تم التحديث (${data.counts?.clients ?? 0} عميل)`,
        });
      }
    } catch {
      setSnapToast({
        ok: false,
        text: "تعذر الاتصال بالسيرفر لتحديث النسخة.",
      });
    } finally {
      setRefreshingSnapshot(false);
      setTimeout(() => setSnapToast(null), 5000);
    }
  };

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

      <div className="flex items-center gap-2 sm:gap-2.5">
        {snapToast && (
          <div
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border whitespace-nowrap ${
              snapToast.ok
                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                : "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-800"
            }`}
          >
            {snapToast.ok ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{snapToast.text}</span>
          </div>
        )}

        {canRefreshSnapshot && (
          <button
            type="button"
            disabled={refreshingSnapshot}
            onClick={handleManualSnapshotRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-blue-200 dark:border-zinc-700 bg-blue-50/70 dark:bg-zinc-900 text-[#0A4C95] dark:text-cyan-300 hover:bg-blue-100 dark:hover:bg-zinc-800 transition-all text-xs font-bold whitespace-nowrap disabled:opacity-60"
            title="تحديث نسخة الموقع المنشورة يدوياً (Snapshot)"
          >
            {refreshingSnapshot ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden sm:inline">تحديث الموقع</span>
          </button>
        )}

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
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="hidden xl:inline">النهاري</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-[#0A4C95]" />
              <span className="hidden xl:inline">الليلي</span>
            </>
          )}
        </button>

        {(userRole === "ADMIN" || userRole === "EDITOR") && (
          <Link
            href="/admin/clients"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl galaxy-badge-nebula text-xs font-bold transition-all hover:opacity-90 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>عميل</span>
          </Link>
        )}

        <Link
          href="/admin/articles/new"
          className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl galaxy-badge text-xs font-bold transition-all hover:opacity-90 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>مقال</span>
        </Link>

        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block" />

        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-full galaxy-badge text-white flex items-center justify-center font-bold text-xs shadow-sm">
            NV
          </div>
          <span className="text-xs font-bold text-[#071A36] dark:text-slate-200 hidden md:inline whitespace-nowrap">
            {userName || "الأدمن"}
          </span>
        </div>
      </div>
    </header>
  );
}
