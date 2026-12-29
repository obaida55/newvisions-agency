import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSnapshot } from "@/lib/snapshot";
import ServiceIcon from "@/components/ui/ServiceIcon";
import {
  ArrowUpRight,
  CheckCircle2,
  HelpCircle,
  Zap,
  MessageCircle,
} from "lucide-react";
import {Locale, localePath } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  return {
    title: isAr
      ? "خدماتنا المتكاملة | وكالة نيو فيجنز للتسويق والحلول الرقمية"
      : "Our Services | New Visions Marketing & Creative Technology Agency",
    description: isAr
      ? "استكشف خدماتنا المتكاملة: التسويق الرقمي، التصوير التجاري، السيو والذكاء الاصطناعي GEO، التصميم الجرافيكي، صناعة الفيديو، وبرمجة المواقع."
      : "Explore our core services: Performance Marketing, Commercial Photography, SEO & GEO AI, Brand Identity, Video Editing, and High-Speed Web Development.",
    alternates: {
      canonical: localePath(locale, `/services`),
      languages: {
        ar: "/ar/services",
        en: "/services",
      },
    },
    openGraph: {
      title: isAr ? "خدمات نيو فيجنز المتكاملة" : "New Visions Core Services",
      description: isAr
        ? "حلول تسويقية وإنتاج إبداعي وبرمجة متقدمة لنمو متسارع."
        : "End-to-end performance marketing, creative production, and digital platforms.",
      images: ["/assets/images/og-cover.webp"],
    },
  };
}

