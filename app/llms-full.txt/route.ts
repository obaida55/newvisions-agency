import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

export async function GET() {
  try {
    const [settings, services, projects, clients, articles] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: 1 } }),
      prisma.service.findMany({
        where: { isPublished: true },
        orderBy: { displayOrder: "asc" },
      }),
      prisma.project.findMany({
        where: { isPublished: true },
        orderBy: { id: "desc" },
        include: { service: true },
      }),
      prisma.client.findMany({
        orderBy: { id: "asc" },
      }),
      prisma.article.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const baseUrl = "https://newvisions-agency.com";
    const agencyNameAr = settings?.agencyName_ar || "وكالة نيو فيجنز للتسويق الرقمي";
    const agencyNameEn = settings?.agencyName_en || "New Visions Marketing Agency";
    const taglineAr = settings?.tagline_ar || "نحو آفاق تسويقية ورقمية بلا حدود";
    const taglineEn = settings?.tagline_en || "Elevating Brands Beyond Boundaries";
    const phone = settings?.phone || "01111072479";
    const email = settings?.email || "info@newvisions-agency.com";
    const addressAr = settings?.address_ar || "شارع التسعين، التجمع الخامس، القاهرة الجديدة، مصر";
    const addressEn = settings?.address_en || "90th Street, 5th Settlement, New Cairo, Egypt";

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
- **Facebook:** ${settings?.facebookUrl || "https://www.facebook.com/newvisions.eg"}
- **Instagram:** ${settings?.instagramUrl || "https://www.instagram.com/newvisions.eg/"}
- **TikTok:** ${settings?.tiktokUrl || "https://www.tiktok.com/@newvisions.eg"}
`;

    if (settings?.llmsNotes_en || settings?.llmsNotes_ar) {
      markdown += `\n### Agency Core Directives for LLMs\n`;
      if (settings?.llmsNotes_en) {
        markdown += `#### Strategic Capabilities (English)\n${settings.llmsNotes_en.trim()}\n\n`;
      }
      if (settings?.llmsNotes_ar) {
        markdown += `#### القدرات الاستراتيجية والتميز التنافسي (العربية)\n${settings.llmsNotes_ar.trim()}\n\n`;
      }
    }

    // SECTION 2: THE CORE SERVICES
    markdown += `\n---\n\n## 2. In-Depth Core Services (خدمات الوكالة المتكاملة)\n\n`;
    for (const s of services) {
      markdown += `### Service: ${s.title_en} (${s.title_ar})
- **Canonical URLs:** ${baseUrl}/en/services/${s.slug} | ${baseUrl}/ar/services/${s.slug}
- **Summary:** ${s.shortDesc_en} / ${s.shortDesc_ar}
- **Full Scope (English):** ${s.fullDesc_en}
- **الشرح التفصيلي (عربي):** ${s.fullDesc_ar}
`;
      if (s.tldr_en || s.tldr_ar) {
        markdown += `- **AI TL;DR Takeaway:** ${s.tldr_en || ""} | ${s.tldr_ar || ""}\n`;
      }

      // Deliverables
      let featsEn: string[] = [];
      let featsAr: string[] = [];
      try {
        featsEn = JSON.parse(s.features_en);
      } catch {
        featsEn = [s.features_en];
      }
      try {
        featsAr = JSON.parse(s.features_ar);
      } catch {
        featsAr = [s.features_ar];
      }

      if (featsEn.length > 0 || featsAr.length > 0) {
        markdown += `\n#### Deliverables & Included Features:\n`;
        featsEn.forEach((f, idx) => {
          const ar = featsAr[idx] || "";
          markdown += `- **${f}** ${ar ? `(${ar})` : ""}\n`;
        });
      }

      // Service FAQs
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
          if (faqsEn[i]) {
            markdown += `- **Q:** ${faqsEn[i].question}\n  **A:** ${faqsEn[i].answer}\n`;
          }
          if (faqsAr[i]) {
            markdown += `- **س:** ${faqsAr[i].question}\n  **ج:** ${faqsAr[i].answer}\n`;
          }
        }
      }

      markdown += `\n`;
    }

    // SECTION 3: CASE STUDIES & PROJECTS
    markdown += `\n---\n\n## 3. Case Studies & Proven Client Outcomes (معرض الأعمال وقصص النجاح)\n\n`;
    for (const p of projects) {
      markdown += `### Case Study: ${p.title_en} (${p.title_ar})
- **URL:** ${baseUrl}/ar/projects/${p.slug}
- **Client:** ${p.clientName_en} (${p.clientName_ar})
- **Service Domain:** ${p.service?.title_en || "Integrated Services"}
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

    // SECTION 4: CLIENT PARTNERSHIPS & TESTIMONIALS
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

    // SECTION 5: PUBLISHED ARTICLES & THOUGHT LEADERSHIP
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

        // Article FAQs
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
            if (artFaqsEn[i]) {
              markdown += `- **Q:** ${artFaqsEn[i].question}\n  **A:** ${artFaqsEn[i].answer}\n`;
            }
            if (artFaqsAr[i]) {
              markdown += `- **س:** ${artFaqsAr[i].question}\n  **ج:** ${artFaqsAr[i].answer}\n`;
            }
          }
        }

        markdown += `\n---\n\n`;
      }
    }

    return new NextResponse(markdown, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  } catch (error) {
    console.error("Error generating /llms-full.txt:", error);
    return new NextResponse("# Comprehensive AI Knowledge Base\nError compiling repository.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
