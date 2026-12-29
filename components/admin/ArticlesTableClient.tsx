"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Edit,
  ExternalLink,
  Layers,
  Loader2,
  Search,
  Tag,
  Trash2,
  XCircle,
  Zap,
} from "lucide-react";

interface SerializedArticle {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  category_ar: string;
  category_en: string;
  readingTimeMinutes: number;
  isPublished: boolean;
  createdAt: string;
  hasTldr: boolean;
  hasFaqs: boolean;
}

export default function ArticlesTableClient({
  initialArticles,
}: {
  initialArticles: SerializedArticle[];
}) {
  const router = useRouter();
  const [articles, setArticles] = useState<SerializedArticle[]>(initialArticles);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"all" | "published" | "draft">("all");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const filtered = articles.filter((a) => {
    const matchesSearch =
      searchQuery.trim() === "" ||
      a.title_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.title_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.category_ar.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      selectedFilter === "all" ||
      (selectedFilter === "published" && a.isPublished) ||
      (selectedFilter === "draft" && !a.isPublished);

    return matchesSearch && matchesFilter;
  });

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`هل أنت متأكد من حذف المقال "${title}" نهائياً؟`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/articles/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete article");
      setArticles((prev) => prev.filter((a) => a.id !== id));
      router.refresh();
    } catch (err: any) {
      alert(err.message || "حدث خطأ أثناء حذف المقال");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
      {/* Search & Filter Bar */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بالعنوان أو الرابط أو التصنيف..."
            className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setSelectedFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              selectedFilter === "all"
                ? "bg-[#0A4C95] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            الكل ({articles.length})
          </button>
          <button
            onClick={() => setSelectedFilter("published")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              selectedFilter === "published"
                ? "bg-[#0A4C95] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            المنشورة ({articles.filter((a) => a.isPublished).length})
          </button>
          <button
            onClick={() => setSelectedFilter("draft")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              selectedFilter === "draft"
                ? "bg-[#0A4C95] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            المسودات ({articles.filter((a) => !a.isPublished).length})
          </button>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center text-slate-400 text-xs">
          لا توجد مقالات مطابقة للبحث.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-100">
              <tr>
                <th className="py-3.5 px-6 text-start">المقال والتصنيف</th>
                <th className="py-3.5 px-6 text-start">رابط الـ Slug</th>
                <th className="py-3.5 px-6 text-start">جاهزية الـ GEO / AI</th>
                <th className="py-3.5 px-6 text-start">الحالة</th>
                <th className="py-3.5 px-6 text-start">تاريخ الإنشاء</th>
                <th className="py-3.5 px-6 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((article) => {
                const formattedDate = new Date(
                  article.createdAt
                ).toLocaleDateString("ar-EG", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                });

                return (
                  <tr
                    key={article.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="max-w-md">
                        <span className="font-bold text-[#071A36] text-sm block mb-1">
                          {article.title_ar}
                        </span>
                        <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                          <span className="font-medium text-slate-400 ltr text-left">
                            {article.title_en}
                          </span>
                          <span>•</span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-[#0A4C95] font-bold text-[10px]">
                            {article.category_ar}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-600 ltr text-left">
                        <span>/{article.slug}</span>
                        <Link
                          href={`/ar/articles/${article.slug}`}
                          target="_blank"
                          title="معاينة المقال الحي"
                          className="text-[#0077C8] hover:text-[#0A4C95]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {article.hasTldr ? (
                          <span className="px-2.5 py-0.5 rounded-full galaxy-badge-nebula text-[10px] font-bold flex items-center gap-1">
                            <Zap className="w-3 h-3 text-cyan-300" />
                            <span>TL;DR</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 text-[10px]">
                            —
                          </span>
                        )}

                        {article.hasFaqs ? (
                          <span className="px-2.5 py-0.5 rounded-full galaxy-badge-cosmic text-[10px] font-bold">
                            FAQs
                          </span>
                        ) : null}
                      </div>
                    </td>

                    <td className="py-4 px-6">
                      {article.isPublished ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full galaxy-badge-aurora font-bold text-[11px]">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>منشور</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full galaxy-badge-nova font-bold text-[11px]">
                          <Clock className="w-3 h-3" />
                          <span>مسودة</span>
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-slate-400 text-[11px]">
                      {formattedDate}
                    </td>

                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          href={`/admin/articles/${article.id}`}
                          className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-[#0A4C95] transition-colors"
                          title="تعديل المقال"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          disabled={deletingId === article.id}
                          onClick={() => handleDelete(article.id, article.title_ar)}
                          className="p-2 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-600 transition-colors disabled:opacity-50"
                          title="حذف المقال"
                        >
                          {deletingId === article.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
