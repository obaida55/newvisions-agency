"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight, Globe, Zap } from "lucide-react";
import { Locale, getDictionary, localePath } from "@/lib/dictionary";

interface NavbarProps {
  locale: Locale;
}

// Flag SVG Icons
function EgyptFlag({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`${className} rounded-full overflow-hidden shrink-0 border border-slate-200/70 shadow-xs`} aria-hidden="true">
      <rect width="32" height="10.67" y="0" fill="#CE1126" />
      <rect width="32" height="10.67" y="10.67" fill="#FFFFFF" />
      <rect width="32" height="10.67" y="21.33" fill="#000000" />
      <g fill="#C69214">
        <circle cx="16" cy="13.2" r="1.1" />
        <path d="M14.2 14.8C13.5 15.5 13.2 16.5 13.2 17.5C13.5 17.6 14 17.5 14.5 17C14.5 18 15 19.5 16 19.8C17 19.5 17.5 18 17.5 17C18 17.5 18.5 17.6 18.8 17.5C18.8 16.5 18.5 15.5 17.8 14.8C17.2 15.4 16.6 15.6 16 15.6C15.4 15.6 14.8 15.4 14.2 14.8Z" />
        <rect x="15.2" y="16.2" width="1.6" height="2.2" rx="0.4" fill="#A87708" />
      </g>
    </svg>
  );
}

function UKFlag({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`${className} rounded-full overflow-hidden shrink-0 border border-slate-200/70 shadow-xs`} aria-hidden="true">
      <rect width="32" height="32" fill="#012169" />
      <path d="M0 0L32 32M32 0L0 32" stroke="#FFFFFF" strokeWidth="5.5" />
      <path d="M0 0L32 32M32 0L0 32" stroke="#C8102E" strokeWidth="2.2" />
      <path d="M16 0V32M0 16H32" stroke="#FFFFFF" strokeWidth="9" />
      <path d="M16 0V32M0 16H32" stroke="#C8102E" strokeWidth="5.5" />
    </svg>
  );
}

