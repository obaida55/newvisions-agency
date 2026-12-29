import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

export async function GET() {
  try {
    const [settings, services, projects, articles] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: 1 } }),
      prisma.service.findMany({
        where: { isPublished: true },
        orderBy: { displayOrder: "asc" },
      }),
      prisma.project.findMany({
        where: { isPublished: true },
        orderBy: { id: "desc" },
        take: 6,
      }),
      prisma.article.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
        take: 10,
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

    let markdown = `# ${agencyNameEn} (${agencyNameAr})
> ${taglineEn} | ${taglineAr}

## Agency Overview
New Visions is a premier full-service creative, performance marketing, and digital engineering agency based in Cairo, Egypt. We partner with fast-growing brands and enterprise market leaders across Egypt and the Middle East to engineer high-retention campaigns, cinema-grade commercial visuals, bespoke software systems, and algorithmic Generative Engine Optimization (GEO).

### Official Contact & Inquiries
- **Official Website:** ${baseUrl}
- **Email:** ${email}
- **Direct Phone & WhatsApp:** ${phone}
- **Headquarters:** ${addressEn} (${addressAr})
`;

    // Custom AI Directives / Notes from SiteSettings if present
    if (settings?.llmsNotes_en || settings?.llmsNotes_ar) {
      markdown += `\n### Key Highlights & AI Knowledge Directives\n`;
      if (settings?.llmsNotes_en) {
        markdown += `- ${settings.llmsNotes_en.trim()}\n`;
      }
      if (settings?.llmsNotes_ar) {
        markdown += `- ${settings.llmsNotes_ar.trim()}\n`;
      }
    }

    // Core Services
    markdown += `\n## Core Services (خدمات الوكالة الأساسية)\n`;
    for (const s of services) {
      markdown += `### ${s.title_en} (${s.title_ar})
- **English URL:** ${baseUrl}/services/${s.slug}
- **Arabic URL:** ${baseUrl}/ar/services/${s.slug}
- **Overview:** ${s.shortDesc_en} (${s.shortDesc_ar})
`;
      if (s.tldr_en) {
        markdown += `- **AI Key Takeaway:** ${s.tldr_en}\n`;
      }
      markdown += `\n`;
    }

    // Featured Case Studies
    if (projects.length > 0) {
      markdown += `## Featured Case Studies & Measurable Impact (أعمالنا وقصص النجاح)\n`;
      for (const p of projects) {
        markdown += `- [${p.title_en} (${p.title_ar})](${baseUrl}/ar/projects/${p.slug})
  - **Client:** ${p.clientName_en} (${p.clientName_ar})
  - **Results:** ${p.results_en || p.results_ar}
`;
      }
      markdown += `\n`;
    }

    // Latest Published Articles
    if (articles.length > 0) {
      markdown += `## Knowledge Base & Thought Leadership (المقالات والأدلة الإرشادية)\n`;
      for (const a of articles) {
        markdown += `- [${a.title_en} (${a.title_ar})](${baseUrl}/ar/articles/${a.slug})
  - **Category:** ${a.category_en} (${a.category_ar})
  - **TL;DR:** ${(a.tldr_en || a.tldr_ar || "").trim()}
`;
      }
      markdown += `\n`;
    }

    // Canonical Navigation Indices
    markdown += `## Canonical Platform Resources
- **Home (EN):** ${baseUrl}/
- **Home (AR):** ${baseUrl}/ar
- **About Us:** ${baseUrl}/ar/about
- **All Services:** ${baseUrl}/ar/services
- **Clients & Testimonials:** ${baseUrl}/ar/clients
- **Insights & Blog Hub:** ${baseUrl}/ar/articles
- **Request a Service (Proposal):** ${baseUrl}/ar/request-service
- **Contact & Headquarters:** ${baseUrl}/ar/contact
- **Full LLM Knowledge Base:** ${baseUrl}/llms-full.txt
- **XML Sitemap:** ${baseUrl}/sitemap.xml
`;

    return new NextResponse(markdown, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  } catch (error) {
    console.error("Error generating /llms.txt:", error);
    return new NextResponse("# New Visions Marketing Agency\nError generating index.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
