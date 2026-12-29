"use client";

import React, { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import type { UserRole } from "@/lib/auth";

interface AdminShellProps {
  children: React.ReactNode;
  userRole: UserRole;
  userName?: string;
}

export default function AdminShell({ children, userRole, userName }: AdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#000000] text-slate-800 dark:text-zinc-100 flex antialiased overflow-x-clip">
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar (Sticky on desktop, slide-over drawer on mobile) */}
      <AdminSidebar
        userRole={userRole}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 w-full">
        <AdminTopbar
          userRole={userRole}
          userName={userName}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
