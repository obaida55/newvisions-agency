"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Award,
  Briefcase,
  CheckCircle2,
  HelpCircle,
  Layers,
  Loader2,
  RefreshCw,
  Save,
  Target,
  TrendingUp,
  Upload,
  Zap,
} from "lucide-react";

interface ServiceOption {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
}

interface ProjectFormProps {
  initialData?: any;
  services: ServiceOption[];
  isEdit?: boolean;
}

export default function ProjectForm({
  initialData,
  services,
  isEdit = false,
}: ProjectFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"overview" | "casestudy" | "seo">(
    "overview"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    slug: initialData?.slug || "",
    title_ar: initialData?.title_ar || "",
    title_en: initialData?.title_en || "",
    description_ar: initialData?.description_ar || "",
    description_en: initialData?.description_en || "",
    challenge_ar: initialData?.challenge_ar || "",
    challenge_en: initialData?.challenge_en || "",
    solution_ar: initialData?.solution_ar || "",
    solution_en: initialData?.solution_en || "",
    results_ar: initialData?.results_ar || "",
    results_en: initialData?.results_en || "",
    serviceId: initialData?.serviceId || (services[0]?.id || ""),
    clientName_ar: initialData?.clientName_ar || "",
    clientName_en: initialData?.clientName_en || "",
    liveUrl: initialData?.liveUrl || "",
    thumbnail:
      initialData?.thumbnail || "/assets/images/logo-transparent.webp",
    isFeatured: initialData?.isFeatured ?? false,
    isPublished: initialData?.isPublished ?? true,
    metaTitle_ar: initialData?.metaTitle_ar || "",
    metaTitle_en: initialData?.metaTitle_en || "",
    metaDesc_ar: initialData?.metaDesc_ar || "",
    metaDesc_en: initialData?.metaDesc_en || "",
    keywords_ar: initialData?.keywords_ar || "",
    keywords_en: initialData?.keywords_en || "",
    canonicalUrl: initialData?.canonicalUrl || "",
    ogImage: initialData?.ogImage || "",
  });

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
      slug: clean || `project-${Date.now()}`,
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setErrorMessage("");

    try {
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("kind", "project");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: uploadData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setFormData((prev) => ({
        ...prev,
        thumbnail: data.url,
      }));
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const url = isEdit
        ? `/api/admin/projects/${initialData.id}`
        : "/api/admin/projects";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save project");
      if (data.snapshotWarning) {
        alert(data.snapshotWarning);
      }

      router.push("/admin/projects");
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to save project");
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
            {isEdit ? "تعديل دراسة الحالة والمشروع" : "إضافة مشروع / قصة نجاح جديدة"}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ربط المشروع بالخدمة التابعة وتوثيق التحدي والحل والنتائج بالأرقام
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => router.push("/admin/projects")}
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
                <span>{isEdit ? "حفظ التعديلات" : "حفظ ونشر المشروع"}</span>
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
          <Briefcase className="w-4 h-4 text-[#0077C8]" />
          <span>البيانات الأساسية والتصنيف</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("casestudy")}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "casestudy"
              ? "bg-white text-[#0A4C95] shadow-sm"
              : "text-slate-600 hover:text-[#0A4C95]"
          }`}
        >
          <Target className="w-4 h-4 text-emerald-600" />
          <span>دراسة الحالة (التحدي، الحل، النتائج)</span>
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
          <span>الـ SEO والميتا تاج</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          {/* Slug & Flags */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pb-6 border-b border-slate-100">
            <div className="md:col-span-2 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                الرابط الدائم للمشروع (URL Slug) *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  placeholder="e.g. luxe-perfumes-growth"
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

            <div className="flex flex-wrap items-center gap-4 p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleCheckboxChange}
                  className="w-4 h-4 rounded text-[#0077C8]"
                />
                <span>مشروع مميز (Featured)</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={formData.isPublished}
                  onChange={handleCheckboxChange}
                  className="w-4 h-4 rounded text-[#0077C8]"
                />
                <span>منشور</span>
              </label>
            </div>
          </div>

          {/* Titles Dual AR/EN */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                عنوان المشروع (عربي) *
              </label>
              <input
                type="text"
                required
                name="title_ar"
                value={formData.title_ar}
                onChange={handleInputChange}
                placeholder="عنوان المشروع أو الحملة بالعربية..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Project Title (English) *
              </label>
              <input
                type="text"
                required
                name="title_en"
                value={formData.title_en}
                onChange={handleInputChange}
                placeholder="Project Title in English..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0077C8] ltr text-left"
              />
            </div>
          </div>

          {/* Service Selector & Client Name */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                الخدمة التابعة (Service Category) *
              </label>
              <select
                name="serviceId"
                value={formData.serviceId}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title_ar} ({s.title_en})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                اسم العميل / الشركة (عربي)
              </label>
              <input
                type="text"
                name="clientName_ar"
                value={formData.clientName_ar}
                onChange={handleInputChange}
                placeholder="شركة لوكس للعطور"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Client Name (English)
              </label>
              <input
                type="text"
                name="clientName_en"
                value={formData.clientName_en}
                onChange={handleInputChange}
                placeholder="Luxe Fragrances Co."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          {/* Live URL */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              رابط الموقع الحي للمشروع (إن وجد)
            </label>
            <input
              type="text"
              name="liveUrl"
              value={formData.liveUrl}
              onChange={handleInputChange}
              placeholder="https://example.com/client-demo"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800 ltr text-left"
            />
          </div>

          {/* Cover Image & Upload */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <label className="block text-xs font-bold text-slate-700">
              صورة الغلاف للمشروع (Project Cover Image)
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="relative w-28 h-20 rounded-xl overflow-hidden border border-slate-300 bg-white shrink-0">
                <Image
                  src={formData.thumbnail}
                  alt="Preview"
                  fill
                  className="object-contain"
                />
              </div>

              <div className="flex-1 space-y-2 w-full">
                <input
                  type="text"
                  name="thumbnail"
                  value={formData.thumbnail}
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
                  <span>رفع صورة جديدة للمشروع</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Brief Description Dual */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                نبذة سريعة عن المشروع (عربي)
              </label>
              <textarea
                rows={3}
                name="description_ar"
                value={formData.description_ar}
                onChange={handleInputChange}
                placeholder="ملخص موجز للمشروع وأهدافه..."
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Brief Overview (English)
              </label>
              <textarea
                rows={3}
                name="description_en"
                value={formData.description_en}
                onChange={handleInputChange}
                placeholder="Short summary of project scope..."
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CASE STUDY TRIAD */}
      {activeTab === "casestudy" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-8">
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/60">
            <h3 className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 mb-1">
              <Target className="w-4 h-4 text-emerald-600" />
              <span>هيكلية دراسة الحالة المعتمدة (The Case Study Triad)</span>
            </h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              لتكويد صفحة دراسة الحالة بشكل احترافي، أدخل تفاصيل الوضع السابق (التحدي)، وما قمنا بتنفيذه استراتيجياً (الحل)، وما تحقق من أرقام وعوائد استثمارية (النتائج).
            </p>
          </div>

          {/* 1. Challenge */}
          <div className="p-5 rounded-2xl bg-rose-50/40 border border-rose-200/60 space-y-4">
            <h4 className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
              <span>1. التحدي والوضع السابق (The Challenge)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea
                rows={4}
                name="challenge_ar"
                value={formData.challenge_ar}
                onChange={handleInputChange}
                placeholder="التحدي الذي واجهه العميل قبل التعاقد مع نيو فيجنز (بالعربية)..."
                className="w-full p-3 rounded-xl bg-white border border-rose-200 text-xs text-slate-800"
              />
              <textarea
                rows={4}
                name="challenge_en"
                value={formData.challenge_en}
                onChange={handleInputChange}
                placeholder="The initial challenge or obstacle faced by the brand (English)..."
                className="w-full p-3 rounded-xl bg-white border border-rose-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          {/* 2. Solution */}
          <div className="p-5 rounded-2xl bg-blue-50/40 border border-blue-200/60 space-y-4">
            <h4 className="text-xs font-bold text-[#0A4C95] flex items-center gap-1.5">
              <span>2. الحل الاستراتيجي والتنفيذ (Strategic Execution)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea
                rows={4}
                name="solution_ar"
                value={formData.solution_ar}
                onChange={handleInputChange}
                placeholder="خطة العمل والإنتاج التي طبقناها لحل المشكلة (بالعربية)..."
                className="w-full p-3 rounded-xl bg-white border border-blue-200 text-xs text-slate-800"
              />
              <textarea
                rows={4}
                name="solution_en"
                value={formData.solution_en}
                onChange={handleInputChange}
                placeholder="The tailored strategic framework & creative execution (English)..."
                className="w-full p-3 rounded-xl bg-white border border-blue-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          {/* 3. Results */}
          <div className="p-5 rounded-2xl bg-emerald-50/40 border border-emerald-200/60 space-y-4">
            <h4 className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
              <span>3. النتائج والأثر المحقق (Measurable Results)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea
                rows={4}
                name="results_ar"
                value={formData.results_ar}
                onChange={handleInputChange}
                placeholder="الأرقام والعوائد الإعلانية والنمو المتحقق (بالعربية)..."
                className="w-full p-3 rounded-xl bg-white border border-emerald-200 text-xs text-slate-800"
              />
              <textarea
                rows={4}
                name="results_en"
                value={formData.results_en}
                onChange={handleInputChange}
                placeholder="Exact ROAS, CAC reduction, or revenue milestones achieved (English)..."
                className="w-full p-3 rounded-xl bg-white border border-emerald-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SEO META */}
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
                placeholder="دراسة حالة: تحقيق ... | نيو فيجنز"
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
                placeholder="Case Study: ... | New Visions"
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
                placeholder="وصف دراسة الحالة لمحركات البحث..."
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
                placeholder="Case study Google search snippet in English..."
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                الكلمات المفتاحية (Keywords - عربي)
              </label>
              <input
                type="text"
                name="keywords_ar"
                value={formData.keywords_ar}
                onChange={handleInputChange}
                placeholder="دراسة حالة, نتائج تسويق, ..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Keywords (English)
              </label>
              <input
                type="text"
                name="keywords_en"
                value={formData.keywords_en}
                onChange={handleInputChange}
                placeholder="case study, ROAS growth, ..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
