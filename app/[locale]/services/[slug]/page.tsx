import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getSiteSnapshot } from "@/lib/snapshot";
import { isBlobUrl } from "@/lib/security";
import ServiceIcon from "@/components/ui/ServiceIcon";
import JsonLd from "@/components/seo/JsonLd";
import { safeJsonParse } from "@/lib/security";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  HelpCircle,
  TrendingUp,
  Award,
  Zap,
  Compass,
  BookOpen,
  Clock,
} from "lucide-react";
import {Locale, localePath } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  const { services } = await getSiteSnapshot();
  const params: { locale: string; slug: string }[] = [];

  for (const s of services) {
    params.push({ locale: "ar", slug: s.slug });
    params.push({ locale: "en", slug: s.slug });
  }

  return params;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const snapshot = await getSiteSnapshot();
  const service = snapshot.services.find((s) => s.slug === slug) || null;

  if (!service) {
    return {
      title: isAr ? "تفاصيل الخدمة | نيو فيجنز" : "Service Details | New Visions",
      openGraph: {
        images: ["/assets/images/og-cover.webp"],
      },
    };
  }

  const title = isAr
    ? service.metaTitle_ar || service.title_ar
    : service.metaTitle_en || service.title_en;
  const description = isAr
    ? service.metaDesc_ar || service.shortDesc_ar
    : service.metaDesc_en || service.shortDesc_en;

  return {
    title: `${title} | New Visions`,
    description,
    keywords: isAr ? service.keywords_ar || undefined : service.keywords_en || undefined,
    alternates: {
      canonical: localePath(locale, `/services/${slug}`),
      languages: {
        ar: `/ar/services/${slug}`,
        en: `/services/${slug}`,
      },
    },
    openGraph: {
      title,
      description,
      images: [service.ogImage || "/assets/images/og-cover.webp"],
    },
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const snapshot = await getSiteSnapshot();
  const serviceRow = snapshot.services.find((s) => s.slug === slug) || null;
  const snapshotUnavailable = !snapshot.generatedAt && snapshot.services.length === 0;

  if (!serviceRow && snapshotUnavailable) {
    return (
      <div className="relative min-h-[60vh] py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white text-slate-800 flex items-center justify-center">
        <div className="max-w-xl w-full glass-card p-7 sm:p-10 rounded-3xl border border-slate-200/90 text-center space-y-5 shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-cobalt to-ocean flex items-center justify-center text-white shadow-md">
            <Compass className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {isAr ? "تفاصيل الخدمة غير متاحة مؤقتاً" : "Service Details Temporarily Unavailable"}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {isAr
              ? "يتم تحديث محتوى الخدمات حالياً. يمكنك العودة لصفحة الخدمات أو طلب استشارة مباشرة وسيتم التواصل معك فوراً."
              : "Service details are currently updating. You can browse our services overview or request a consultation directly."}
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
            <Link
              href={localePath(locale, `/request-service?service=${encodeURIComponent(slug)}`)}
              className="py-3 px-6 rounded-xl font-bold text-sm text-white brand-gradient-bg hover:brand-gradient-bg-hover transition-all shadow-md inline-flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 shrink-0" />
              <span>{isAr ? "اطلب هذه الخدمة الآن" : "Request This Service"}</span>
            </Link>
            <Link
              href={localePath(locale, "/services")}
              className="py-3 px-6 rounded-xl font-bold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
            >
              {isAr ? "كافة الخدمات" : "All Services"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!serviceRow) {
    notFound();
  }

  const service = {
    ...serviceRow,
    projects: snapshot.projects
      .filter((p) => p.serviceId === serviceRow.id)
      .slice(0, 3),
    articles: snapshot.articles.filter((a) => a.serviceId === serviceRow.id),
  };

  const title = isAr ? service.title_ar : service.title_en;
  const shortDesc = isAr ? service.shortDesc_ar : service.shortDesc_en;
  const fullDesc = isAr ? service.fullDesc_ar : service.fullDesc_en;
  const tldr = isAr ? service.tldr_ar : service.tldr_en;
  const featuresRaw = safeJsonParse<unknown>(
    isAr ? service.features_ar : service.features_en,
    []
  );
  const features: string[] = Array.isArray(featuresRaw)
    ? featuresRaw.filter((f): f is string => typeof f === "string" && f.trim().length > 0)
    : [];

  const faqsRaw = safeJsonParse<unknown>(
    isAr ? service.faqsJson_ar : service.faqsJson_en,
    []
  );
  const faqs: { question: string; answer: string }[] = Array.isArray(faqsRaw)
    ? faqsRaw.filter(
        (f): f is { question: string; answer: string } =>
          Boolean(f && typeof f === "object" && "question" in f && "answer" in f)
      )
    : [];

  // Construct JSON-LD Schema
  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "name": title,
        "description": shortDesc,
        "provider": {
          "@type": "MarketingAgency",
          "name": "New Visions Marketing Agency",
          "url": "https://newvisions-agency.com",
        },
        "url": `https://newvisions-agency.com${localePath(locale, `/services/${slug}`)}`,
      },
      ...(faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              "mainEntity": faqs.map((f) => ({
                "@type": "Question",
                "name": f.question,
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": f.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };

  const Chevron = isAr ? ChevronLeft : ChevronRight;

  return (
    <div className="relative min-h-screen py-8 sm:py-10 px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12 bg-white text-slate-800 overflow-x-clip w-full max-w-full">
      {/* Structured Data Script */}
      <JsonLd data={schemaData} />

      {/* Ambient background glows constrained strictly within boundary */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-10 right-1/4 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] bg-aqua/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/4 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] bg-cobalt/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-5xl mx-auto space-y-10 sm:space-y-12 relative z-10 w-full max-w-full">
        {/* Breadcrumb Navigation */}
        <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-slate-500 font-medium min-w-0 max-w-full">
          <Link href={localePath(locale)} className="hover:text-cobalt transition-colors shrink-0">
            {isAr ? "الرئيسية" : "Home"}
          </Link>
          <Chevron className="w-3.5 h-3.5 shrink-0" />
          <Link href={localePath(locale, `/services`)} className="hover:text-cobalt transition-colors shrink-0">
            {isAr ? "خدماتنا" : "Services"}
          </Link>
          <Chevron className="w-3.5 h-3.5 shrink-0" />
          <span className="text-slate-900 font-bold truncate max-w-[200px] sm:max-w-none">{title}</span>
        </nav>

        {/* Hero Section */}
        <div className="glass-card p-5 sm:p-8 md:p-12 rounded-3xl border border-slate-200/90 space-y-6 shadow-sm max-w-full overflow-hidden">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-cobalt to-ocean flex items-center justify-center text-white shadow-md shrink-0">
            <ServiceIcon name={service.icon} className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>

          <div className="space-y-3 min-w-0">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-slate-900 leading-[1.3] tracking-normal break-words">
              {title}
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-slate-600 max-w-3xl leading-relaxed break-words">
              {shortDesc}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
            <Link
              href={localePath(locale, `/request-service?service=${service.slug}`)}
              className="py-3 px-6 rounded-xl font-bold text-sm text-white brand-gradient-bg hover:brand-gradient-bg-hover transition-all duration-200 shadow-md flex items-center justify-center gap-2 animate-shimmer text-center"
            >
              <Zap className="w-4 h-4 text-white shrink-0" />
              <span>{isAr ? "اطلب هذه الخدمة الآن" : "Request This Service"}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </Link>

            <Link
              href={localePath(locale, `/services`)}
              className="py-3 px-6 rounded-xl font-bold text-sm text-slate-700 hover:text-cobalt bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors shadow-sm text-center"
            >
              {isAr ? "← كافة الخدمات" : "← All Services"}
            </Link>
          </div>
        </div>

        {/* TL;DR Executive Summary Box (GEO Pillar) */}
        {tldr && (
          <div className="glass-card p-5 sm:p-6 rounded-2xl border-s-4 border-s-aqua border border-slate-200 space-y-2 bg-blue-50/50 max-w-full overflow-hidden">
            <div className="flex items-center gap-2 text-cobalt font-bold text-sm">
              <Compass className="w-4 h-4 text-ocean shrink-0" />
              <span>{isAr ? "ملخص تنفيذي سريع (Executive TL;DR):" : "Executive Summary (TL;DR):"}</span>
            </div>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-medium break-words">
              {tldr}
            </p>
          </div>
        )}

        {/* Full In-Depth Description & Deliverables Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 max-w-full">
          <div className={`${features.length > 0 ? "lg:col-span-7" : "lg:col-span-12"} glass-card p-5 sm:p-8 rounded-3xl border border-slate-200/90 space-y-5 max-w-full overflow-hidden`}>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-ocean shrink-0" />
              <span>{isAr ? "تفاصيل واستراتيجية الخدمة" : "Service Strategy & Blueprint"}</span>
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-4 break-words">
              <p className="whitespace-pre-line leading-relaxed">{fullDesc}</p>
            </div>
          </div>

          {features.length > 0 && (
            <div className="lg:col-span-5 glass-card p-5 sm:p-8 rounded-3xl border border-slate-200/90 space-y-5 max-w-full overflow-hidden">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-aqua shrink-0" />
                <span>{isAr ? "مخرجات ومزايا الخدمة" : "Deliverables & Impact"}</span>
              </h2>
              <ul className="space-y-3">
                {features.map((feat, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 p-3 rounded-xl bg-slate-50 border border-slate-200/80 font-medium min-w-0"
                  >
                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-ocean flex-shrink-0 mt-0.5" />
                    <span className="break-words min-w-0 flex-1">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Related Projects Showcase */}
        {service.projects.length > 0 && (
          <div className="space-y-6 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-ocean uppercase tracking-wider font-bold">
                  {isAr ? "سجل الإنجازات" : "Proven Track Record"}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  {isAr ? "دراسات حالة ومشاريع ذات صلة" : "Related Case Studies"}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {service.projects.map((proj: any) => {
                const projTitle = isAr ? proj.title_ar : proj.title_en;
                const projClient = isAr ? proj.clientName_ar : proj.clientName_en;
                const projResults = isAr ? proj.results_ar : proj.results_en;

                return (
                  <div
                    key={proj.slug}
                    className="glass-card p-6 rounded-2xl border border-slate-200/90 space-y-4 flex flex-col justify-between shadow-sm"
                  >
                    <div className="space-y-2.5">
                      <span className="text-xs font-bold text-cobalt">
                        {projClient}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 line-clamp-2">
                        {projTitle}
                      </h3>
                      <div className="p-3 rounded-xl bg-blue-50/70 border border-ocean/20 text-xs text-cobalt flex items-center gap-2">
                        <Award className="w-4 h-4 flex-shrink-0 text-ocean" />
                        <span className="font-bold">{projResults}</span>
                      </div>
                    </div>

                    <div className="pt-2">
                      <Link
                        href={localePath(locale, `/request-service?service=${service.slug}`)}
                        className="text-xs font-bold text-ocean hover:text-cobalt transition-colors flex items-center gap-1"
                      >
                        <span>{isAr ? "حقق نتائج مماثلة لمشروعك" : "Achieve Similar Results"}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Service FAQs */}
        {faqs.length > 0 && (
          <div className="space-y-6 pt-4">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ocean/10 border border-ocean/20 text-xs font-bold text-cobalt">
                <HelpCircle className="w-3.5 h-3.5 text-ocean" />
                <span>{isAr ? "الأسئلة المتكررة" : "Service FAQs"}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                {isAr ? `أسئلة شائعة حول ${title}` : `Frequently Asked Questions about ${title}`}
              </h2>
            </div>

            <div className="space-y-4 max-w-3xl mx-auto">
              {faqs.map((f, i) => (
                <div
                  key={i}
                  className="glass-card p-6 rounded-2xl border border-slate-200 space-y-2 shadow-sm"
                >
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-ocean flex-shrink-0" />
                    <span>{f.question}</span>
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed ps-4">
                    {f.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related Articles Section */}
        {service.articles && service.articles.length > 0 && (
          <div className="space-y-6 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-xs font-bold text-[#0077C8]">
                  <BookOpen className="w-3.5 h-3.5 text-[#18B7E0]" />
                  <span>{isAr ? "المعرفة والأدلة التخصصية" : "Expert Knowledge"}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  {isAr
                    ? `مقالات ودراسات متخصصة في ${title}`
                    : `Insights & Guides on ${title}`}
                </h2>
              </div>
              <Link
                href={localePath(locale, `/articles`)}
                className="text-xs font-bold text-[#0077C8] hover:text-[#0A4C95] flex items-center gap-1 transition-colors"
              >
                <span>{isAr ? "عرض كافة المقالات" : "View All Articles"}</span>
                <ArrowUpRight className="w-3.5 h-3.5 rtl:rotate-[-90deg]" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {service.articles.map((art: any) => {
                const artTitle = isAr ? art.title_ar : art.title_en;
                const artTldr = isAr ? art.tldr_ar : art.tldr_en;
                const artCat = isAr ? art.category_ar : art.category_en;
                return (
                  <Link
                    key={art.slug}
                    href={localePath(locale, `/articles/${art.slug}`)}
                    className="bg-white rounded-3xl p-5 border border-slate-200/90 hover:border-[#0077C8]/40 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div className="space-y-3">
                      <div className="relative w-full h-44 rounded-2xl overflow-hidden bg-slate-100 border border-slate-100">
                        <Image
                          src={art.featuredImage || "/assets/images/og-cover.webp"}
                          alt={artTitle}
                          fill
                          unoptimized={isBlobUrl(art.featuredImage)}
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-3 start-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[11px] font-bold text-[#0A4C95] shadow-xs">
                          {artCat}
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0077C8] transition-colors line-clamp-2">
                        {artTitle}
                      </h3>

                      {artTldr && (
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {artTldr}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-xs font-bold text-[#0A4C95]">
                      <span className="flex items-center gap-1 text-slate-500 font-medium">
                        <Clock className="w-3.5 h-3.5 text-[#0077C8]" />
                        <span>{art.readingTimeMinutes} {isAr ? "دقائق" : "min"}</span>
                      </span>
                      <span className="flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        <span>{isAr ? "اقرأ المقال" : "Read More"}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 rtl:rotate-[-90deg]" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom CTA Card */}
        <div className="p-6 sm:p-10 md:p-12 rounded-3xl border border-blue-400/30 text-center space-y-5 shadow-[0_20px_50px_rgba(10,76,149,0.25)] bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] text-white max-w-full overflow-hidden">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-white/20 flex items-center justify-center text-white">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h2 className="text-xl sm:text-3xl font-bold text-white break-words">
            {isAr
              ? `جاهز لترقية علامتك مع خدمة ${title}؟`
              : `Ready to elevate your business with ${title}?`}
          </h2>
          <p className="text-white/90 max-w-xl mx-auto text-sm sm:text-base leading-relaxed font-medium break-words">
            {isAr
              ? "فريق نيو فيجنز جاهز لدراسة متطلباتك وتقديم مقترح عمل متكامل مصمم خصيصاً لمضاعفة نتائجك."
              : "Our senior strategists are ready to craft a tailored execution roadmap designed to scale your performance."}
          </p>
          <div className="pt-2">
            <Link
              href={localePath(locale, `/request-service?service=${service.slug}`)}
              className="w-full sm:w-auto max-w-full inline-flex items-center justify-center gap-2 px-5 sm:px-8 py-3.5 text-sm sm:text-base font-bold text-slate-900 bg-white hover:bg-slate-100 rounded-xl transition-all duration-300 shadow-xl hover:scale-105 animate-shimmer text-center"
            >
              <span>{isAr ? "ابدأ الآن واطلب استشارتك المجانية" : "Start Now — Free Consultation"}</span>
              <ArrowUpRight className="w-5 h-5 text-ocean shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
