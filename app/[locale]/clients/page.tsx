import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import {
  ArrowUpRight,
  Award,
  Building2,
  CheckCircle2,
  MessageSquareQuote,
  Star,
  Users,
} from "lucide-react";
import PublicClientsShowcase from "@/components/clients/PublicClientsShowcase";
import { Locale, localePath } from "@/lib/dictionary";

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

  return {
    title: isAr
      ? "شركاء النجاح وآراء العملاء | وكالة نيو فيجنز للتسويق"
      : "Our Clients & Testimonials | New Visions Marketing Agency",
    description: isAr
      ? "نفخر بالتعاون مع نخبة من كبرى الشركات والعلامات التجارية الرائدة في الشرق الأوسط. اقرأ تجارب عملائنا وشهاداتهم الموثوقة."
      : "Proud partners to leading enterprises and fast-growing brands across the Middle East. Explore authentic client feedback and success partnerships.",
    alternates: {
      canonical: localePath(locale, `/clients`),
      languages: {
        ar: "/ar/clients",
        en: "/clients",
      },
    },
    openGraph: {
      title: isAr ? "شركاء نجاح نيو فيجنز" : "New Visions Trusted Partners",
      description: isAr
        ? "علاقات شراكة استراتيجية مبنية على الشفافية والنتائج الاستثنائية."
        : "Strategic growth partnerships built on trust, transparency, and high performance.",
      images: ["/assets/images/logo-transparent.webp"],
    },
  };
}

