import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import ArticlesTableClient from "@/components/admin/ArticlesTableClient";

export const dynamic = "force-dynamic";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Plus,
  Zap,
} from "lucide-react";

export default async function AdminArticlesListPage() {
  const isAuth = await isAuthenticated();
  if (!isAuth) {
    redirect("/admin/login");
  }

  const articles = await prisma.article.findMany({
    orderBy: { createdAt: "desc" },
  });

  const publishedCount = articles.filter((a) => a.isPublished).length;

  const serializedArticles = articles.map((a) => ({
    id: a.id,
    slug: a.slug,
    title_ar: a.title_ar,
    title_en: a.title_en,
    category_ar: a.category_ar,
    category_en: a.category_en,
    readingTimeMinutes: a.readingTimeMinutes,
    isPublished: a.isPublished,
    createdAt: a.createdAt.toISOString(),
    hasTldr: Boolean(a.tldr_ar || a.tldr_en),
    hasFaqs: Boolean(a.faqsJson_ar || a.faqsJson_en),
  }));

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl galaxy-badge-nebula">
            <BookOpen className="w-5 h-5" />
          </span>
          <h2 className="text-lg font-bold text-[#071A36]">
            المقالات ({articles.length})
          </h2>
        </div>

        <Link
          href="/admin/articles/new"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs galaxy-nav-active transition-all hover:opacity-95"
        >
          <Plus className="w-4 h-4" />
          <span>مقال جديد</span>
        </Link>
      </div>

      {/* Interactive Table Client Component */}
      <ArticlesTableClient initialArticles={serializedArticles} />
    </div>
  );
}
