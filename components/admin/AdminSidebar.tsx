"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ClipboardList,
  ExternalLink,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

import type { UserRole } from "@/lib/auth";

interface AdminSidebarProps {
  userRole: UserRole;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function AdminSidebar({
  userRole,
  mobileOpen = false,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      console.error("Logout error:", err);
      router.push("/admin/login");
    }
  };

  const allNavLinks: Array<{
    title_ar: string;
    href: string;
    icon: typeof LayoutDashboard;
    exact: boolean;
    roles: UserRole[];
  }> = [
    {
      title_ar: "الرئيسية",
      href: "/admin",
      icon: LayoutDashboard,
      exact: true,
      roles: ["ADMIN", "EDITOR", "AUTHOR", "SEO_SPECIALIST"],
    },
    {
      title_ar: "العملاء",
      href: "/admin/clients",
      icon: Users,
      exact: false,
      roles: ["ADMIN", "EDITOR"],
    },
    {
      title_ar: "الخدمات",
      href: "/admin/services",
      icon: Layers,
      exact: false,
      roles: ["ADMIN", "EDITOR", "SEO_SPECIALIST"],
    },
    {
      title_ar: "المقالات",
      href: "/admin/articles",
      icon: BookOpen,
      exact: false,
      roles: ["ADMIN", "EDITOR", "AUTHOR", "SEO_SPECIALIST"],
    },
    {
      title_ar: "طلبات الخدمات",
      href: "/admin/leads",
      icon: ClipboardList,
      exact: false,
      roles: ["ADMIN"],
    },
    {
      title_ar: "SEO & GEO",
      href: "/admin/seo-geo",
      icon: Globe,
      exact: false,
      roles: ["ADMIN", "SEO_SPECIALIST"],
    },
    {
      title_ar: "المستخدمون",
      href: "/admin/users",
      icon: ShieldCheck,
      exact: false,
      roles: ["ADMIN"],
    },
    {
      title_ar: "الإعدادات",
      href: "/admin/settings",
      icon: Settings,
      exact: false,
      roles: ["ADMIN"],
    },
  ];
  const navLinks = allNavLinks.filter((item) => item.roles.includes(userRole));

  return (
    <aside
      className={`fixed inset-y-0 start-0 z-50 w-64 bg-white dark:bg-[#070709] border-e border-slate-200/80 dark:border-zinc-800 flex flex-col justify-between shrink-0 h-screen shadow-xl lg:shadow-sm transition-transform duration-200 lg:sticky lg:top-0 lg:z-30 lg:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
      }`}
    >
      <div className="overflow-y-auto">
        {/* Brand Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <Link href="/admin" onClick={onCloseMobile} className="flex items-center gap-3">
            <div className="relative w-36 h-10 flex items-center">
              <Image
                src="/assets/images/logo-transparent.webp"
                alt="New Visions"
                width={140}
                height={38}
                className="w-auto h-9 max-w-[140px] object-contain"
                priority
              />
            </div>
          </Link>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800"
              aria-label="إغلاق القائمة"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation List */}
        <nav className="p-4 space-y-1.5">
          {navLinks.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${
                  isActive
                    ? "galaxy-nav-active"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-indigo-700 dark:hover:text-cyan-300"
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? "text-cyan-300" : "text-slate-400 dark:text-slate-500"
                  }`}
                />
                <span className="truncate">{item.title_ar}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer Actions */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-cyan-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 transition-all"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
            <span>عرض الموقع</span>
          </span>
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all text-start"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
}
