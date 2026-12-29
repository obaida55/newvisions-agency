import { MetadataRoute } from "next";
import { getSiteSnapshot } from "@/lib/snapshot";
import { SITE_URL } from "@/lib/brand";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;
  const { services, articles, generatedAt } = await getSiteSnapshot();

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
  const lastModDefault = generatedAt ? new Date(generatedAt) : new Date();

  const buildUrl = (locale: "en" | "ar", routePath: string) =>
    locale === "en"
      ? `${baseUrl}${routePath || "/"}`
      : `${baseUrl}/ar${routePath}`;

  for (const route of coreRoutes) {
    const enUrl = buildUrl("en", route.path);
    const arUrl = buildUrl("ar", route.path);

    for (const locale of ["en", "ar"] as const) {
      sitemapEntries.push({
        url: locale === "en" ? enUrl : arUrl,
        lastModified: lastModDefault,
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

  for (const s of services) {
    const enUrl = buildUrl("en", `/services/${s.slug}`);
    const arUrl = buildUrl("ar", `/services/${s.slug}`);
    const mod = s.updatedAt ? new Date(s.updatedAt) : lastModDefault;
    for (const locale of ["en", "ar"] as const) {
      sitemapEntries.push({
        url: locale === "en" ? enUrl : arUrl,
        lastModified: mod,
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

  for (const a of articles) {
    const enUrl = buildUrl("en", `/articles/${a.slug}`);
    const arUrl = buildUrl("ar", `/articles/${a.slug}`);
    const mod = a.updatedAt ? new Date(a.updatedAt) : lastModDefault;
    for (const locale of ["en", "ar"] as const) {
      sitemapEntries.push({
        url: locale === "en" ? enUrl : arUrl,
        lastModified: mod,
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
