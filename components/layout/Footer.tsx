import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin, Clock, ArrowUpRight } from "lucide-react";
import { Locale, getDictionary, localePath } from "@/lib/dictionary";

interface FooterSettings {
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  address_ar?: string | null;
  address_en?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  tiktokUrl?: string | null;
  linkedinUrl?: string | null;
  twitterUrl?: string | null;
}

interface FooterProps {
  locale: Locale;
  settings?: FooterSettings | null;
}

export default function Footer({ locale, settings }: FooterProps) {
  const dict = getDictionary(locale);

  const phone = settings?.phone || "01111072479";
  const whatsappClean = (settings?.whatsapp || "201111072479").replace(/[^0-9]/g, "");
  const email = settings?.email || "info@newvisions-agency.com";
  const address =
    locale === "ar"
      ? settings?.address_ar || "شارع التسعين، التجمع الخامس، القاهرة الجديدة، مصر"
      : settings?.address_en || "90th St, New Cairo, Cairo, Egypt";

  const facebookUrl = settings?.facebookUrl?.trim() || "";
  const instagramUrl = settings?.instagramUrl?.trim() || "";
  const tiktokUrl = settings?.tiktokUrl?.trim() || "";
  const linkedinUrl = settings?.linkedinUrl?.trim() || "";
  const twitterUrl = settings?.twitterUrl?.trim() || "";

  const quickLinks = [
    { href: localePath(locale), label: dict.nav.home },
    { href: localePath(locale, "/about"), label: dict.nav.about },
    { href: localePath(locale, "/services"), label: dict.nav.services },
    { href: localePath(locale, "/clients"), label: dict.nav.clients },
    { href: localePath(locale, "/articles"), label: dict.nav.articles },
    { href: localePath(locale, "/request-service"), label: dict.nav.requestService },
    { href: localePath(locale, "/contact"), label: dict.nav.contact },
  ];

  const serviceLinks = [
    {
      href: localePath(locale, "/services/marketing"),
      label: locale === "ar" ? "التسويق الرقمي والأداء" : "Performance Marketing",
    },
    {
      href: localePath(locale, "/services/photography"),
      label: locale === "ar" ? "التصوير الفوتوغرافي والتجاري" : "Commercial Photography",
    },
    {
      href: localePath(locale, "/services/seo-geo"),
      label: locale === "ar" ? "تحسين الـ SEO ومحركات الذكاء (GEO)" : "SEO & GEO AI Optimization",
    },
    {
      href: localePath(locale, "/services/graphic-design"),
      label: locale === "ar" ? "التصميم الجرافيكي والهوية البصرية" : "Brand Identity & Design",
    },
    {
      href: localePath(locale, "/services/video-editing"),
      label: locale === "ar" ? "المونتاج وصناعة الفيديو والأنيميشن" : "Video Editing & 3D Motion",
    },
    {
      href: localePath(locale, "/services/web-development"),
      label: locale === "ar" ? "تطوير وتصميم المواقع والتطبيقات" : "High-Speed Web Development",
    },
  ];

  return (
    <footer className="relative bg-[#F8FAFC] text-slate-600 pt-12 pb-24 sm:pb-10 border-t border-slate-200 overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-aqua/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-cobalt/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pb-12 border-b border-slate-200">
          {/* Brand Col */}
          <div className="space-y-4">
            <Link href={localePath(locale)} className="flex items-center gap-3 group">
              <div className="relative w-12 h-12 flex-shrink-0">
                <Image
                  src="/assets/images/logo-transparent.webp"
                  alt="New Visions Logo"
                  fill
                  sizes="48px"
                  className="object-contain filter drop-shadow-[0_2px_8px_rgba(10,76,149,0.12)]"
                />
              </div>
              <div>
                <span className="text-xl font-bold text-slate-900 font-jakarta flex items-center gap-1.5">
                  New Visions
                  <span className="w-1.5 h-1.5 rounded-full bg-aqua" />
                </span>
                <span className="text-xs text-cobalt tracking-wider uppercase block font-bold">
                  Marketing Agency
                </span>
              </div>
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed">
              {dict.footer.tagline}
            </p>

            {/* Social Media Links */}
            <div className="pt-2">
              <span className="text-xs font-bold text-slate-700 block mb-3 uppercase tracking-wider">
                {locale === "ar" ? "تابعنا على منصاتنا" : "Connect With Us"}
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Facebook */}
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-[#1877F2] hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2] flex items-center justify-center transition-all duration-200 shadow-sm hover:scale-105"
                    title="Facebook"
                    aria-label="Facebook"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </a>
                )}

                {/* Instagram */}
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-[#E4405F] hover:bg-gradient-to-tr hover:from-[#f09433] hover:via-[#dc2743] hover:to-[#bc1888] hover:text-white hover:border-transparent flex items-center justify-center transition-all duration-200 shadow-sm hover:scale-105"
                    title="Instagram"
                    aria-label="Instagram"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </a>
                )}

                {/* TikTok */}
                {tiktokUrl && (
                  <a
                    href={tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-900 hover:bg-black hover:text-white hover:border-black flex items-center justify-center transition-all duration-200 shadow-sm hover:scale-105"
                    title="TikTok"
                    aria-label="TikTok"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
                    </svg>
                  </a>
                )}

                {/* LinkedIn */}
                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2] flex items-center justify-center transition-all duration-200 shadow-sm hover:scale-105"
                    title="LinkedIn"
                    aria-label="LinkedIn"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </a>
                )}

                {/* X / Twitter */}
                {twitterUrl && (
                  <a
                    href={twitterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-900 hover:bg-black hover:text-white hover:border-black flex items-center justify-center transition-all duration-200 shadow-sm hover:scale-105"
                    title="X"
                    aria-label="X"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                )}

                {/* WhatsApp */}
                {whatsappClean && (
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-[#25D366] hover:bg-[#25D366] hover:text-white hover:border-[#25D366] flex items-center justify-center transition-all duration-200 shadow-sm hover:scale-105"
                    title="WhatsApp"
                    aria-label="WhatsApp"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-aqua" />
              {dict.footer.quickLinks}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-cobalt transition-colors flex items-center gap-1.5 group font-medium"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-cobalt transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Core Services Links */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-ocean" />
              {dict.footer.ourServices}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {serviceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-cobalt transition-colors flex items-center gap-1.5 group font-medium"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-aqua transition-colors" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cobalt" />
              {dict.footer.contactInfo}
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-ocean mt-0.5 flex-shrink-0" />
                <a
                  href={`tel:${phone}`}
                  dir="ltr"
                  className="text-slate-800 font-mono font-medium hover:text-ocean transition-colors"
                >
                  {phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-ocean mt-0.5 flex-shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="text-slate-800 font-medium hover:text-ocean transition-colors"
                >
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-ocean mt-0.5 flex-shrink-0" />
                <span className="text-slate-700">{address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-ocean mt-0.5 flex-shrink-0" />
                <span className="text-slate-500 text-xs">
                  {dict.footer.workingHours}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Attribution */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>{dict.footer.allRightsReserved}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href={localePath(locale, "/privacy-policy")} className="hover:text-slate-800 transition-colors font-medium">
              {locale === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}
            </Link>
            <span className="text-slate-300">•</span>
            <Link href={localePath(locale, "/terms")} className="hover:text-slate-800 transition-colors font-medium">
              {locale === "ar" ? "الشروط والأحكام" : "Terms of Service"}
            </Link>
            <span className="text-slate-300">•</span>
            <Link href={localePath(locale, "/about")} className="hover:text-slate-800 transition-colors">
              {locale === "ar" ? "من نحن" : "About"}
            </Link>
            <span className="text-slate-300">•</span>
            <Link href={localePath(locale, "/contact")} className="hover:text-slate-800 transition-colors">
              {locale === "ar" ? "اتصل بنا" : "Contact"}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
