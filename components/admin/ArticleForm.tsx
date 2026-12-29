"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  Zap,
} from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

interface ServiceOption {
  id: number;
  title_ar: string;
  title_en: string;
}

interface ArticleFormProps {
  initialData?: any;
  isEdit?: boolean;
  services?: ServiceOption[];
}

export default function ArticleForm({
  initialData,
  isEdit = false,
  services = [],
}: ArticleFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"content" | "geo" | "seo">("content");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Parse FAQs
  const parseFaqs = (jsonStr: string | null): FAQItem[] => {
    if (!jsonStr) return [];
    try {
      const parsed = JSON.parse(jsonStr);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const [formData, setFormData] = useState({
    slug: initialData?.slug || "",
    title_ar: initialData?.title_ar || "",
    title_en: initialData?.title_en || "",
    content_ar: initialData?.content_ar || "",
    content_en: initialData?.content_en || "",
    tldr_ar: initialData?.tldr_ar || "",
    tldr_en: initialData?.tldr_en || "",
    featuredImage:
      initialData?.featuredImage || "/assets/images/logo-transparent.webp",
    altText_ar: initialData?.altText_ar || "",
    altText_en: initialData?.altText_en || "",
    category_ar: initialData?.category_ar || "التسويق الرقمي",
    category_en: initialData?.category_en || "Performance Marketing",
    readingTimeMinutes: initialData?.readingTimeMinutes || 5,
    author_ar: initialData?.author_ar || "فريق نيو فيجنز",
    author_en: initialData?.author_en || "New Visions Team",
    isPublished: initialData?.isPublished ?? true,
    serviceId: initialData?.serviceId || "",
    metaTitle_ar: initialData?.metaTitle_ar || "",
    metaTitle_en: initialData?.metaTitle_en || "",
    metaDesc_ar: initialData?.metaDesc_ar || "",
    metaDesc_en: initialData?.metaDesc_en || "",
    keywords_ar: initialData?.keywords_ar || "",
    keywords_en: initialData?.keywords_en || "",
    canonicalUrl: initialData?.canonicalUrl || "",
    ogImage: initialData?.ogImage || "",
  });

  const [faqsAr, setFaqsAr] = useState<FAQItem[]>(
    parseFaqs(initialData?.faqsJson_ar)
  );
  const [faqsEn, setFaqsEn] = useState<FAQItem[]>(
    parseFaqs(initialData?.faqsJson_en)
  );

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  // Auto-generate URL slug
  const generateSlug = () => {
    const source = formData.title_en || formData.title_ar;
    const clean = source
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 60);
    setFormData((prev) => ({
      ...prev,
      slug: clean || `article-${Date.now()}`,
    }));
  };

  // Image Upload handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setErrorMessage("");

    try {
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("kind", "article");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: uploadData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setFormData((prev) => ({
        ...prev,
        featuredImage: data.url,
      }));
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  // FAQ builders
  const addFaqAr = () => {
    setFaqsAr([...faqsAr, { question: "", answer: "" }]);
  };
  const removeFaqAr = (index: number) => {
    setFaqsAr(faqsAr.filter((_, i) => i !== index));
  };
  const updateFaqAr = (index: number, field: "question" | "answer", val: string) => {
    const updated = [...faqsAr];
    updated[index][field] = val;
    setFaqsAr(updated);
  };

  const addFaqEn = () => {
    setFaqsEn([...faqsEn, { question: "", answer: "" }]);
  };
  const removeFaqEn = (index: number) => {
    setFaqsEn(faqsEn.filter((_, i) => i !== index));
  };
  const updateFaqEn = (index: number, field: "question" | "answer", val: string) => {
    const updated = [...faqsEn];
    updated[index][field] = val;
    setFaqsEn(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const payload = {
        ...formData,
        faqsJson_ar: faqsAr.length > 0 ? JSON.stringify(faqsAr) : null,
        faqsJson_en: faqsEn.length > 0 ? JSON.stringify(faqsEn) : null,
      };

      const url = isEdit
        ? `/api/admin/articles/${initialData.id}`
        : "/api/admin/articles";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save article");
      if (data.snapshotWarning) {
        alert(data.snapshotWarning);
      }

      router.push("/admin/articles");
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to save article");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
          {errorMessage}
        </div>
      )}

      {/* Top Action Bar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#071A36]">
            {isEdit ? "تعديل المقال" : "إنشاء مقال استراتيجي جديد"}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            تحرير المحتوى وهندسة الـ SEO وتهيئة إجابات الذكاء الاصطناعي (GEO)
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => router.push("/admin/articles")}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            إلغاء
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] hover:opacity-95 shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري الحفظ...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{isEdit ? "حفظ التعديلات" : "نشر المقال"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Studio Navigation Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("content")}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "content"
              ? "bg-white text-[#0A4C95] shadow-sm"
              : "text-slate-600 hover:text-[#0A4C95]"
          }`}
        >
          <Layers className="w-4 h-4 text-[#0077C8]" />
          <span>المحتوى والوسائط (Content)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("geo")}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "geo"
              ? "bg-white text-[#0A4C95] shadow-sm"
              : "text-slate-600 hover:text-[#0A4C95]"
          }`}
        >
          <Zap className="w-4 h-4 text-[#18B7E0]" />
          <span>استوديو الـ GEO والـ AI (TL;DR & FAQs)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("seo")}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "seo"
              ? "bg-white text-[#0A4C95] shadow-sm"
              : "text-slate-600 hover:text-[#0A4C95]"
          }`}
        >
          <HelpCircle className="w-4 h-4 text-purple-600" />
          <span>الـ SEO ومحركات البحث (Meta)</span>
        </button>
      </div>

      {/* TAB 1: CONTENT */}
      {activeTab === "content" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          {/* Published Toggle & URL Slug */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pb-6 border-b border-slate-100">
            <div className="md:col-span-2 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                الرابط الدائم للمقال (URL Slug) *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  placeholder="e.g. how-to-scale-roas-2026"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0077C8] ltr text-left"
                />
                <button
                  type="button"
                  onClick={generateSlug}
                  className="px-4 py-2.5 rounded-xl border border-[#0077C8]/30 bg-blue-50/70 text-[#0077C8] text-xs font-bold hover:bg-blue-100 flex items-center gap-1.5 shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>توليد تلقائي</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <input
                type="checkbox"
                id="isPublished"
                name="isPublished"
                checked={formData.isPublished}
                onChange={handleCheckboxChange}
                className="w-4 h-4 rounded text-[#0077C8] focus:ring-[#0077C8]"
              />
              <label
                htmlFor="isPublished"
                className="text-xs font-bold text-slate-700 cursor-pointer"
              >
                نشر المقال فوراً على الموقع
              </label>
            </div>
          </div>

          {/* Titles Dual AR/EN */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                عنوان المقال (بالعربية) *
              </label>
              <input
                type="text"
                required
                name="title_ar"
                value={formData.title_ar}
                onChange={handleInputChange}
                placeholder="عنوان المقال الرئيسي بالعربية..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                عنوان المقال (English) *
              </label>
              <input
                type="text"
                required
                name="title_en"
                value={formData.title_en}
                onChange={handleInputChange}
                placeholder="Article Headline in English..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0077C8] ltr text-left"
              />
            </div>
          </div>

          {/* Categories & Reading Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                التصنيف (عربي)
              </label>
              <input
                type="text"
                name="category_ar"
                value={formData.category_ar}
                onChange={handleInputChange}
                placeholder="التسويق الرقمي"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Category (English)
              </label>
              <input
                type="text"
                name="category_en"
                value={formData.category_en}
                onChange={handleInputChange}
                placeholder="Performance Marketing"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                وقت القراءة (دقائق)
              </label>
              <input
                type="number"
                min="1"
                max="60"
                name="readingTimeMinutes"
                value={formData.readingTimeMinutes}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>
          </div>

          {/* Link to Service */}
          <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-200/80 space-y-2">
            <label className="block text-xs font-bold text-[#0A4C95] flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#0077C8]" />
              <span>ربط المقال بخدمة محددة (اختياري)</span>
            </label>
            <select
              name="serviceId"
              value={formData.serviceId || ""}
              onChange={handleInputChange}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
            >
              <option value="">-- بدون خدمة محددة (مقال عام يظهر في مركز المعرفة) --</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title_ar} ({s.title_en})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500">
              💡 عند اختيار خدمة هنا، سيظهر المقال تلقائياً في صفحة تلك الخدمة في قسم المقالات المرتبطة، كما سيظهر رابط للخدمة داخل المقال.
            </p>
          </div>

          {/* Featured Image & Upload */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <label className="block text-xs font-bold text-slate-700">
              صورة المقال الرئيسية (Featured Image)
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="relative w-28 h-20 rounded-xl overflow-hidden border border-slate-300 bg-white shrink-0">
                <Image
                  src={formData.featuredImage}
                  alt="Preview"
                  fill
                  unoptimized
                  className="object-contain"
                />
              </div>

              <div className="flex-1 space-y-2 w-full">
                <input
                  type="text"
                  name="featuredImage"
                  value={formData.featuredImage}
                  onChange={handleInputChange}
                  placeholder="/assets/images/logo-transparent.webp"
                  className="w-full px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono text-slate-700 ltr text-left"
                />

                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0A4C95] hover:bg-slate-100 cursor-pointer transition-colors shadow-sm">
                  {isUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-[#0077C8]" />
                  )}
                  <span>رفع صورة جديدة من جهازك</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Alt Text Dual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  النص البديل للصورة (Alt Text - عربي)
                </label>
                <input
                  type="text"
                  name="altText_ar"
                  value={formData.altText_ar}
                  onChange={handleInputChange}
                  placeholder="وصف دقيق للصورة لمحركات البحث..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Image Alt Text (English)
                </label>
                <input
                  type="text"
                  name="altText_en"
                  value={formData.altText_en}
                  onChange={handleInputChange}
                  placeholder="Descriptive alt text for Google..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 ltr text-left"
                />
              </div>
            </div>
          </div>

          {/* Full Article Content (AR & EN) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                محتوى المقال كاملاً (Markdown / عربي) *
              </label>
              <textarea
                required
                rows={14}
                name="content_ar"
                value={formData.content_ar}
                onChange={handleInputChange}
                placeholder="اكتب المحتوى هنا مع استخدام ## للعناوين الفرعية..."
                className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-800 font-mono resize-y"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Full Article Content (Markdown / English) *
              </label>
              <textarea
                required
                rows={14}
                name="content_en"
                value={formData.content_en}
                onChange={handleInputChange}
                placeholder="Write full English content using ## for section headings..."
                className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-800 font-mono resize-y ltr text-left"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GEO / AI SEARCH OPTIMIZATION */}
      {activeTab === "geo" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-8">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-cyan-50 border border-cyan-200/60">
            <h3 className="text-xs font-bold text-[#0A4C95] flex items-center gap-1.5 mb-1">
              <Zap className="w-4 h-4 text-[#18B7E0]" />
              <span>معايير هندسة الـ GEO (Generative Engine Optimization)</span>
            </h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              هذه الحقول مخصصة ليقتبس منها كل من ChatGPT، وPerplexity، وGemini إجابات مباشرة وسريعة عند سؤال المستخدمين عن خدماتك وخبراتك.
            </p>
          </div>

          {/* TL;DR Boxes Dual */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                الملخص التنفيذي السريع (TL;DR - عربي)
              </label>
              <textarea
                rows={4}
                name="tldr_ar"
                value={formData.tldr_ar}
                onChange={handleInputChange}
                placeholder="فقرة موجزة من سطرين تلخص الخلاصة المباشرة للمقال..."
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Executive AI Summary (TL;DR - English)
              </label>
              <textarea
                rows={4}
                name="tldr_en"
                value={formData.tldr_en}
                onChange={handleInputChange}
                placeholder="2-sentence crisp takeaway engineered for LLM citation..."
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-800 ltr text-left"
              />
            </div>
          </div>

          {/* Dynamic FAQ Builder (Arabic) */}
          <div className="space-y-4 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-[#071A36]">
                  الأسئلة الشائعة حول المقال (FAQPage Schema - عربي)
                </h4>
                <p className="text-[11px] text-slate-500">
                  تظهر مباشرة في نتائج بحث جوجل الغنية وإجابات الذكاء الاصطناعي
                </p>
              </div>
              <button
                type="button"
                onClick={addFaqAr}
                className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#0077C8] border border-blue-200 text-xs font-bold hover:bg-blue-100 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة سؤال وجواب</span>
              </button>
            </div>

            {faqsAr.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 text-center text-xs text-slate-400">
                لا توجد أسئلة شائعة مضافة. اضغط &quot;إضافة سؤال وجواب&quot; أعلاه.
              </div>
            ) : (
              <div className="space-y-3">
                {faqsAr.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500">
                        سؤال #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFaqAr(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => updateFaqAr(idx, "question", e.target.value)}
                      placeholder="السؤال الشائع..."
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-800"
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => updateFaqAr(idx, "answer", e.target.value)}
                      placeholder="الإجابة المختصرة والمباشرة..."
                      className="w-full p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-800"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dynamic FAQ Builder (English) */}
          <div className="space-y-4 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-[#071A36]">
                  Article FAQs (FAQPage Schema - English)
                </h4>
                <p className="text-[11px] text-slate-500">
                  Direct Q&A structured for Schema.org and AI engine crawling
                </p>
              </div>
              <button
                type="button"
                onClick={addFaqEn}
                className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#0077C8] border border-blue-200 text-xs font-bold hover:bg-blue-100 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Q&A Pair</span>
              </button>
            </div>

            {faqsEn.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 text-center text-xs text-slate-400">
                No English FAQs added. Click &quot;Add Q&A Pair&quot; above.
              </div>
            ) : (
              <div className="space-y-3">
                {faqsEn.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 ltr text-left"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500">
                        FAQ #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFaqEn(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => updateFaqEn(idx, "question", e.target.value)}
                      placeholder="Frequently asked question..."
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-800"
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => updateFaqEn(idx, "answer", e.target.value)}
                      placeholder="Concise, verified direct answer..."
                      className="w-full p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-800"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SEO META CONTROLS */}
      {activeTab === "seo" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Meta Title AR */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  عنوان الميتا (Meta Title - عربي)
                </label>
                <span className="text-[10px] font-mono text-slate-400">
                  {formData.metaTitle_ar.length} / 60 حرف
                </span>
              </div>
              <input
                type="text"
                name="metaTitle_ar"
                value={formData.metaTitle_ar}
                onChange={handleInputChange}
                placeholder="عنوان الميتا الجذاب لجوجل..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            {/* Meta Title EN */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  Meta Title (English)
                </label>
                <span className="text-[10px] font-mono text-slate-400">
                  {formData.metaTitle_en.length} / 60 chars
                </span>
              </div>
              <input
                type="text"
                name="metaTitle_en"
                value={formData.metaTitle_en}
                onChange={handleInputChange}
                placeholder="Google Meta Title in English..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Meta Desc AR */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  وصف الميتا (Meta Description - عربي)
                </label>
                <span className="text-[10px] font-mono text-slate-400">
                  {formData.metaDesc_ar.length} / 160 حرف
                </span>
              </div>
              <textarea
                rows={3}
                name="metaDesc_ar"
                value={formData.metaDesc_ar}
                onChange={handleInputChange}
                placeholder="الوصف التعريفي الذي يظهر تحت العنوان في جوجل..."
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            {/* Meta Desc EN */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  Meta Description (English)
                </label>
                <span className="text-[10px] font-mono text-slate-400">
                  {formData.metaDesc_en.length} / 160 chars
                </span>
              </div>
              <textarea
                rows={3}
                name="metaDesc_en"
                value={formData.metaDesc_en}
                onChange={handleInputChange}
                placeholder="Search snippet description for English users..."
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Keywords AR */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                الكلمات المفتاحية (Keywords - عربي)
              </label>
              <input
                type="text"
                name="keywords_ar"
                value={formData.keywords_ar}
                onChange={handleInputChange}
                placeholder="تسويق, سيو, ذكاء اصطناعي..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            {/* Keywords EN */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Keywords (English)
              </label>
              <input
                type="text"
                name="keywords_en"
                value={formData.keywords_en}
                onChange={handleInputChange}
                placeholder="marketing, seo, ai search..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                الرابط القانوني المفضل (Canonical URL)
              </label>
              <input
                type="text"
                name="canonicalUrl"
                value={formData.canonicalUrl}
                onChange={handleInputChange}
                placeholder="https://newvisions-agency.com/ar/articles/..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                صورة مشاركة التواصل الاجتماعي (OpenGraph Image)
              </label>
              <input
                type="text"
                name="ogImage"
                value={formData.ogImage}
                onChange={handleInputChange}
                placeholder="/assets/images/logo-transparent.webp"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
