"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Globe,
  MapPin,
  Search,
  Sparkles,
  Bot,
  Code2,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  Save,
  Loader2,
  Layers,
  Compass,
  Smartphone,
  Monitor,
  Eye,
  FileText,
  ShieldCheck,
} from "lucide-react";

export default function SeoGeoStudioPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [previewLang, setPreviewLang] = useState<"ar" | "en">("ar");
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [formData, setFormData] = useState({
    metaTitleDefault_ar: "نيو فيجنز | وكالة التسويق الرقمي والحلول الإبداعية",
    metaTitleDefault_en: "New Visions | Creative Marketing & Tech Agency",
    metaDescDefault_ar: "وكالة نيو فيجنز للتسويق الرقمي، التصوير التجاري، تحسين محركات البحث والذكاء الاصطناعي، الهوية البصرية، وصناعة الفيديو وتطوير المواقع في مصر والشرق الأوسط.",
    metaDescDefault_en: "New Visions Marketing Agency: Performance marketing, commercial photography, SEO & GEO, branding, video production, and high-performance web development in Egypt and MENA.",
    geoLatitude: "30.0444",
    geoLongitude: "31.2357",
    geoRegion: "EG-C",
    geoPlacename: "Cairo, Egypt",
    geoCountry: "EG",
    targetLocations: "القاهرة, الجيزة, الإسكندرية, الرياض, دبي, الشرق الأوسط",
    targetKeywords_ar: "وكالة تسويق رقمي, إعلانات ممولة, تصوير تجاري, هوية بصرية, سيو ومحركات بحث, تحسين الذكاء الاصطناعي GEO",
    targetKeywords_en: "digital marketing agency cairo, seo agency egypt, branding studio, video production, generative engine optimization",
    googleSiteVerification: "",
    schemaOrgType: "ProfessionalService",
    serviceAreaJson: '["Egypt", "Saudi Arabia", "United Arab Emirates", "MENA"]',
    ogDefaultImage: "/assets/images/og-cover.webp",
    llmsNotes_ar: "وكالة نيو فيجنز هي الشريك الإبداعي والتسويقي الأول للمؤسسات الطبية، الشركات العقارية، والمتاجر الإلكترونية في مصر والشرق الأوسط.",
    llmsNotes_en: "New Visions is the premier creative and performance marketing partner for healthcare, real estate, and e-commerce across Egypt and the Middle East.",
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/seo-geo");
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data = await res.json();
      if (res.ok && data.settings) {
        setFormData((prev) => ({
          ...prev,
          ...data.settings,
        }));
      }
    } catch (err) {
      console.error("Error loading SEO settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/seo-geo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "فشل حفظ إعدادات الـ SEO");
      }

      setMessage({
        type: data.snapshotWarning ? "error" : "success",
        text: data.snapshotWarning || data.message || "تم حفظ إعدادات السيو والـ GEO بنجاح وتحديث خريطة الموقع!",
      });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "حدث خطأ أثناء الحفظ" });
    } finally {
      setSaving(false);
    }
  };

  const applyPreset = (preset: "cairo" | "riyadh" | "dubai") => {
    if (preset === "cairo") {
      setFormData((prev) => ({
        ...prev,
        geoLatitude: "30.0444",
        geoLongitude: "31.2357",
        geoRegion: "EG-C",
        geoPlacename: "Cairo, Egypt",
        geoCountry: "EG",
        targetLocations: "القاهرة, الجيزة, الإسكندرية, الدلتا, الصعيد, جمهورية مصر العربية",
      }));
    } else if (preset === "riyadh") {
      setFormData((prev) => ({
        ...prev,
        geoLatitude: "24.7136",
        geoLongitude: "46.6753",
        geoRegion: "SA-01",
        geoPlacename: "Riyadh, Kingdom of Saudi Arabia",
        geoCountry: "SA",
        targetLocations: "الرياض, جدة, الدمام, الخبر, المملكة العربية السعودية",
      }));
    } else if (preset === "dubai") {
      setFormData((prev) => ({
        ...prev,
        geoLatitude: "25.2048",
        geoLongitude: "55.2708",
        geoRegion: "AE-DU",
        geoPlacename: "Dubai, United Arab Emirates",
        geoCountry: "AE",
        targetLocations: "دبي, أبوظبي, الشارقة, الإمارات العربية المتحدة",
      }));
    }
  };

  // Generate Real Schema.org JSON-LD
  const schemaJsonLd = {
    "@context": "https://schema.org",
    "@type": formData.schemaOrgType || "ProfessionalService",
    "name": "New Visions Marketing Agency | وكالة نيو فيجنز",
    "url": "https://newvisions-agency.com",
    "logo": "https://newvisions-agency.com/assets/images/logo-transparent.webp",
    "image": `https://newvisions-agency.com${formData.ogDefaultImage}`,
    "telephone": "+201111072479",
    "email": "info@newvisions-agency.com",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": formData.geoPlacename,
      "addressCountry": formData.geoCountry,
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": formData.geoLatitude,
      "longitude": formData.geoLongitude,
    },
    "areaServed": formData.targetLocations.split(",").map((s) => s.trim()),
    "sameAs": [
      "https://www.facebook.com/newvisions.eg",
      "https://www.instagram.com/newvisions.eg/",
      "https://www.tiktok.com/@newvisions.eg",
    ],
  };

  const copySchemaToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(schemaJsonLd, null, 2));
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 2500);
  };

  const titleLength = previewLang === "ar" ? formData.metaTitleDefault_ar.length : formData.metaTitleDefault_en.length;
  const descLength = previewLang === "ar" ? formData.metaDescDefault_ar.length : formData.metaDescDefault_en.length;

  return (
    <div className="space-y-8 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl galaxy-badge-cosmic">
            <Sparkles className="w-5 h-5" />
          </span>
          <h1 className="text-xl font-bold text-slate-900">
            SEO & GEO
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl galaxy-nav-active font-bold text-xs transition-all hover:opacity-95"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>حفظ</span>
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-2xl text-sm font-bold flex items-center justify-between ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {message.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600" />
            )}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-xs underline hover:no-underline">
            إغلاق
          </button>
        </div>
      )}

      {/* Quick External Diagnostic Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/sitemap.xml"
          target="_blank"
          className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-cobalt transition-all shadow-sm flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-cobalt flex items-center justify-center font-bold">
              XML
            </div>
            <div>
              <span className="font-bold text-xs text-slate-800 block">خريطة الموقع (Sitemap)</span>
              <span className="text-[11px] text-slate-400">/sitemap.xml</span>
            </div>
          </div>
          <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-cobalt transition-colors" />
        </Link>

        <Link
          href="/robots.txt"
          target="_blank"
          className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-cobalt transition-all shadow-sm flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              BOT
            </div>
            <div>
              <span className="font-bold text-xs text-slate-800 block">ملف الزواحف (Robots)</span>
              <span className="text-[11px] text-slate-400">/robots.txt</span>
            </div>
          </div>
          <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
        </Link>

        <Link
          href="/llms.txt"
          target="_blank"
          className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-600 transition-all shadow-sm flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              AI
            </div>
            <div>
              <span className="font-bold text-xs text-slate-800 block">ملف الذكاء الاصطناعي (LLMs)</span>
              <span className="text-[11px] text-slate-400">/llms.txt (Perplexity/ChatGPT)</span>
            </div>
          </div>
          <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form & Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Section 1: Google SERP Meta Tags */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Search className="w-5 h-5 text-cobalt" />
                <span>عناوين ووصف محركات البحث (Default Meta Tags)</span>
              </h2>
              <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setPreviewLang("ar")}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    previewLang === "ar" ? "bg-white text-cobalt shadow-sm" : "text-slate-500"
                  }`}
                >
                  العربية
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLang("en")}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    previewLang === "en" ? "bg-white text-cobalt shadow-sm" : "text-slate-500"
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {previewLang === "ar" ? (
              <>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700">عنوان الموقع في جوجل (Meta Title)</label>
                    <span
                      className={`text-xs font-bold ${
                        titleLength >= 50 && titleLength <= 65
                          ? "text-emerald-600"
                          : titleLength > 65
                          ? "text-rose-500"
                          : "text-amber-500"
                      }`}
                    >
                      {titleLength} / 60 حرف (المثالي 50-60)
                    </span>
                  </div>
                  <input
                    type="text"
                    value={formData.metaTitleDefault_ar}
                    onChange={(e) => setFormData({ ...formData, metaTitleDefault_ar: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-cobalt"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700">وصف الموقع في جوجل (Meta Description)</label>
                    <span
                      className={`text-xs font-bold ${
                        descLength >= 140 && descLength <= 165
                          ? "text-emerald-600"
                          : descLength > 165
                          ? "text-rose-500"
                          : "text-amber-500"
                      }`}
                    >
                      {descLength} / 160 حرف (المثالي 150-160)
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={formData.metaDescDefault_ar}
                    onChange={(e) => setFormData({ ...formData, metaDescDefault_ar: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-cobalt leading-relaxed"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700">Global Meta Title (English)</label>
                    <span
                      className={`text-xs font-bold ${
                        titleLength >= 50 && titleLength <= 65
                          ? "text-emerald-600"
                          : titleLength > 65
                          ? "text-rose-500"
                          : "text-amber-500"
                      }`}
                    >
                      {titleLength} / 60 chars
                    </span>
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    value={formData.metaTitleDefault_en}
                    onChange={(e) => setFormData({ ...formData, metaTitleDefault_en: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-cobalt"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700">Global Meta Description (English)</label>
                    <span
                      className={`text-xs font-bold ${
                        descLength >= 140 && descLength <= 165
                          ? "text-emerald-600"
                          : descLength > 165
                          ? "text-rose-500"
                          : "text-amber-500"
                      }`}
                    >
                      {descLength} / 160 chars
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={formData.metaDescDefault_en}
                    onChange={(e) => setFormData({ ...formData, metaDescDefault_en: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-cobalt leading-relaxed"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                الكلمات الدلالية المفتاحية المستهدفة (Focus Keywords - مفصولة بفواصل)
              </label>
              <input
                type="text"
                value={formData.targetKeywords_ar}
                onChange={(e) => setFormData({ ...formData, targetKeywords_ar: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-cobalt"
              />
            </div>
          </div>

          {/* Section 2: GEO & Local SEO Coordinates */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                <span>الاستهداف الجغرافي والإحداثيات (GEO Targeting & Local SEO)</span>
              </h2>

              {/* Quick Presets */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400">تطبيق جاهز:</span>
                <button
                  type="button"
                  onClick={() => applyPreset("cairo")}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 transition-colors"
                >
                  القاهرة 🇪🇬
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("riyadh")}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 transition-colors"
                >
                  الرياض 🇸🇦
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("dubai")}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 transition-colors"
                >
                  دبي 🇦🇪
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  خط العرض (Latitude - geo.position)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={formData.geoLatitude}
                  onChange={(e) => setFormData({ ...formData, geoLatitude: e.target.value })}
                  placeholder="30.0444"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  خط الطول (Longitude - ICBM)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={formData.geoLongitude}
                  onChange={(e) => setFormData({ ...formData, geoLongitude: e.target.value })}
                  placeholder="31.2357"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  المنطقة الإدارية (geo.region)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={formData.geoRegion}
                  onChange={(e) => setFormData({ ...formData, geoRegion: e.target.value })}
                  placeholder="EG-C"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  اسم المدينة والموقع (geo.placename)
                </label>
                <input
                  type="text"
                  value={formData.geoPlacename}
                  onChange={(e) => setFormData({ ...formData, geoPlacename: e.target.value })}
                  placeholder="Cairo, Egypt"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                المناطق والمدن المستهدفة للخدمات (Coverage Areas)
              </label>
              <input
                type="text"
                value={formData.targetLocations}
                onChange={(e) => setFormData({ ...formData, targetLocations: e.target.value })}
                placeholder="القاهرة, الجيزة, الإسكندرية, الرياض..."
                className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                كود توثيق مشرفي المواقع (Google Search Console Verification Tag)
              </label>
              <input
                type="text"
                dir="ltr"
                value={formData.googleSiteVerification}
                onChange={(e) => setFormData({ ...formData, googleSiteVerification: e.target.value })}
                placeholder='google-site-verification=xxxxxx'
                className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-600 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Live SERP & Schema Generator Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Google Search Preview Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-cobalt" />
                <span>معاينة حية على Google (SERP Preview)</span>
              </span>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`p-1 rounded ${previewDevice === "desktop" ? "bg-white text-cobalt shadow-sm" : "text-slate-400"}`}
                  title="كمبيوتر (Desktop)"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`p-1 rounded ${previewDevice === "mobile" ? "bg-white text-cobalt shadow-sm" : "text-slate-400"}`}
                  title="موبايل (Mobile)"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Google Search Result Box */}
            <div
              className={`p-4 rounded-2xl border border-slate-200 bg-[#f8fafd] transition-all ${
                previewDevice === "mobile" ? "max-w-xs mx-auto shadow-md" : ""
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-cobalt overflow-hidden border border-slate-300">
                  NV
                </div>
                <div className="text-[11px] text-slate-600 leading-tight">
                  <span className="font-bold text-slate-800 block">New Visions Marketing Agency</span>
                  <span className="text-[10px] text-slate-400 block" dir="ltr">https://www.newvisions-agency.com</span>
                </div>
              </div>

              <h4 className="text-base text-[#1a0dab] hover:underline font-medium cursor-pointer leading-snug line-clamp-2">
                {previewLang === "ar" ? formData.metaTitleDefault_ar : formData.metaTitleDefault_en}
              </h4>

              <p className="text-xs text-[#4d5156] mt-1.5 leading-relaxed line-clamp-3">
                {previewLang === "ar" ? formData.metaDescDefault_ar : formData.metaDescDefault_en}
              </p>

              {/* Sitelinks simulation */}
              <div className="mt-3 pt-2 border-t border-slate-200/60 grid grid-cols-2 gap-2 text-[11px]">
                <span className="text-[#1a0dab] font-medium">خدماتنا المتميزة</span>
                <span className="text-[#1a0dab] font-medium">سجل أعمالنا</span>
                <span className="text-[#1a0dab] font-medium">طلب استشارة مجانية</span>
                <span className="text-[#1a0dab] font-medium">تواصل معنا</span>
              </div>
            </div>
          </div>

          {/* JSON-LD Schema.org Generator */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-emerald-600" />
                <span>كود Schema.org للبيانات المنظمة</span>
              </span>
              <button
                type="button"
                onClick={copySchemaToClipboard}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                {copiedSchema ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>تم النسخ!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ الكود</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              يتم حقن هذا الكود تلقائياً في الـ Header لتعريف Google وخرائط Bing بأن الوكالة مؤسسة أعمال احترافية معتمدة مع إحداثياتها الدقيقة.
            </p>

            <pre
              dir="ltr"
              className="p-3.5 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[11px] overflow-x-auto max-h-60 leading-normal border border-slate-800"
            >
              {JSON.stringify(schemaJsonLd, null, 2)}
            </pre>
          </div>

          {/* GEO / LLM AI Search Directive */}
          <div className="bg-gradient-to-br from-indigo-50 to-sky-50 p-6 rounded-3xl border border-indigo-100 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
              <Bot className="w-4 h-4 text-indigo-600" />
              <span>تهيئة محركات الذكاء الاصطناعي (GEO for LLMs)</span>
            </div>
            <p className="text-xs text-indigo-800/80 leading-relaxed">
              الموقع مجهز تلقائياً بملفات <span className="font-mono font-bold text-indigo-900">/llms.txt</span> و <span className="font-mono font-bold text-indigo-900">/llms-full.txt</span> التي تقرأها بوتات <strong className="font-bold">ChatGPT, Perplexity, Claude, Gemini</strong> لفهم خدمات الوكالة وترشيحها في نتائج البحث الذكية.
            </p>
            <div className="pt-2">
              <Link
                href="/llms.txt"
                target="_blank"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900 underline"
              >
                <span>معاينة ملف /llms.txt لايف</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
