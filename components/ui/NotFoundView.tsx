"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Compass, Home, Layers, MessageCircle } from "lucide-react";

export default function NotFoundView() {
  const pathname = usePathname() || "/";
  const isAr = pathname === "/ar" || pathname.startsWith("/ar/");
  const prefix = isAr ? "/ar" : "";

  return (
    <section
      dir={isAr ? "rtl" : "ltr"}
      className="relative min-h-[70vh] flex items-center justify-center py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#C7E5FE]/40 via-white to-white overflow-x-clip"
    >
      {/* Subtle branded ambient glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-10 start-1/4 w-[320px] sm:w-[460px] h-[320px] sm:h-[460px] bg-aqua/15 rounded-full blur-3xl" />
        <div className="absolute bottom-0 end-1/4 w-[320px] sm:w-[460px] h-[320px] sm:h-[460px] bg-cobalt/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-2xl w-full glass-panel rounded-3xl p-8 sm:p-12 text-center space-y-6 border border-blue-200/70 shadow-[0_20px_50px_-15px_rgba(10,76,149,0.12)]">
        <div className="flex justify-center">
          <div className="relative w-14 h-14 rounded-2xl bg-white border border-blue-100 shadow-sm flex items-center justify-center p-2">
            <Image
              src="/assets/images/logo-transparent.webp"
              alt="New Visions"
              width={44}
              height={44}
              className="object-contain"
              priority
            />
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ocean/10 border border-ocean/20 text-xs font-bold text-cobalt">
          <Compass className="w-4 h-4 text-ocean shrink-0" />
          <span>{isAr ? "الصفحة غير موجودة" : "Page Not Found"}</span>
        </div>

        <div
          dir="ltr"
          className="text-6xl sm:text-8xl font-bold font-jakarta brand-gradient-text leading-none tracking-tight select-none"
        >
          404
        </div>

        <div className="space-y-2.5 max-w-lg mx-auto">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#071A36]">
            {isAr
              ? "عذراً، لم نتمكن من العثور على هذه الصفحة"
              : "Sorry, we couldn't find that page"}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {isAr
              ? "ربما تم نقل الرابط أو حذفه، أو تم كتابة العنوان بشكل غير صحيح. يمكنك العودة للرئيسية أو استكشاف خدمات نيو فيجنز."
              : "The link may have been moved, deleted, or mistyped. Head back home or explore New Visions services."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
          <Link
            href={prefix || "/"}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white brand-gradient-bg hover:brand-gradient-bg-hover shadow-md transition-all whitespace-nowrap"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>{isAr ? "العودة للرئيسية" : "Back to Home"}</span>
          </Link>

          <Link
            href={`${prefix}/services`}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-cobalt bg-blue-50 hover:bg-blue-100 border border-blue-200/80 transition-colors whitespace-nowrap"
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>{isAr ? "استكشف خدماتنا" : "Explore Services"}</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </Link>

          <Link
            href={`${prefix}/contact`}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>{isAr ? "تواصل معنا" : "Contact Us"}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
