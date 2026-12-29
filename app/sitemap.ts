import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://newvisions-agency.com";

  let services: Array<{ slug: string; updatedAt: Date }> = [];
  let articles: Array<{ slug: string; updatedAt: Date }> = [];

  try {
    [services, articles] = await Promise.all([
      prisma.service.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.article.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);
  } catch (err) {
    console.warn("[sitemap DB fallback]:", err);
  }

  const coreRoutes = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/services", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/clients", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/articles", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/request-service", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/privacy-policy", priority: 0.5, changeFrequency: "yearly" as const },
    { path: "/terms", priority: 0.5, changeFrequency: "yearly" as const },
  ];

  const sitemapEntries: MetadataRoute.Sitemap = [];
  const now = new Date();

  const buildUrl = (locale: "en" | "ar", routePath: string) =>
    locale === "en"
      ? `${baseUrl}${routePath || "/"}`
      : `${baseUrl}/ar${routePath}`;

  // 1. Core Pages (English at clean root, Arabic at /ar)
  for (const route of coreRoutes) {
    const enUrl = buildUrl("en", route.path);
    const arUrl = buildUrl("ar", route.path);

    for (const locale of ["en", "ar"] as const) {
      sitemapEntries.push({
        url: locale === "en" ? enUrl : arUrl,
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: {
          languages: {
            en: enUrl,
            ar: arUrl,
          },
        },
      });
    }
  }

  // 2. Services Detail Pages
  for (const s of services) {
    const enUrl = buildUrl("en", `/services/${s.slug}`);
    const arUrl = buildUrl("ar", `/services/${s.slug}`);
    for (const locale of ["en", "ar"] as const) {
      sitemapEntries.push({
        url: locale === "en" ? enUrl : arUrl,
        lastModified: s.updatedAt,
        changeFrequency: "weekly",
        priority: 0.85,
        alternates: {
          languages: {
            en: enUrl,
            ar: arUrl,
          },
        },
      });
    }
  }

  // 3. Articles Detail Pages
  for (const a of articles) {
    const enUrl = buildUrl("en", `/articles/${a.slug}`);
    const arUrl = buildUrl("ar", `/articles/${a.slug}`);
    for (const locale of ["en", "ar"] as const) {
      sitemapEntries.push({
        url: locale === "en" ? enUrl : arUrl,
        lastModified: a.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
        alternates: {
          languages: {
            en: enUrl,
            ar: arUrl,
          },
        },
      });
    }
  }

  return sitemapEntries;
}
