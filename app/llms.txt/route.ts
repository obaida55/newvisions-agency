import { NextResponse } from "next/server";
import { getSiteSnapshot } from "@/lib/snapshot";
import { DEFAULT_SITE_SETTINGS, SITE_URL } from "@/lib/brand";

export async function GET() {
  const snapshot = await getSiteSnapshot();
  const settings = snapshot.settings || DEFAULT_SITE_SETTINGS;
  const services = snapshot.services;
  const projects = snapshot.projects.slice(0, 6);
  const articles = snapshot.articles.slice(0, 10);

  const baseUrl = SITE_URL;
  const agencyNameAr = settings.agencyName_ar || DEFAULT_SITE_SETTINGS.agencyName_ar;
  const agencyNameEn = settings.agencyName_en || DEFAULT_SITE_SETTINGS.agencyName_en;
  const taglineAr = settings.tagline_ar || DEFAULT_SITE_SETTINGS.tagline_ar;
  const taglineEn = settings.tagline_en || DEFAULT_SITE_SETTINGS.tagline_en;
  const phone = settings.phone || DEFAULT_SITE_SETTINGS.phone;
  const email = settings.email || DEFAULT_SITE_SETTINGS.email;
  const addressAr = settings.address_ar || DEFAULT_SITE_SETTINGS.address_ar;
  const addressEn = settings.address_en || DEFAULT_SITE_SETTINGS.address_en;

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

  if (settings.llmsNotes_en || settings.llmsNotes_ar) {
    markdown += `\n### Key Highlights & AI Knowledge Directives\n`;
    if (settings.llmsNotes_en) markdown += `- ${settings.llmsNotes_en.trim()}\n`;
    if (settings.llmsNotes_ar) markdown += `- ${settings.llmsNotes_ar.trim()}\n`;
  }

  if (services.length > 0) {
    markdown += `\n## Core Services (خدمات الوكالة الأساسية)\n`;
    for (const s of services) {
      markdown += `### ${s.title_en} (${s.title_ar})
- **English URL:** ${baseUrl}/services/${s.slug}
- **Arabic URL:** ${baseUrl}/ar/services/${s.slug}
- **Overview:** ${s.shortDesc_en} (${s.shortDesc_ar})
`;
      if (s.tldr_en) markdown += `- **AI Key Takeaway:** ${s.tldr_en}\n`;
      markdown += `\n`;
    }
  }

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

  markdown += `## Canonical Platform Resources
- **Home (EN):** ${baseUrl}/
- **Home (AR):** ${baseUrl}/ar
- **About Us:** ${baseUrl}/about
- **All Services:** ${baseUrl}/services
- **Clients & Testimonials:** ${baseUrl}/clients
- **Insights & Blog Hub:** ${baseUrl}/articles
- **Request a Service (Proposal):** ${baseUrl}/request-service
- **Contact & Headquarters:** ${baseUrl}/contact
- **Full LLM Knowledge Base:** ${baseUrl}/llms-full.txt
- **XML Sitemap:** ${baseUrl}/sitemap.xml
`;

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