export default function Navbar({ locale }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const dict = getDictionary(locale);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Compute switch URL preserving subpath (English uses clean root URLs without /en)
  const targetLocale: Locale = locale === "ar" ? "en" : "ar";
  const normalizedPathname = pathname || "/";
  const pathWithoutLocale =
    normalizedPathname.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
  const switchPath =
    targetLocale === "en"
      ? pathWithoutLocale
      : pathWithoutLocale === "/"
      ? "/ar"
      : `/ar${pathWithoutLocale}`;

  const navLinks = [
    { href: localePath(locale), label: dict.nav.home },
    { href: localePath(locale, "/about"), label: dict.nav.about },
    { href: localePath(locale, "/services"), label: dict.nav.services },
    { href: localePath(locale, "/clients"), label: dict.nav.clients },
    { href: localePath(locale, "/articles"), label: dict.nav.articles },
    { href: localePath(locale, "/contact"), label: dict.nav.contact },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-xl border-b border-slate-200/80 py-3 shadow-[0_4px_20px_-4px_rgba(10,76,149,0.06)]"
          : "bg-white/70 backdrop-blur-md py-3.5 border-b border-blue-200/40"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo & Brand Identity */}
          <Link
            href={localePath(locale)}
            className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none shrink-0"
          >
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/assets/images/logo-transparent.webp"
                alt="New Visions Marketing Agency Logo"
                fill
                sizes="44px"
                className="object-contain filter drop-shadow-[0_2px_8px_rgba(10,76,149,0.15)]"
                priority
              />
            </div>
            <div className="flex flex-col whitespace-nowrap">
              <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 flex items-center gap-1.5 font-jakarta whitespace-nowrap">
                New Visions
                <span className="w-1.5 h-1.5 rounded-full bg-aqua animate-pulse shrink-0" />
              </span>
              <span className="text-[10px] tracking-wider text-cobalt uppercase font-bold whitespace-nowrap">
                Marketing Agency
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (xl+ only to prevent wrapping) */}
          <nav className="hidden xl:flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-50/90 backdrop-blur-md border border-slate-200/80 shadow-sm shrink-0">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-1.5 text-sm font-semibold rounded-full transition-all duration-200 whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-gradient-to-r from-cobalt to-ocean text-white shadow-sm"
                      : "text-slate-600 hover:text-cobalt hover:bg-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions: Language Switcher + CTA (xl+ only) */}
          <div className="hidden xl:flex items-center gap-3 shrink-0">
            {/* Modern Flag Segmented Switcher */}
            <Link
              href={switchPath}
              className="relative inline-flex items-center gap-1 p-1 rounded-full bg-slate-100/90 border border-slate-200/90 shadow-inner hover:border-[#0077C8]/40 hover:bg-slate-200/60 transition-all group whitespace-nowrap shrink-0"
              title={locale === "ar" ? "Switch to English" : "التحويل إلى العربية"}
              aria-label={locale === "ar" ? "Switch to English" : "التحويل إلى العربية"}
            >
              <span
                className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 ${
                  locale === "ar"
                    ? "bg-white shadow-md ring-2 ring-[#0077C8]/40 scale-105"
                    : "opacity-45 hover:opacity-85 grayscale-[35%]"
                }`}
                title="العربية"
              >
                <EgyptFlag className="w-5 h-5" />
              </span>
              <span
                className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 ${
                  locale === "en"
                    ? "bg-white shadow-md ring-2 ring-[#0077C8]/40 scale-105"
                    : "opacity-45 hover:opacity-85 grayscale-[35%]"
                }`}
                title="English"
              >
                <UKFlag className="w-5 h-5" />
              </span>
            </Link>

            {/* Primary Action Button (Request Service) */}
            <Link
              href={localePath(locale, "/request-service")}
              className="relative inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-bold text-white rounded-xl brand-gradient-bg hover:brand-gradient-bg-hover transition-all duration-300 shadow-[0_4px_16px_rgba(0,119,200,0.25)] hover:shadow-[0_6px_24px_rgba(24,183,224,0.35)] group overflow-hidden animate-shimmer whitespace-nowrap shrink-0"
            >
              <Zap className="w-4 h-4 text-white group-hover:rotate-12 transition-transform duration-300 shrink-0" />
              <span className="whitespace-nowrap">{dict.nav.requestService}</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
            </Link>
          </div>

          {/* Mobile / Tablet Menu Button + Language Switcher (shown below xl) */}
          <div className="flex items-center gap-2 xl:hidden shrink-0">
            <Link
              href={switchPath}
              className="inline-flex items-center gap-1 p-0.5 rounded-full bg-slate-100 border border-slate-200 shadow-inner active:scale-95 transition-all"
              title={locale === "ar" ? "Switch to English" : "التحويل إلى العربية"}
              aria-label={locale === "ar" ? "Switch to English" : "التحويل إلى العربية"}
            >
              <span
                className={`flex items-center justify-center w-7 h-7 rounded-full transition-all ${
                  locale === "ar"
                    ? "bg-white shadow-sm ring-1.5 ring-[#0077C8]/40"
                    : "opacity-40 grayscale-[40%]"
                }`}
              >
                <EgyptFlag className="w-4 h-4" />
              </span>
              <span
                className={`flex items-center justify-center w-7 h-7 rounded-full transition-all ${
                  locale === "en"
                    ? "bg-white shadow-sm ring-1.5 ring-[#0077C8]/40"
                    : "opacity-40 grayscale-[40%]"
                }`}
              >
                <UKFlag className="w-4 h-4" />
              </span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2.5 rounded-xl border transition-all duration-200 shadow-sm active:scale-95 ${
                mobileMenuOpen
                  ? "bg-blue-50 border-blue-300 text-[#0A4C95]"
                  : "bg-white/95 border-slate-200 text-slate-700 hover:text-[#0A4C95] hover:bg-slate-50"
              }`}
              aria-label={mobileMenuOpen ? dict.nav.menuClose : dict.nav.menuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Menu Drawer */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop overlay covering the rest of the screen */}
          <div
            className="fixed inset-0 top-[72px] bg-slate-950/40 backdrop-blur-sm z-40 transition-opacity xl:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Solid Drawer Container */}
          <div className="absolute top-full left-0 right-0 w-full bg-white border-b border-slate-200/90 shadow-[0_20px_40px_-5px_rgba(10,76,149,0.2)] z-50 p-5 rounded-b-3xl xl:hidden">
            <nav className="flex flex-col gap-1.5">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-4 py-3 rounded-2xl text-base font-bold transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] text-white shadow-md shadow-blue-500/20"
                        : "text-slate-700 hover:text-[#0A4C95] hover:bg-blue-50/70"
                    }`}
                  >
                    <span className="whitespace-nowrap">{link.label}</span>
                    <ArrowUpRight
                      className={`w-4 h-4 rtl:rotate-[-90deg] transition-transform ${
                        isActive ? "text-white" : "text-slate-400"
                      }`}
                    />
                  </Link>
                );
              })}

              {/* Mobile CTA */}
              <div className="pt-4 border-t border-slate-100 mt-2 flex flex-col gap-3">
                <Link
                  href={localePath(locale, "/request-service")}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-6 text-base font-bold text-white rounded-2xl bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] shadow-lg shadow-blue-600/30 active:scale-[0.98] transition-all"
                >
                  <Zap className="w-5 h-5 text-white" />
                  <span>{dict.nav.requestService}</span>
                  <ArrowUpRight className="w-5 h-5 rtl:rotate-[-90deg]" />
                </Link>

                {/* Language Switcher in Mobile Drawer */}
                <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#0077C8]" />
                    {locale === "ar" ? "اللغة / Language" : "Language / اللغة"}
                  </span>
                  <Link
                    href={switchPath}
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-xl text-slate-800 bg-white border border-slate-200 shadow-sm hover:border-[#0077C8] active:scale-95 transition-all"
                  >
                    {targetLocale === "ar" ? (
                      <>
                        <EgyptFlag className="w-4 h-4" />
                        <span>العربية</span>
                      </>
                    ) : (
                      <>
                        <UKFlag className="w-4 h-4" />
                        <span>English</span>
                      </>
                    )}
                  </Link>
                </div>
              </div>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
