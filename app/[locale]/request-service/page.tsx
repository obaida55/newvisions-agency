import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import RequestServiceForm from "@/components/forms/RequestServiceForm";
import { Layers, ShieldCheck, Zap, Headphones } from "lucide-react";
import {Locale, localePath } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  return {
    title: isAr
      ? "اطلب خدمتك | وكالة نيو فيجنز للتسويق الرقمي"
      : "Request a Service | New Visions Marketing Agency",
    description: isAr
      ? "ابدأ رحلة نجاح مشروعك مع نيو فيجنز. اختر من بين خدمات التسويق، التصوير، السيو والذكاء الاصطناعي، التصميم، المونتاج، والبرمجة."
      : "Kickstart your project with New Visions. Request performance marketing, commercial photography, SEO & GEO, branding, video editing, or web development.",
    alternates: {
      canonical: localePath(locale, `/request-service`),
      languages: {
        ar: "/ar/request-service",
        en: "/request-service",
      },
    },
    openGraph: {
      title: isAr ? "اطلب خدمتك - نيو فيجنز" : "Request a Service - New Visions",
      description: isAr
        ? "نموذج طلب خدمة فوري لاستشارة تسويقية وبرمجية مجانية من خبراء نيو فيجنز."
        : "Direct project intake form for a free discovery consultation with New Visions experts.",
      images: ["/assets/images/logo-transparent.webp"],
    },
  };
}

export default async function RequestServicePage({
  params,
  searchParams,
}: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const { service: initialServiceSlug } = await searchParams;
  const isAr = locale === "ar";

  // Fetch 6 core services from Prisma (safe fallback if DB is temporarily unreachable)
  let services: Array<{
    slug: string;
    title_ar: string;
    title_en: string;
    icon: string;
  }> = [];

  try {
    services = await prisma.service.findMany({
      where: { isPublished: true },
      orderBy: { displayOrder: "asc" },
      select: {
        slug: true,
        title_ar: true,
        title_en: true,
        icon: true,
      },
    });
  } catch (err) {
    console.warn("[RequestServicePage DB Fallback]:", err);
  }

  const formattedServices = services.map((s) => ({
    slug: s.slug,
    title: isAr ? s.title_ar : s.title_en,
    icon: s.icon,
  }));

  return (
    <div className="relative min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-white text-slate-800 overflow-x-clip w-full max-w-full">
      {/* Ambient background glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-20 left-1/3 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] bg-aqua/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 right-1/4 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] bg-cobalt/5 rounded-full blur-3xl pointer-events-none" />
      </div>

      <div className="max-w-4xl mx-auto space-y-10 relative z-10">
        {/* Page Header */}
        <div className="text-center space-y-3.5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ocean/10 border border-ocean/20 text-xs sm:text-sm font-bold text-cobalt">
            <Layers className="w-4 h-4 text-aqua" />
            <span>{isAr ? "انطلاقة استثنائية لمشروعك" : "Accelerate Your Growth"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 leading-[1.3] tracking-normal">
            {isAr ? "اطلب استشارتك ومشروعك الآن" : "Request Your Project & Consultation"}
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed font-medium">
            {isAr
              ? "اختر خدمة أو أكثر من خدماتنا المتكاملة، ودع فريق نيو فيجنز يتولى دراسة السوق وتصميم خطة نمو مخصصة لعلامتك التجارية."
              : "Select one or more of our core services, and let the New Visions team architect a tailored growth blueprint for your brand."}
          </p>
        </div>

        {/* Trust Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl glass-card flex items-center gap-3 border border-slate-200/90 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-aqua/30 flex items-center justify-center text-ocean">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">
                {isAr ? "استجابة سريعة" : "Rapid Turnaround"}
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">
                {isAr ? "تواصل رسمي خلال أقل من 24 ساعة" : "Response within 24 business hours"}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl glass-card flex items-center gap-3 border border-slate-200/90 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-ocean/30 flex items-center justify-center text-cobalt">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">
                {isAr ? "سرية تامة" : "Confidentiality"}
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">
                {isAr ? "اتفاقية عدم إفصاح NDA عند الطلب" : "Strict NDA protection guaranteed"}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl glass-card flex items-center gap-3 border border-slate-200/90 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-ocean">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">
                {isAr ? "استشارة مجانية" : "Free Discovery"}
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">
                {isAr ? "جلسة استكشاف استراتيجية بدون التزام" : "30-min strategic scoping session"}
              </p>
            </div>
          </div>
        </div>

        {/* Intake Form Component */}
        <RequestServiceForm
          locale={locale}
          services={formattedServices}
          initialServiceSlug={initialServiceSlug}
        />
      </div>
    </div>
  );
}
