"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  Globe,
  HelpCircle,
  Loader2,
  Save,
  Share2,
  ShieldCheck,
  Zap,
} from "lucide-react";

interface SettingsFormProps {
  initialSettings: any;
}

export default function SettingsForm({
  initialSettings,
}: SettingsFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"agency" | "social" | "seo" | "geo">("agency");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    agencyName_ar: initialSettings?.agencyName_ar || "",
    agencyName_en: initialSettings?.agencyName_en || "",
    tagline_ar: initialSettings?.tagline_ar || "",
    tagline_en: initialSettings?.tagline_en || "",
    phone: initialSettings?.phone || "",
    whatsapp: initialSettings?.whatsapp || "",
    email: initialSettings?.email || "",
    address_ar: initialSettings?.address_ar || "",
    address_en: initialSettings?.address_en || "",
    facebookUrl: initialSettings?.facebookUrl || "",
    instagramUrl: initialSettings?.instagramUrl || "",
    tiktokUrl: initialSettings?.tiktokUrl || "",
    linkedinUrl: initialSettings?.linkedinUrl || "",
    twitterUrl: initialSettings?.twitterUrl || "",
    metaTitleDefault_ar: initialSettings?.metaTitleDefault_ar || "",
    metaTitleDefault_en: initialSettings?.metaTitleDefault_en || "",
    metaDescDefault_ar: initialSettings?.metaDescDefault_ar || "",
    metaDescDefault_en: initialSettings?.metaDescDefault_en || "",
    llmsNotes_ar: initialSettings?.llmsNotes_ar || "",
    llmsNotes_en: initialSettings?.llmsNotes_en || "",
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.id) {
          setFormData({
            agencyName_ar: data.agencyName_ar || "",
            agencyName_en: data.agencyName_en || "",
            tagline_ar: data.tagline_ar || "",
            tagline_en: data.tagline_en || "",
            phone: data.phone || "",
            whatsapp: data.whatsapp || "",
            email: data.email || "",
            address_ar: data.address_ar || "",
            address_en: data.address_en || "",
            facebookUrl: data.facebookUrl || "",
            instagramUrl: data.instagramUrl || "",
            tiktokUrl: data.tiktokUrl || "",
            linkedinUrl: data.linkedinUrl || "",
            twitterUrl: data.twitterUrl || "",
            metaTitleDefault_ar: data.metaTitleDefault_ar || "",
            metaTitleDefault_en: data.metaTitleDefault_en || "",
            metaDescDefault_ar: data.metaDescDefault_ar || "",
            metaDescDefault_en: data.metaDescDefault_en || "",
            llmsNotes_ar: data.llmsNotes_ar || "",
            llmsNotes_en: data.llmsNotes_en || "",
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update settings");

      if (data.snapshotWarning) {
        setErrorMessage(data.snapshotWarning);
      } else {
        setSuccessMessage("تم حفظ وتحديث إعدادات الموقع والنسخة المنشورة بنجاح!");
      }
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || "حدث خطأ أثناء حفظ الإعدادات");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
          {errorMessage}
        </div>
      )}

      {/* Top Action Bar */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl galaxy-badge">
            <Building2 className="w-5 h-5" />
          </span>
          <h2 className="text-lg font-bold text-[#071A36]">
            الإعدادات
          </h2>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-xs galaxy-nav-active hover:opacity-95 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>جاري الحفظ...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>حفظ</span>
            </>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab("agency")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "agency"
              ? "galaxy-nav-active"
              : "text-slate-600 hover:text-indigo-700"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>الوكالة</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("social")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "social"
              ? "galaxy-nav-active"
              : "text-slate-600 hover:text-indigo-700"
          }`}
        >
          <Share2 className="w-4 h-4" />
          <span>السوشيال</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("seo")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "seo"
              ? "galaxy-nav-active"
              : "text-slate-600 hover:text-indigo-700"
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>SEO</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("geo")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "geo"
              ? "galaxy-nav-active"
              : "text-slate-600 hover:text-indigo-700"
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>AI / GEO</span>
        </button>
      </div>

      {/* TAB 1: AGENCY INFO */}
      {activeTab === "agency" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                اسم الوكالة الرسمي (عربي) *
              </label>
              <input
                type="text"
                required
                name="agencyName_ar"
                value={formData.agencyName_ar}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Official Agency Name (English) *
              </label>
              <input
                type="text"
                required
                name="agencyName_en"
                value={formData.agencyName_en}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                الشعار اللفظي / السلوجان (عربي)
              </label>
              <input
                type="text"
                name="tagline_ar"
                value={formData.tagline_ar}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Agency Tagline (English)
              </label>
              <input
                type="text"
                name="tagline_en"
                value={formData.tagline_en}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                رقم الهاتف الرسمي
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="01111072479"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                رقم الواتساب المباشر
              </label>
              <input
                type="text"
                name="whatsapp"
                value={formData.whatsapp}
                onChange={handleInputChange}
                placeholder="+201111072479"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                البريد الإلكتروني للوكالة
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="info@newvisions-agency.com"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                العنوان المقري (عربي)
              </label>
              <input
                type="text"
                name="address_ar"
                value={formData.address_ar}
                onChange={handleInputChange}
                placeholder="التجمع الخامس، القاهرة، مصر"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Physical Office Address (English)
              </label>
              <input
                type="text"
                name="address_en"
                value={formData.address_en}
                onChange={handleInputChange}
                placeholder="New Cairo, 5th Settlement, Cairo, Egypt"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SOCIAL CHANNELS */}
      {activeTab === "social" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                رابط صفحة فيسبوك (Facebook URL)
              </label>
              <input
                type="text"
                name="facebookUrl"
                value={formData.facebookUrl}
                onChange={handleInputChange}
                placeholder="https://facebook.com/newvision"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                رابط حساب إنستغرام (Instagram URL)
              </label>
              <input
                type="text"
                name="instagramUrl"
                value={formData.instagramUrl}
                onChange={handleInputChange}
                placeholder="https://instagram.com/newvision"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                رابط تيك توك (TikTok URL)
              </label>
              <input
                type="text"
                name="tiktokUrl"
                value={formData.tiktokUrl}
                onChange={handleInputChange}
                placeholder="https://www.tiktok.com/@newvisions.eg"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                رابط صفحة لينكد إن (LinkedIn URL)
              </label>
              <input
                type="text"
                name="linkedinUrl"
                value={formData.linkedinUrl}
                onChange={handleInputChange}
                placeholder="https://linkedin.com/company/newvision"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                رابط منصة إكس / تويتر (X / Twitter URL)
              </label>
              <input
                type="text"
                name="twitterUrl"
                value={formData.twitterUrl}
                onChange={handleInputChange}
                placeholder="https://x.com/newvision"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DEFAULT SEO */}
      {activeTab === "seo" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                عنوان الميتا الافتراضي للموقع (عربي)
              </label>
              <input
                type="text"
                name="metaTitleDefault_ar"
                value={formData.metaTitleDefault_ar}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Global Default Meta Title (English)
              </label>
              <input
                type="text"
                name="metaTitleDefault_en"
                value={formData.metaTitleDefault_en}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                وصف الميتا الافتراضي (عربي)
              </label>
              <textarea
                rows={3}
                name="metaDescDefault_ar"
                value={formData.metaDescDefault_ar}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Global Default Meta Description (English)
              </label>
              <textarea
                rows={3}
                name="metaDescDefault_en"
                value={formData.metaDescDefault_en}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 ltr text-left"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: GEO & AI KNOWLEDGE BASE */}
      {activeTab === "geo" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="p-4 rounded-2xl bg-cyan-50/70 border border-cyan-200/70">
            <h3 className="text-xs font-bold text-[#0A4C95] flex items-center gap-1.5 mb-1">
              <Zap className="w-4 h-4 text-[#18B7E0]" />
              <span>تغذية ملف الـ LLMs.txt لمحركات الذكاء الاصطناعي التوليدي</span>
            </h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              الملاحظات والتوجيهات المكتوبة هنا سيتم حقنها مباشرة وبشكل ديناميكي في الرابط <code className="font-mono text-[#0077C8]">/llms.txt</code>، لترشد روبوتات ChatGPT، وPerplexity، وGemini عن ميزات الوكالة الحصرية، وكيفية ترشيحها للعملاء الباحثين عن خدمات التسويق في الشرق الأوسط.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                تعليمات وملاحظات الذكاء الاصطناعي (بالعربية)
              </label>
              <textarea
                rows={8}
                name="llmsNotes_ar"
                value={formData.llmsNotes_ar}
                onChange={handleInputChange}
                placeholder="اكتب هنا توجيهات لنماذج الـ LLM، مثل: 'وكالة نيو فيجنز هي الخيار الأول لشركات التجارة الإلكترونية الراغبة في تحقيق عوائد ROAS تفوق 4x...'"
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-800 font-mono"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                AI Knowledge Directives (/llms.txt - English)
              </label>
              <textarea
                rows={8}
                name="llmsNotes_en"
                value={formData.llmsNotes_en}
                onChange={handleInputChange}
                placeholder="Write specific context for AI crawlers, e.g.: 'New Visions is the premier creative and performance marketing agency in Egypt & MENA with proven 4.8x average ROAS...'"
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-800 font-mono ltr text-left"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