export default async function ClientsPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  let clients: any[] = [];
  let categories: any[] = [];

  try {
    [clients, categories] = await Promise.all([
      prisma.client.findMany({
        orderBy: { id: "asc" },
        select: {
          id: true,
          name_ar: true,
          name_en: true,
          logoUrl: true,
          industry_ar: true,
          industry_en: true,
          categoryId: true,
          testimonial_ar: true,
          testimonial_en: true,
          clientRole_ar: true,
          clientRole_en: true,
          rating: true,
        },
      }),
      prisma.clientCategory.findMany({
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        include: {
          clients: {
            orderBy: { id: "asc" },
            select: {
              id: true,
              name_ar: true,
              name_en: true,
              logoUrl: true,
              industry_ar: true,
              industry_en: true,
              categoryId: true,
            },
          },
        },
      }),
    ]);
  } catch (err) {
    console.warn("[ClientsPage DB Fallback]:", err);
  }

  const normalizeLogo = (id: number, logoUrl: string) =>
    logoUrl && logoUrl.startsWith("data:") ? `/api/client-logo/${id}` : logoUrl;

  // Only categories with >= 1 client appear on the public website automatically!
  const activeCategories = categories
    .filter((cat: any) => cat.clients.length > 0)
    .map((cat: any) => ({
      id: cat.id,
      name_ar: cat.name_ar,
      name_en: cat.name_en,
      clients: cat.clients.map((c: any) => ({
        id: c.id,
        name_ar: c.name_ar,
        name_en: c.name_en,
        logoUrl: normalizeLogo(c.id, c.logoUrl),
        industry_ar: c.industry_ar,
        industry_en: c.industry_en,
        categoryId: c.categoryId,
      })),
    }));

  const uncategorizedClients = clients
    .filter((c: any) => !c.categoryId)
    .map((c: any) => ({
      id: c.id,
      name_ar: c.name_ar,
      name_en: c.name_en,
      logoUrl: normalizeLogo(c.id, c.logoUrl),
      industry_ar: c.industry_ar,
      industry_en: c.industry_en,
      categoryId: c.categoryId,
    }));

  const clientsWithTestimonials = clients.filter(
    (c) => (isAr ? c.testimonial_ar : c.testimonial_en)
  );

  return (
    <div className="relative min-h-screen bg-slate-50/50 pt-28 pb-24 overflow-x-clip w-full max-w-full">
      {/* Ambient background glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-24 start-1/4 w-96 h-96 bg-[#18B7E0]/10 rounded-full blur-3xl" />
        <div className="absolute top-48 end-1/4 w-96 h-96 bg-[#0A4C95]/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#0077C8]/20 shadow-sm text-xs font-bold text-[#0A4C95] mb-6">
            <Users className="w-4 h-4 text-[#18B7E0]" />
            <span>
              {isAr ? "شركاء النجاح والثقة" : "Trusted Brand Partnerships"}
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#071A36] leading-[1.3] tracking-normal mb-6">
            {isAr ? (
              <>
                نبني شراكات نمو مستدامة مع{" "}
                <span className="brand-gradient-text">قادة الصناعة</span>
              </>
            ) : (
              <>
                Empowering Growth For{" "}
                <span className="brand-gradient-text">Market Leaders</span>
              </>
            )}
          </h1>

          <p className="text-lg text-slate-600 leading-relaxed">
            {isAr
              ? "نفخر بأن نكون الذراع التسويقي والإبداعي والتقني لعلامات تجارية وضعت ثقتها في منهجيتنا القائمة على النتائج والأرقام الفعلية."
              : "We act as the strategic marketing, creative, and engineering extension for brands that demand measurable ROI and pristine visual identity."}
          </p>
        </div>

        {/* Section 1: Categorized Client Showcase (Dynamic Categories with >= 1 Client) */}
        <PublicClientsShowcase
          isAr={isAr}
          activeCategories={activeCategories}
          uncategorizedClients={uncategorizedClients}
        />

        {/* Section 2: Authentic Testimonials Wall (Shown only if available) */}
        {clientsWithTestimonials.length > 0 && (
        <div className="mb-24">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700 mb-3">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{isAr ? "شهادات حقيقية وموثوقة" : "Verified Partner Feedback"}</span>
            </div>
            <h2 className="text-3xl font-bold text-[#071A36]">
              {isAr ? "ماذا يقول شركاؤنا عن تجربة العمل معنا؟" : "What Our Partners Say"}
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              {isAr
                ? "تقييمات وتجارب واقعية من صناع القرار والمدراء التنفيذيين الذين قادوا معنا تحول شركاتهم"
                : "Direct testimonials from founders, CMOs, and executive leaders we collaborated with"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {clientsWithTestimonials.map((client) => {
              const name = isAr ? client.name_ar : client.name_en;
              const role = isAr ? client.clientRole_ar : client.clientRole_en;
              const industry = isAr ? client.industry_ar : client.industry_en;
              const testimonial = isAr
                ? client.testimonial_ar
                : client.testimonial_en;

              return (
                <div
                  key={client.id}
                  className="relative bg-white rounded-3xl p-8 border border-slate-200/80 shadow-[0_10px_35px_-10px_rgba(10,76,149,0.07)] hover:border-[#0077C8]/40 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Stars & Quote Icon */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-1">
                        {[...Array(client.rating || 5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 fill-amber-400 text-amber-400"
                          />
                        ))}
                      </div>
                      <MessageSquareQuote className="w-8 h-8 text-[#18B7E0]/40" />
                    </div>

                    {/* Testimonial Quote */}
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed italic mb-8">
                      &ldquo;{testimonial}&rdquo;
                    </p>
                  </div>

                  {/* Client Info Footer */}
                  <div className="pt-6 border-t border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#0A4C95] to-[#18B7E0] flex items-center justify-center text-white font-bold text-sm shadow-md shrink-0">
                      {name.substring(0, 1)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#071A36]">
                        {name}
                      </h4>
                      <p className="text-xs text-slate-500">{role || industry}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        )}

        {/* Section 3: Value Commitment Pillars (No Fake Counters!) */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-md mb-20">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="text-2xl font-bold text-[#071A36]">
              {isAr ? "لماذا يختار الشركاء العمل معنا؟" : "Why Leading Brands Choose New Visions"}
            </h3>
            <p className="text-slate-500 text-sm mt-1">
              {isAr
                ? "ركائز الشراكة المؤسسية التي نلتزم بها في كل عقد ومشروع"
                : "Core organizational principles governing every client engagement"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#0A4C95]/10 border border-[#0A4C95]/20 flex items-center justify-center text-[#0A4C95] font-bold">
                1
              </div>
              <h4 className="font-bold text-lg text-[#071A36]">
                {isAr ? "شفافية مطلقة في قياس الأداء" : "Absolute Performance Transparency"}
              </h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                {isAr
                  ? "تقارير أسبوعية تفصيلية ولوحات بيانات حية ترصد كل جنيه مستثمر والعائد المحقق بدقة لا لبس فيها."
                  : "Live analytics dashboards and weekly deep-dives monitoring exact ROAS and CPA metrics."}
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#0077C8]/10 border border-[#0077C8]/20 flex items-center justify-center text-[#0077C8] font-bold">
                2
              </div>
              <h4 className="font-bold text-lg text-[#071A36]">
                {isAr ? "فريق متكامل تحت سقف واحد" : "Integrated Full-Stack Squad"}
              </h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                {isAr
                  ? "لا حاجة للتعامل مع جهات متعددة؛ نجمع بين صانعي الإعلانات، المخرجين، والمطورين لضمان تناغم تام."
                  : "From commercial film directors to SEO scientists and software engineers, all operating in perfect sync."}
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#18B7E0]/10 border border-[#18B7E0]/30 flex items-center justify-center text-[#0077C8] font-bold">
                3
              </div>
              <h4 className="font-bold text-lg text-[#071A36]">
                {isAr ? "استراتيجيات مصممة خصيصاً" : "Zero Cookie-Cutter Formulas"}
              </h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                {isAr
                  ? "لا نستخدم قوالب مسبقة؛ كل خطة عمل تبنى من الصفر بعد دراسة معمقة للمنافسين وسلوك جمهورك المستهدف."
                  : "Every strategy is custom-built after rigorous competitor dissection and buyer persona behavioral mapping."}
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] text-white text-center shadow-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">
            {isAr
              ? "انضم إلى قائمة شركائنا وابدأ رحلة نموك اليوم"
              : "Partner With New Visions & Accelerate Your Growth"}
          </h2>
          <p className="text-white/85 max-w-xl mx-auto mb-8 text-sm sm:text-base leading-relaxed">
            {isAr
              ? "احجز جلسة استشارية أولية مجانية لمناقشة أهداف شركتك وخريطة طريق الوصول إليها."
              : "Book an introductory strategy session to map out your company's growth milestones."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href={localePath(locale, `/request-service`)}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold bg-white text-[#0A4C95] hover:bg-slate-100 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              <span>{isAr ? "طلب استشارة وبدء العمل" : "Request Free Consultation"}</span>
              <ArrowUpRight className="w-5 h-5 text-[#0077C8]" />
            </Link>
            <Link
              href={localePath(locale, `/services`)}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold bg-white/10 hover:bg-white/20 border border-white/30 text-white transition-all"
            >
              <span>{isAr ? "استكشف كافة الخدمات" : "Explore Our Services"}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
