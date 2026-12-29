import type { Metadata } from "next";
import Script from "next/script";
import { Cairo, Plus_Jakarta_Sans } from "next/font/google";
import "@/app/globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingContactButtons from "@/components/ui/FloatingContactButtons";
import JsonLd from "@/components/seo/JsonLd";
import { Locale, localePath } from "@/lib/dictionary";
import { prisma } from "@/lib/prisma";
import { BRAND_NAME_FULL_EN, BRAND_NAME_FULL_AR, DEFAULT_SITE_SETTINGS, SITE_URL } from "@/lib/brand";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://newvisions-agency.com"),
  title: "New Visions | Marketing & Creative Agency",
  description:
    "Next-generation marketing, creative production, SEO & GEO, and high-performance web development.",
  icons: {
    icon: "/assets/images/logo-transparent.webp",
  },
};

export const revalidate = 3600;

export async function generateStaticParams() {
  return [{ locale: "ar" }, { locale: "en" }];
}

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const isArabic = locale === "ar";

  let settings: any = null;
  let services: Array<{
    slug: string;
    title_ar: string;
    title_en: string;
    shortDesc_ar: string;
    shortDesc_en: string;
  }> = [];

  try {
    [settings, services] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: 1 } }),
      prisma.service.findMany({
        where: { isPublished: true },
        orderBy: { displayOrder: "asc" },
        select: {
          slug: true,
          title_ar: true,
          title_en: true,
          shortDesc_ar: true,
          shortDesc_en: true,
        },
      }),
    ]);
  } catch (err) {
    console.warn("[Layout DB Fallback]:", err);
    settings = DEFAULT_SITE_SETTINGS;
  }

  const baseUrl = SITE_URL;
  const agencyName = isArabic
    ? settings?.agencyName_ar || BRAND_NAME_FULL_AR
    : settings?.agencyName_en || BRAND_NAME_FULL_EN;

  const description = isArabic
    ? settings?.metaDescDefault_ar || DEFAULT_SITE_SETTINGS.metaDescDefault_ar
    : settings?.metaDescDefault_en || DEFAULT_SITE_SETTINGS.metaDescDefault_en;

  const sameAs = [
    settings?.facebookUrl,
    settings?.instagramUrl,
    settings?.linkedinUrl,
    settings?.twitterUrl,
  ].filter(Boolean) as string[];

  const globalSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "MarketingAgency", "LocalBusiness"],
        "@id": `${baseUrl}/#organization`,
        name: "New Visions Marketing Agency",
        alternateName: "وكالة نيو فيجنز للتسويق والحلول الرقمية",
        url: baseUrl,
        logo: {
          "@type": "ImageObject",
          url: `${baseUrl}/assets/images/logo-transparent.webp`,
          caption: "New Visions Marketing Agency Logo",
        },
        image: `${baseUrl}/assets/images/logo-transparent.webp`,
        description,
        telephone: settings?.phone || "01111072479",
        email: settings?.email || "info@newvisions-agency.com",
        address: {
          "@type": "PostalAddress",
          streetAddress: "North 90th Street, 5th Settlement",
          addressLocality: "New Cairo",
          addressRegion: "Cairo",
          addressCountry: "EG",
        },
        sameAs: sameAs.length > 0 ? sameAs : undefined,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "New Visions Core Marketing & Tech Services",
          itemListElement: services.map((s) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: isArabic ? s.title_ar : s.title_en,
              description: isArabic ? s.shortDesc_ar : s.shortDesc_en,
              url: `${baseUrl}${localePath(locale, `/services/${s.slug}`)}`,
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: agencyName,
        description,
        publisher: {
          "@id": `${baseUrl}/#organization`,
        },
        inLanguage: ["ar", "en"],
        potentialAction: {
          "@type": "SearchAction",
          target: `${baseUrl}${localePath(locale, `/articles?search={search_term_string}`)}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html
      lang={locale}
      dir={isArabic ? "rtl" : "ltr"}
      className={`${cairo.variable} ${plusJakartaSans.variable} overflow-x-clip`}
    >
      <head>
        <Script id="gtm-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        <Script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-MJ5LW86V"
          strategy="afterInteractive"
        />
        <Script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-PFNTGBJ3"
          strategy="afterInteractive"
        />
      </head>
      <body
        className={`min-h-screen w-full max-w-full overflow-x-clip bg-[#FFFFFF] text-slate-800 flex flex-col selection:bg-aqua selection:text-white ${
          isArabic ? "font-cairo" : "font-jakarta"
        }`}
      >
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-MJ5LW86V"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PFNTGBJ3"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <JsonLd data={globalSchema} />
        <Navbar locale={locale} />
        <main className="flex-1 w-full max-w-full overflow-x-clip">{children}</main>
        <Footer locale={locale} settings={settings} />
        <FloatingContactButtons locale={locale} settings={settings} />
      </body>
    </html>
  );
}
