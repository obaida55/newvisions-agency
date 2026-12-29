import React from "react";
import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "@/app/globals.css";
import { getSessionUser } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";
import { AdminThemeProvider } from "@/components/admin/AdminThemeProvider";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "لوحة التحكم | وكالة نيو فيجنز للتسويق",
  description: "New Visions Marketing Agency Administration Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessionUser = await getSessionUser();

  return (
    <html lang="ar" dir="rtl" className={cairo.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('nv_admin_theme');
                  if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                    document.documentElement.classList.add('dark');
                    document.documentElement.style.colorScheme = 'dark';
                  } else {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.style.colorScheme = 'light';
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-slate-50 dark:bg-[#000000] text-slate-800 dark:text-zinc-100 font-cairo antialiased selection:bg-[#18B7E0] selection:text-white transition-colors duration-200">
        <AdminThemeProvider>
          {sessionUser ? (
            <AdminShell userRole={sessionUser.role} userName={sessionUser.name}>
              {children}
            </AdminShell>
          ) : (
            <div className="w-full min-h-screen bg-slate-50 dark:bg-[#000000]">{children}</div>
          )}
        </AdminThemeProvider>
      </body>
    </html>
  );
}
