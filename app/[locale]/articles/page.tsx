import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import BlogList from "@/components/blog/BlogList";
import { BookOpen, Compass, Zap } from "lucide-react";
import {Locale, localePath } from "@/lib/dictionary";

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
      ? "المقالات والأدلة الإرشادية | مدونة نيو فيجنز للتسويق والتقنية"
      : "Insights, Articles & Guides | New Visions Marketing Blog",
    description: isAr
      ? "أحدث الاستراتيجيات في التسويق الرقمي، تحسين محركات البحث بالذكاء الاصطناعي (GEO / AI Search)، صناعة المحتوى الإبداعي، وبرمجة المواقع السريعة."
      : "Actionable marketing frameworks, Generative Engine Optimization (GEO), high-converting video production secrets, and modern tech architecture from New Visions experts.",
    alternates: {
      canonical: localePath(locale, `/articles`),
      languages: {
        ar: "/ar/articles",
        en: "/articles",
      },
    },
    openGraph: {
      title: isAr
        ? "مدونة نيو فيجنز | أحدث معارف التسويق والذكاء الاصطناعي"
        : "New Visions Insights & Marketing Knowledge Hub",
      description: isAr
        ? "مقالات متخصصة وأدلة استراتيجية عملية لرواد الأعمال ومدراء التسويق."
        : "Specialized deep-dives and actionable marketing frameworks for modern brand leaders.",
      images: ["/assets/images/logo-transparent.webp"],
    },
  };
}

export default async function ArticlesPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  let rawArticles: any[] = [];
  try {
    rawArticles = await prisma.article.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (err) {
    console.warn("[ArticlesPage DB Fallback]:", err);
  }

  // Extract unique categories
  const categoryMap = new Map<string, { ar: string; en: string }>();
  rawArticles.forEach((a) => {
    if (!categoryMap.has(a.category_en)) {
      categoryMap.set(a.category_en, { ar: a.category_ar, en: a.category_en });
    }
  });
  const categories = Array.from(categoryMap.values());

  const articles = rawArticles.map((a) => ({
    id: a.id,
    slug: a.slug,
    title_ar: a.title_ar,
    title_en: a.title_en,
    tldr_ar: a.tldr_ar,
    tldr_en: a.tldr_en,
    category_ar: a.category_ar,
    category_en: a.category_en,
    author_ar: a.author_ar,
    author_en: a.author_en,
    readingTimeMinutes: a.readingTimeMinutes,
    featuredImage: a.featuredImage,
    createdAt: a.createdAt.toISOString(),
  }));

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
            <BookOpen className="w-4 h-4 text-[#18B7E0]" />
            <span>
              {isAr ? "مركز المعرفة والمقالات" : "Knowledge Base & Insights"}
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#071A36] leading-[1.3] tracking-normal mb-6">
            {isAr ? (
              <>
                أحدث الرؤى والاستراتيجيات في{" "}
                <span className="brand-gradient-text">عالم التسويق والذكاء الاصطناعي</span>
              </>
            ) : (
              <>
                Strategic Intelligence on{" "}
                <span className="brand-gradient-text">Marketing & AI Disruption</span>
              </>
            )}
          </h1>

          <p className="text-lg text-slate-600 leading-relaxed">
            {isAr
              ? "أدلة عملية، تحليلات معمقة، وخطط تنفيذية كتبها خبراء نيو فيجنز لمساعدتك على التفوق في محركات البحث وعبر منصات الإعلانات."
              : "Practical tactical playbooks, algorithmic analyses, and growth frameworks authored by New Visions strategists."}
          </p>
        </div>

        {/* Blog List with interactive search & filters */}
        <BlogList
          locale={locale}
          articles={articles}
          categories={categories}
        />
      </div>
    </div>
  );
}
