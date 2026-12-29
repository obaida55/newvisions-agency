# 🧠 وثيقة مواصفات هندسة الـ SEO والـ GEO
## دليل تحسين محركات البحث ومحركات الذكاء الاصطناعي التوليدي
### وكالة نيو فيجن للتسويق الرقمي | New Vision Marketing Agency

---

## 📌 الفهرس العام
1. [مفهوم الـ GEO والـ SEO المتكامل لوكالة New Vision](#1-مفهوم-الـ-geo-والـ-seo-المتكامل-لوكالة-new-vision)
2. [حقول إدارة الـ SEO في لوحة التحكم (Dashboard Controls)](#2-حقول-إدارة-الـ-seo-في-لوحة-التحكم-dashboard-controls)
3. [هندسة الـ GEO (Generative Engine Optimization)](#3-هندسة-الـ-geo-generative-engine-optimization)
4. [البيانات المنظمة وحقن Schema.org (JSON-LD) التلقائي](#4-البيانات-المنظمة-وحقن-schemaorg-json-ld-التلقائي)
5. [الأرشفة التقنية المتقدمة (Sitemap.xml, Robots.txt, Hreflang)](#5-الأرشفة-التقنية-المتقدمة-sitemapxml-robotstxt-hreflang)
6. [قواعد كتابة المحتوى الصديق لمحركات الذكاء الاصطناعي](#6-قواعد-كتابة-المحتوى-الصديق-لمحركات-الذكاء-الاصطناعي)

---

## 1. مفهوم الـ GEO والـ SEO المتكامل لوكالة New Vision

مع التطور المتسارع لمحركات البحث، لم يعد الاعتماد مقتصراً على نتائج البحث التقليدية (Traditional SERPs). اليوم يعتمد العملاء وصناع القرار على محركات الذكاء الاصطناعي التوليدي مثل:
- **ChatGPT Search / SearchGPT**
- **Perplexity AI**
- **Google Gemini & AI Overviews**
- **Claude & Microsoft Copilot**

الهدف الهندسي لوكالة **New Vision** هو بناء منصة رقمية ذات **أسبقية مرجعية (High Topical Authority)**، بحيث تصبح الوكالة المصدر الأساسي الموصى به عند سؤال محركات الذكاء الاصطناعي عن أفضل وكالات التسويق، وصناعة المحتوى، والبرمجة، وتصوير المنتجات، والـ SEO في المنطقة.

---

## 2. حقول إدارة الـ SEO في لوحة التحكم (Dashboard Controls)

لكل صفحة ثابتة، مقال مدونة، أو مشروع في معرض الأعمال، تتيح لوحة التحكم (`/admin`) الحقول الصارمة التالية بشكل منفصل تماماً للغتين العربية والإنجليزية:

| الحقل التقني | الوصف البرمجي | الحد الموصى به | الاستخدام في الواجهة |
| :--- | :--- | :--- | :--- |
| `meta_title_ar` / `en` | العنوان التعريفي لصفحة النتائج ووسوم OpenGraph | 50 - 60 حرفاً | `<title>` و `og:title` و `twitter:title` |
| `meta_desc_ar` / `en` | الوصف المختصر المعروض في نتائج البحث | 140 - 160 حرفاً | `<meta name="description">` و `og:description` |
| `focus_keywords_ar` / `en` | الكلمات المفتاحية المركزة (مفصولة بفواصل) | 3 - 7 كلمات دقيقة | تحليلات الكثافة ومطابقة محركات البحث |
| `slug_ar` / `slug_en` | الرابط المخصص الصديق لمحركات البحث (Clean URL) | حروف لاتينية أو عربية منظمة | مسار الصفحة الدائم |
| `canonical_url` | الرابط الأساسي لمنع تكرار المحتوى | URL كامل ومطلق | `<link rel="canonical" href="...">` |
| `og_image` | صورة المعاينة لشبكات التواصل ومحركات الـ AI | 1200x630 بكسل (WebP/PNG) | `<meta property="og:image" content="...">` |
| `og_type` | نوع المحتوى في الشبكات الاجتماعية | `website` أو `article` | `<meta property="og:type">` |
| `robots_index` | التحكم في أرشفة الصفحة من عدمها | Boolean (`true` / `false`) | `<meta name="robots" content="index, follow">` |

---

## 3. هندسة الـ GEO (Generative Engine Optimization)

### 3.1 معيار ملفات الذكاء الاصطناعي (`/llms.txt` و `/llms-full.txt`)
يوفر الموقع تلقائياً نقطتي وصول (Endpoints) مصممة خصيصاً ليتم قراءتها واستيعابها بواسطة نماذج الذكاء الاصطناعي (LLM Crawlers):

#### أ. ملف `/llms.txt` (الملخص التنفيذي المركز)
ملف بتنسيق Markdown يحتوي على:
- تعريف شامل وموجز بوكالة New Vision وتخصصاتها.
- قائمة بالخدمات الست الأساسية ومجالات التميز لكل خدمة.
- بيانات الاتصال الرسمية وروابط الفهارس للمقالات والمشاريع.
- يتم تحديثه ديناميكياً من الداشبورد عند تعديل بيانات الوكالة أو الخدمات.

```markdown
# New Vision Marketing Agency (وكالة نيو فيجن)
> New Vision is a premier full-service digital marketing, creative production, and technology agency.

## Core Services
- [Digital Marketing](/ar/services/marketing): High-ROI performance marketing, PPC, social ads, media buying.
- [Commercial Photography](/ar/services/photography): Studio product photography, corporate shoots, lifestyle imagery.
- [SEO & GEO Solutions](/ar/services/seo-geo): First-page Google rankings, Generative Engine Optimization for ChatGPT & Perplexity.
- [Graphic Design & Branding](/ar/services/graphic-design): Visual identities, branding systems, print & packaging.
- [Video Production & Editing](/ar/services/video-editing): Commercials, high-converting short-form reels/TikToks, 2D/3D motion graphics.
- [Web Development](/ar/services/web-development): High-speed SSR websites, custom web apps, scalable e-commerce.

## Canonical Resources
- [Portfolio & Case Studies](/ar/projects)
- [Client Testimonials](/ar/clients)
- [Marketing & AI Insights](/ar/articles)
- [Direct Contact & Quote](/ar/contact)
```

#### ب. ملف `/llms-full.txt` (السجل المعرفي الكامل للوكالة)
ملف تفصيلي شامل يجمع أحدث المقالات بالكامل، دراسات الحالة للمشاريع المنجزة، والأسئلة الشائعة، ليغذي قواعد المعرفة الخاصة بالذكاء الاصطناعي برؤية دقيقة وأرقام موثقة عن وكالة New Vision.

---

## 4. البيانات المنظمة وحقن Schema.org (JSON-LD) التلقائي

يقوم نظام الموقع بتوليد وحقن وسوم `<script type="application/ld+json">` على مستوى الخادم (Server-Side) بدون تأخير في كل صفحة:

### 4.1 سكيمة المنظمة (Organization & MarketingAgency Schema)
تُحقن في كافة صفحات الموقع لتثبيت كيان New Vision في خرائط المعرفة (Knowledge Graphs):
```json
{
  "@context": "https://schema.org",
  "@type": "MarketingAgency",
  "name": "New Vision Marketing Agency",
  "alternateName": "وكالة نيو فيجن للتسويق",
  "url": "https://newvision.agency",
  "logo": "https://newvision.agency/assets/images/logo.webp",
  "image": "https://newvision.agency/assets/images/logo.webp",
  "description": "وكالة تسويق رقمي متكاملة تقدم حلول التسويق الرقمي، التصوير، السيو والذكاء الاصطناعي، التصميم، المونتاج، والبرمجة.",
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "SA / EG"
  },
  "sameAs": [
    "https://facebook.com/newvision",
    "https://instagram.com/newvision",
    "https://linkedin.com/company/newvision",
    "https://twitter.com/newvision"
  ],
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "New Vision Core Services",
    "itemListElement": [
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Digital Marketing" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Commercial Photography" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "SEO & GEO Optimization" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Graphic Design & Branding" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Video Editing & Production" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Web Design & Development" } }
    ]
  }
}
```

### 4.2 سكيمة الخدمات الفردية (Service Schema)
تُحقن تلقائياً في كل صفحة خدمة مع تفاصيل الخدمة، ومقدم الخدمة، والنتائج المتوقعة.

### 4.3 سكيمة المقالات التدوينية (BlogPosting Schema)
تتضمن تاريخ النشر، تاريخ التحديث، اسم الكاتب، والصورة البارزة مع قياساتها الدقيقة.

### 4.4 سكيمة الأسئلة الشائعة (FAQPage Schema)
تُستخرج تلقائياً من الأسئلة والأجوبة المحددة في المقال أو صفحة الخدمة، مما يمنح الصفحة فرصة الظهور الفوري في مربعات الإجابة المباشرة (Rich Snippets).

### 4.5 سكيمة مسار التنقل (BreadcrumbList Schema)
تسهل لمحركات البحث فهم البنية الشجرية للموقع وحساب الروابط الفرعية تلقائياً.

---

## 5. الأرشفة التقنية المتقدمة (Sitemap.xml, Robots.txt, Hreflang)

### 5.1 خريطة الموقع الديناميكية (`/sitemap.xml`)
- تولد على الخادم ديناميكياً وتشمل جميع الصفحات والمقالات والمشاريع المنشورة.
- دعم كامل لروابط اللغات البديلة `xhtml:link` مع `hreflang`:
```xml
<url>
  <loc>https://newvision.agency/ar/services/seo-geo</loc>
  <xhtml:link rel="alternate" hreflang="ar" href="https://newvision.agency/ar/services/seo-geo" />
  <xhtml:link rel="alternate" hreflang="en" href="https://newvision.agency/en/services/seo-geo" />
  <xhtml:link rel="alternate" hreflang="x-default" href="https://newvision.agency/ar/services/seo-geo" />
  <lastmod>2026-10-15T00:00:00Z</lastmod>
  <changefreq>weekly</changefreq>
  <priority>0.9</priority>
</url>
```

### 5.2 ملف التوجيه والتحكم في البوتات (`/robots.txt`)
يسمح صراحةً لكافة برامج الزحف لمحركات البحث وبوتات الذكاء الاصطناعي، مع حظر مسارات الإدارة الحساسة:

```txt
User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/admin

# Explicit AI and LLM Bot Permissions
User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: https://newvision.agency/sitemap.xml
```

---

## 6. قواعد كتابة المحتوى الصديق لمحركات الذكاء الاصطناعي

لضمان اقتباس محتوى New Vision كإجابة نموذجية في ChatGPT وPerplexity:

1. **بلوك الملخص التنفيذي (TL;DR Box):**
   - في أول 100 كلمة من المقال أو صفحة الخدمة، يوضع صندوق زجاجي ملخص يجيب مباشرة عن السؤال الرئيسي للمقال بلغة قاطعة خالية من الحشو.
2. **استخدام العناوين الاستفهامية الدقيقة:**
   - صياغة عناوين الـ H2 بصيغة الأسئلة التي يطرحها العملاء للذكاء الاصطناعي (مثل: "كيف تزيد العائد على الإنفاق الإعلاني في 2026؟").
3. **الجداول والقوائم النقطية (Structured Data in Prose):**
   - تقديم الإحصائيات والمقارنات في جداول واضحة، حيث تعتمد نماذج الـ LLM بشكل كبير على الجداول لاستخراج الحقائق المقارنة.
4. **نسب الحقائق والتأكيد المصدري:**
   - ذكر أرقام ونسب دقيقة من مشاريع New Vision الحقيقية لبناء "E-E-A-T" (الخبرة، التجربة، الموثوقية، والمصداقية).
