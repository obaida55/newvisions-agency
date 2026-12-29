"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  HelpCircle,
  Layers,
  ListPlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  Zap,
} from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

interface ServiceEditFormProps {
  initialService: any;
}

export default function ServiceEditForm({
  initialService,
}: ServiceEditFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"overview" | "deliverables" | "geo" | "seo">("overview");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Parse features
  const parseFeatures = (jsonStr: string | null): string[] => {
    if (!jsonStr) return [];
    try {
      const parsed = JSON.parse(jsonStr);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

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
    title_ar: initialService.title_ar || "",
    title_en: initialService.title_en || "",
    shortDesc_ar: initialService.shortDesc_ar || "",
    shortDesc_en: initialService.shortDesc_en || "",
    fullDesc_ar: initialService.fullDesc_ar || "",
    fullDesc_en: initialService.fullDesc_en || "",
    icon: initialService.icon || "Compass",
    tldr_ar: initialService.tldr_ar || "",
    tldr_en: initialService.tldr_en || "",
    metaTitle_ar: initialService.metaTitle_ar || "",
    metaTitle_en: initialService.metaTitle_en || "",
    metaDesc_ar: initialService.metaDesc_ar || "",
    metaDesc_en: initialService.metaDesc_en || "",
    keywords_ar: initialService.keywords_ar || "",
    keywords_en: initialService.keywords_en || "",
    canonicalUrl: initialService.canonicalUrl || "",
    ogImage: initialService.ogImage || "",
    isPublished: initialService.isPublished ?? true,
  });

  const [featuresAr, setFeaturesAr] = useState<string[]>(
    parseFeatures(initialService.features_ar)
  );
  const [featuresEn, setFeaturesEn] = useState<string[]>(
    parseFeatures(initialService.features_en)
  );
  const [faqsAr, setFaqsAr] = useState<FAQItem[]>(
    parseFaqs(initialService.faqsJson_ar)
  );
  const [faqsEn, setFaqsEn] = useState<FAQItem[]>(
    parseFaqs(initialService.faqsJson_en)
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

  // Feature operations
  const addFeatureAr = () => setFeaturesAr([...featuresAr, ""]);
  const removeFeatureAr = (idx: number) => setFeaturesAr(featuresAr.filter((_, i) => i !== idx));
  const updateFeatureAr = (idx: number, val: string) => {
    const updated = [...featuresAr];
    updated[idx] = val;
    setFeaturesAr(updated);
  };

  const addFeatureEn = () => setFeaturesEn([...featuresEn, ""]);
  const removeFeatureEn = (idx: number) => setFeaturesEn(featuresEn.filter((_, i) => i !== idx));
  const updateFeatureEn = (idx: number, val: string) => {
    const updated = [...featuresEn];
    updated[idx] = val;
    setFeaturesEn(updated);
  };

  // FAQ operations
  const addFaqAr = () => setFaqsAr([...faqsAr, { question: "", answer: "" }]);
  const removeFaqAr = (idx: number) => setFaqsAr(faqsAr.filter((_, i) => i !== idx));
  const updateFaqAr = (idx: number, field: "question" | "answer", val: string) => {
    const updated = [...faqsAr];
    updated[idx][field] = val;
    setFaqsAr(updated);
  };

  const addFaqEn = () => setFaqsEn([...faqsEn, { question: "", answer: "" }]);
  const removeFaqEn = (idx: number) => setFaqsEn(faqsEn.filter((_, i) => i !== idx));
  const updateFaqEn = (idx: number, field: "question" | "answer", val: string) => {
    const updated = [...faqsEn];
    updated[idx][field] = val;
    setFaqsEn(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const payload = {
        ...formData,
        features_ar: JSON.stringify(featuresAr.filter(Boolean)),
        features_en: JSON.stringify(featuresEn.filter(Boolean)),
        faqsJson_ar: faqsAr.length > 0 ? JSON.stringify(faqsAr) : null,
        faqsJson_en: faqsEn.length > 0 ? JSON.stringify(faqsEn) : null,
      };

      const res = await fetch(`/api/admin/services/${initialService.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update service");
      if (data.snapshotWarning) {
        alert(data.snapshotWarning);
      }

      router.push("/admin/services");
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to save service");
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
            تعديل خدمة: {initialService.title_ar}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            الرابط الدائم: /{initialService.slug} • الأيقونة: {initialService.icon}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => router.push("/admin/services")}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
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
                <span>حفظ تعديلات الخدمة</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Studio Navigation Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "overview"
              ? "bg-white text-[#0A4C95] shadow-sm"
              : "text-slate-600 hover:text-[#0A4C95]"
          }`}
        >
          <Layers className="w-4 h-4 text-[#0077C8]" />
          <span>الوصف والبيانات العامة</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("deliverables")}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "deliverables"
              ? "bg-white text-[#0A4C95] shadow-sm"
              : "text-slate-600 hover:text-[#0A4C95]"
          }`}
        >
          <ListPlus className="w-4 h-4 text-emerald-600" />
          <span>مخرجات الخدمة (Deliverables)</span>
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
          <span>الـ GEO (TL;DR & FAQs)</span>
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
          <span>الـ SEO ومحركات البحث</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                عنوان الخدمة (عربي) *
              </label>
              <input
                type="text"
                required
                name="title_ar"
                value={formData.title_ar}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Service Title (English) *
              </label>
              <input
                type="text"
                required
                name="title_en"
                value={formData.title_en}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                الوصف المختصر للبطاقات (عربي) *
              </label>
              <textarea
                required
                rows={2}
                name="shortDesc_ar"
                value={formData.shortDesc_ar}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Short Description (English) *
              </label>
              <textarea
                required
                rows={2}
                name="shortDesc_en"
                value={formData.shortDesc_en}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                الشرح التفصيلي للخدمة (عربي) *
              </label>
              <textarea
                required
                rows={5}
                name="fullDesc_ar"
                value={formData.fullDesc_ar}
                onChange={handleInputChange}
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Full Detailed Description (English) *
              </label>
              <textarea
                required
                rows={5}
                name="fullDesc_en"
                value={formData.fullDesc_en}
                onChange={handleInputChange}
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-800 ltr text-left"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DELIVERABLES */}
      {activeTab === "deliverables" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Features AR */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  مخرجات الخدمة والبنود التسليمية (عربي)
                </label>
                <button
                  type="button"
                  onClick={addFeatureAr}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0077C8] border border-blue-200 text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة بند</span>
                </button>
              </div>

              <div className="space-y-2">
                {featuresAr.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={feat}
                      onChange={(e) => updateFeatureAr(idx, e.target.value)}
                      placeholder="بند تسليمي..."
                      className="flex-1 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => removeFeatureAr(idx)}
                      className="text-rose-500 hover:text-rose-700 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Features EN */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  Deliverables & Features (English)
                </label>
                <button
                  type="button"
                  onClick={addFeatureEn}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0077C8] border border-blue-200 text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Deliverable</span>
                </button>
              </div>

              <div className="space-y-2">
                {featuresEn.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 ltr text-left">
                    <input
                      type="text"
                      value={feat}
                      onChange={(e) => updateFeatureEn(idx, e.target.value)}
                      placeholder="Deliverable item..."
                      className="flex-1 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => removeFeatureEn(idx)}
                      className="text-rose-500 hover:text-rose-700 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: GEO */}
      {activeTab === "geo" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                الملخص المقتبس لروبوتات الـ AI (TL;DR - عربي)
              </label>
              <textarea
                rows={3}
                name="tldr_ar"
                value={formData.tldr_ar}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Executive AI TL;DR (English)
              </label>
              <textarea
                rows={3}
                name="tldr_en"
                value={formData.tldr_en}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          {/* FAQs AR */}
          <div className="pt-6 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                الأسئلة الشائعة حول الخدمة (عربي)
              </label>
              <button
                type="button"
                onClick={addFaqAr}
                className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0077C8] border border-blue-200 text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة سؤال وجواب</span>
              </button>
            </div>

            {faqsAr.map((faq, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-slate-500">سؤال #{idx + 1}</span>
                  <button type="button" onClick={() => removeFaqAr(idx)} className="text-rose-500 p-1">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => updateFaqAr(idx, "question", e.target.value)}
                  placeholder="السؤال..."
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => updateFaqAr(idx, "answer", e.target.value)}
                  placeholder="الإجابة..."
                  className="w-full p-2 rounded-lg bg-white border border-slate-200 text-xs"
                />
              </div>
            ))}
          </div>

          {/* FAQs EN */}
          <div className="pt-6 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                Service FAQs (English)
              </label>
              <button
                type="button"
                onClick={addFaqEn}
                className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0077C8] border border-blue-200 text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add FAQ</span>
              </button>
            </div>

            {faqsEn.map((faq, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 ltr text-left">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-slate-500">FAQ #{idx + 1}</span>
                  <button type="button" onClick={() => removeFaqEn(idx)} className="text-rose-500 p-1">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => updateFaqEn(idx, "question", e.target.value)}
                  placeholder="Question..."
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => updateFaqEn(idx, "answer", e.target.value)}
                  placeholder="Answer..."
                  className="w-full p-2 rounded-lg bg-white border border-slate-200 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SEO META */}
      {activeTab === "seo" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                عنوان الميتا (Meta Title - عربي)
              </label>
              <input
                type="text"
                name="metaTitle_ar"
                value={formData.metaTitle_ar}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Meta Title (English)
              </label>
              <input
                type="text"
                name="metaTitle_en"
                value={formData.metaTitle_en}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                وصف الميتا (Meta Description - عربي)
              </label>
              <textarea
                rows={3}
                name="metaDesc_ar"
                value={formData.metaDesc_ar}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Meta Description (English)
              </label>
              <textarea
                rows={3}
                name="metaDesc_en"
                value={formData.metaDesc_en}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
