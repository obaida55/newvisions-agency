import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Mail, Phone, MapPin, ArrowLeft } from "lucide-react";
import { Locale, localePath } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const isAr = locale === "ar";

  return {
    title: isAr
      ? "سياسة الخصوصية | وكالة نيو فيجنز للتسويق الرقمي"
      : "Privacy Policy | New Visions Marketing Agency",
    description: isAr
      ? "تعرف على كيفية جمع واستخدام وحماية بياناتك الشخصية في موقع وكالة نيو فيجنز للتسويق الرقمي."
      : "Learn how New Visions Marketing Agency collects, uses, and protects your personal information and advertising cookies.",
    alternates: {
      canonical: localePath(locale, "/privacy-policy"),
      languages: {
        en: "/privacy-policy",
        ar: "/ar/privacy-policy",
        "x-default": "/privacy-policy",
      },
    },
  };
}

export default async function PrivacyPolicyPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const isAr = locale === "ar";

  return (
    <div className="min-h-screen bg-slate-50/50 pt-14 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/70 text-xs font-bold text-[#0A4C95]">
            <ShieldCheck className="w-4 h-4 text-[#0077C8]" />
            <span>{isAr ? "حماية البيانات والشفافية" : "Data Protection & Transparency"}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#071A36]">
            {isAr ? "سياسة الخصوصية" : "Privacy Policy"}
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            {isAr ? "آخر تحديث: نوفمبر 2026" : "Last Updated: November 2026"}
          </p>

          <div className="space-y-6 text-sm text-slate-600 leading-relaxed pt-4 border-t border-slate-100">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#071A36]">
                {isAr ? "1. المعلومات التي نجمعها" : "1. Information We Collect"}
              </h2>
              <p>
                {isAr
                  ? "عند تواصلك معنا عبر نموذج (اتصل بنا) أو نموذج (اطلب خدمتك)، نقوم بجمع المعلومات التي تقدمها طوعاً مثل: الاسم، رقم الهاتف، البريد الإلكتروني، اسم الشركة، وتفاصيل المشروع المطلوب. كما قد نجمع بيانات تقنية غير شخصية (مثل نوع المتصفح والصفحات التي تمت زيارتها) لتحسين أداء الموقع."
                  : "When you submit a Contact or Request Service form on our website, we collect the information you voluntarily provide, including your name, phone number, email address, company name, and project brief. We may also collect anonymized technical analytics (such as browser type and visited pages) to improve site performance."}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#071A36]">
                {isAr ? "2. كيفية استخدام المعلومات" : "2. How We Use Your Information"}
              </h2>
              <p>
                {isAr
                  ? "نستخدم بياناتك حصرياً للرد على استفساراتك، إعداد عروض الأسعار والخطط التسويقية المطلوبة، والتواصل معك بخصوص الخدمات التي طلبتها. نحن لا نبيع أو نؤجر بياناتك الشخصية لأي طرف ثالث على الإطلاق."
                  : "We use your information strictly to respond to your inquiries, prepare requested proposals and marketing strategies, and communicate regarding our services. We never sell, rent, or trade your personal data to third parties."}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#071A36]">
                {isAr
                  ? "3. ملفات تعريف الارتباط (Cookies) وإعلانات Google"
                  : "3. Cookies, Analytics & Google Ads"}
              </h2>
              <p>
                {isAr
                  ? "نستخدم Google Tag Manager وأدوات قياس الأداء والتحويلات الخاصة بـ Google Ads لفهم كيفية تفاعل الزوار مع الموقع وقياس فعالية حملاتنا الإعلانية. يمكنك التحكم في ملفات تعريف الارتباط أو تعطيلها في أي وقت من خلال إعدادات متصفحك أو عبر إعدادات إعلانات Google."
                  : "We use Google Tag Manager and Google Ads conversion measurement tools to understand how visitors interact with our website and measure the effectiveness of our advertising campaigns. You can manage or disable cookies at any time through your browser settings or Google Ad Settings."}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#071A36]">
                {isAr ? "4. أمان البيانات وحقوقك" : "4. Data Security & Your Rights"}
              </h2>
              <p>
                {isAr
                  ? "نلتزم بتطبيق معايير الحماية والتشفير (HTTPS/SSL) لحماية بياناتك. يحق لك في أي وقت طلب الوصول إلى بياناتك أو تعديلها أو حذفها نهائياً بالتواصل معنا مباشرة."
                  : "We apply industry-standard HTTPS/SSL encryption and security controls to safeguard your data. You have the right at any time to request access to, correction of, or permanent deletion of your personal data by contacting us directly."}
              </p>
            </section>

            <section className="space-y-3 pt-4 border-t border-slate-100">
              <h2 className="text-lg font-bold text-[#071A36]">
                {isAr ? "5. بيانات التواصل الرسمية" : "5. Contact Information"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-medium">
                <a
                  href="mailto:info@newvisions-agency.com"
                  className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#0A4C95]"
                >
                  <Mail className="w-4 h-4 text-[#0077C8] shrink-0" />
                  <span>info@newvisions-agency.com</span>
                </a>
                <a
                  href="tel:+201111072479"
                  dir="ltr"
                  className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#0A4C95]"
                >
                  <Phone className="w-4 h-4 text-[#0077C8] shrink-0" />
                  <span>01111072479</span>
                </a>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
                  <MapPin className="w-4 h-4 text-[#0077C8] shrink-0" />
                  <span>{isAr ? "التجمع الخامس، القاهرة، مصر" : "New Cairo, Cairo, Egypt"}</span>
                </div>
              </div>
            </section>
          </div>

          <div className="pt-4">
            <Link
              href={localePath(locale)}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#0A4C95] hover:text-[#0077C8]"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{isAr ? "العودة للصفحة الرئيسية" : "Back to Home"}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
