"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  TrendingUp,
  Camera,
  Search,
  Palette,
  Film,
  Code,
  ChevronLeft,
  ChevronRight,
  Layers,
} from "lucide-react";
import { Locale, localePath } from "@/lib/dictionary";

interface InteractiveHeroProps {
  locale: Locale;
}

export default function InteractiveHero({ locale }: InteractiveHeroProps) {
  const isAr = locale === "ar";
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // The 6 Core Services
  const services = [
    {
      id: "marketing",
      slug: "marketing",
      icon: TrendingUp,
      titleAr: "التسويق الرقمي والأداء",
      titleEn: "Performance Marketing",
      badgeAr: "عوائد إعلانية واستحواذ",
      badgeEn: "High-ROAS & Paid Ads",
      metricAr: "عائد 5.4x ROAS • إعلانات Google & Meta • تحسين مسار التحويل",
      metricEn: "5.4x Avg ROAS • Google & Meta Ads • Funnel Optimization",
      gradient:
        "radial-gradient(circle at 85% 15%, rgba(24, 183, 224, 0.95) 0%, transparent 55%), radial-gradient(circle at 15% 85%, rgba(0, 119, 200, 0.85) 0%, transparent 55%), linear-gradient(135deg, #0A4C95 0%, #0077C8 100%)",
      accent: "#18B7E0",
    },
    {
      id: "photography",
      slug: "photography",
      icon: Camera,
      titleAr: "التصوير التجاري والسينمائي",
      titleEn: "Commercial Photography",
      badgeAr: "استوديو تجاري وإضاءة 4K",
      badgeEn: "Studio & Cinema Macro",
      metricAr: "تفاصيل ماكرو سينمائية • تصوير منتجات فاخرة • إضاءة متطورة",
      metricEn: "4K Cinema Details • Luxury Products • Studio & On-Location",
      gradient:
        "radial-gradient(circle at 90% 80%, rgba(255, 122, 0, 0.9) 0%, transparent 50%), radial-gradient(circle at 10% 20%, rgba(24, 183, 224, 0.9) 0%, transparent 50%), linear-gradient(135deg, #072D59 0%, #0077C8 50%, #18B7E0 100%)",
      accent: "#FF7A00",
    },
    {
      id: "seo-geo",
      slug: "seo-geo",
      icon: Search,
      titleAr: "تصدر الـ GEO والذكاء الاصطناعي",
      titleEn: "SEO & GEO AI Dominance",
      badgeAr: "محركات الذكاء الاصطناعي",
      badgeEn: "AI Search Retrieval",
      metricAr: "ترشيح علامتك في ChatGPT وPerplexity • ملفات llms.txt • سكيما",
      metricEn: "ChatGPT & Perplexity Citations • Dynamic llms.txt • Schema",
      gradient:
        "radial-gradient(circle at 80% 20%, rgba(90, 200, 232, 0.95) 0%, transparent 50%), radial-gradient(circle at 20% 80%, rgba(10, 76, 149, 0.9) 0%, transparent 50%), linear-gradient(135deg, #051A38 0%, #083870 50%, #0077C8 100%)",
      accent: "#5AC8E8",
    },
    {
      id: "graphic-design",
      slug: "graphic-design",
      icon: Palette,
      titleAr: "الهوية البصرية ونظام التصميم",
      titleEn: "Brand Identity Systems",
      badgeAr: "هندسة الهويات البصرية",
      badgeEn: "Visual Design Systems",
      metricAr: "دليل هوية متكامل • تصميم أنظمة ألوان وطباعة • أيقونات وشاشات",
      metricEn: "Full Brand Manual • Typography & Color Architecture • Icons",
      gradient:
        "radial-gradient(circle at 85% 20%, rgba(255, 107, 107, 0.9) 0%, transparent 50%), radial-gradient(circle at 15% 15%, rgba(24, 183, 224, 0.9) 0%, transparent 50%), linear-gradient(135deg, #0A4C95 0%, #18B7E0 100%)",
      accent: "#FF6584",
    },
    {
      id: "video-editing",
      slug: "video-editing",
      icon: Film,
      titleAr: "صناعة الفيديو والأنيميشن 3D",
      titleEn: "Video Editing & 3D Motion",
      badgeAr: "موشن 3D ومونتاج سريع",
      badgeEn: "3D Motion & Short-Form",
      metricAr: "خطافات بصرية خاطفة • محاكاة ثلاثية الأبعاد • هندسة صوتية",
      metricEn: "Sub-2s Scroll Stoppers • 3D VFX Simulations • Sound Design",
      gradient:
        "radial-gradient(circle at 85% 85%, rgba(24, 183, 224, 0.9) 0%, transparent 50%), radial-gradient(circle at 15% 15%, rgba(255, 122, 0, 0.85) 0%, transparent 50%), linear-gradient(135deg, #071C3D 0%, #0A4C95 50%, #0077C8 100%)",
      accent: "#18B7E0",
    },
    {
      id: "web-development",
      slug: "web-development",
      icon: Code,
      titleAr: "تطوير المنصات والمواقع الفائقة",
      titleEn: "High-Speed Web Platforms",
      badgeAr: "معمارية Next.js السحابية",
      badgeEn: "Next.js 15 & Cloud SSR",
      metricAr: "سرعة تحميل 0.4 ثانية • أداء 100% PageSpeed • تشفير مصرفي",
      metricEn: "0.4s Sub-Second Load • 100% Core Web Vitals • Bank-Grade Security",
      gradient:
        "radial-gradient(circle at 80% 20%, rgba(24, 183, 224, 0.85) 0%, transparent 50%), radial-gradient(circle at 20% 80%, rgba(0, 119, 200, 0.85) 0%, transparent 50%), linear-gradient(135deg, #08284F 0%, #0A4C95 50%, #0077C8 100%)",
      accent: "#5AC8E8",
    },
  ];

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % services.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + services.length) % services.length);
  };

  return (
    <section className="relative w-full pb-12 sm:pb-16 lg:pb-20 overflow-visible -mt-[73px]">
      {/* ======================================================== */}
      {/* 1. FULL-WIDTH LUMINOUS CONTAINER WITH CURVED BOTTOM      */}
      {/* ======================================================== */}
      <div className="relative w-full bg-gradient-to-b from-[#C7E5FE] via-[#D8EEFE] to-[#BFE3FD] rounded-b-[48px] sm:rounded-b-[80px] lg:rounded-b-[120px] pt-24 sm:pt-24 lg:pt-28 pb-16 sm:pb-24 lg:pb-28 overflow-visible shadow-[0_20px_50px_-15px_rgba(10,76,149,0.12)] border-b border-blue-200/80">
        
        {/* Soft Ambient Radial Lights */}
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-[#18B7E0]/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-10 left-1/4 w-[600px] h-[600px] bg-[#0077C8]/10 rounded-full blur-[140px] pointer-events-none" />

        {/* Content Container Aligned with Max-W-7XL Navbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* ======================================================== */}
          {/* 2. TOP ROW SPLIT: MASSIVE HEADLINE + SIDE PITCH & ACTIONS */}
          {/* ======================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start relative z-10">
          
          {/* Primary Headline (~55% width, capped to 2-3 lines AR/EN) */}
          <div className="lg:col-span-7">
            <h1 className="text-[30px] sm:text-[42px] md:text-[48px] lg:text-[50px] xl:text-[56px] font-bold text-[#071A36] leading-[1.25] tracking-normal">
              {isAr ? (
                <>
                  نصنع حضورك الرقمي <br className="hidden sm:inline" />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0]">
                    ونقود علامتك للقمة
                  </span>
                </>
              ) : (
                <>
                  Elevate your brand <br className="hidden sm:inline" />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0]">
                    into digital dominance
                  </span>
                </>
              )}
            </h1>
          </div>

          {/* Opposite Column: Pitch Paragraph + Action Row */}
          <div className="lg:col-span-5 flex flex-col justify-between pt-1">
            <p className="text-slate-600 text-sm sm:text-base lg:text-lg leading-relaxed max-w-[460px] font-medium">
              {isAr
                ? "نحو آفاق تسويقية ورقمية بلا حدود. ندمج بين استراتيجيات التسويق بالأداء، الإنتاج المرئي السينمائي، هندسة المواقع السريعة، وتصدر محركات البحث والذكاء الاصطناعي."
                : "Transform your market presence. We integrate data-driven performance marketing, cinema-grade commercial visuals, bespoke software systems, and AI-driven SEO & GEO dominance."}
            </p>

            {/* Actions: Primary Pill CTA + Circular Showcase Button */}
            <div className="flex items-center gap-4 sm:gap-5 pt-5 sm:pt-6">
              {/* Primary Pill Button */}
              <Link
                href={localePath(locale, "/request-service")}
                className="group relative inline-flex items-center justify-center rounded-full px-7 sm:px-9 py-3.5 sm:py-4 text-base sm:text-lg font-bold text-white bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] hover:opacity-95 shadow-[0_12px_35px_-5px_rgba(10,76,149,0.35)] hover:shadow-[0_18px_45px_-5px_rgba(10,76,149,0.45)] transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
              >
                <span>{isAr ? "اطلب خدمتك الآن" : "Start Now"}</span>
                <ArrowUpRight className="w-5 h-5 ms-2 rtl:rotate-[-90deg] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>

              {/* Circular Showcase Button */}
              <Link
                href={localePath(locale, "/clients")}
                aria-label={isAr ? "معاينة عملائنا" : "View Clients"}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white hover:bg-slate-50 border border-blue-200/80 shadow-md flex items-center justify-center text-[#0A4C95] transition-all duration-300 hover:scale-105 group shrink-0"
              >
                <div className="w-0 h-0 border-y-[7px] sm:border-y-[9px] border-y-transparent border-s-[12px] sm:border-s-[15px] border-s-[#0077C8] ms-1 transition-transform group-hover:scale-110" />
              </Link>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 3. INTERACTIVE 6-SERVICE SHUFFLE & SELECTOR BAR          */}
        {/* ======================================================== */}
        <div className="mt-8 sm:mt-10 relative z-20 flex flex-col items-center gap-3.5">
          <div className="flex items-center justify-between w-full max-w-4xl px-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0A4C95]">
              <Layers className="w-4 h-4 text-[#18B7E0]" />
              <span>
                {isAr
                  ? "تنقل بين خدماتنا المتكاملة أو اضغط مباشرة على أي كارت:"
                  : "Explore our Core Services or click any card:"}
              </span>
            </div>

            {/* Quick Prev / Next Arrows */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous service"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-blue-200 shadow-sm flex items-center justify-center text-slate-700 hover:bg-[#0A4C95] hover:text-white transition-all active:scale-95"
              >
                <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
              </button>
              <span
                dir="ltr"
                className="text-xs sm:text-sm font-mono font-bold text-slate-700 min-w-[45px] text-center inline-block"
              >
                {activeIndex + 1} / {services.length}
              </span>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next service"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-blue-200 shadow-sm flex items-center justify-center text-slate-700 hover:bg-[#0A4C95] hover:text-white transition-all active:scale-95"
              >
                <ChevronRight className="w-5 h-5 rtl:rotate-180" />
              </button>
            </div>
          </div>

          {/* Interactive Service Pill Selector (Click to Pick Any of the 6) */}
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-5xl">
            {services.map((s, idx) => {
              const Icon = s.icon;
              const isSelected = activeIndex === idx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 shadow-sm ${
                    isSelected
                      ? "bg-[#0A4C95] text-white shadow-md shadow-[#0A4C95]/20 scale-105"
                      : "bg-white/80 hover:bg-white text-slate-700 border border-blue-100 hover:border-[#18B7E0]/40"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isSelected ? "text-[#18B7E0]" : "text-[#0077C8]"
                    }`}
                  />
                  <span>{isAr ? s.titleAr : s.titleEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ======================================================== */}
        {/* 4. 6 PROTRUDING 3D ISOMETRIC CARDS (INTERACTIVE SHUFFLE) */}
        {/* ======================================================== */}
        <div
          className="relative z-30 w-full max-w-[620px] mx-auto mt-6 sm:mt-8 mb-6 sm:-mb-12 md:-mb-16 lg:-mb-20 flex justify-center"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Continuous Floating Motion */}
          <motion.div
            animate={{
              y: [0, -10, 0],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative preserve-3d"
            style={{
              perspective: 1200,
            }}
          >
            {/* The 3D Isometric Stack Stage */}
            <div
              className="relative w-[275px] sm:w-[460px] md:w-[540px] h-[185px] sm:h-[260px] md:h-[290px] transition-transform duration-500 ease-out"
              style={{
                transform: isMobile
                  ? isAr
                    ? "rotateX(40deg) rotateZ(20deg) rotateY(-5deg)"
                    : "rotateX(40deg) rotateZ(-20deg) rotateY(5deg)"
                  : isAr
                  ? "rotateX(48deg) rotateZ(30deg) rotateY(-8deg)"
                  : "rotateX(48deg) rotateZ(-30deg) rotateY(8deg)",
                transformStyle: "preserve-3d",
              }}
            >
              {services.map((service, index) => {
                // Calculate position relative to activeIndex (0 to 5)
                const offset = (index - activeIndex + services.length) % services.length;
                const Icon = service.icon;

                // Configure 3D depth based on position in stack
                const stepY = isMobile ? 15 : 26;
                const stepZ = isMobile ? 20 : 32;
                let translateY = offset * stepY;
                let translateZ = -offset * stepZ;
                let scale = 1 - offset * 0.035;
                let opacity = offset > 4 ? 0 : 1 - offset * 0.12;

                if (isHovered && offset > 0) {
                  translateY = offset * (isMobile ? 18 : 34);
                  translateZ = -offset * (isMobile ? 24 : 38);
                }

                if (offset === 0) {
                  // Active front card
                  translateY = isHovered ? -12 : 0;
                  translateZ = isHovered ? 16 : 0;
                  scale = isHovered ? 1.02 : 1;
                }

                return (
                  <motion.div
                    key={service.id}
                    onClick={() => setActiveIndex(index)}
                    animate={{
                      y: translateY,
                      z: translateZ,
                      scale: scale,
                      opacity: opacity,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 26,
                    }}
                    style={{
                      background: service.gradient,
                      zIndex: services.length - offset,
                    }}
                    className="absolute top-0 left-0 w-full h-full rounded-[24px] sm:rounded-[36px] p-4 sm:p-7 md:p-8 flex flex-col justify-between border border-white/50 shadow-[0_20px_50px_rgba(7,26,54,0.3)] cursor-pointer select-none transition-shadow hover:shadow-[0_28px_65px_rgba(7,26,54,0.45)]"
                  >
                    {/* Top Row: Service Category Pill + Index */}
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/25">
                        <Icon className="w-3.5 h-3.5 text-white" />
                        <span className="text-[10px] sm:text-xs font-bold tracking-wider uppercase">
                          {isAr ? service.badgeAr : service.badgeEn}
                        </span>
                      </div>
                      <span
                        dir="ltr"
                        className="text-[11px] sm:text-xs font-mono font-bold text-white/80 bg-black/20 backdrop-blur-sm px-2.5 py-0.5 rounded-full inline-block"
                      >
                        0{index + 1} / 06
                      </span>
                    </div>

                    {/* Middle: Bold Commanding Service Title */}
                    <div>
                      <h3 className="text-xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight leading-snug sm:leading-tight drop-shadow-sm">
                        {isAr ? service.titleAr : service.titleEn}
                      </h3>
                    </div>

                    {/* Bottom: Clean Value Metrics & Deliverables */}
                    <div>
                      <div className="inline-block px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-xl bg-black/25 backdrop-blur-md border border-white/15 text-white/95 text-[10px] sm:text-xs font-semibold leading-relaxed line-clamp-1 sm:line-clamp-none">
                        {isAr ? service.metricAr : service.metricEn}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  </section>
);
}
