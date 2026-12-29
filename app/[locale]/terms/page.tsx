import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";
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
      ? "الشروط والأحكام | وكالة نيو فيجنز للتسويق الرقمي"
      : "Terms of Service | New Visions Marketing Agency",
    description: isAr
      ? "الشروط والأحكام المنظمة لاستخدام موقع وخدمات وكالة نيو فيجنز للتسويق الرقمي."
      : "Terms and conditions governing the use of New Visions Marketing Agency website and digital services.",
    alternates: {
      canonical: localePath(locale, "/terms"),
      languages: {
        en: "/terms",
        ar: "/ar/terms",
        "x-default": "/terms",
      },
    },
  };
}

export default async function TermsPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const isAr = locale === "ar";

  return (
    <div className="min-h-screen bg-slate-50/50 pt-14 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/70 text-xs font-bold text-[#0A4C95]">
            <FileText className="w-4 h-4 text-[#0077C8]" />
            <span>{isAr ? "اتفاقية الاستخدام والخدمات" : "Service & Usage Agreement"}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#071A36]">
            {isAr ? "الشروط والأحكام" : "Terms of Service"}
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            {isAr ? "آخر تحديث: نوفمبر 2026" : "Last Updated: November 2026"}
          </p>

          <div className="space-y-6 text-sm text-slate-600 leading-relaxed pt-4 border-t border-slate-100">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#071A36]">
                {isAr ? "1. قبول الشروط" : "1. Acceptance of Terms"}
              </h2>
              <p>
                {isAr
                  ? "باستخدامك لموقع وكالة نيو فيجنز (newvisions-agency.com) أو طلب أي من خدماتنا التسويقية أو التقنية أو الإبداعية، فإنك توافق على الالتزام بهذه الشروط والأحكام."
                  : "By accessing New Visions Marketing Agency (newvisions-agency.com) or requesting any of our marketing, creative, or software services, you agree to comply with these Terms of Service."}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#071A36]">
                {isAr ? "2. نطاق الخدمات والعقود" : "2. Scope of Services & Agreements"}
              </h2>
              <p>
                {isAr
                  ? "تُحدد تفاصيل كل مشروع، والجدول الزمني، والميزانية، ومخرجات العمل بموجب عرض سعر مكتوب أو عقد رسمي معتمد بين الوكالة والعميل قبل بدء التنفيذ."
                  : "Specific project scopes, timelines, pricing, and deliverables are defined in a written proposal or formal service agreement approved by both parties prior to execution."}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#071A36]">
                {isAr ? "3. الملكية الفكرية" : "3. Intellectual Property"}
              </h2>
              <p>
                {isAr
                  ? "جميع المحتويات والتصميمات والنصوص والشعارات المنشورة على هذا الموقع مملوكة لوكالة نيو فيجنز أو مرخصة لها، ولا يجوز نسخها أو إعادة استخدامها تجارياً دون إذن كتابي مسبق."
                  : "All content, designs, copy, and branding published on this website belong to or are licensed by New Visions Marketing Agency and may not be reproduced commercially without prior written consent."}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#071A36]">
                {isAr ? "4. التواصل" : "4. Contact Us"}
              </h2>
              <p>
                {isAr
                  ? "لأي استفسار حول الشروط والأحكام، يمكنك التواصل معنا عبر البريد الإلكتروني: info@newvisions-agency.com أو الهاتف: 01111072479."
                  : "For any questions regarding these terms, contact us at info@newvisions-agency.com or call +201111072479."}
              </p>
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
