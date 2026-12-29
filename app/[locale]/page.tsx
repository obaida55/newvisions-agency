import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ServiceIcon from "@/components/ui/ServiceIcon";
import InteractiveHero from "@/components/home/InteractiveHero";
import {
  ArrowUpRight,
  TrendingUp,
  ShieldCheck,
  Star,
  Clock,
  BookOpen,
  Award,
  Layers,
  Zap,
  MessageCircle,
} from "lucide-react";
import { Locale, getDictionary, localePath } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  let settings: any = null;
  try {
    settings = await prisma.siteSettings.findUnique({
      where: { id: 1 },
    });
  } catch (err) {
    console.warn("[HomePage metadata DB Fallback]:", err);
  }

  const title = isAr
    ? settings?.metaTitleDefault_ar || "نيو فيجنز | وكالة التسويق الرقمي والحلول الإبداعية والذكاء الاصطناعي"
    : settings?.metaTitleDefault_en || "New Visions | Digital Marketing, Creative Media & AI Solutions";

  const description = isAr
    ? settings?.metaDescDefault_ar || "وكالة رائدة في التسويق بالأداء، التصوير التجاري، تحسين محركات البحث والذكاء الاصطناعي (SEO & GEO)، الهويات البصرية، والمواقع الفائقة."
    : settings?.metaDescDefault_en || "A premier agency specializing in performance marketing, commercial photography, SEO & GEO optimization, branding, video editing, and modern web development.";

  return {
    title,
    description,
    alternates: {
      canonical: localePath(locale),
      languages: {
        ar: "/ar",
        en: "/",
        "x-default": "/",
      },
    },
    openGraph: {
      title,
      description,
      images: ["/assets/images/logo-transparent.webp"],
    },
  };
}

