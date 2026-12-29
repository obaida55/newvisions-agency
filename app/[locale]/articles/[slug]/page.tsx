import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getSiteSnapshot } from "@/lib/snapshot";
import JsonLd from "@/components/seo/JsonLd";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  HelpCircle,
  ListCollapse,
  Share2,
  Tag,
  User,
  Zap,
  MessageCircle,
  Layers,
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
  const article = snapshot.articles.find((a) => a.slug === slug) || null;

  if (!article) return { title: "Article Not Found" };

  const title = isAr
    ? article.metaTitle_ar || `${article.title_ar} | مدونة نيو فيجنز`
    : article.metaTitle_en || `${article.title_en} | New Visions Insights`;

  const description = isAr
    ? article.metaDesc_ar || article.tldr_ar || article.title_ar
    : article.metaDesc_en || article.tldr_en || article.title_en;

  return {
    title,
    description,
    alternates: {
      canonical: localePath(locale, `/articles/${article.slug}`),
      languages: {
        ar: `/ar/articles/${article.slug}`,
        en: `/articles/${article.slug}`,
      },
    },
    openGraph: {
      title,
      description,
      images: [article.featuredImage || "/assets/images/og-cover.webp"],
    },
  };
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const snapshot = await getSiteSnapshot();
  const serviceById = new Map(snapshot.services.map((s) => [s.id, s]));
  const articleRow = snapshot.articles.find((a) => a.slug === slug) || null;
  const snapshotUnavailable = !snapshot.generatedAt && snapshot.articles.length === 0;

  if (!articleRow && snapshotUnavailable) {
    return (
      <div className="relative min-h-[60vh] py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-slate-50/50 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white p-7 sm:p-10 rounded-3xl border border-slate-200/90 text-center space-y-5 shadow-sm">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#071A36]">
            {isAr ? "المقال غير متاح مؤقتاً" : "Article Temporarily Unavailable"}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {isAr
              ? "يتم تحديث محتوى المقالات حالياً. يمكنك العودة لصفحة المقالات أو التواصل معنا."
              : "Articles are currently updating. You can return to the articles hub or contact us."}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link
              href={localePath(locale, "/articles")}
              className="py-3 px-6 rounded-xl font-bold text-sm text-white brand-gradient-bg shadow-md"
            >
              {isAr ? "العودة للمقالات" : "Back to Articles"}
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

  if (!articleRow) {
    notFound();
  }

  const article = {
    ...articleRow,
    service: articleRow.serviceId ? serviceById.get(articleRow.serviceId) || null : null,
  };

  const relatedArticles = snapshot.articles
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  // FAQs parsing
  let faqs: { question: string; answer: string }[] = [];
  const rawFaqs = isAr ? article.faqsJson_ar : article.faqsJson_en;
  if (rawFaqs) {
    try {
      faqs = JSON.parse(rawFaqs);
    } catch {
      faqs = [];
    }
  }

  const title: string = isAr ? article.title_ar : article.title_en;
  const content: string = isAr ? article.content_ar : article.content_en;
  const category: string = isAr ? article.category_ar : article.category_en;
  const tldr: string | null = isAr ? article.tldr_ar : article.tldr_en;
  const author: string = isAr ? article.author_ar : article.author_en;

  const formattedDate = new Date(article.createdAt).toLocaleDateString(
    isAr ? "ar-EG" : "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  // Extract headings for Table of Contents
  const headingLines = content
    .split("\n")
    .filter((line) => line.trim().startsWith("## ") || line.trim().startsWith("### "));

  const tocItems = headingLines.map((line, idx) => {
    const isH3 = line.trim().startsWith("### ");
    const text = line.replace(/^#{2,3}\s+/, "").trim();
    const anchor = `heading-${idx}`;
    return { text, anchor, isH3 };
  });

  // Simple clean markdown parser for rendering sections
  const renderContent = () => {
    const lines = content.split("\n");
    let headingCounter = 0;

    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) {
        return <div key={idx} className="h-4" />;
      }

      if (trimmed.startsWith("## ")) {
        const anchor = `heading-${headingCounter++}`;
        const text = trimmed.replace(/^##\s+/, "");
        return (
          <h2
            key={idx}
            id={anchor}
            className="text-2xl sm:text-3xl font-bold text-[#071A36] mt-10 mb-4 scroll-mt-28 flex items-center gap-2"
          >
            <span className="w-1.5 h-6 bg-[#0077C8] rounded-full inline-block" />
            <span>{text}</span>
          </h2>
        );
      }

      if (trimmed.startsWith("### ")) {
        const anchor = `heading-${headingCounter++}`;
        const text = trimmed.replace(/^###\s+/, "");
        return (
          <h3
            key={idx}
            id={anchor}
            className="text-xl sm:text-2xl font-bold text-[#0A4C95] mt-6 mb-3 scroll-mt-28"
          >
            {text}
          </h3>
        );
      }

      return (
        <p
          key={idx}
          className="text-slate-700 leading-relaxed text-base sm:text-lg mb-4"
        >
          {trimmed}
        </p>
      );
    });
  };

  // Structured Data Schema
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: title,
        description: tldr || title,
        image: article.featuredImage,
        datePublished: article.createdAt,
        dateModified: article.updatedAt,
        author: {
          "@type": "Person",
          name: author,
        },
        publisher: {
          "@type": "Organization",
          name: "New Visions Marketing Agency",
          logo: {
            "@type": "ImageObject",
            url: "https://newvisions-agency.com/assets/images/logo-transparent.webp",
          },
        },
      },
      ...(faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: f.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <div className="relative min-h-screen bg-slate-50/50 pt-10 sm:pt-14 pb-14 sm:pb-16 overflow-x-clip w-full max-w-full">
        {/* Ambient background glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute top-24 start-10 w-96 h-96 bg-[#18B7E0]/10 rounded-full blur-3xl" />
          <div className="absolute top-48 end-10 w-96 h-96 bg-[#0A4C95]/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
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
                  href={localePath(locale, `/articles`)}
                  className="hover:text-[#0A4C95] transition-colors"
                >
                  {isAr ? "المقالات" : "Articles"}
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

          {/* Article Header */}
          <div className="max-w-4xl mx-auto mb-12">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18B7E0]/10 border border-[#18B7E0]/30 text-xs font-bold text-[#0077C8]">
                <Tag className="w-3.5 h-3.5 text-[#18B7E0]" />
                <span>{category}</span>
              </span>
              {article.service && (
                <Link
                  href={localePath(locale, `/services/${article.service.slug}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 border border-blue-200/80 text-xs font-bold text-[#0A4C95] transition-colors"
                >
                  <Layers className="w-3.5 h-3.5 text-[#0077C8]" />
                  <span>{isAr ? article.service.title_ar : article.service.title_en}</span>
                </Link>
              )}
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium bg-white px-3 py-1.5 rounded-full border border-slate-200">
                <Clock className="w-3.5 h-3.5 text-[#0077C8]" />
                <span>
                  {article.readingTimeMinutes} {isAr ? "دقائق قراءة" : "min read"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium bg-white px-3 py-1.5 rounded-full border border-slate-200">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{formattedDate}</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#071A36] leading-[1.35] tracking-normal mb-6">
              {title}
            </h1>

            {tldr && (
              <p className="text-lg text-slate-600 leading-relaxed mb-8">
                {tldr}
              </p>
            )}

            <div className="flex items-center gap-4 pt-6 border-t border-slate-200">
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#0A4C95] to-[#18B7E0] flex items-center justify-center text-white font-bold text-sm">
                NV
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#071A36]">
                  {author}
                </h4>
                <p className="text-xs text-slate-500">
                  {isAr
                    ? "فريق استراتيجيات النمو وصناعة المحتوى"
                    : "Growth Strategy & Content Intelligence Team"}
                </p>
              </div>
            </div>
          </div>

          {/* Layout Grid: Article Body + Table of Contents Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-5xl mx-auto">
            {/* Main Content Column */}
            <article className="lg:col-span-8">
              {/* GEO / AI Search TL;DR Box */}
              {tldr && (
                <div className="bg-gradient-to-br from-[#18B7E0]/10 via-[#0077C8]/5 to-transparent border border-[#18B7E0]/30 rounded-3xl p-6 sm:p-8 mb-10 shadow-sm relative overflow-hidden">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0077C8] mb-3">
                    <Zap className="w-4 h-4 text-[#18B7E0]" />
                    <span>{isAr ? "ملخص الـ AI السريع (TL;DR)" : "Key Takeaway (TL;DR)"}</span>
                  </div>
                  <p className="text-base sm:text-lg text-[#071A36] font-semibold leading-relaxed">
                    {tldr}
                  </p>
                </div>
              )}

              {/* Rendered Body Text */}
              <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-[0_4px_25px_-5px_rgba(10,76,149,0.06)] mb-12">
                {renderContent()}
              </div>

              {/* FAQs Section */}
              {faqs.length > 0 && (
                <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-md mb-12">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-2xl bg-[#0077C8]/10 text-[#0077C8] flex items-center justify-center">
                      <HelpCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-[#071A36]">
                        {isAr
                          ? "الأسئلة الشائعة حول هذا الموضوع"
                          : "Frequently Asked Questions"}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {isAr ? "إجابات مباشرة وموثقة" : "Direct concise answers"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {faqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70"
                      >
                        <h4 className="font-bold text-[#071A36] text-base mb-2">
                          {faq.question}
                        </h4>
                        <p className="text-slate-600 text-sm leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Article Bottom Conversion Box */}
              <div className="p-8 rounded-3xl bg-gradient-to-r from-[#0A4C95] to-[#0077C8] text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <h4 className="text-xl font-bold mb-2">
                    {isAr
                      ? "هل تحتاج لمساعدة في تطبيق هذه الاستراتيجية؟"
                      : "Ready to implement this framework?"}
                  </h4>
                  <p className="text-white/85 text-sm">
                    {isAr
                      ? "تواصل مع خبرائنا المتخصصين لتحقيق نتائج ملموسة لمشروعك."
                      : "Schedule a strategy audit with our performance growth architects."}
                  </p>
                </div>
                <Link
                  href={localePath(locale, `/request-service`)}
                  className="px-6 py-3.5 rounded-xl font-bold bg-white text-[#0A4C95] hover:bg-slate-100 transition-all shrink-0 shadow-md hover:scale-105"
                >
                  {isAr ? "اطلب استشارة مجانية" : "Request Free Consultation"}
                </Link>
              </div>
            </article>

            {/* Sidebar Column: Sticky TOC */}
            <aside className="lg:col-span-4">
              <div className="sticky top-32 space-y-6">
                {tocItems.length > 0 && (
                  <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#071A36] mb-4 pb-3 border-b border-slate-100">
                      <ListCollapse className="w-4 h-4 text-[#0077C8]" />
                      <span>{isAr ? "فهرس المقال" : "Table of Contents"}</span>
                    </div>
                    <ul className="space-y-2.5 text-xs font-semibold">
                      {tocItems.map((item, idx) => (
                        <li
                          key={idx}
                          className={`${item.isH3 ? "ps-4 text-slate-500" : "text-slate-700"}`}
                        >
                          <a
                            href={`#${item.anchor}`}
                            className="hover:text-[#0077C8] transition-colors block py-0.5"
                          >
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Associated Service Card */}
                {article.service && (
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50/50 rounded-3xl p-6 border border-blue-200/80 shadow-sm space-y-3">
                    <span className="text-[11px] font-bold text-[#0A4C95] uppercase tracking-wider block flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#0077C8]" />
                      <span>{isAr ? "الخدمة المرتبطة بالمقال" : "Associated Service"}</span>
                    </span>
                    <h4 className="text-base font-bold text-[#071A36]">
                      {isAr ? article.service.title_ar : article.service.title_en}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {isAr ? article.service.shortDesc_ar : article.service.shortDesc_en}
                    </p>
                    <div className="flex items-center gap-2 pt-2">
                      <Link
                        href={localePath(locale, `/services/${article.service.slug}`)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-[#0A4C95] hover:bg-[#0077C8] text-white text-xs font-bold text-center transition-all shadow-xs"
                      >
                        {isAr ? "تفاصيل الخدمة" : "Service Details"}
                      </Link>
                      <a
                        href={`https://wa.me/201111072479?text=${encodeURIComponent(isAr ? `مرحباً وكالة نيو فيجنز، قرأت مقال "${title}" وأرغب في الاستفسار عن خدمة: ${article.service.title_ar}` : `Hello New Visions, I read "${title}" and want to inquire about: ${article.service.title_en}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-xs shrink-0"
                        title={isAr ? "تواصل واتساب" : "WhatsApp"}
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                )}

                {/* Related Articles Card */}
                {relatedArticles.length > 0 && (
                  <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
                    <h4 className="text-sm font-bold text-[#071A36] mb-4 pb-3 border-b border-slate-100">
                      {isAr ? "مقالات ذات صلة" : "Related Insights"}
                    </h4>
                    <div className="space-y-4">
                      {relatedArticles.map((rel) => {
                        const relTitle = isAr ? rel.title_ar : rel.title_en;
                        return (
                          <Link
                            key={rel.id}
                            href={localePath(locale, `/articles/${rel.slug}`)}
                            className="group block"
                          >
                            <h5 className="text-xs font-bold text-[#071A36] group-hover:text-[#0077C8] transition-colors line-clamp-2 mb-1">
                              {relTitle}
                            </h5>
                            <span className="text-[11px] text-slate-400">
                              {rel.readingTimeMinutes}{" "}
                              {isAr ? "دقائق قراءة" : "min read"}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
