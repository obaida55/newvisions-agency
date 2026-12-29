"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, BookOpen, Clock, Search, Tag, User } from "lucide-react";
import { localePath } from "@/lib/dictionary";

export interface ArticleItem {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  tldr_ar: string | null;
  tldr_en: string | null;
  category_ar: string;
  category_en: string;
  author_ar: string;
  author_en: string;
  readingTimeMinutes: number;
  featuredImage: string;
  createdAt: string | Date;
}

interface BlogListProps {
  locale: "ar" | "en";
  articles: ArticleItem[];
  categories: { ar: string; en: string }[];
}

export default function BlogList({
  locale,
  articles,
  categories,
}: BlogListProps) {
  const isAr = locale === "ar";
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredArticles = articles.filter((article) => {
    const title = isAr ? article.title_ar : article.title_en;
    const summary = (isAr ? article.tldr_ar : article.tldr_en) || "";
    const category = isAr ? article.category_ar : article.category_en;

    const matchesCategory =
      selectedCategory === "all" ||
      (isAr ? article.category_ar : article.category_en) === selectedCategory;

    const matchesSearch =
      searchQuery.trim() === "" ||
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  if (articles.length === 0) {
    return (
      <div className="text-center py-14 px-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm">
        <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-600 text-sm sm:text-base font-medium">
          {isAr
            ? "لا توجد مقالات منشورة حالياً. تصفح خدماتنا أو تواصل معنا لأي استفسار."
            : "No articles are currently available. Explore our services or reach out anytime."}
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Search and Category Filter Toolbar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm mb-12">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? "ابحث في المقالات والأدلة الإرشادية..."
                  : "Search insights, guides & case analyses..."
              }
              className="w-full ps-11 pe-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077C8] focus:border-transparent transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600 px-2 py-1"
              >
                {isAr ? "مسح" : "Clear"}
              </button>
            )}
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === "all"
                  ? "bg-[#0A4C95] text-white shadow-md shadow-[#0A4C95]/20"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#0A4C95]"
              }`}
            >
              {isAr ? "جميع الموضوعات" : "All Topics"}
            </button>
            {categories.map((cat, idx) => {
              const label = isAr ? cat.ar : cat.en;
              const isSelected = selectedCategory === label;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedCategory(label)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    isSelected
                      ? "bg-[#0A4C95] text-white shadow-md shadow-[#0A4C95]/20"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#0A4C95]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Articles Grid */}
      {filteredArticles.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-[#071A36] mb-2">
            {isAr ? "لم نجد نتائج مطابقة" : "No articles found"}
          </h3>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            {isAr
              ? "جرب البحث بكلمة مفتاحية أخرى أو إلغاء تصفية التصنيفات"
              : "Try adjusting your search criteria or resetting the category filter"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {filteredArticles.map((article) => {
              const title = isAr ? article.title_ar : article.title_en;
              const summary =
                (isAr ? article.tldr_ar : article.tldr_en) || "";
              const category = isAr
                ? article.category_ar
                : article.category_en;
              const author = isAr ? article.author_ar : article.author_en;
              const formattedDate = new Date(
                article.createdAt
              ).toLocaleDateString(isAr ? "ar-EG" : "en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              });

              return (
                <motion.div
                  key={article.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="group bg-white rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_-5px_rgba(10,76,149,0.06)] hover:border-[#18B7E0]/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden hover:-translate-y-1"
                >
                  {/* Card Header */}
                  <div className="relative h-48 bg-gradient-to-br from-[#0A4C95] via-[#0077C8] to-[#18B7E0] p-6 flex flex-col justify-between overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-black/20 to-transparent pointer-events-none" />

                    <div className="relative z-10 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold border border-white/30">
                        <Tag className="w-3 h-3 text-[#18B7E0]" />
                        <span>{category}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-white/90 font-medium bg-black/20 backdrop-blur-sm px-2.5 py-1 rounded-full">
                        <Clock className="w-3 h-3 text-[#18B7E0]" />
                        <span>
                          {article.readingTimeMinutes}{" "}
                          {isAr ? "دقائق قراءة" : "min read"}
                        </span>
                      </span>
                    </div>

                    <div className="relative z-10">
                      <div className="text-[11px] text-white/80 font-medium flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#18B7E0]" />
                        <span>{author}</span>
                        <span>•</span>
                        <span>{formattedDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-[#071A36] group-hover:text-[#0A4C95] transition-colors leading-snug line-clamp-2 mb-3">
                        {title}
                      </h3>
                      {summary && (
                        <p className="text-slate-600 text-sm leading-relaxed line-clamp-3 mb-6">
                          {summary}
                        </p>
                      )}
                    </div>

                    {/* Card Footer Link */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <Link
                        href={localePath(locale, `/articles/${article.slug}`)}
                        className="inline-flex items-center gap-2 text-xs font-bold text-[#0077C8] group-hover:text-[#0A4C95] transition-colors"
                      >
                        <span>{isAr ? "اقرأ المقال كاملاً" : "Read Full Guide"}</span>
                        <ArrowUpRight className="w-4 h-4 text-[#18B7E0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