export default async function HomePage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const dict = getDictionary(locale);

  // Fetch live bilingual data from PostgreSQL (cached via ISR, never reads logoUrl on Home)
  let services: any[] = [];
  let projects: any[] = [];
  let clients: any[] = [];
  let articles: any[] = [];

  try {
    [services, projects, clients, articles] = await Promise.all([
      prisma.service.findMany({
        where: { isPublished: true },
        orderBy: { displayOrder: "asc" },
      }),
      prisma.project.findMany({
        where: { isPublished: true, isFeatured: true },
        take: 6,
        include: { service: true },
        orderBy: { id: "asc" },
      }),
      prisma.client.findMany({
        where: { isFeatured: true },
        take: 6,
        orderBy: { id: "asc" },
        select: {
          id: true,
          name_ar: true,
          name_en: true,
          clientRole_ar: true,
          clientRole_en: true,
          testimonial_ar: true,
          testimonial_en: true,
          rating: true,
        },
      }),
      prisma.article.findMany({
        where: { isPublished: true },
        take: 3,
        orderBy: { createdAt: "desc" },
      }),
    ]);
  } catch (err) {
    console.warn("[HomePage DB Fallback]:", err);
  }

  return (
    <div className="relative bg-white text-slate-800 pb-20 overflow-x-clip w-full max-w-full">
      {/* Ambient background glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[900px] left-1/4 w-[350px] sm:w-[600px] h-[350px] sm:h-[600px] bg-cobalt/5 rounded-full blur-3xl" />
        <div className="absolute top-[1800px] right-1/3 w-[350px] sm:w-[600px] h-[350px] sm:h-[600px] bg-aqua/5 rounded-full blur-3xl" />
      </div>

      {/* ======================================================== */}
      {/* 1. DYNAMIC INTERACTIVE HERO (FRAMER MOTION)              */}
      {/* ======================================================== */}
      <InteractiveHero locale={locale} />

      <div className="space-y-20">
        {/* ======================================================== */}
        {/* 2. CLIENT LOGOS & BRAND TICKER                           */}
        {/* ======================================================== */}
        <section className="relative z-10 border-y border-slate-200/80 bg-slate-50/70 py-6 sm:py-8 backdrop-blur-md mt-16 sm:mt-20 lg:mt-24 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-8">
              <span className="text-cobalt flex items-center gap-2 font-bold text-xs sm:text-sm uppercase tracking-wider shrink-0">
                <Zap className="w-4 h-4 text-aqua shrink-0" />
                {isAr ? "شركاء النجاح والعلامات الرائدة:" : "Trusted By Leading Brands:"}
              </span>
              <div className="w-full flex flex-wrap items-center justify-center md:justify-end gap-x-6 gap-y-3 sm:gap-8 text-slate-600 text-xs sm:text-sm font-semibold uppercase tracking-wider">
                {clients.map((c) => (
                  <span
                    key={c.id}
                    className="hover:text-cobalt transition-colors cursor-default text-slate-700 whitespace-nowrap"
                  >
                    {isAr ? c.name_ar : c.name_en}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

      {/* ======================================================== */}
      {/* 3. INTERACTIVE 6 CORE SERVICES BENTO-GRID               */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ocean/10 border border-ocean/20 text-xs font-bold text-cobalt">
              <Layers className="w-3.5 h-3.5 text-ocean" />
              <span>{isAr ? "منظومة خدماتنا المتكاملة" : "Core Capabilities"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              {isAr ? "شبكة الحلول الإبداعية والتسويقية المتكاملة" : "Integrated Services Bento-Grid"}
            </h2>
          </div>
          <Link
            href={localePath(locale, "/services")}
            className="text-sm font-bold text-ocean hover:text-cobalt transition-colors flex items-center gap-1 group"
          >
            <span>{isAr ? "عرض كافة الخدمات" : "View All Services"}</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* Clean Service Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => {
            const title = isAr ? service.title_ar : service.title_en;
            const shortDesc = isAr ? service.shortDesc_ar : service.shortDesc_en;
            const whatsappMessage = isAr
              ? `مرحباً وكالة نيو فيجنز، أود الاستفسار والبدء في خدمة: ${title}`
              : `Hello New Visions Agency, I would like to inquire about: ${title}`;
            const whatsappUrl = `https://wa.me/201111072479?text=${encodeURIComponent(whatsappMessage)}`;

            return (
              <div
                key={service.slug}
                className="bg-white p-7 rounded-3xl border border-slate-200/90 hover:border-[#0077C8]/50 shadow-[0_4px_20px_-4px_rgba(10,76,149,0.06)] hover:shadow-[0_16px_36px_-8px_rgba(10,76,149,0.12)] transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0A4C95] to-[#0077C8] flex items-center justify-center text-white group-hover:scale-105 transition-transform shadow-md">
                      <ServiceIcon name={service.icon} className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-mono text-slate-400 group-hover:text-[#0077C8] transition-colors font-bold">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-[#0077C8] transition-colors">
                    {title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {shortDesc}
                  </p>
                </div>

                {/* Two Action Buttons */}
                <div className="pt-6 border-t border-slate-100 mt-6 grid grid-cols-2 gap-2.5">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-500 text-emerald-700 hover:text-white border border-emerald-200/80 font-bold text-xs transition-all duration-200 shadow-xs active:scale-95 group/btn"
                    title={isAr ? `تواصل بالواتساب عن خدمة ${title}` : `WhatsApp inquiry for ${title}`}
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600 group-hover/btn:text-white" />
                    <span>{isAr ? "استفسر واتساب" : "WhatsApp"}</span>
                  </a>

                  <Link
                    href={localePath(locale, `/services/${service.slug}`)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-[#0A4C95] text-slate-700 hover:text-white border border-slate-200 font-bold text-xs transition-all duration-200 shadow-xs active:scale-95"
                  >
                    <span>{isAr ? "تفاصيل الخدمة" : "Details"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 rtl:rotate-[-90deg]" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ======================================================== */}
      {/* 4. FEATURED PROJECTS SHOWCASE                            */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-aqua/10 border border-aqua/30 text-xs font-bold text-ocean">
              <Award className="w-3.5 h-3.5 text-aqua" />
              <span>{isAr ? "معرض الأعمال والنتائج" : "Proven Case Studies"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              {isAr ? "مشاريع حققت قفزات استثنائية لعملائنا" : "High-Impact Client Success Stories"}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => {
            const projTitle = isAr ? proj.title_ar : proj.title_en;
            const projClient = isAr ? proj.clientName_ar : proj.clientName_en;
            const projResults = isAr ? proj.results_ar : proj.results_en;
            const projDesc = isAr ? proj.description_ar : proj.description_en;

            return (
              <div
                key={proj.slug}
                className="glass-card p-6 rounded-3xl border border-slate-200/90 hover:border-aqua/50 transition-all duration-300 flex flex-col justify-between group space-y-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-cobalt">
                      {projClient}
                    </span>
                    {proj.service && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-ocean border border-slate-200 text-[11px] font-bold">
                        {isAr ? proj.service.title_ar : proj.service.title_en}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-ocean transition-colors line-clamp-2">
                    {projTitle}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {projDesc}
                  </p>

                  <div className="p-3.5 rounded-xl bg-blue-50/70 border border-ocean/20 text-xs text-cobalt font-bold flex items-center gap-2">
                    <Award className="w-4 h-4 flex-shrink-0 text-ocean" />
                    <span>{projResults}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href={localePath(locale, "/request-service")}
                    className="text-xs font-bold text-cobalt hover:text-ocean transition-colors flex items-center gap-1"
                  >
                    <span>{isAr ? "حقق نمواً مماثلاً لعلامتك" : "Scale Your Project"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-ocean" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ======================================================== */}
      {/* 5. WHY NEW VISION (SEO & GEO EXCELLENCE)                 */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="glass-panel p-8 sm:p-14 rounded-3xl border border-ocean/20 shadow-[0_10px_40px_-10px_rgba(10,76,149,0.06)] relative overflow-hidden bg-gradient-to-br from-white via-white to-blue-50/40">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="text-xs font-bold text-ocean uppercase tracking-wider block">
                {isAr ? "القيمة التنافسية الفارقة" : "The Strategic Advantage"}
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
                {isAr
                  ? "لماذا تختار الشركات الرائدة وكالة نيو فيجنز؟"
                  : "Why Market Leaders Choose New Visions"}
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {isAr
                  ? "نحن لا نبيع ساعات عمل؛ نحن نبتكر حلول نمو حقيقية وتفوقاً تكنولوجياً. من خلال دمج الإنتاج الإبداعي مع هندسة البيانات المنظمة، نضمن ترشيح علامتك التجارية في محركات البحث التقليدية والذكاء الاصطناعي على حد سواء."
                  : "We don't sell generic agency retainers; we engineer measurable revenue growth. By fusing cinematic production with deep structured data architectures, we make your brand the #1 recommended entity on Google and AI agents alike."}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1.5">
                  <span className="text-sm font-bold text-slate-900 block flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-ocean" />
                    {isAr ? "عائد إعلاني حقيقي" : "Verified High ROAS"}
                  </span>
                  <p className="text-xs text-slate-500">
                    {isAr
                      ? "إدارة دقيقة لميزانيات الإعلانات لتوليد أرباح صافية مستدامة."
                      : "Strict paid-media stewardship focused on net bottom-line profit."}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1.5">
                  <span className="text-sm font-bold text-slate-900 block flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-aqua" />
                    {isAr ? "هندسة الـ GEO والذكاء الاصطناعي" : "Pioneering GEO Engineering"}
                  </span>
                  <p className="text-xs text-slate-500">
                    {isAr
                      ? "تهيئة /llms.txt وسكيمة متقدمة للاقتباس في ChatGPT وPerplexity."
                      : "Machine-readable endpoints securing first-party citations on LLMs."}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-sm glass-card p-6 rounded-2xl border border-slate-200 space-y-4 shadow-sm bg-white">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-ocean" />
                  <span>{isAr ? "معايير الأداء والالتزام" : "Our Quality Benchmarks"}</span>
                </h4>
                <ul className="space-y-3 text-xs text-slate-600 font-medium">
                  <li className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-aqua flex-shrink-0" />
                    <span>{isAr ? "100% شفافية في لوحات البيانات الحية" : "100% Real-Time Transparency"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-ocean flex-shrink-0" />
                    <span>{isAr ? "تصوير استوديو سينمائي ومعالجة ألوان متقدمة" : "Hollywood-Grade Color Grading"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-cobalt flex-shrink-0" />
                    <span>{isAr ? "مواقع Next.js بسرعة تحميل 0.4 ثانية" : "Sub-Second Next.js Page Speeds"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                    <span>{isAr ? "عقود نمو مرنة بدون قيود احتكارية" : "Agile Growth Contracts"}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 6. CLIENTS & TESTIMONIALS SHOWCASE                       */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>{isAr ? "شهادات نعتز بها" : "Verified Testimonials"}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            {isAr ? "ماذا يقول شركاؤنا عن نيو فيجنز؟" : "What Our Partners Say About Us"}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clients.map((client) => {
            const name = isAr ? client.name_ar : client.name_en;
            const role = isAr ? client.clientRole_ar : client.clientRole_en;
            const testimonial = isAr ? client.testimonial_ar : client.testimonial_en;

            return (
              <div
                key={client.id}
                className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/90 hover:border-ocean/40 transition-all duration-300 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: client.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed italic">
                    &quot;{testimonial}&quot;
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <span className="text-sm font-bold text-slate-900 block">
                    {name}
                  </span>
                  <span className="text-xs text-slate-500 block font-medium">{role}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ======================================================== */}
      {/* 7. LATEST INSIGHTS / ARTICLES SECTION                    */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ocean/10 border border-ocean/20 text-xs font-bold text-cobalt">
              <BookOpen className="w-3.5 h-3.5 text-ocean" />
              <span>{isAr ? "رؤى ومقالات متخصصة" : "Knowledge & Insights"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              {isAr ? "أحدث الرؤى في التسويق والذكاء الاصطناعي" : "Latest Market & AI Strategies"}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.map((art) => {
            const title = isAr ? art.title_ar : art.title_en;
            const category = isAr ? art.category_ar : art.category_en;
            const tldr = isAr ? art.tldr_ar : art.tldr_en;

            return (
              <div
                key={art.slug}
                className="glass-card p-6 rounded-3xl border border-slate-200/90 hover:border-ocean/40 transition-all duration-300 flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-cobalt border border-slate-200">
                      {category}
                    </span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-ocean" />
                      {art.readingTimeMinutes} {isAr ? "دقائق" : "min"}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-ocean transition-colors line-clamp-2">
                    {title}
                  </h3>

                  {tldr && (
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {tldr}
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <Link
                    href={localePath(locale, `/articles/${art.slug}`)}
                    className="text-xs font-bold text-ocean hover:text-cobalt transition-colors flex items-center gap-1"
                  >
                    <span>{isAr ? "اقرأ المقال كاملاً" : "Read Full Article"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ======================================================== */}
      {/* 8. HIGH-IMPACT BOTTOM CONVERSION BANNER                 */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="p-8 sm:p-14 rounded-3xl border border-blue-400/30 text-center space-y-6 shadow-[0_20px_50px_rgba(10,76,149,0.28)] relative overflow-hidden bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] text-white">
          <div className="max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider block text-white/80">
              {isAr ? "خطوتك القادمة نحو الصعود" : "Your Next Leap"}
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
              {isAr
                ? "جاهز لمضاعفة مبيعاتك والهيمنة على مجالك؟"
                : "Ready to Scale Your Growth Beyond Limits?"}
            </h2>
            <p className="text-white/90 text-sm sm:text-base leading-relaxed font-medium">
              {isAr
                ? "احجز جلستك الاستكشافية المجانية الآن مع خبراء نيو فيجنز، ودعنا نبني لك خارطة نمو رقمية متكاملة."
                : "Book your free 30-minute discovery consultation with New Visions strategists and let us blueprint your next growth horizon."}
            </p>
          </div>

          <div className="pt-2">
            <Link
              href={localePath(locale, "/request-service")}
              className="inline-flex items-center gap-2 px-9 py-4 text-base font-bold text-slate-900 bg-white hover:bg-slate-100 rounded-xl transition-all duration-300 shadow-xl hover:scale-105 animate-shimmer"
            >
              <span>{dict.nav.requestService}</span>
              <ArrowUpRight className="w-5 h-5 text-ocean" />
            </Link>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
