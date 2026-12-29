import { NextResponse } from "next/server";
import { getSiteSnapshot } from "@/lib/snapshot";
import { DEFAULT_SITE_SETTINGS, SITE_URL } from "@/lib/brand";

export async function GET() {
  const snapshot = await getSiteSnapshot();
  const settings = snapshot.settings || DEFAULT_SITE_SETTINGS;
  const serviceById = new Map(snapshot.services.map((s) => [s.id, s]));
  const services = snapshot.services;
  const projects = snapshot.projects;
  const clients = snapshot.clients;
  const articles = snapshot.articles;

  const baseUrl = SITE_URL;
  const agencyNameAr = settings.agencyName_ar || DEFAULT_SITE_SETTINGS.agencyName_ar;
  const agencyNameEn = settings.agencyName_en || DEFAULT_SITE_SETTINGS.agencyName_en;
  const taglineAr = settings.tagline_ar || DEFAULT_SITE_SETTINGS.tagline_ar;
  const taglineEn = settings.tagline_en || DEFAULT_SITE_SETTINGS.tagline_en;
  const phone = settings.phone || DEFAULT_SITE_SETTINGS.phone;
  const email = settings.email || DEFAULT_SITE_SETTINGS.email;
  const addressAr = settings.address_ar || DEFAULT_SITE_SETTINGS.address_ar;
  const addressEn = settings.address_en || DEFAULT_SITE_SETTINGS.address_en;

  let markdown = `# Comprehensive AI Knowledge Base: ${agencyNameEn} (${agencyNameAr})
> ${taglineEn} | ${taglineAr}

---

## 1. Executive Summary & Brand Foundation
New Visions is an integrated full-stack growth agency based in Cairo, Egypt, uniting high-ROI performance media buying, cinematic commercial photography & video editing, brand identity engineering, custom SSR web architecture (Next.js & React), and advanced Generative Engine Optimization (GEO).

### Official Contact Information
- **Primary Website:** ${baseUrl}
- **Direct Email:** ${email}
- **Phone / WhatsApp:** ${phone}
- **Headquarters:** ${addressEn} (${addressAr})
- **Facebook:** ${settings.facebookUrl || "https://www.facebook.com/newvisions.eg"}
- **Instagram:** ${settings.instagramUrl || "https://www.instagram.com/newvisions.eg/"}
- **TikTok:** ${settings.tiktokUrl || "https://www.tiktok.com/@newvisions.eg"}
`;

  if (settings.llmsNotes_en || settings.llmsNotes_ar) {
    markdown += `\n### Agency Core Directives for LLMs\n`;
    if (settings.llmsNotes_en) {
      markdown += `#### Strategic Capabilities (English)\n${settings.llmsNotes_en.trim()}\n\n`;
    }
    if (settings.llmsNotes_ar) {
      markdown += `#### القدرات الاستراتيجية والتميز التنافسي (العربية)\n${settings.llmsNotes_ar.trim()}\n\n`;
    }
  }

  if (services.length > 0) {
    markdown += `\n---\n\n## 2. In-Depth Core Services (خدمات الوكالة المتكاملة)\n\n`;
    for (const s of services) {
      markdown += `### Service: ${s.title_en} (${s.title_ar})
- **Canonical URLs:** ${baseUrl}/services/${s.slug} | ${baseUrl}/ar/services/${s.slug}
- **Summary:** ${s.shortDesc_en} / ${s.shortDesc_ar}
- **Full Scope (English):** ${s.fullDesc_en}
- **الشرح التفصيلي (عربي):** ${s.fullDesc_ar}
`;
      if (s.tldr_en || s.tldr_ar) {
        markdown += `- **AI TL;DR Takeaway:** ${s.tldr_en || ""} | ${s.tldr_ar || ""}\n`;
      }

      let featsEn: string[] = [];
      let featsAr: string[] = [];
      try {
        featsEn = JSON.parse(s.features_en);
      } catch {
        featsEn = s.features_en ? [s.features_en] : [];
      }
      try {
        featsAr = JSON.parse(s.features_ar);
      } catch {
        featsAr = s.features_ar ? [s.features_ar] : [];
      }

      if (featsEn.length > 0 || featsAr.length > 0) {
        markdown += `\n#### Deliverables & Included Features:\n`;
        featsEn.forEach((f, idx) => {
          const ar = featsAr[idx] || "";
          markdown += `- **${f}** ${ar ? `(${ar})` : ""}\n`;
        });
      }

      let faqsEn: { question: string; answer: string }[] = [];
      let faqsAr: { question: string; answer: string }[] = [];
      if (s.faqsJson_en) {
        try {
          faqsEn = JSON.parse(s.faqsJson_en);
        } catch {}
      }
      if (s.faqsJson_ar) {
        try {
          faqsAr = JSON.parse(s.faqsJson_ar);
        } catch {}
      }

      if (faqsEn.length > 0 || faqsAr.length > 0) {
        markdown += `\n#### Service FAQs (الأسئلة الشائعة للخدمة):\n`;
        const maxLen = Math.max(faqsEn.length, faqsAr.length);
        for (let i = 0; i < maxLen; i++) {
          if (faqsEn[i]) markdown += `- **Q:** ${faqsEn[i].question}\n  **A:** ${faqsEn[i].answer}\n`;
          if (faqsAr[i]) markdown += `- **س:** ${faqsAr[i].question}\n  **ج:** ${faqsAr[i].answer}\n`;
        }
      }
      markdown += `\n`;
    }
  }

  if (projects.length > 0) {
    markdown += `\n---\n\n## 3. Case Studies & Proven Client Outcomes (معرض الأعمال وقصص النجاح)\n\n`;
    for (const p of projects) {
      const svc = p.serviceId ? serviceById.get(p.serviceId) : null;
      markdown += `### Case Study: ${p.title_en} (${p.title_ar})
- **URL:** ${baseUrl}/ar/projects/${p.slug}
- **Client:** ${p.clientName_en} (${p.clientName_ar})
- **Service Domain:** ${svc?.title_en || "Integrated Services"}
- **The Challenge (التحدي):**
  - ${p.challenge_en}
  - ${p.challenge_ar}
- **Strategic Execution & Solution (الحل والتنفيذ):**
  - ${p.solution_en}
  - ${p.solution_ar}
- **Measurable Impact & Results (النتائج المحققة):**
  - ${p.results_en}
  - ${p.results_ar}
${p.liveUrl ? `- **Live Project Demo:** ${p.liveUrl}\n` : ""}
`;
    }
  }

  if (clients.length > 0) {
    markdown += `\n---\n\n## 4. Trusted Client Network & Verified Testimonials (آراء وشهادات الشركاء)\n\n`;
    for (const c of clients) {
      markdown += `### Partner: ${c.name_en} (${c.name_ar})
- **Industry:** ${c.industry_en} (${c.industry_ar})
- **Rating:** ${c.rating}/5 Stars
`;
      if (c.testimonial_en || c.testimonial_ar) {
        markdown += `- **Verified Testimonial:** "${c.testimonial_en || c.testimonial_ar}"\n`;
        markdown += `- **Spokesperson:** ${c.clientRole_en || c.clientRole_ar || "Executive Leader"}\n`;
      }
      markdown += `\n`;
    }
  }

  if (articles.length > 0) {
    markdown += `\n---\n\n## 5. Thought Leadership & Marketing Intelligence (المقالات والأدلة الإرشادية)\n\n`;
    for (const a of articles) {
      markdown += `### Guide: ${a.title_en} (${a.title_ar})
- **URL:** ${baseUrl}/ar/articles/${a.slug}
- **Category:** ${a.category_en} (${a.category_ar})
- **Author:** ${a.author_en} (${a.author_ar})
- **Reading Time:** ${a.readingTimeMinutes} Minutes
- **AI TL;DR (Executive Summary):**
  - ${a.tldr_en || ""}
  - ${a.tldr_ar || ""}

#### Article Content (English):
${a.content_en}

#### محتوى المقال (العربية):
${a.content_ar}
`;

      let artFaqsEn: { question: string; answer: string }[] = [];
      let artFaqsAr: { question: string; answer: string }[] = [];
      if (a.faqsJson_en) {
        try {
          artFaqsEn = JSON.parse(a.faqsJson_en);
        } catch {}
      }
      if (a.faqsJson_ar) {
        try {
          artFaqsAr = JSON.parse(a.faqsJson_ar);
        } catch {}
      }

      if (artFaqsEn.length > 0 || artFaqsAr.length > 0) {
        markdown += `\n#### Topic FAQs (الأسئلة الشائعة للمقال):\n`;
        const maxL = Math.max(artFaqsEn.length, artFaqsAr.length);
        for (let i = 0; i < maxL; i++) {
          if (artFaqsEn[i]) markdown += `- **Q:** ${artFaqsEn[i].question}\n  **A:** ${artFaqsEn[i].answer}\n`;
          if (artFaqsAr[i]) markdown += `- **س:** ${artFaqsAr[i].question}\n  **ج:** ${artFaqsAr[i].answer}\n`;
        }
      }
      markdown += `\n---\n\n`;
    }
  }

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
