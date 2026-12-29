"use client";

import React from "react";
import { PhoneCall } from "lucide-react";
import { Locale } from "@/lib/dictionary";

interface FloatingContactButtonsProps {
  locale?: Locale;
  settings?: {
    phone?: string | null;
    whatsapp?: string | null;
  } | null;
}

export default function FloatingContactButtons({
  locale = "ar",
  settings,
}: FloatingContactButtonsProps) {
  const isAr = locale === "ar";
  const rawNumber = settings?.phone || "01111072479";
  const internationalNumber = (settings?.whatsapp || "201111072479").replace(/[^0-9]/g, "");

  const defaultMessage = isAr
    ? "مرحباً، أود الاستفسار عن خدمات وكالة نيو فيجنز."
    : "Hello, I would like to inquire about New Visions services.";

  const whatsappUrl = `https://wa.me/${internationalNumber}?text=${encodeURIComponent(
    defaultMessage
  )}`;
  const telUrl = `tel:+${internationalNumber}`;

  return (
    <div
      className="fixed bottom-8 sm:bottom-8 left-4 sm:left-6 z-50 flex flex-col items-center gap-3 pointer-events-none pb-[env(safe-area-inset-bottom,0px)]"
      dir="ltr"
      aria-label={isAr ? "أزرار التواصل السريع" : "Quick Contact Actions"}
    >
      {/* 1. Phone Call Action */}
      <div className="relative group pointer-events-auto">
        <a
          href={telUrl}
          aria-label={isAr ? `اتصل بنا: ${rawNumber}` : `Call us: ${rawNumber}`}
          className="relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-tr from-[#0A4C95] via-[#0077C8] to-[#18B7E0] text-white shadow-[0_8px_22px_rgba(10,76,149,0.38)] hover:shadow-[0_12px_28px_rgba(10,76,149,0.55)] transition-all duration-300 transform hover:scale-110 active:scale-95 border-2 border-white/90"
        >
          <PhoneCall className="w-5 h-5 text-white" />
        </a>

        {/* Tooltip to the right (Desktop only) */}
        <div className="absolute left-full top-1/2 -translate-y-1/2 ms-3 hidden lg:group-hover:flex items-center pointer-events-none transition-all duration-200 z-50">
          <div className="bg-slate-900/95 text-white text-xs font-bold py-1.5 px-3 rounded-xl whitespace-nowrap shadow-xl backdrop-blur-md border border-slate-700/60 flex items-center gap-1.5">
            <span>{isAr ? "اتصال هاتفياً:" : "Call Us:"}</span>
            <span className="font-mono text-cyan-400 dir-ltr font-bold">
              {rawNumber}
            </span>
          </div>
          {/* Arrow */}
          <div className="w-2 h-2 bg-slate-900/95 rotate-45 -ms-1 border-s border-b border-slate-700/60 -order-1" />
        </div>
      </div>

      {/* 2. Official WhatsApp Action */}
      <div className="relative group pointer-events-auto">
        {/* Pulsating green ring */}
        <span className="absolute -inset-1 rounded-full bg-[#25D366]/40 animate-ping pointer-events-none" />

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={isAr ? "تواصل معنا عبر واتساب" : "Chat on WhatsApp"}
          className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white shadow-[0_10px_28px_rgba(37,211,102,0.45)] hover:shadow-[0_14px_35px_rgba(37,211,102,0.65)] transition-all duration-300 transform hover:scale-110 active:scale-95 border-2 border-white"
        >
          {/* Official WhatsApp SVG Icon (Solid White Fill) */}
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6 sm:w-8 sm:h-8 fill-white shrink-0"
            aria-hidden="true"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </a>

        {/* Tooltip to the right (Desktop only) */}
        <div className="absolute left-full top-1/2 -translate-y-1/2 ms-3 hidden lg:group-hover:flex items-center pointer-events-none transition-all duration-200 z-50">
          <div className="bg-slate-900/95 text-white text-xs font-bold py-1.5 px-3 rounded-xl whitespace-nowrap shadow-xl backdrop-blur-md border border-slate-700/60 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#25D366] inline-block animate-pulse" />
            <span>{isAr ? "راسلنا واتساب:" : "Chat on WhatsApp:"}</span>
            <span className="font-mono text-emerald-400 dir-ltr font-bold">
              {rawNumber}
            </span>
          </div>
          {/* Arrow */}
          <div className="w-2 h-2 bg-slate-900/95 rotate-45 -ms-1 border-s border-b border-slate-700/60 -order-1" />
        </div>
      </div>
    </div>
  );
}
