import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getSiteSnapshot } from "@/lib/snapshot";
import ServiceIcon from "@/components/ui/ServiceIcon";
import JsonLd from "@/components/seo/JsonLd";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import {Locale, localePath } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const snapshot = await getSiteSnapshot();
  const project = snapshot.projects.find((p) => p.slug === slug) || null;

  if (!project) return { title: "Project Not Found" };

  const title = isAr
    ? project.metaTitle_ar || `${project.title_ar} | دراسة حالة نيو فيجنز`
    : project.metaTitle_en || `${project.title_en} | New Visions Case Study`;

  const description = isAr
    ? project.metaDesc_ar || project.description_ar
    : project.metaDesc_en || project.description_en;

  return {
    title,
    description,
    alternates: {
      canonical: localePath(locale, `/projects/${project.slug}`),
      languages: {
        ar: `/ar/projects/${project.slug}`,
        en: `/projects/${project.slug}`,
      },
    },
    openGraph: {
      title,
      description,
      images: [project.thumbnail || "/assets/images/og-cover.webp"],
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const snapshot = await getSiteSnapshot();
  const serviceById = new Map(snapshot.services.map((s) => [s.id, s]));
  const projectRow = snapshot.projects.find((p) => p.slug === slug) || null;
  const snapshotUnavailable = !snapshot.generatedAt && snapshot.projects.length === 0;

  if (!projectRow && snapshotUnavailable) {
    return (
      <div className="relative min-h-[60vh] py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-slate-50/50 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white p-7 sm:p-10 rounded-3xl border border-slate-200/90 text-center space-y-5 shadow-sm">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#071A36]">
            {isAr ? "تفاصيل المشروع غير متاحة مؤقتاً" : "Project Details Temporarily Unavailable"}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {isAr
              ? "يتم تحديث بيانات المشاريع حالياً. يمكنك تصفح عملائنا أو التواصل معنا مباشرة."
              : "Project details are currently updating. You can explore our clients page or reach out directly."}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link
              href={localePath(locale, "/clients")}
              className="py-3 px-6 rounded-xl font-bold text-sm text-white brand-gradient-bg shadow-md"
            >
              {isAr ? "شركاء النجاح" : "Our Clients"}
            </Link>
            <Link
              href={localePath(locale, "/contact")}
              className="py-3 px-6 rounded-xl font-bold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200"
            >
              {isAr ? "تواصل معنا" : "Contact Us"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!projectRow) {
    notFound();
  }

  const project = {
    ...projectRow,
    service: projectRow.serviceId ? serviceById.get(projectRow.serviceId) || null : null,
  };

  const relatedProjects = snapshot.projects
    .filter(
      (p) =>
        p.id !== project.id &&
        (!project.serviceId || p.serviceId === project.serviceId)
    )
    .slice(0, 3)
    .map((p) => ({
      ...p,
      service: p.serviceId ? serviceById.get(p.serviceId) || null : null,
    }));

  // Parse gallery if present
  let gallery: string[] = [];
  if (project.galleryJson) {
    try {
      gallery = JSON.parse(project.galleryJson);
    } catch {
      gallery = [];
    }
  }

  // Schema JSON-LD
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: isAr ? project.title_ar : project.title_en,
    headline: isAr ? project.title_ar : project.title_en,
    description: isAr ? project.description_ar : project.description_en,
    image: project.thumbnail,
    creator: {
      "@type": "Organization",
      name: "New Visions Marketing Agency",
      url: "https://newvisions-agency.com",
    },
    provider: {
      "@type": "Organization",
      name: "New Visions Marketing Agency",
    },
    datePublished: project.createdAt,
  };

  const title = isAr ? project.title_ar : project.title_en;
  const description = isAr ? project.description_ar : project.description_en;
  const challenge = isAr ? project.challenge_ar : project.challenge_en;
  const solution = isAr ? project.solution_ar : project.solution_en;
  const results = isAr ? project.results_ar : project.results_en;
  const clientName = isAr ? project.clientName_ar : project.clientName_en;
  const serviceName = project.service
    ? isAr
      ? project.service.title_ar
      : project.service.title_en
    : null;

  return (
    <>
      <JsonLd data={jsonLd} />

      <div className="relative min-h-screen bg-slate-50/50 pt-10 sm:pt-14 pb-14 sm:pb-16 overflow-x-clip w-full max-w-full">
        {/* Ambient decorative blurs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute top-24 start-10 w-96 h-96 bg-[#18B7E0]/10 rounded-full blur-3xl" />
          <div className="absolute top-48 end-10 w-96 h-96 bg-[#0A4C95]/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <li>
                <Link
                  href={localePath(locale)}
                  className="hover:text-[#0A4C95] transition-colors"
                >
                  {isAr ? "الرئيسية" : "Home"}
                </Link>
              </li>
              <li>
                {isAr ? (
                  <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </li>
              <li>
                <Link
                  href={localePath(locale, `/projects`)}
                  className="hover:text-[#0A4C95] transition-colors"
                >
                  {isAr ? "المشاريع" : "Projects"}
                </Link>
              </li>
              <li>
                {isAr ? (
                  <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </li>
              <li className="text-[#0A4C95] truncate max-w-xs">{title}</li>
            </ol>
          </nav>

          {/* Header Metadata & Project Title */}
          <div className="mb-12">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              {project.service && (
                <Link
                  href={localePath(locale, `/services/${project.service.slug}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18B7E0]/10 border border-[#18B7E0]/30 text-xs font-bold text-[#0077C8] hover:bg-[#18B7E0]/20 transition-colors"
                >
                  <ServiceIcon name={project.service.icon} className="w-3.5 h-3.5" />
                  <span>{serviceName}</span>
                </Link>
              )}
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-600 shadow-sm">
                <span className="text-slate-400 font-normal">
                  {isAr ? "العميل:" : "Client:"}
                </span>{" "}
                <strong className="text-[#071A36]">{clientName}</strong>
              </span>
              {project.isFeatured && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700">
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isAr ? "مشروع مميز" : "Featured Case Study"}</span>
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#071A36] tracking-tight leading-tight mb-6">
              {title}
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-4xl">
              {description}
            </p>
          </div>

          {/* Hero Banner / Project Key Visual Card */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#071A36] to-[#0A4C95] text-white p-8 sm:p-12 mb-16 shadow-2xl border border-white/20">
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="space-y-4 max-w-xl">
                <span className="inline-block px-3 py-1 rounded-md bg-[#18B7E0]/20 border border-[#18B7E0]/40 text-[#18B7E0] text-xs font-bold uppercase tracking-wider">
                  {isAr ? "ملخص دراسة الحالة" : "Case Study Summary"}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  {isAr ? "تحقيق ريادة تسويقية مستدامة" : "Achieving Sustainable Market Leadership"}
                </h2>
                <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
                  {results}
                </p>
              </div>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#0A4C95] font-bold shadow-lg hover:bg-slate-100 transition-all hover:scale-105 shrink-0"
                >
                  <span>{isAr ? "زيارة المشروع الحي" : "View Live Website"}</span>
                  <ExternalLink className="w-4 h-4 text-[#0077C8]" />
                </a>
              )}
            </div>

            {/* Subtle background overlay graphics */}
            <div className="absolute -bottom-20 -end-20 w-80 h-80 rounded-full bg-[#18B7E0]/20 blur-2xl pointer-events-none" />
          </div>

          {/* Challenge, Solution, Results Triad Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            {/* The Challenge */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-[0_4px_25px_-5px_rgba(10,76,149,0.06)] hover:border-rose-200 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mb-6 shadow-sm">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#071A36] mb-4">
                {isAr ? "التحدي والوضع السابق" : "The Challenge"}
              </h3>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {challenge}
              </p>
            </div>

            {/* The Strategic Solution */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-[0_4px_25px_-5px_rgba(10,76,149,0.06)] hover:border-[#18B7E0]/40 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#18B7E0]/10 border border-[#18B7E0]/30 flex items-center justify-center text-[#0077C8] mb-6 shadow-sm">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#071A36] mb-4">
                {isAr ? "الحل الاستراتيجي والتنفيذ" : "Strategic Execution"}
              </h3>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {solution}
              </p>
            </div>

            {/* Measurable Results */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-[0_4px_25px_-5px_rgba(10,76,149,0.06)] hover:border-emerald-200 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-6 shadow-sm">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#071A36] mb-4">
                {isAr ? "النتائج والأثر المحقق" : "Measurable Results"}
              </h3>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {results}
              </p>
            </div>
          </div>

          {/* Related Projects */}
          {relatedProjects.length > 0 && (
            <div className="border-t border-slate-200/80 pt-16 mb-16">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-[#071A36]">
                    {isAr ? "مشاريع ذات صلة" : "Related Case Studies"}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {isAr
                      ? "استكشف نجاحات أخرى لعملائنا في نفس القطاع أو الخدمة"
                      : "Explore other successful transformations in the same domain"}
                  </p>
                </div>
                <Link
                  href={localePath(locale, `/projects`)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A4C95] hover:text-[#0077C8] transition-colors"
                >
                  <span>{isAr ? "عرض جميع المشاريع" : "All Projects"}</span>
                  {isAr ? (
                    <ArrowLeft className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedProjects.map((rel) => {
                  const relTitle = isAr ? rel.title_ar : rel.title_en;
                  const relClient = isAr ? rel.clientName_ar : rel.clientName_en;
                  const relService = rel.service
                    ? isAr
                      ? rel.service.title_ar
                      : rel.service.title_en
                    : "";

                  return (
                    <Link
                      key={rel.id}
                      href={localePath(locale, `/projects/${rel.slug}`)}
                      className="group block bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-[#18B7E0]/50 hover:shadow-lg transition-all"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-3">
                        <span className="text-[#0077C8] font-bold">
                          {relService}
                        </span>
                        <span>{relClient}</span>
                      </div>
                      <h4 className="text-base font-bold text-[#071A36] group-hover:text-[#0A4C95] transition-colors line-clamp-2 mb-2">
                        {relTitle}
                      </h4>
                      <div className="flex items-center gap-1 text-xs font-bold text-[#18B7E0] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                        <span>{isAr ? "قراءة دراسة الحالة" : "Read Case Study"}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* CTA Box */}
          <div className="text-center bg-white rounded-3xl p-10 border border-[#0077C8]/15 shadow-xl relative overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#071A36] mb-4">
              {isAr
                ? "هل تريد تحقيق نتائج مماثلة لمشروعك؟"
                : "Looking for similar breakthroughs for your brand?"}
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto mb-8 text-sm sm:text-base leading-relaxed">
              {isAr
                ? "تحدث مع مهندسي النمو وصناع المحتوى لدينا لتقييم علامتك التجارية وبناء خطة حملة تحقق عائداً ملموساً."
                : "Speak with our growth strategists and creative team to audit your presence and design high-ROI campaigns."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href={localePath(locale, `/request-service`)}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] hover:opacity-95 transition-all shadow-lg hover:shadow-[#0077C8]/25 hover:-translate-y-0.5"
              >
                <span>{isAr ? "اطلب دراسة وعرض سعر" : "Request a Proposal"}</span>
                <ArrowUpRight className="w-5 h-5" />
              </Link>
              <Link
                href={localePath(locale, `/projects`)}
                className="inline-flex items-center gap-2 px-6 py-4 rounded-xl font-bold text-[#0A4C95] bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <span>{isAr ? "العودة للمشاريع" : "Back to Projects"}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
