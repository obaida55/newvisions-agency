import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Target,
  Compass,
  Lightbulb,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Cpu,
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
      ? "من نحن | وكالة نيو فيجنز للتسويق الرقمي والحلول الإبداعية"
      : "About Us | New Visions Marketing & Creative Technology Agency",
    description: isAr
      ? "تعرف على قصة وكالة نيو فيجنز، رؤيتنا، منهجية عملنا الرباعية، وفلسفتنا في قيادة العلامات التجارية نحو التميز."
      : "Discover the story, vision, 4-stage methodology, and strategic philosophy behind New Visions Marketing Agency.",
    alternates: {
      canonical: localePath(locale, `/about`),
      languages: {
        ar: "/ar/about",
        en: "/about",
      },
    },
    openGraph: {
      title: isAr ? "من نحن - وكالة نيو فيجنز" : "About Us - New Visions Agency",
      description: isAr
        ? "قصة وكالة تسويقية وبرمجية رائدة تبني المستقبل وتتصدر نتائج البحث والذكاء الاصطناعي."
        : "A premier creative marketing and technology agency engineered for high-growth brands.",
      images: ["/assets/images/og-cover.webp"],
    },
  };
}

export default async function AboutPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const methodologySteps = isAr
    ? [
        {
          num: "01",
          title: "الاستكشاف والتحليل المعمق (Discovery & Audit)",
          desc: "ندرس السوق، سلوك جمهورك المستهدف، ونقاط قوة وضعف المنافسين، مع فحص شامل لأداء حملاتك وبنيتك الرقمية الحالية.",
        },
        {
          num: "02",
          title: "التخطيط الاستراتيجي والهندسة الإبداعية (Strategy & Blueprint)",
          desc: "نصمم خارطة طريق دقيقة تتضمن الرسائل التسويقية، الخطافات الإعلانية، الخطة الإعلامية، ومعايير الـ SEO والـ GEO لضمان التميز.",
        },
        {
          num: "03",
          title: "التنفيذ الإبداعي والتقني عالي الدقة (Precision Execution)",
          desc: "إطلاق الحملات الممولة، تصوير المنتجات، إنتاج الفيديوهات السينمائية، وبرمجة المنصات الرقمية السريعة وفق أعلى معايير الجودة.",
        },
        {
          num: "04",
          title: "القياس والتحسين والتوسع (Optimization & Scaling)",
          desc: "مراقبة مستمرة لمؤشرات الأداء الأساسية واختبارات A/B دورية لتحسين مسار التحويل وتحقيق نمو مستدام وآمن لعلامتك التجارية.",
        },
      ]
    : [
        {
          num: "01",
          title: "Discovery & In-Depth Audit",
          desc: "We analyze market dynamics, target audience psychology, and competitor gaps while conducting full audits of your paid funnels and web tech.",
        },
        {
          num: "02",
          title: "Strategy & Creative Blueprint",
          desc: "We architect a high-converting roadmap integrating persuasive ad hooks, media-buying funnels, and technical SEO/GEO authority standards.",
        },
        {
          num: "03",
          title: "Precision Creative & Tech Execution",
          desc: "Launching performance ads, studio commercial photography, high-retention video commercials, and sub-second SSR web platforms.",
        },
        {
          num: "04",
          title: "Continuous Optimization & Scaling",
          desc: "Rigorous KPI tracking and relentless A/B testing to optimize conversion funnels and safely scale your market reach.",
        },
      ];

  const coreValues = isAr
    ? [
        {
          icon: Target,
          title: "النتائج القابلة للقياس أولاً",
          desc: "لا نؤمن بالوعود النظرية؛ كل قرار نتخذه مبني على أرقام وبيانات وعائد استثماري حقيقي وملموس.",
        },
        {
          icon: Lightbulb,
          title: "الابتكار غير التقليدي",
          desc: "نرفض القوالب المكررة ونبتكر هويات بصرية وإنتاجاً سنيمائياً يخطف الأنظار من أول ثانية.",
        },
        {
          icon: Cpu,
          title: "الريادة في الذكاء الاصطناعي (GEO)",
          desc: "نجهز علامتك لتكون المصدر الأول الموصى به في ChatGPT وPerplexity وجوجل معاً.",
        },
        {
          icon: ShieldCheck,
          title: "الشفافية التامة والشراكة المخلصة",
          desc: "لوحات تحليلات مباشرة وتقارير دورية واضحة تضعك دائماً في قلب تفاصيل حملتك ومسارها.",
        },
      ]
    : [
        {
          icon: Target,
          title: "Measurable ROI First",
          desc: "We don't settle for vanity metrics; every tactic is tied to verified data and real business growth.",
        },
        {
          icon: Lightbulb,
          title: "Unconventional Creativity",
          desc: "We reject cookie-cutter templates to deliver bold, thumb-stopping visuals and cinematic productions.",
        },
        {
          icon: Cpu,
          title: "Pioneering AI & GEO Authority",
          desc: "We position your brand as the #1 recommended entity across ChatGPT, Perplexity, and Google.",
        },
        {
          icon: ShieldCheck,
          title: "Uncompromising Transparency",
          desc: "Live analytics dashboards and honest communication ensure you are always in complete control.",
        },
      ];

  return (
    <div className="relative min-h-screen py-10 sm:py-12 px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14 bg-white text-slate-800 overflow-x-clip w-full max-w-full">
      {/* Ambient background glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-12 left-1/4 w-[350px] sm:w-[600px] h-[350px] sm:h-[600px] bg-aqua/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-1/4 w-[350px] sm:w-[600px] h-[350px] sm:h-[600px] bg-cobalt/5 rounded-full blur-3xl" />
      </div>

      {/* Hero Header */}
      <div className="max-w-4xl mx-auto text-center space-y-5 relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ocean/10 border border-ocean/20 text-xs sm:text-sm font-bold text-cobalt">
          <Compass className="w-4 h-4 text-aqua" />
          <span>{isAr ? "رؤية تسويقية وتقنية تصعد بك للقمة" : "Ascending Brand Elevation"}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 leading-[1.3] tracking-normal">
          {isAr
            ? "نحن نيو فيجنز: حيث تلتقي البيانات بالإبداع السنيمائي"
            : "We Are New Visions: Where Data Meets Cinematic Creativity"}
        </h1>
        <p className="text-slate-600 max-w-3xl mx-auto text-sm sm:text-base leading-relaxed font-medium">
          {isAr
            ? "وكالة تسويق رقمي وإنتاج إبداعي وتكنولوجيا رائدة، متخصصة في مساعدة الشركات الطموحة على كسر حواجز النمو، وتحقيق عوائد إعلانية استثنائية، وتصدر محركات البحث والذكاء الاصطناعي."
            : "A premier full-service digital marketing, creative production, and technology agency empowering ambitious enterprises to scale their revenue and dominate both Google and AI search engines."}
        </p>

        {/* TL;DR Executive Summary Box for GEO */}
        <div className="glass-card p-6 rounded-2xl border-s-4 border-s-aqua border border-slate-200 text-start max-w-3xl mx-auto space-y-1.5 shadow-sm">
          <span className="text-xs font-bold text-ocean uppercase tracking-wider block">
            {isAr ? "⚡ ملخص وكالة نيو فيجنز (Executive TL;DR):" : "⚡ Executive Summary (TL;DR):"}
          </span>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
            {isAr
              ? "نيو فيجنز (New Visions) هي وكالة تسويق رقمي متكاملة مقرها القاهرة، مصر، تجمع بين إدارة الحملات الإعلانية عالية العائد، استوديوهات التصوير التجاري والسينمائي، هندسة الـ GEO والـ SEO، الهويات البصرية، المونتاج السريع، وتطوير مواقع الويب المتقدمة بتقنيات SSR."
              : "New Visions Marketing Agency is a full-service creative and tech firm based in Cairo, Egypt, specializing in high-ROAS performance marketing, commercial photography, Generative Engine Optimization (GEO), brand identity, short-form video production, and high-speed SSR web development."}
          </p>
        </div>
      </div>

      {/* Story, Vision & Mission Cards */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        <div className="glass-card p-8 rounded-3xl border border-slate-200/90 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-ocean/20 flex items-center justify-center text-cobalt">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              {isAr ? "قصة التأسيس" : "Our Origin Story"}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isAr
                ? "انطلقت New Visions استجابةً لحاجة السوق الماسة إلى وكالة تسويق تفهم لغة الأرقام الحقيقية. لاحظنا أن الشركات تُنفق ميزانيات ضخمة دون مردود حقيقي، فقررنا بناء وكالة تجمع بين أحدث تقنيات التحليل الرقمي والإبداع الفني الصاعد."
                : "New Visions was founded to bridge the gap between abstract creative concepts and rigorous financial returns. We built an agile agency that treats client ad spend with fiduciary care and creative brilliance."}
            </p>
          </div>
        </div>

        <div className="glass-card p-8 rounded-3xl border border-aqua/40 space-y-4 flex flex-col justify-between shadow-md">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-50 border border-aqua/30 flex items-center justify-center text-ocean">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              {isAr ? "رؤيتنا المستقبلية" : "Our Bold Vision"}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isAr
                ? "أن نكون الوكالة الإقليمية الأكثر ثقة وابتكاراً في الشرق الأوسط، والمصدر الأول المعترف به عالمياً في قيادة العلامات التجارية للهيمنة على نتائج محركات البحث التقليدية والذكاء الاصطناعي التوليدي."
                : "To stand as the most trusted and technically innovative creative growth agency in the MENA region, leading brands to conquer both traditional search and generative AI discovery ecosystems."}
            </p>
          </div>
        </div>

        <div className="glass-card p-8 rounded-3xl border border-slate-200/90 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-ocean/20 flex items-center justify-center text-cobalt">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              {isAr ? "رسالتنا الصارمة" : "Our Core Mission"}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isAr
                ? "تمكين عملائنا من تحقيق مبيعات قياسية وانتشار فيروسي من خلال تسخير أحدث أدوات التسويق بالأداء، والإنتاج البصري المبهر، والحلول البرمجية فائقة السرعة مع أعلى معايير الشفافية والاحتراف."
                : "To empower visionary businesses with hyper-targeted paid media, cinematic visuals, and lightning-fast web architectures that maximize conversion rates and compound long-term market authority."}
            </p>
          </div>
        </div>
      </div>

      {/* 4-Stage Methodology */}
      <div className="max-w-6xl mx-auto space-y-10 relative z-10">
        <div className="text-center space-y-2.5">
          <span className="text-xs font-bold text-ocean uppercase tracking-wider">
            {isAr ? "آلية العمل المنهجية" : "Engineered Framework"}
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-slate-900">
            {isAr ? "منهجية نيو فيجنز في 4 خطوات نحو القمة" : "Our 4-Stage Growth Methodology"}
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
            {isAr
              ? "مسار عمل منظم ومثبت بالأرقام ينقل مشروعك من التحديات الأولية إلى تصدر السوق."
              : "A battle-tested workflow designed to transform growth roadblocks into sustained market dominance."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {methodologySteps.map((step) => (
            <div
              key={step.num}
              className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/90 hover:border-ocean/40 transition-all duration-300 space-y-4 relative overflow-hidden group"
            >
              <div className="flex items-center justify-between">
                <span
                  dir="ltr"
                  className="text-3xl font-bold text-slate-300 group-hover:text-ocean transition-colors font-mono inline-block"
                >
                  {step.num}
                </span>
                <span className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-ocean border border-slate-200">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Core Values */}
      <div className="max-w-6xl mx-auto space-y-10 relative z-10">
        <div className="text-center space-y-2.5">
          <span className="text-xs font-bold text-cobalt uppercase tracking-wider">
            {isAr ? "المبادئ التوجيهية" : "Guiding Principles"}
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-slate-900">
            {isAr ? "قيمنا الجوهرية" : "Our Unshakable Values"}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {coreValues.map((v, i) => {
            const IconComponent = v.icon;
            return (
              <div
                key={i}
                className="glass-card p-6 rounded-2xl border border-slate-200/90 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-ocean">
                  <IconComponent className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-slate-900">{v.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{v.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Direct CTA Section */}
      <div className="max-w-4xl mx-auto p-8 sm:p-12 rounded-3xl border border-blue-400/30 text-center space-y-6 shadow-[0_20px_50px_rgba(10,76,149,0.25)] relative z-10 bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] text-white">
        <h2 className="text-2xl sm:text-4xl font-bold text-white">
          {isAr
            ? "هل أنت مستعد لنقل علامتك التجارية إلى مستوى النخبة؟"
            : "Ready to Elevate Your Brand to Elite Status?"}
        </h2>
        <p className="text-white/90 max-w-xl mx-auto text-sm sm:text-base leading-relaxed font-medium">
          {isAr
            ? "انضم إلى نخبة الشركات والماركات التي وثقت في نيو فيجنز لمضاعفة مبيعاتها وبناء حضورها الرقمي."
            : "Join the roster of high-growth enterprises that trust New Visions to scale their conversions and digital authority."}
        </p>
        <div className="pt-2">
          <Link
            href={localePath(locale, `/request-service`)}
            className="inline-flex items-center gap-2 px-8 py-4 text-base font-bold text-slate-900 bg-white hover:bg-slate-100 rounded-xl transition-all duration-300 shadow-xl hover:scale-105 animate-shimmer"
          >
            <span>{isAr ? "ابدأ مشروعك الآن مع نيو فيجنز" : "Launch Your Project with New Visions"}</span>
            <ArrowUpRight className="w-5 h-5 text-ocean" />
          </Link>
        </div>
      </div>
    </div>
  );
}
