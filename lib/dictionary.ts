export type Locale = "ar" | "en";

export const dictionaries = {
  ar: {
    nav: {
      home: "الرئيسية",
      about: "من نحن",
      services: "خدماتنا",
      projects: "مشاريعنا",
      clients: "عملائنا",
      articles: "المقالات",
      contact: "تواصل معنا",
      requestService: "اطلب خدمتك",
      langSwitch: "English",
      langSwitchCode: "en",
      menuOpen: "فتح القائمة",
      menuClose: "إغلاق القائمة",
    },
    footer: {
      agencyName: "نيو فيجنز",
      tagline: "وكالة رائدة في التسويق الرقمي والإنتاج الإبداعي وحلول الذكاء الاصطناعي وهندسة البرمجيات الفائقة.",
      quickLinks: "روابط سريعة",
      ourServices: "خدماتنا الأساسية",
      contactInfo: "معلومات التواصل",
      allRightsReserved: "جميع الحقوق محفوظة لوكالة نيو فيجنز للتسويق © 2026",
      phone: "الهاتف",
      email: "البريد الإلكتروني",
      address: "العنوان",
      workingHours: "أوقات العمل: من الأحد إلى الخميس (9:00 ص - 6:00 م)",
    },
    common: {
      readMore: "اقرأ المزيد",
      viewProject: "معاينة المشروع",
      exploreServices: "استكشف خدماتنا",
      getStarted: "ابدأ رحلتك معنا",
      talkToExpert: "تحدث مع خبير",
      tldrTitle: "ملخص تنفيذي سريع (TL;DR)",
      faqTitle: "الأسئلة الشائعة",
      clientResults: "النتائج المحققة",
      theChallenge: "التحدي",
      theSolution: "الحل الإبداعي",
    },
  },
  en: {
    nav: {
      home: "Home",
      about: "About Us",
      services: "Our Services",
      projects: "Our Projects",
      clients: "Our Clients",
      articles: "Articles",
      contact: "Contact Us",
      requestService: "Request a Service",
      langSwitch: "عربي",
      langSwitchCode: "ar",
      menuOpen: "Open Menu",
      menuClose: "Close Menu",
    },
    footer: {
      agencyName: "New Visions",
      tagline: "A premier digital marketing, creative production, AI solutions, and high-performance software engineering agency.",
      quickLinks: "Quick Links",
      ourServices: "Core Services",
      contactInfo: "Get in Touch",
      allRightsReserved: "All Rights Reserved to New Visions Marketing Agency © 2026",
      phone: "Phone",
      email: "Email",
      address: "Address",
      workingHours: "Working Hours: Sunday – Thursday (9:00 AM – 6:00 PM)",
    },
    common: {
      readMore: "Read More",
      viewProject: "View Project",
      exploreServices: "Explore Services",
      getStarted: "Start Your Journey",
      talkToExpert: "Talk to an Expert",
      tldrTitle: "Executive Summary (TL;DR)",
      faqTitle: "Frequently Asked Questions",
      clientResults: "Delivered Results",
      theChallenge: "The Challenge",
      theSolution: "Creative Solution",
    },
  },
};

export const defaultLocale: Locale = "en";

export function localePath(locale: Locale, path = ""): string {
  const cleanPath = path.startsWith("/") ? path : path ? `/${path}` : "";
  if (locale === defaultLocale) {
    return cleanPath || "/";
  }
  return `/${locale}${cleanPath}`;
}

export function getDictionary(locale?: Locale) {
  if (locale && dictionaries[locale]) {
    return dictionaries[locale];
  }
  return dictionaries.en;
}

