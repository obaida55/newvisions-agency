import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://newvisions-agency.com";

  const aiAndSearchCrawlers = [
    "*",
    "Googlebot",
    "AdsBot-Google",
    "AdsBot-Google-Mobile",
    "Bingbot",
    "Applebot",
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "PerplexityBot",
    "ClaudeBot",
    "anthropic-ai",
    "Google-Extended",
    "cohere-ai",
  ];

  return {
    rules: aiAndSearchCrawlers.map((crawler) => ({
      userAgent: crawler,
      allow: ["/"],
      disallow: ["/admin/", "/api/"],
    })),
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
