import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowRight } from "lucide-react";

interface AdminAccessDeniedProps {
  message?: string;
}

export default function AdminAccessDenied({
  message = "ليس لديك صلاحية للوصول إلى هذا القسم. هذه الصفحة مخصصة للمدير (ADMIN) فقط.",
}: AdminAccessDeniedProps) {
  return (
    <div className="max-w-lg mx-auto my-16 bg-white dark:bg-[#070709] rounded-3xl border border-rose-200/80 dark:border-rose-900/50 p-8 text-center shadow-sm space-y-5">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-[#071A36] dark:text-white">
          غير مصرح بالوصول (403)
        </h2>
        <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
          {message}
        </p>
      </div>
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl galaxy-nav-active text-xs font-bold transition-all hover:opacity-95"
      >
        <ArrowRight className="w-4 h-4" />
        <span>العودة للرئيسية</span>
      </Link>
    </div>
  );
}