export default async function ServicesPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const { services } = await getSiteSnapshot();

  const generalFaqs = isAr
    ? [
        {
          q: "هل يمكنني دمج أكثر من خدمة في باقة تسويقية واحدة؟",
          a: "نعم بالتأكيد! أغلب عملائنا يختارون باقات متكاملة (مثل: الهوية البصرية + تصوير المنتجات + الحملات الإعلانية + المتجر الإلكتروني) لتحقيق أقصى تناغم ونتائج مضاعفة بتكلفة مدروسة.",
        },
        {
          q: "كيف تختلف نيو فيجنز عن وكالات التسويق التقليدية؟",
          a: "نحن وكالة هجينة تجمع بين الإبداع الفني العالي، التسويق القائم على البيانات، وهندسة الـ GEO والـ SEO الحديثة لضمان ظهور علامتك ليس فقط في جوجل، بل في كافة محركات الذكاء الاصطناعي مثل ChatGPT وPerplexity.",
        },
        {
          q: "ما هو الوقت المتوقع لبدء العمل بعد توقيع العقد؟",
          a: "نبدأ فوراً؛ خلال أول 48 إلى 72 ساعة نعقد جلسة استكشاف موسعة (Discovery Workshop) ونبدأ تسليم المخرجات الأولى وخطة التنفيذ في الأسبوع الأول.",
        },
      ]
    : [
        {
          q: "Can I bundle multiple services into a single integrated package?",
          a: "Absolutely. Most of our high-growth clients combine services (e.g. Branding + Commercial Photography + Performance Ads + Next.js Web Development) for maximum synergy and cost efficiency.",
        },
        {
          q: "How does New Visions differentiate from traditional agencies?",
          a: "We are a hybrid agency fusing top-tier cinematic creative production with predictive data science and cutting-edge Generative Engine Optimization (GEO) for ChatGPT and Perplexity citations.",
        },
        {
          q: "How quickly do we onboard after contract signing?",
          a: "Immediately. Within 48-72 hours, we conduct your deep discovery workshop and deploy your preliminary roadmap in Week 1.",
        },
      ];

  return (
    <div className="relative min-h-screen py-10 sm:py-12 px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14 bg-white text-slate-800 overflow-x-clip w-full max-w-full">
      {/* Background Glows constrained inside overflow-hidden */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-10 right-1/4 w-[350px] sm:w-[600px] h-[350px] sm:h-[600px] bg-aqua/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/4 w-[350px] sm:w-[600px] h-[350px] sm:h-[600px] bg-cobalt/5 rounded-full blur-3xl" />
      </div>

      {/* Hero Header */}
      <div className="max-w-4xl mx-auto text-center space-y-4 relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ocean/10 border border-ocean/20 text-xs sm:text-sm font-bold text-cobalt">
          <Zap className="w-4 h-4 text-aqua" />
          <span>{isAr ? "منظومة نمو متكاملة" : "Integrated Growth Ecosystem"}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 leading-[1.3] tracking-normal">
          {isAr ? "خدماتنا المتكاملة" : "Our Integrated Agency Services"}
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed font-medium">
          {isAr
            ? "حلول مدروسة ومصممة بعناية لتغطي كافة احتياجات علامتك التجارية الرقمية من الصفر وحتى الهيمنة على السوق."
            : "Precision-engineered solutions covering the full lifecycle of modern brand acquisition, creative production, and digital technology."}
        </p>
      </div>

      {/* Services Grid (Modern Clean Boxes) */}
      {services.length > 0 ? (
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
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
                id={service.slug}
                className="bg-white p-7 sm:p-8 rounded-3xl border border-slate-200/90 hover:border-[#0077C8]/50 shadow-[0_4px_20px_-4px_rgba(10,76,149,0.06)] hover:shadow-[0_16px_36px_-8px_rgba(10,76,149,0.14)] transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0A4C95] to-[#0077C8] flex items-center justify-center text-white group-hover:scale-105 transition-transform shadow-md">
                      <ServiceIcon name={service.icon} className="w-6 h-6 text-white" />
                    </div>
                    <span
                      dir="ltr"
                      className="text-xs font-mono text-slate-400 group-hover:text-[#0077C8] transition-colors font-bold inline-block"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 group-hover:text-[#0077C8] transition-colors">
                    {title}
                  </h2>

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
                    className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-500 text-emerald-700 hover:text-white border border-emerald-200/80 font-bold text-xs transition-all duration-200 shadow-xs active:scale-95 group/btn"
                    title={isAr ? `تواصل بالواتساب عن خدمة ${title}` : `WhatsApp inquiry for ${title}`}
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600 group-hover/btn:text-white" />
                    <span>{isAr ? "استفسر واتساب" : "WhatsApp"}</span>
                  </a>

                  <Link
                    href={localePath(locale, `/services/${service.slug}`)}
                    className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-slate-50 hover:bg-[#0A4C95] text-slate-700 hover:text-white border border-slate-200 font-bold text-xs transition-all duration-200 shadow-xs active:scale-95"
                  >
                    <span>{isAr ? "تفاصيل الخدمة" : "Details"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 rtl:rotate-[-90deg]" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      ) : (
      <div className="max-w-2xl mx-auto relative z-10 glass-card p-8 rounded-3xl border border-slate-200/90 text-center space-y-4">
        <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
          {isAr
            ? "قائمة الخدمات قيد التحديث حالياً. يمكنك التواصل معنا مباشرة للحصول على عرض سعر مخصص لعلامتك التجارية."
            : "Our service catalog is currently refreshing. Reach out directly for a tailored proposal."}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href={localePath(locale, "/request-service")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white brand-gradient-bg shadow-md"
          >
            <span>{isAr ? "اطلب استشارة الآن" : "Request Consultation"}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
      )}

      {/* Services FAQ Section */}
      <div className="max-w-4xl mx-auto space-y-6 relative z-10 pt-4">
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ocean/10 border border-ocean/20 text-xs font-bold text-cobalt">
            <HelpCircle className="w-3.5 h-3.5 text-ocean" />
            <span>{isAr ? "إجابات واضحة" : "Common Inquiries"}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {isAr ? "الأسئلة الشائعة حول خدماتنا" : "Frequently Asked Questions"}
          </h2>
        </div>

        <div className="space-y-4">
          {generalFaqs.map((faq, i) => (
            <div
              key={i}
              className="glass-card p-6 rounded-2xl border border-slate-200/90 space-y-2 shadow-sm"
            >
              <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-ocean flex-shrink-0" />
                <span>{faq.q}</span>
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed ps-4.5">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
