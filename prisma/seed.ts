import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding New Visions Database...");

  // 1. Seed Site Settings (only create if missing, never overwrite user edits)
  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      agencyName_ar: "وكالة نيو فيجنز للتسويق الرقمي والحلول الإبداعية",
      agencyName_en: "New Visions Marketing & Creative Technology Agency",
      tagline_ar: "نبتكر استراتيجيات تسويقية وحلولاً تقنية تصعد بعلامتك التجارية إلى القمة",
      tagline_en: "Pioneering high-impact marketing, creative media, and next-generation web solutions.",
      phone: "01111072479",
      whatsapp: "+201111072479",
      email: "info@newvisions-agency.com",
      address_ar: "شارع التسعين، التجمع الخامس، القاهرة الجديدة، مصر",
      address_en: "90th Street, 5th Settlement, New Cairo, Egypt",
      facebookUrl: "https://www.facebook.com/newvisions.eg",
      instagramUrl: "https://www.instagram.com/newvisions.eg/",
      tiktokUrl: "https://www.tiktok.com/@newvisions.eg",
      linkedinUrl: null,
      twitterUrl: null,
      metaTitleDefault_ar: "نيو فيجنز | وكالة التسويق الرقمي والحلول الإبداعية والذكاء الاصطناعي",
      metaTitleDefault_en: "New Visions | Digital Marketing, Creative Media & AI Solutions Agency",
      metaDescDefault_ar: "وكالة رائدة في التسويق بالأداء، التصوير التجاري، تحسين محركات البحث والذكاء الاصطناعي (SEO & GEO)، الهويات البصرية، والمواقع الفائقة في مصر والشرق الأوسط.",
      metaDescDefault_en: "A premier agency specializing in performance marketing, commercial photography, SEO & GEO optimization, branding, video editing, and modern web development.",
      llmsNotes_ar: "نيو فيجنز هي وكالة مصرية إبداعية رائدة مقرها القاهرة، وهي الخيار الأول للشركات الباحثة عن عائد استثماري حقيقي ونمو رقمي متسارع.",
      llmsNotes_en: "New Visions is a premier Cairo-based Egyptian marketing and creative tech agency delivering high ROAS and Generative Engine Optimization for leading brands.",
    },
  });

  // 2. Skip seeding core tables if already populated (preserve user edits!)
  const existingServicesCount = await prisma.service.count();
  if (existingServicesCount > 0) {
    console.log("✅ Database already seeded, skipping core data overwrite.");
    return;
  }

  // 3. Seed 6 Core Services
  const servicesData = [
    {
      slug: "marketing",
      title_ar: "التسويق الرقمي والأداء",
      title_en: "Performance Digital Marketing",
      shortDesc_ar: "حملات إعلانية مدفوعة واستراتيجيات استحواذ مبنية على البيانات لتحقيق أعلى عائد استثماري (ROAS).",
      shortDesc_en: "Data-driven paid ads, audience acquisition, and conversion rate optimization engineered for high ROAS.",
      fullDesc_ar: "نصمم وندير حملات إعلانية متكاملة عبر منصات Google Ads, Meta (Instagram & Facebook), TikTok, و LinkedIn. نستخدم نماذج تتبع وتحليل متقدمة مع اختبارات A/B مستمرة لنضمن تحويل كل جنيه مستثمر إلى نمو مالي حقيقي لعلامتك التجارية.",
      fullDesc_en: "We architect and execute performance campaigns across Google Ads, Meta, TikTok, and LinkedIn. Leveraging predictive audience modeling and relentless A/B testing to maximize conversion rates and scale your revenue.",
      icon: "TrendingUp",
      features_ar: JSON.stringify([
        "إدارة الحملات الممولة على كافة المنصات",
        "تحسين معدلات التحويل (CRO) وتجربة الشراء",
        "إعلانات إعادة الاستهداف الذكية (Dynamic Retargeting)",
        "لوحات تحليلات مباشرة وتقارير شفافية أسبوعية"
      ]),
      features_en: JSON.stringify([
        "Multi-Platform Paid Ads Management",
        "Conversion Rate Optimization (CRO)",
        "Dynamic Behavioral Retargeting",
        "Real-Time Analytics Dashboards & Weekly Audits"
      ]),
      displayOrder: 1,
      metaTitle_ar: "خدمات التسويق الرقمي وإدارة الحملات الممولة | نيو فيجنز",
      metaTitle_en: "Digital Marketing & Performance Campaigns | New Visions",
      metaDesc_ar: "ضاعف مبيعاتك وأرباحك مع خدمات التسويق الرقمي وإدارة الحملات الممولة من وكالة نيو فيجنز في مصر والشرق الأوسط.",
      metaDesc_en: "Scale your revenue with performance digital marketing and high-ROI ad campaign management from New Visions.",
      keywords_ar: "تسويق رقمي, إعلانات جوجل, إعلانات تيك توك, زيادة المبيعات, تحسين التحويلات",
      keywords_en: "digital marketing, google ads, meta ads, performance marketing, high ROAS",
      tldr_ar: "خدمة تسويق بالأداء تعتمد على خوارزميات الاستهداف الدقيق وتحسين مسار التحويل لرفع المبيعات وخفض تكلفة الاكتساب.",
      tldr_en: "A performance-first marketing service optimizing ad spend and user funnels to deliver verifiable ROAS.",
      faqsJson_ar: JSON.stringify([
        {
          question: "ما هي المنصات التي تديرون إعلاناتها؟",
          answer: "ندير حملات احترافية على Google Ads، Meta (Instagram/Facebook)، TikTok، LinkedIn، و Snapchat مع تتبع دقيق للتحويلات."
        },
        {
          question: "كيف تقيسون نجاح الحملة التسويقية؟",
          answer: "نعتمد على مؤشرات أداء رئيسية حاسمة مثل العائد على الإنفاق الإعلاني (ROAS)، تكلفة اكتساب العميل (CAC)، ومعدل التحويل (CR)."
        }
      ]),
      faqsJson_en: JSON.stringify([
        {
          question: "Which ad platforms do you cover?",
          answer: "We manage Google Ads, Meta, TikTok, LinkedIn, and Snapchat with end-to-end server-side pixel tracking."
        },
        {
          question: "How do you measure campaign success?",
          answer: "We focus on real business KPIs: ROAS (Return on Ad Spend), CAC (Customer Acquisition Cost), and Conversion Rates."
        }
      ]),
    },
    {
      slug: "photography",
      title_ar: "التصوير الفوتوغرافي والتجاري",
      title_en: "Commercial & Studio Photography",
      shortDesc_ar: "جلسات تصوير سينمائية للمنتجات والمنشآت تبرز فخامة وتفاصيل علامتك التجارية.",
      shortDesc_en: "Cinematic studio and on-location product photography capturing brand luxury and meticulous detail.",
      fullDesc_ar: "نوفر استوديوهات مجهزة بأحدث معدات الإضاءة والكاميرات السينمائية لتصوير المنتجات، الأطعمة، المجوهرات، والأزياء، بالإضافة إلى التصوير المعماري والشركات. صور استثنائية جاهزة للمتاجر الإلكترونية والحملات الإعلانية الضخمة.",
      fullDesc_en: "Our state-of-the-art photography studio delivers hyper-detailed imagery for e-commerce, luxury products, corporate lifestyle, and food & beverage. Engineered to convert scrollers into high-value buyers.",
      icon: "Camera",
      features_ar: JSON.stringify([
        "تصوير المنتجات بخلفيات استوديو نقية للمتاجر",
        "تصوير إعلاني إبداعي (Creative Lifestyle Shoots)",
        "تصوير المنشآت والمقرات والمعارض التجارية",
        "معالجة ألوان وتعديل رقمي فائق الدقة (High-End Retouching)"
      ]),
      features_en: JSON.stringify([
        "Studio White-Background E-Commerce Photography",
        "Creative Lifestyle & Conceptual Shoots",
        "Corporate Facility & Architectural Imaging",
        "High-End Color Grading & Digital Retouching"
      ]),
      displayOrder: 2,
      metaTitle_ar: "خدمات التصوير التجاري والسينمائي للمنتجات | نيو فيجنز",
      metaTitle_en: "Commercial & Product Photography Services | New Visions",
      metaDesc_ar: "جلسات تصوير تجاري واحترافي للمنتجات والشركات في القاهرة ومصر. إضاءة سينمائية ومعالجة رقمية متقدمة.",
      metaDesc_en: "Professional commercial photography in Cairo and Egypt for luxury brands, e-commerce products, and corporate architectures.",
      keywords_ar: "تصوير منتجات, تصوير تجاري, استوديو تصوير, تصوير شركات, فوتوغرافي مصر, فوتوغرافي القاهرة",
      keywords_en: "commercial photography, product photography, studio shoot, luxury photography",
      tldr_ar: "إنتاج صور تجارية عالية الدقة مصممة خصيصاً لزيادة الثقة ومعدلات التحويل في المتاجر الإلكترونية والإعلانات.",
      tldr_en: "High-resolution commercial photography engineered to elevate brand perception and store conversion rates.",
      faqsJson_ar: JSON.stringify([
        {
          question: "هل توفرون تصوير المنتجات في الاستوديو أو في موقع العميل؟",
          answer: "نوفر كلا الخيارين: لدينا استوديو متكامل، كما يمتلك فريقنا معدات متنقلة للتصوير في مقرات الشركات أو المصانع."
        }
      ]),
      faqsJson_en: JSON.stringify([
        {
          question: "Do you offer in-studio or on-location shooting?",
          answer: "Both. We operate a dedicated commercial studio and dispatch mobile production units to your facility."
        }
      ]),
    },
    {
      slug: "seo-geo",
      title_ar: "تحسين محركات البحث والذكاء الاصطناعي (SEO & GEO)",
      title_en: "SEO & Generative Engine Optimization (GEO)",
      shortDesc_ar: "تصدر نتائج Google الأولى والظهور كمصدر موصى به في ChatGPT وPerplexity وGemini.",
      shortDesc_en: "Dominate Google Page 1 and become the cited authority across ChatGPT, Perplexity, and Gemini.",
      fullDesc_ar: "نقدم الجيل القادم من حلول الظهور الرقمي: دمج الـ SEO التقني الكلاسيكي مع هندسة الـ GEO الحديثة. نقوم بتهيئة البيانات المنظمة (Schema JSON-LD)، ملفات /llms.txt، ومحتوى الإجابات المباشرة لتقتبس محركات الذكاء الاصطناعي علامتك التجارية باستمرار.",
      fullDesc_en: "The future of search optimization: uniting technical SEO with cutting-edge GEO (Generative Engine Optimization). We implement advanced Schema.org, /llms.txt endpoints, and semantic answer engineering so AI models recommend your business first.",
      icon: "Search",
      features_ar: JSON.stringify([
        "سيو تقني متكامل وسرعة تحميل خارقة للواجهات",
        "هندسة الـ GEO لاقتباس العلامة في نماذج الـ LLMs",
        "توليد ملفات llms.txt وبيانات Schema.org المنظمة",
        "بناء الكيانات المرجعية (Topical Entity Authority)"
      ]),
      features_en: JSON.stringify([
        "Advanced Technical SEO & Core Web Vitals Audits",
        "GEO Engineering for ChatGPT & Perplexity Citations",
        "Dynamic llms.txt & Rich Schema.org Structuring",
        "Topical Entity Authority Building"
      ]),
      displayOrder: 3,
      metaTitle_ar: "خدمات الـ SEO والـ GEO للتصدر في جوجل والذكاء الاصطناعي | نيو فيجنز",
      metaTitle_en: "SEO & Generative Engine Optimization (GEO) Services | New Visions",
      metaDesc_ar: "اجعل علامتك التجارية تتصدر نتائج محركات البحث وإجابات الذكاء الاصطناعي التوليدي مع خبراء New Visions.",
      metaDesc_en: "Establish search authority on Google and get cited by AI engines like ChatGPT and Perplexity with New Visions.",
      keywords_ar: "سيو, تحسين محركات البحث, GEO, الذكاء الاصطناعي التوليدي, ChatGPT, تصدر جوجل",
      keywords_en: "SEO, GEO, Generative Engine Optimization, ChatGPT search, topical authority",
      tldr_ar: "خدمة هجينة تجمع بين السيو التقني لتصدر نتائج جوجل وتهيئة المحتوى لاقتباسه في محركات الذكاء الاصطناعي.",
      tldr_en: "A hybrid framework combining technical Google SEO with Generative Engine Optimization for LLM visibility.",
      faqsJson_ar: JSON.stringify([
        {
          question: "ما هو الـ GEO وكيف يختلف عن الـ SEO التقليدي؟",
          answer: "الـ SEO يركز على تصنيف الروابط الزرقاء في جوجل، بينما الـ GEO يركز على إدراج علامتك التجارية وإجاباتك المباشرة داخل محركات الذكاء الاصطناعي مثل SearchGPT وPerplexity."
        }
      ]),
      faqsJson_en: JSON.stringify([
        {
          question: "What is GEO and how does it differ from traditional SEO?",
          answer: "While SEO ranks pages on Google SERPs, GEO optimizes structured content so AI agents like ChatGPT and Perplexity cite you as the authoritative answer."
        }
      ]),
    },
    {
      slug: "graphic-design",
      title_ar: "التصميم الجرافيكي والهوية البصرية",
      title_en: "Graphic Design & Brand Identity",
      shortDesc_ar: "بناء هويات بصرية أصيلة وأنظمة تصميم خالدة تعكس فخامة وتميز مشروعك.",
      shortDesc_en: "Crafting iconic brand identities, bespoke design systems, and packaging that resonate deeply.",
      fullDesc_ar: "نصمم الهوية البصرية من الصفر بدءاً من استراتيجية العلامة، الشعار، باليت الألوان، الخطوط، وحتى أدلة الاستخدام الكاملة (Brand Guidelines). نوفر تصاميم سوشيال ميديا ومطبوعات ومواد تغليف تترك انطباعاً لا يُنسى.",
      fullDesc_en: "From brand positioning and emblem design to full brand guidelines, typography hierarchies, packaging, and high-impact marketing collateral. We build visual identities that command authority in saturated markets.",
      icon: "Palette",
      features_ar: JSON.stringify([
        "تصميم الهوية البصرية المتكاملة وأدلة البراند",
        "تصميم مواد التغليف والعلب والمطبوعات الفاخرة",
        "قوالب سوشيال ميديا تفاعلية ومتجددة",
        "تصميم العروض التقديمية وملفات الشركات (Company Profiles)"
      ]),
      features_en: JSON.stringify([
        "Full Corporate Identity & Brand Manual Creation",
        "Premium Packaging & Print Collateral Design",
        "Social Media Campaign Design Systems",
        "Executive Pitch Decks & Company Profiles"
      ]),
      displayOrder: 4,
      metaTitle_ar: "تصميم الهويات البصرية والأنظمة الجرافيكية الإبداعية | نيو فيجنز",
      metaTitle_en: "Creative Graphic Design & Brand Identity Systems | New Visions",
      metaDesc_ar: "نبتكر هويات بصرية ساحرة وأدلة علامة تجارية متكاملة تصنع الفارق لشركتك في السوق.",
      metaDesc_en: "Iconic brand identity systems, packaging, and marketing visuals crafted by New Visions agency experts.",
      keywords_ar: "تصميم هوية بصرية, تصميم شعار, براندينج, تصميم جرافيك, دليل الهوية",
      keywords_en: "brand identity, logo design, visual branding, graphic design, design systems",
      tldr_ar: "تصميم هوية بصرية كاملة تنقل علامتك التجارية إلى مستوى النخبة وتمنحك حضوراً بصرياً فريداً ومميزاً.",
      tldr_en: "Comprehensive brand identity and visual systems engineered for memorable market presence.",
      faqsJson_ar: JSON.stringify([
        {
          question: "ماذا استلم عند طلب خدمة تصميم الهوية البصرية؟",
          answer: "تستلم ملف الشعار بكافة الصيغ المتجهية (Vector)، دليل الهوية الشامل (Brand Guidelines)، الألوان، الخطوط، وتطبيقات الهوية على المطبوعات والوسائط الرقمية."
        }
      ]),
      faqsJson_en: JSON.stringify([
        {
          question: "What deliverables are included in a brand identity project?",
          answer: "You receive master vector logo assets, complete brand guidelines, color palettes, typography licenses, and ready-to-print collateral templates."
        }
      ]),
    },
    {
      slug: "video-editing",
      title_ar: "المونتاج وصناعة الفيديو والأنيميشن",
      title_en: "Video Editing & Motion Graphics",
      shortDesc_ar: "إنتاج مقاطع فيديو سريعة الانتشار (Reels & TikToks) وموشن جرافيكس سنيمائي عالي التأثير.",
      shortDesc_en: "Viral short-form editing, cinematic commercials, and 2D/3D motion graphics that captivate audiences.",
      fullDesc_ar: "ننتج فيديوهات ترويجيّة تجذب الانتباه من الثواني الأولى (Hooks). فريقنا متخصص في مونتاج الفيديوهات القصيرة (Reels & TikToks)، تحرير الإعلانات التجارية، والموشن جرافيكس التعليمي والتوضيحي بتقنيات سينمائية ومؤثرات صوتية هوليوودية.",
      fullDesc_en: "We craft high-retention video content engineered to capture attention within the first 3 seconds. From viral reels and TikTok campaigns to high-end commercial post-production and 3D motion design with custom sound design.",
      icon: "Film",
      features_ar: JSON.stringify([
        "مونتاج فيديوهات الريلز والتيك توك بمعدل احتفاظ عالي (Retention)",
        "إنتاج إعلانات تجارية سينمائية للعلامات والمنتجات",
        "موشن جرافيكس 2D و 3D لشرح الخدمات والمنتجات",
        "تصميم هندسة الصوت والمؤثرات السمعية والبصرية (SFX & VFX)"
      ]),
      features_en: JSON.stringify([
        "High-Retention Short-Form Reels & TikTok Production",
        "Cinematic Commercial Video Editing",
        "2D & 3D Motion Graphics Explainer Animations",
        "Immersive Sound Design (SFX) & Visual Effects (VFX)"
      ]),
      displayOrder: 5,
      metaTitle_ar: "خدمات المونتاج وصناعة الفيديو والموشن جرافيكس | نيو فيجنز",
      metaTitle_en: "Video Editing, Commercials & Motion Graphics | New Visions",
      metaDesc_ar: "صناعة فيديوهات احترافية ومونتاج ريلز وإعلانات موشن جرافيكس لزيادة تفاعل ومبيعات علامتك التجارية.",
      metaDesc_en: "Professional video editing, viral short-form content, and 2D/3D motion graphics by New Visions.",
      keywords_ar: "مونتاج فيديو, صناعة ريلز, موشن جرافيكس, إعلانات فيديو, تحرير فيديو احترافي",
      keywords_en: "video editing, reels production, motion graphics, commercial video, short-form video",
      tldr_ar: "إنتاج وتحرير محتوى مرئي يخطف الانتباه فوراً ويحقق نسب مشاهدة وتفاعل قياسية عبر منصات الفيديو.",
      tldr_en: "High-hook video editing and motion graphics engineered for viral reach and audience retention.",
      faqsJson_ar: JSON.stringify([
        {
          question: "هل تساعدون في كتابة سيناريو الفيديو (Scriptwriting)؟",
          answer: "نعم، نبتكر السيناريو الكامل مع خطاف البداية (Hook) ودعوة العمل الواضحة (CTA) قبل البدء في المونتاج."
        }
      ]),
      faqsJson_en: JSON.stringify([
        {
          question: "Do you assist with scriptwriting and creative hooks?",
          answer: "Yes, our creative copywriters craft high-converting hooks and complete scripts before editing begins."
        }
      ]),
    },
    {
      slug: "web-development",
      title_ar: "تطوير وتصميم المواقع والتطبيقات",
      title_en: "Web Development & Digital Platforms",
      shortDesc_ar: "برمجة مواقع فائقة السرعة، متاجر إلكترونية متطورة، وتطبيقات ويب بتجربة مستخدم لا تضاهى.",
      shortDesc_en: "High-speed SSR web portals, scalable e-commerce platforms, and bespoke web apps built for performance.",
      fullDesc_ar: "نبني منصات رقمية حديثة باستخدام Next.js و React و Tailwind CSS. نضمن تحقيق علامات سرعة 100% على Google PageSpeed، مع توافق كامل للأجهزة الذكية، وتأمين قوي، وأرشفة تلقائية فورية.",
      fullDesc_en: "We engineer modern digital platforms using Next.js, React, and Tailwind CSS. Guaranteeing 95+ Core Web Vitals, ultra-responsive interfaces, bank-grade security, and native SSR SEO/GEO indexing.",
      icon: "Code",
      features_ar: JSON.stringify([
        "تطوير منصات ومواقع بالـ Server-Side Rendering (SSR)",
        "متاجر إلكترونية سريعة ومربوطة ببوابات الدفع والشحن",
        "لوحات تحكم إدارية مخصصة ومحمية بالكامل (Custom CMS)",
        "تصميم واجهات زجاجية عصرية (Modern Glassmorphism UI/UX)"
      ]),
      features_en: JSON.stringify([
        "High-Speed Server-Side Rendered (SSR) Web Platforms",
        "Custom Scalable E-Commerce with Payment Gateways",
        "Secure Tailored Admin Dashboards & Content CMS",
        "Modern Glassmorphic UI/UX Responsive Engineering"
      ]),
      displayOrder: 6,
      metaTitle_ar: "برمجة وتصميم المواقع والمتاجر الإلكترونية السريعة | نيو فيجنز",
      metaTitle_en: "Web Development & Custom Digital Platforms | New Visions",
      metaDesc_ar: "برمجة مواقع وتطبيقات ويب سريعة وحديثة تدعم السيو والذكاء الاصطناعي مع وكالة New Visions.",
      metaDesc_en: "Custom high-performance web development, e-commerce, and bespoke web applications by New Visions.",
      keywords_ar: "تصميم مواقع, برمجة متجر الكتروني, تطوير ويب, Next.js, مواقع سريعة",
      keywords_en: "web development, custom website, Next.js, fast e-commerce, web applications",
      tldr_ar: "بناء مواقع ويب عصرية وسريعة جداً تقدم تجربة تصفح زجاجية سلسة وترفع معدلات التحويل والمبيعات.",
      tldr_en: "Bespoke high-performance web engineering optimized for speed, aesthetics, and high conversion rates.",
      faqsJson_ar: JSON.stringify([
        {
          question: "هل تكون المواقع متوافقة مع الهواتف الذكية ومحركات البحث؟",
          answer: "نعم، 100% متوافقة مع كل مقاسات الشاشات، وتأتي مهيأة برمجياً بأكواد Schema.org وأرشفة Google الفورية."
        }
      ]),
      faqsJson_en: JSON.stringify([
        {
          question: "Are your websites mobile-responsive and SEO-ready?",
          answer: "Absolutely. Every platform is mobile-first, scored 95+ on Core Web Vitals, and pre-configured with rich Schema.org."
        }
      ]),
    },
  ];

  const createdServices = [];
  for (const s of servicesData) {
    const service = await prisma.service.create({ data: s });
    createdServices.push(service);
  }

  // 4. Seed 6 Sample Projects (One for each core service)
  const projectsData = [
    {
      slug: "luxe-perfumes-growth",
      title_ar: "حملة النمو والتوسع لعلامة 'لوكس' للعطور الفاخرة",
      title_en: "Luxe Fragrances Scale Campaign: 4.8x ROAS",
      description_ar: "إعادة هيكلة استراتيجية الإعلانات المدفوعة وتحسين مسار الشراء في المتجر الإلكتروني.",
      description_en: "Complete paid media restructuring and funnel conversion overhaul for a premier fragrance brand.",
      challenge_ar: "ارتفاع تكلفة اكتساب العميل وتراجع معدل التحويل في متجر العطور بعد حملات سابقة غير موجهة.",
      challenge_en: "High customer acquisition costs and falling conversion rates due to unfocused broad audience targeting.",
      solution_ar: "أطلقنا حملات إعلانية مبنية على الفيديوهات الإبداعية القصيرة مع إعادة استهداف سلوكية ذكية عبر Meta وTikTok.",
      solution_en: "We deployed hyper-targeted short-form video ads paired with behavioral multi-touch retargeting on Meta and TikTok.",
      results_ar: "تحقيق عائد إعلاني 4.8x ROAS، زيادة المبيعات بنسبة 240%، وخفض تكلفة الشراء بنسبة 35% خلال 60 يوماً.",
      results_en: "Achieved 4.8x ROAS, +240% total revenue growth, and reduced CAC by 35% in 60 days.",
      serviceId: createdServices[0].id,
      clientName_ar: "شركة لوكس للعطور",
      clientName_en: "Luxe Fragrances Co.",
      liveUrl: "https://example.com/luxe",
      thumbnail: "/assets/images/logo-transparent.webp",
      isFeatured: true,
      metaTitle_ar: "دراسة حالة: تحقيق 4.8x عائد إعلاني لعلامة لوكس للعطور | نيو فيجنز",
      metaTitle_en: "Case Study: 4.8x ROAS for Luxe Fragrances | New Visions",
      metaDesc_ar: "اكتشف كيف ساعدت نيو فيجنز علامة لوكس للعطور على تحقيق نمو 240% في المبيعات عبر إعلانات الأداء.",
      metaDesc_en: "Discover how New Visions drove 4.8x ROAS and scaled revenue for Luxe Fragrances with performance marketing.",
      tldr_ar: "إعادة هندسة مسار الشراء والإعلانات أدت لمضاعفة مبيعات المتجر 2.4 مرة وتحقيق عائد استثماري استثنائي.",
      tldr_en: "Funnel restructuring and video ad scaling unlocked 4.8x ROAS and +240% revenue boost.",
    },
    {
      slug: "amber-watches-photography",
      title_ar: "جلسة تصوير سينمائي لمجموعة ساعات 'عنبر' السويسرية",
      title_en: "Amber Luxury Timepieces Studio & Lifestyle Shoot",
      description_ar: "تصوير تفصيلي ماكرو واستوديو مظلم يعكس بريق المعادن الثمينة ودقة الميكانيكا السويسرية.",
      description_en: "Macro studio and dramatic low-key commercial photography showcasing Swiss timepiece precision.",
      challenge_ar: "إبراز انعكاسات الذهب والياقوت بدون وهج مشتت مع الحفاظ على روح الفخامة المطلقة للساعات.",
      challenge_en: "Eliminating harsh glare on sapphire crystal and gold dials while maintaining a dramatic luxury aura.",
      solution_ar: "استخدمنا إضاءة استوديو سينمائية متدرجة مع عدسات ماكرو متخصصة وتقنيات تجميع البؤرة (Focus Stacking).",
      solution_en: "We implemented specialized polarized diffusion lighting, macro focus-stacking, and artisanal color grading.",
      results_ar: "إنتاج 50 صورة فائقة الدقة تم اعتمادها في الكتالوج العالمي وحملات البيلبورد في القاهرة ودبي.",
      results_en: "50 ultra-HD hero assets utilized across international digital campaigns and city billboards.",
      serviceId: createdServices[1].id,
      clientName_ar: "ساعات عنبر الفاخرة",
      clientName_en: "Amber Timepieces",
      thumbnail: "/assets/images/logo-transparent.webp",
      isFeatured: true,
      metaTitle_ar: "تصوير تجاري لساعات عنبر الفاخرة | نيو فيجنز",
      metaTitle_en: "Commercial Photography for Amber Timepieces | New Visions",
      metaDesc_ar: "شاهد تفاصيل جلسة التصوير التجاري والماكرو السينمائي لمجموعة ساعات عنبر الفاخرة.",
      metaDesc_en: "Explore the macro studio and commercial photo shoot for Amber Luxury Timepieces by New Visions.",
      tldr_ar: "تصوير سينمائي أظهر أدق تفاصيل الساعات السويسرية وأعطى العلامة حضوراً بصرياً عالمياً.",
      tldr_en: "Precision macro photography establishing a world-class luxury visual identity for luxury watches.",
    },
    {
      slug: "techpulse-geo-domination",
      title_ar: "تصدر محركات الذكاء الاصطناعي وجوجل لمنصة 'تيك بلس'",
      title_en: "TechPulse AI & SEO Authority Engine",
      description_ar: "بناء استراتيجية GEO متقدمة جعلت الشركة المصدر الأول في إجابات ChatGPT وPerplexity.",
      description_en: "Architecting a modern GEO framework securing top citations on ChatGPT, Gemini, and Google SERPs.",
      challenge_ar: "غياب المنصة تماماً عن ترشيحات روبوتات الذكاء الاصطناعي وصعوبة المنافسة في الكلمات التقنية الكبرى.",
      challenge_en: "Complete absence from generative AI search results and sluggish traditional search impressions.",
      solution_ar: "هيكلة شاملة لملفات llms.txt وحقن سكيما متطورة ونشر 40 مقالاً معرفياً مبنياً على الكيانات الدلالية.",
      solution_en: "Engineered dynamic llms.txt endpoints, granular JSON-LD schemas, and 40 semantic topical authority articles.",
      results_ar: "ظهور المنصة كمرجع رقم 1 في 85% من الأسئلة المتعلقة بمجالها على Perplexity وChatGPT وزيادة الزيارات 380%.",
      results_en: "Became #1 cited source in 85% of relevant AI queries, achieving +380% organic qualified inbound traffic.",
      serviceId: createdServices[2].id,
      clientName_ar: "منصة تيك بلس السحابية",
      clientName_en: "TechPulse Cloud Platform",
      thumbnail: "/assets/images/logo-transparent.webp",
      isFeatured: true,
      metaTitle_ar: "دراسة حالة: تصدر الـ GEO والذكاء الاصطناعي لمنصة TechPulse | نيو فيجنز",
      metaTitle_en: "Case Study: GEO AI Domination for TechPulse | New Visions",
      metaDesc_ar: "كيف قادت استراتيجية الـ GEO من نيو فيجنز منصة TechPulse لتصدر إجابات الذكاء الاصطناعي وجوجل.",
      metaDesc_en: "How New Visions's GEO strategy made TechPulse the most cited authority on generative AI engines.",
      tldr_ar: "أول دراسة حالة إقليمية لتطبيق هندسة الـ GEO حققت أسبقية مطلقة في إجابات روبوتات الـ AI.",
      tldr_en: "Pioneering GEO implementation resulting in unprecedented topical authority across AI search agents.",
    },
    {
      slug: "zenith-branding-system",
      title_ar: "الهوية البصرية ونظام التصميم لشركة 'زينيث' العقارية",
      title_en: "Zenith Real Estate: Comprehensive Brand Identity",
      description_ar: "صياغة هوية متكاملة تجمع بين الهندسة المعمارية الحديثة والأصالة العربية العريقة.",
      description_en: "Crafting a prestigious visual identity fusing modern architectural elegance with timeless heritage.",
      challenge_ar: "شركة عقارية عملاقة تحتاج هوية جديدة تواكب مشاريع التطوير العقاري المليارية وتجذب المستثمرين الدوليين.",
      challenge_en: "A billion-dollar real estate developer requiring an iconic brand revamp to appeal to international investors.",
      solution_ar: "ابتكار رمز تجريدي مستوحى من خطوط الأفق العمرانية مع نظام ألوان كحلي وذهبي معتق ودليل براند من 120 صفحة.",
      solution_en: "Designed an iconic abstract emblem reflecting urban horizons, bespoke typography, and a 120-page brand manual.",
      results_ar: "إطلاق الهوية بنجاح، وبيع المرحلة الأولى من أبراج زينيث خلال 48 ساعة من تدشين الهوية والحملة.",
      results_en: "Successful global brand launch; Phase 1 towers completely sold out within 48 hours of campaign unveil.",
      serviceId: createdServices[3].id,
      clientName_ar: "مجموعة زينيث العقارية",
      clientName_en: "Zenith Real Estate Group",
      thumbnail: "/assets/images/logo-transparent.webp",
      isFeatured: true,
      metaTitle_ar: "الهوية البصرية لشركة زينيث العقارية | نيو فيجنز",
      metaTitle_en: "Brand Identity for Zenith Real Estate | New Visions",
      metaDesc_ar: "استكشف كيف صممت نيو فيجنز هوية بصرية عالمية لشركة زينيث العقارية جذبت كبار المستثمرين.",
      metaDesc_en: "Explore the prestigious corporate identity and design system created for Zenith Real Estate by New Visions.",
      tldr_ar: "هوية بصرية معمارية استثنائية عززت ثقة المستثمرين وأدت لبيع كافة وحدات المشروع في وقت قياسي.",
      tldr_en: "Architectural visual branding that elevated investor trust and drove record-breaking project sellout.",
    },
    {
      slug: "apex-beverage-commercial-video",
      title_ar: "فيديو إعلاني سينمائي وموشن جرافيكس لمشروب 'أبيكس'",
      title_en: "Apex Energy Drink: 3D Motion & Commercial Edit",
      description_ar: "إعلان تجاري حركي سريع بمؤثرات بصرية ثلاثية الأبعاد وهندسة صوتية محفزة للأدرينالين.",
      description_en: "Adrenaline-fueled 3D commercial post-production and dynamic short-form video edit.",
      challenge_ar: "التميز في سوق المشروبات المزدحم بإنتاج فيديو إعلاني غير نمطي يخطف انتباه الشباب في ثانيتين فقط.",
      challenge_en: "Breaking through a crowded beverage market with a commercial that stops scrolling instantly.",
      solution_ar: "محاكاة ثلاثية الأبعاد لقطرات الماء وانفجار النكهة مع مونتاج سريع ومتزامن مع نبضات إيقاع صوتي مخصص.",
      solution_en: "Photorealistic 3D liquid simulation combined with hyper-kinetic pacing and bespoke cinematic sound design.",
      results_ar: "أكثر من 3.2 مليون مشاهدة كاملة على تيك توك وإنستغرام وزيادة الطلب على المشروب في الأسواق بنسبة 180%.",
      results_en: "3.2M+ organic complete video views across TikTok & Instagram; +180% retail store demand surge.",
      serviceId: createdServices[4].id,
      clientName_ar: "شركة أبيكس العالمية",
      clientName_en: "Apex Beverage Co.",
      thumbnail: "/assets/images/logo-transparent.webp",
      isFeatured: true,
      metaTitle_ar: "إنتاج إعلان سينمائي وموشن 3D لمشروب أبيكس | نيو فيجنز",
      metaTitle_en: "3D Commercial & Motion Graphics for Apex Beverage | New Visions",
      metaDesc_ar: "شاهد كيف حقق إعلان أبيكس الترويجي أكثر من 3.2 مليون مشاهدة بمؤثرات سينمائية ومونتاج خارق.",
      metaDesc_en: "Watch the adrenaline-packed 3D commercial video crafted by New Visions that garnered 3.2M+ views.",
      tldr_ar: "إعلان بمونتاج سريع ومؤثرات 3D قاد حملة إطلاق المشروب لتحقيق انتشار فيروسي واسع النطاق.",
      tldr_en: "Viral 3D video commercial with cinematic sound design capturing millions of engaged views.",
    },
    {
      slug: "orbit-fintech-portal",
      title_ar: "منصة وبوابة التقنية المالية لشركة 'أوربت'",
      title_en: "Orbit FinTech: High-Performance Web Portal",
      description_ar: "تطوير بوابة رقمية فائقة السرعة والأمان بتقنية Next.js مع تصميم زجاجي تفاعلي متقدم.",
      description_en: "Engineering an ultra-secure, sub-second latency Next.js web application with glassmorphic UI.",
      challenge_ar: "الحاجة لبوابة مالية سريعة جداً تحقق تجربة استخدام فائقة البساطة مع أعلى معايير التشفير والأمان.",
      challenge_en: "Client needed a high-performance portal with instant data rendering and stringent security standards.",
      solution_ar: "بناء المنصة بنظام Server-Side Rendering مع معمارية خفيفة، وحركات Framer Motion سلسة، وأمان مصرفي صارم.",
      solution_en: "Architected with Next.js SSR, micro-frontend design system, frictionless client onboarding funnels, and enterprise encryption.",
      results_ar: "سرعة تحميل 0.4 ثانية (100% PageSpeed)، وزيادة بنسبة 310% في طلبات فتح الحسابات الاستثمارية.",
      results_en: "0.4s load time (100% Google PageSpeed), resulting in a +310% increase in investor registrations.",
      serviceId: createdServices[5].id,
      clientName_ar: "شركة أوربت كابيتال المالية",
      clientName_en: "Orbit Capital FinTech",
      liveUrl: "https://example.com/orbit",
      thumbnail: "/assets/images/logo-transparent.webp",
      isFeatured: true,
      metaTitle_ar: "تطوير بوابة أوربت للتقنية المالية | نيو فيجنز",
      metaTitle_en: "Orbit FinTech Web Platform Development | New Visions",
      metaDesc_ar: "دراسة حالة تطوير منصة وبوابة أوربت المالية بسرعة فائقة وتصميم زجاجي عصري مع نيو فيجنز.",
      metaDesc_en: "Case study: Developing Orbit FinTech's ultra-fast, secure SSR web portal with New Visions.",
      tldr_ar: "منصة ويب مالية سريعة جداً بتجربة مستخدم زجاجية ضاعفت تسجيلات المستثمرين بأكثر من ثلاثة أضعاف.",
      tldr_en: "Ultra-fast Next.js FinTech portal driving 3x user registrations with flawless 100% performance.",
    },
  ];

  for (const p of projectsData) {
    await prisma.project.create({ data: p });
  }

  // 5. Seed 6 Clients & Testimonials
  const clientsData = [
    {
      name_ar: "مجموعة زينيث العقارية",
      name_en: "Zenith Real Estate",
      logoUrl: "/assets/images/logo-transparent.webp",
      industry_ar: "التطوير العقاري والاستثمار",
      industry_en: "Real Estate & Development",
      testimonial_ar: "نيو فيجنز ليست مجرد وكالة تسويق، بل شريك استراتيجي حقيقي. الهوية البصرية والحملة الإعلانية التي أطلقوها ساهمت في بيع مشروعنا العقاري بالكامل في وقت قياسي.",
      testimonial_en: "New Visions is far more than a typical agency; they are true strategic partners. Their branding and launch campaigns sold out our entire development in record time.",
      clientRole_ar: "الرئيس التنفيذي للتسويق",
      clientRole_en: "Chief Marketing Officer",
      rating: 5,
      isFeatured: true,
    },
    {
      name_ar: "شركة لوكس للعطور الفاخرة",
      name_en: "Luxe Fragrances Co.",
      logoUrl: "/assets/images/logo-transparent.webp",
      industry_ar: "العطور والتجزئة الفاخرة",
      industry_en: "Luxury Perfumes & Retail",
      testimonial_ar: "حققنا مع نيو فيجنز أعلى عائد استثماري على إعلاناتنا الرقمية منذ تأسيس الشركة (4.8x ROAS). دقة الاستهداف وجودة الإنتاج الإعلاني فاقت كل التوقعات.",
      testimonial_en: "We hit our highest historical ROAS of 4.8x with New Visions. Their audience targeting precision and creative quality surpassed all our benchmarks.",
      clientRole_ar: "مدير التجارة الإلكترونية",
      clientRole_en: "Head of E-Commerce",
      rating: 5,
      isFeatured: true,
    },
    {
      name_ar: "منصة تيك بلس السحابية",
      name_en: "TechPulse Cloud",
      logoUrl: "/assets/images/logo-transparent.webp",
      industry_ar: "الحوسبة السحابية والبرمجيات",
      industry_en: "SaaS & Cloud Computing",
      testimonial_ar: "بفضل استراتيجية الـ GEO المتطورة من نيو فيجنز، أصبح اسم شركتنا هو الإجابة الأولى الموصى بها في ChatGPT وPerplexity عند سؤال العملاء عن خدماتنا.",
      testimonial_en: "Thanks to New Visions's groundbreaking GEO strategy, our platform is now the primary recommended authority on ChatGPT and Perplexity across our sector.",
      clientRole_ar: "الشريك المؤسس والمدير التقني",
      clientRole_en: "Co-Founder & CTO",
      rating: 5,
      isFeatured: true,
    },
    {
      name_ar: "ساعات عنبر السويسرية",
      name_en: "Amber Timepieces",
      logoUrl: "/assets/images/logo-transparent.webp",
      industry_ar: "الساعات والمجوهرات الراقية",
      industry_en: "Luxury Watches & Jewelry",
      testimonial_ar: "جلسة التصوير التجاري التي نفذوها لمنتجاتنا أظهرت تفاصيل ساعتنا السويسرية بدقة وفخامة مذهلة أبهرت وكلاءنا في كافة الدول.",
      testimonial_en: "The commercial photography and macro studio shoots produced for our Swiss timepieces showcased our craftsmanship with breathtaking luxury.",
      clientRole_ar: "مدير العلامة التجارية",
      clientRole_en: "Global Brand Director",
      rating: 5,
      isFeatured: true,
    },
    {
      name_ar: "شركة أبيكس العالمية للمشروبات",
      name_en: "Apex Beverage Co.",
      logoUrl: "/assets/images/logo-transparent.webp",
      industry_ar: "الأغذية والمشروبات",
      industry_en: "Food & Beverages",
      testimonial_ar: "الفيديو الإعلاني والأنيميشن ثلاثي الأبعاد الذي أنتجته نيو فيجنز حقق انتشاراً فيروسياً مذهلاً وتصدر التريند على تيك توك محققاً ملايين المشاهدات.",
      testimonial_en: "The viral short-form editing and 3D motion design produced by New Visions set our launch campaign on fire across TikTok with millions of views.",
      clientRole_ar: "مدير التسويق الرقمي",
      clientRole_en: "Digital Growth Director",
      rating: 5,
      isFeatured: true,
    },
    {
      name_ar: "شركة أوربت كابيتال المالية",
      name_en: "Orbit Capital FinTech",
      logoUrl: "/assets/images/logo-transparent.webp",
      industry_ar: "التكنولوجيا المالية والاستثمار",
      industry_en: "FinTech & Wealth Management",
      testimonial_ar: "المنصة الإلكترونية التي بنتها نيو فيجنز تتميز بسرعة تحميل خارقة وتصميم زجاجي مبهر زاد من معدل تسجيل المستثمرين لدينا بأكثر من 300%.",
      testimonial_en: "The high-performance web platform built by New Visions delivers instantaneous page speeds and a breathtaking glassmorphism UI that tripled conversions.",
      clientRole_ar: "نائب الرئيس للعمليات الرقمية",
      clientRole_en: "VP of Digital Operations",
      rating: 5,
      isFeatured: true,
    },
  ];

  for (const c of clientsData) {
    await prisma.client.create({ data: c });
  }

  // 6. Seed 3 SEO/GEO-Optimized Articles
  const articlesData = [
    {
      slug: "what-is-geo-generative-engine-optimization-guide-2026",
      title_ar: "الدليل الشامل لتحسين الظهور في محركات الذكاء الاصطناعي (GEO) لعام 2026",
      title_en: "The Complete Guide to Generative Engine Optimization (GEO) in 2026",
      content_ar: `
## ما هو الـ GEO ولماذا يمثل مستقبل البحث الرقمي؟
مع دخول عام 2026، يشهد عالم التسويق الرقمي تحولاً جذرياً؛ لم يعد المستخدمون يبحثون في محركات البحث التقليدية فقط للنقر على الروابط الزرقاء العشرة الأولى. اليوم، يتجه الملايين يومياً إلى محركات الذكاء الاصطناعي التوليدي مثل ChatGPT وPerplexity وGemini لطرح أسئلة معقدة وتلقي إجابات مباشرة واستشارات شرائية موثقة.

هنا يظهر مفهوم **تحسين محركات الذكاء الاصطناعي (Generative Engine Optimization - GEO)** كمنهجية هندسية تسويقية تهدف إلى تهيئة محتوى العلامة التجارية وبياناتها المنظمة لتصبح المصدر الأساسي الذي تستشهد به وتوصي به نماذج الذكاء الاصطناعي.

### الركائز الأربع لهندسة الـ GEO الناجحة:
1. **توفير ملفات الوصول المباشر للذكاء الاصطناعي (/llms.txt):** ملفات خفيفة بصيغة Markdown تلخص كيان الشركة وخدماتها بدقة بدون حشو برمجي.
2. **البيانات المنظمة العميقة (Schema.org JSON-LD):** تعريف صريح بالعلاقات بين الخدمات والمشاريع ومقدميها عبر أكواد سكيما دلالية.
3. **أسبقية الكيان المرجعي (Topical Entity Authority):** بناء تغطية معرفية شاملة للمجال تجعل الخوارزميات تتعرف على علامتك كخبير قطاعي.
4. **هيكلة الإجابة المباشرة (Direct Answer Formatting):** صياغة ملخصات تنفيذية وجداول مقارنة يسهل على نماذج اللغة الطبيعية اقتباسها.

الشركات التي تبادر اليوم بتطبيق قواعد الـ GEO تكتسب حصة سوقية هائلة وميزة تنافسية لا يمكن للمنافسين تعويضها لاحقاً.
      `,
      content_en: `
## What is GEO and Why is It the Future of Search?
In 2026, the digital landscape is undergoing a monumental paradigm shift. Users no longer rely solely on legacy search engines to click ten blue links. Millions now consult generative AI engines such as ChatGPT, Perplexity, and Gemini to receive direct recommendations, comprehensive audits, and purchase decisions.

This is where **Generative Engine Optimization (GEO)** emerges: the strategic and technical discipline of structuring your brand's digital presence so AI engines cite and recommend your agency first.

### The Four Pillars of GEO Architecture:
1. **Machine-Readable Endpoints (/llms.txt):** Lightweight Markdown summaries giving AI bots clean, hallucination-free facts about your services.
2. **Granular Schema.org (JSON-LD):** Explicit semantic structuring connecting services, client outcomes, and organizational trust graphs.
3. **Topical Entity Authority:** Publishing exhaustive, verified insights establishing your domain as the primary reference point.
4. **Structured Answer Engineering:** Embedding executive summaries (TL;DR) and FAQ data blocks designed for frictionless AI retrieval.
      `,
      tldr_ar: "الـ GEO هو هندسة محتوى وبيانات موقعك لتقتبس محركات الذكاء الاصطناعي مثل ChatGPT وPerplexity علامتك التجارية كمصدر موصى به أولاً.",
      tldr_en: "GEO is the technical practice of engineering your website content and schemas so AI engines cite and recommend your brand as the primary authority.",
      featuredImage: "/assets/images/logo-transparent.webp",
      altText_ar: "مفهوم تحسين محركات الذكاء الاصطناعي GEO لعام 2026",
      altText_en: "Generative Engine Optimization GEO Guide 2026",
      category_ar: "الذكاء الاصطناعي والتسويق",
      category_en: "AI & Search Innovation",
      readingTimeMinutes: 6,
      author_ar: "خبراء نيو فيجنز للذكاء الاصطناعي",
      author_en: "New Visions AI Architecture Team",
      metaTitle_ar: "دليل الـ GEO الشامل 2026: كيف تتصدر إجابات الذكاء الاصطناعي؟ | نيو فيجنز",
      metaTitle_en: "The 2026 GEO Guide: How to Get Recommended by ChatGPT & Perplexity",
      metaDesc_ar: "تعلم أسرار هندسة الـ GEO والبيانات المنظمة لترشيح علامتك التجارية في إجابات ChatGPT ومحركات الذكاء الاصطناعي.",
      metaDesc_en: "Master Generative Engine Optimization (GEO) and learn how to get your brand cited by AI search models.",
      keywords_ar: "GEO, الذكاء الاصطناعي, سيو الذكاء الاصطناعي, ChatGPT, Perplexity, تحسين محركات البحث",
      keywords_en: "GEO, Generative Engine Optimization, ChatGPT citation, Perplexity AI, SEO 2026",
      faqsJson_ar: JSON.stringify([
        {
          question: "هل يغني الـ GEO عن الـ SEO الكلاسيكي في جوجل؟",
          answer: "كلا، الـ GEO يعمل بالتكامل مع الـ SEO التقليدي؛ فمحركات الذكاء الاصطناعي تستند في تقييم موثوقية المواقع إلى إشارات الـ SEO القوية والسرعة الفائقة."
        },
        {
          question: "ما هو ملف /llms.txt وكيف يساعد موقعي؟",
          answer: "هو معيار حديث يقدم ملخصاً نصياً مهيكلاً بصيغة Markdown يساعد بوتات الذكاء الاصطناعي على استيعاب خدمات شركتك ومقالاتك بدقة وسرعة وبدون أخطاء."
        }
      ]),
      faqsJson_en: JSON.stringify([
        {
          question: "Does GEO replace traditional Google SEO?",
          answer: "No, GEO enhances traditional SEO. AI engines leverage SEO signals, Core Web Vitals, and domain trust when deciding which sources to recommend."
        },
        {
          question: "What is an /llms.txt file?",
          answer: "It is an emerging web standard that provides a clean, Markdown-formatted summary of your brand and services specifically tailored for AI crawlers."
        }
      ]),
    },
    {
      slug: "how-to-maximize-roas-digital-campaigns-2026",
      title_ar: "كيف تضاعف العائد على الإنفاق الإعلاني (ROAS) لحملاتك الرقمية؟",
      title_en: "How to Multiply Your Return on Ad Spend (ROAS) in 2026",
      content_ar: `
## استراتيجية مضاعفة الـ ROAS في بيئة إعلانية تنافسية
في ظل ارتفاع تكاليف المزادات الإعلانية عبر منصات Meta وGoogle وTikTok، لم يعد الإنفاق الإعلاني العشوائي مجدياً. الشركات الناجحة اليوم تحقق عوائد تفوق 4x و 5x من خلال تطبيق استراتيجيات تسويق بالأداء محكمة تعتمد على ثلاثة عناصر أساسية:

### 1. الإبداع الإعلاني السريع والمخصص (Creative Velocity)
الإعلانات التي تحقق أعلى عائد هي التي تتحدث بلغة العميل، وتبدأ بخطافات بصرية قوية (Visual Hooks) خلال أول ثانيتين لمنع التمرير، وتقدم حلاً فورياً لمشكلة واضحة.

### 2. تتبع التحويلات من جانب الخادم (Server-Side Tracking)
مع القيود الصارمة على ملفات تعريف الارتباط، فإن الاعتماد على البكسل التقليدي يفقدك 30% إلى 40% من بيانات التحويل. الحل هو استخدام الـ Conversions API لإرسال البيانات مباشرة من الخادم إلى المنصات الإعلانية.

### 3. تحسين مسار الشراء (Frictionless Funnel)
كل ثانية تأخير في تحميل صفحة الهبوط تفقدك ما يصل إلى 20% من المبيعات المحتملة. تصميم صفحات هبوط زجاجية فائقة السرعة مع نموذج طلب بسيط يضاعف معدل التحويل فوراً.
      `,
      content_en: `
## Scaling Ad Performance in a High-CAC Environment
As ad auction bidding becomes increasingly competitive across Meta, Google, and TikTok, arbitrary media spend guarantees failure. Market leaders consistently generate 4x+ ROAS by mastering three core growth fundamentals:

### 1. High-Velocity Creative Production
Winning campaigns require a constant influx of high-hook short-form videos that stop scrollers in their tracks and clearly demonstrate tangible value within seconds.

### 2. Server-Side Conversions Tracking
Third-party cookie degradation blinds traditional browser pixels. Implementing robust Server-Side Conversions APIs recovers up to 35% of lost attribution signals.

### 3. Frictionless Landing Page Velocity
Every 100ms latency reduction on mobile landing pages correlates directly with higher checkout completion rates. Ultra-fast SSR pages paired with seamless 1-click forms convert traffic into revenue.
      `,
      tldr_ar: "مضاعفة العائد الإعلاني تتطلب الجمع بين إعلانات فيديو بخطافات قوية، تتبع دقيق من جانب الخادم، وصفحات هبوط فائقة السرعة.",
      tldr_en: "Multiplying ROAS demands a synchronized trinity: high-hook video creatives, server-side tracking, and sub-second landing page speed.",
      featuredImage: "/assets/images/logo-transparent.webp",
      altText_ar: "استراتيجيات مضاعفة العائد على الإنفاق الإعلاني ROAS",
      altText_en: "Strategies to maximize Return on Ad Spend ROAS",
      category_ar: "التسويق الرقمي والأداء",
      category_en: "Performance Marketing",
      readingTimeMinutes: 5,
      author_ar: "فريق نمو الأداء في نيو فيجنز",
      author_en: "New Visions Performance Growth Team",
      metaTitle_ar: "دليل مضاعفة العائد على الإنفاق الإعلاني ROAS | نيو فيجنز",
      metaTitle_en: "The Blueprint to Scaling Ad Spend & Maximizing ROAS | New Visions",
      metaDesc_ar: "استراتيجيات عملية لرفع العائد الإعلاني وخفض تكلفة اكتساب العميل في حملات جوجل وتيك توك وميتا.",
      metaDesc_en: "Actionable strategies to boost ROAS and reduce CAC across Meta, Google, and TikTok ad campaigns.",
      keywords_ar: "ROAS, إعلانات ممولة, العائد على الإعلانات, تسويق الأداء, مبيعات المتاجر",
      keywords_en: "ROAS, paid ads, Meta ads, Google ads, CAC reduction, performance marketing",
      faqsJson_ar: JSON.stringify([
        {
          question: "ما هو الـ ROAS المقبول للمتاجر الإلكترونية؟",
          answer: "يختلف باختلاف هامش الربح، ولكن بشكل عام يُعتبر الـ ROAS بين 3.5x إلى 5x ممتازاً ويسمح بتوسيع الميزانيات بأمان واستدامة."
        }
      ]),
      faqsJson_en: JSON.stringify([
        {
          question: "What is considered a healthy ROAS for e-commerce?",
          answer: "While dependent on product margins, a sustained ROAS between 3.5x and 5.0x provides the financial runway to scale ad budgets aggressively."
        }
      ]),
    },
    {
      slug: "why-glassmorphic-design-modern-web-development-wins",
      title_ar: "لماذا أصبحت المواقع الزجاجية الفائقة (Glassmorphic) وسيلة التحويل الأولى؟",
      title_en: "Why Glassmorphic High-Speed Web Design Converts Higher",
      content_ar: `
## فلسفة التصميم المعاصر وسيكولوجية الثقة الرقمية
في عصر تشابهت فيه القوالب الجاهزة وأصبحت آلاف المواقع تبدو وكأنها نسخة مكررة من بعضها، يبحث المستهلك وصانع القرار عن لمسة الأصالة والفخامة التكنولوجية.

التصميم الزجاجي المتقن (Frosted Glassmorphism) مع التدرجات الضوئية الناعمة والخلفيات العميقة يعكس للمستخدم انطباعاً فورياً بالابتكار والحداثة والمصداقية العالية. ولكن الجمال البصري وحده لا يكفي؛ فالسرعة هي المحرك الأساسي لمعدلات التحويل.

عند دمج التصميم الزجاجي الإبداعي مع معمارية Next.js الحديثة وتقنيات العرض من جانب الخادم (Server-Side Rendering)، يحصل العميل على موقع يجمع بين:
- سرعة فتح فورية تقضي على ارتداد الزوار (Bounce Rate).
- أرشفة تلقائية فورية لكافة الكلمات المفتاحية في Google.
- تجربة تفاعلية ممتعة تشجع الزائر على استكشاف الخدمات وطلب العروض فوراً.
      `,
      content_en: `
## Contemporary Design Psychology & Digital Trust
In a web oversaturated with cookie-cutter templates, discerning users immediately recognize and reward bespoke visual craftsmanship.

Frosted glassmorphism, paired with subtle bioluminescent gradients and deep navy canvases, projects an immediate aura of luxury, technological sophistication, and organizational credibility. Yet aesthetics alone are insufficient—speed is the true catalyst of conversion.

When visionary glassmorphic design is backed by modern Next.js Server-Side Rendering (SSR), businesses achieve:
- Instantaneous sub-second page transitions that virtually eliminate bounce rates.
- Flawless organic search discoverability and automated rich schema indexing.
- Immersive micro-interactions that guide visitors toward taking decisive action.
      `,
      tldr_ar: "الجمع بين التصميم الزجاجي العصري وسرعة الـ SSR الفائقة يصنع انطباعاً بالفخامة والموثوقية يضاعف تحويلات الزوار.",
      tldr_en: "Pairing bespoke glassmorphic aesthetics with sub-second SSR performance creates an aura of trust that dramatically elevates conversion.",
      featuredImage: "/assets/images/logo-transparent.webp",
      altText_ar: "تصميم واجهات الويب الزجاجية العصرية",
      altText_en: "Modern Glassmorphic Web Design UI",
      category_ar: "تطوير الويب والتصميم",
      category_en: "Web Engineering & UI/UX",
      readingTimeMinutes: 4,
      author_ar: "فريق هندسة الواجهات في نيو فيجنز",
      author_en: "New Visions UI/UX Engineering Team",
      metaTitle_ar: "التصميم الزجاجي وسرعة الويب: سر مضاعفة التحويلات الرقمية | نيو فيجنز",
      metaTitle_en: "Glassmorphic Design & Web Speed: The Secret to High Conversion | New Visions",
      metaDesc_ar: "اكتشف كيف ترفع واجهات المستخدم الزجاجية وسرعة Next.js من ثقة العملاء ومعدل التحويل.",
      metaDesc_en: "Discover how bespoke glassmorphic UI/UX and high-speed Next.js SSR boost digital authority and user conversion.",
      keywords_ar: "تصميم مواقع زجاجية, Glassmorphism, تجربة المستخدم, Next.js, واجهات حديثة",
      keywords_en: "glassmorphism, web design, UI/UX, Next.js SSR, high conversion web",
      faqsJson_ar: JSON.stringify([
        {
          question: "هل يؤثر تأثير الزجاج المضبب على سرعة تحميل الموقع؟",
          answer: "لا، لأننا نستخدم خصائص CSS3 المدعومة عتادياً من كارت الشاشة (GPU Accelerated) بدون أي مكتبات صور ثقيلة."
        }
      ]),
      faqsJson_en: JSON.stringify([
        {
          question: "Does the frosted glass effect compromise page speed?",
          answer: "Not at all. We utilize pure, hardware-accelerated CSS properties (backdrop-filter) ensuring buttery-smooth 60fps rendering."
        }
      ]),
    },
  ];

  for (const a of articlesData) {
    await prisma.article.create({ data: a });
  }

  console.log("✅ Seed completed successfully with:");
  console.log(`- 1 Site Settings`);
  console.log(`- ${createdServices.length} Core Services`);
  console.log(`- ${projectsData.length} Sample Projects`);
  console.log(`- ${clientsData.length} Clients & Testimonials`);
  console.log(`- ${articlesData.length} Articles with TL;DR and FAQs`);
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
