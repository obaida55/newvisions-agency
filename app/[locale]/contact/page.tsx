import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/forms/ContactForm";
import {
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Zap,
} from "lucide-react";
import {Locale, localePath } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  return {
    title: isAr
      ? "اتصل بنا | تواصل مع وكالة نيو فيجنز للتسويق والحلول الرقمية"
      : "Contact Us | Connect with New Visions Marketing Agency",
    description: isAr
      ? "تواصل مع خبراء التسويق، وصناع المحتوى، ومطوري الويب في وكالة نيو فيجنز في القاهرة لخدمة وتوسيع نطاق أعمالك في مصر والشرق الأوسط."
      : "Reach out to New Visions strategists, creative directors, and web engineers in Cairo, driving high-impact growth for brands across Egypt and the MENA region.",
    alternates: {
      canonical: localePath(locale, `/contact`),
      languages: {
        en: "/contact",
        ar: "/ar/contact",
      },
    },
    openGraph: {
      title: isAr
        ? "تواصل مع وكالة نيو فيجنز"
        : "Get In Touch With New Visions",
      description: isAr
        ? "استشارات تسويقية مخصصة وفرق عمل محترفة لدعم توسع علامتك التجارية."
        : "Tailored growth consultations and full-stack creative execution for your brand.",
      images: ["/assets/images/logo-transparent.webp"],
    },
  };
}

export default async function ContactPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const isAr = locale === "ar";

  const contactInfo = {
    phone: "+201111072479",
    phoneDisplay: "01111072479",
    whatsapp: "201111072479",
    email: "info@newvisions-agency.com",
    locations: isAr
      ? [
          {
            city: "القاهرة الجديدة (المقر الرئيسي)",
            address: "التجمع الخامس، شارع التسعين الشمالي، القاهرة، مصر",
          },
          {
            city: "الشيخ زايد (فرع غرب القاهرة)",
            address: "ممشى وصلة دهشور، بيفرلي هيلز، الشيخ زايد، الجيزة، مصر",
          },
        ]
      : [
          {
            city: "New Cairo (Headquarters)",
            address: "North 90th Street, 5th Settlement, Cairo, Egypt",
          },
          {
            city: "Sheikh Zayed (West Cairo Hub)",
            address: "Waslet Dahshour, Beverly Hills, Sheikh Zayed, Giza, Egypt",
          },
        ],
    hours: isAr
      ? "الأحد - الخميس: 9:00 ص - 6:00 م"
      : "Sunday - Thursday: 9:00 AM - 6:00 PM (GMT+2)",
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: isAr ? "اتصل بنا" : "Contact Us",
    description: isAr
      ? "تواصل مع وكالة نيو فيجنز للتسويق والحلول الرقمية"
      : "Contact New Visions Marketing Agency",
    mainEntity: {
      "@type": "LocalBusiness",
      name: "New Visions Marketing Agency",
      telephone: contactInfo.phone,
      email: contactInfo.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: "North 90th St, 5th Settlement",
        addressLocality: "Cairo",
        addressCountry: "EG",
      },
      openingHours: "Mo-Th 09:00-18:00, Su 09:00-18:00",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="relative min-h-screen bg-slate-50/50 pt-28 pb-24 overflow-x-clip w-full max-w-full">
        {/* Ambient background glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute top-24 start-1/4 w-96 h-96 bg-[#18B7E0]/10 rounded-full blur-3xl" />
          <div className="absolute top-48 end-1/4 w-96 h-96 bg-[#0A4C95]/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#0077C8]/20 shadow-sm text-xs font-bold text-[#0A4C95] mb-6">
              <MessageSquare className="w-4 h-4 text-[#18B7E0]" />
              <span>
                {isAr ? "تواصل مباشر وبناء شراكة" : "Direct Partnership Communication"}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#071A36] leading-[1.3] tracking-normal mb-6">
              {isAr ? (
                <>
                  جاهزون لدفع علامتك نحو{" "}
                  <span className="brand-gradient-text">الريادة الرقمية</span>
                </>
              ) : (
                <>
                  Ready To Elevate Your Brand to{" "}
                  <span className="brand-gradient-text">Market Leadership</span>
                </>
              )}
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed">
              {isAr
                ? "سواء كنت تريد إطلاق حملة تسويقية جديدة، تصوير منتجاتك بطريقة سينمائية، أو برمجة منصة ويب متطورة، فريقنا متواجد للإجابة عن كافة استفساراتك."
                : "Whether you need to scale high-ROI ads, produce cinema-grade visual commercials, or architect ultra-fast web platforms, our specialists are ready to collaborate."}
            </p>
          </div>

          {/* Main Grid: Contact Channels + Interactive Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column: Direct Contact Info Cards */}
            <div className="lg:col-span-5 space-y-6">
              {/* Phone & WhatsApp Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:border-[#18B7E0]/40 transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#0077C8]/10 text-[#0077C8] flex items-center justify-center shrink-0">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#071A36] text-base">
                      {isAr ? "الهاتف والواتساب المباشر" : "Direct Phone & WhatsApp"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {isAr ? "رد سريع خلال ساعات العمل" : "Fast response during office hours"}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 mt-4">
                  <a
                    href={`tel:${contactInfo.phone}`}
                    className="flex-1 py-3 px-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#0A4C95] hover:bg-[#0A4C95] hover:text-white transition-all text-center"
                  >
                    {contactInfo.phoneDisplay}
                  </a>
                  <a
                    href={`https://wa.me/${contactInfo.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white transition-all text-center shrink-0"
                  >
                    WhatsApp Chat
                  </a>
                </div>
              </div>

              {/* Email Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:border-[#18B7E0]/40 transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#18B7E0]/10 text-[#0077C8] flex items-center justify-center shrink-0">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#071A36] text-base">
                      {isAr ? "البريد الإلكتروني الرسمي" : "Official Inquiries"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {isAr ? "للعروض والشراكات الرسمية" : "For RFPs and corporate partnerships"}
                    </p>
                  </div>
                </div>
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="block py-3 px-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#0A4C95] hover:bg-[#0A4C95] hover:text-white transition-all text-center"
                >
                  {contactInfo.email}
                </a>
              </div>

              {/* Locations Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:border-[#18B7E0]/40 transition-all">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#0A4C95]/10 text-[#0A4C95] flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#071A36] text-base">
                      {isAr ? "مقرات الوكالة" : "Agency Office Locations"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {isAr ? "نرحب بزيارتكم بالتنسيق المسبق" : "Visits by prior appointment"}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {contactInfo.locations.map((loc, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70"
                    >
                      <h4 className="font-bold text-xs text-[#071A36] mb-1">
                        {loc.city}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {loc.address}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                  <Clock className="w-4 h-4 text-[#0077C8]" />
                  <span>{contactInfo.hours}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7">
              <ContactForm locale={locale} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
