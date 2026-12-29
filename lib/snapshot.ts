import { put } from "@vercel/blob";
import fs from "node:fs/promises";
import path from "node:path";
import { unstable_cache, revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { DEFAULT_SITE_SETTINGS } from "@/lib/brand";
import { isDataUrl } from "@/lib/security";

export const SNAPSHOT_PATHNAME = "snapshots/site-content.json";
export const SNAPSHOT_CACHE_TAG = "site-snapshot";

export interface SnapshotSettings {
  agencyName_ar: string;
  agencyName_en: string;
  tagline_ar: string;
  tagline_en: string;
  phone: string;
  whatsapp: string;
  email: string;
  address_ar: string;
  address_en: string;
  facebookUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  metaTitleDefault_ar: string;
  metaTitleDefault_en: string;
  metaDescDefault_ar: string;
  metaDescDefault_en: string;
  llmsNotes_ar: string | null;
  llmsNotes_en: string | null;
  geoLatitude: string | null;
  geoLongitude: string | null;
  geoRegion: string | null;
  geoPlacename: string | null;
  geoCountry: string | null;
  targetLocations: string | null;
  targetKeywords_ar: string | null;
  targetKeywords_en: string | null;
  googleSiteVerification: string | null;
  schemaOrgType: string | null;
  serviceAreaJson: string | null;
  ogDefaultImage: string | null;
}

export interface SnapshotService {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  shortDesc_ar: string;
  shortDesc_en: string;
  fullDesc_ar: string;
  fullDesc_en: string;
  icon: string;
  features_ar: string;
  features_en: string;
  displayOrder: number;
  metaTitle_ar: string | null;
  metaTitle_en: string | null;
  metaDesc_ar: string | null;
  metaDesc_en: string | null;
  keywords_ar: string | null;
  keywords_en: string | null;
  canonicalUrl: string | null;
  ogImage: string | null;
  tldr_ar: string | null;
  tldr_en: string | null;
  faqsJson_ar: string | null;
  faqsJson_en: string | null;
  updatedAt: string;
}

export interface SnapshotProject {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  challenge_ar: string;
  challenge_en: string;
  solution_ar: string;
  solution_en: string;
  results_ar: string;
  results_en: string;
  serviceId: number | null;
  clientName_ar: string;
  clientName_en: string;
  liveUrl: string | null;
  thumbnail: string;
  galleryJson: string | null;
  isFeatured: boolean;
  metaTitle_ar: string | null;
  metaTitle_en: string | null;
  metaDesc_ar: string | null;
  metaDesc_en: string | null;
  keywords_ar: string | null;
  keywords_en: string | null;
  canonicalUrl: string | null;
  ogImage: string | null;
  tldr_ar: string | null;
  tldr_en: string | null;
  faqsJson_ar: string | null;
  faqsJson_en: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SnapshotClientCategory {
  id: number;
  name_ar: string;
  name_en: string;
  displayOrder: number;
}

export interface SnapshotClient {
  id: number;
  name_ar: string;
  name_en: string;
  logoUrl: string;
  industry_ar: string;
  industry_en: string;
  categoryId: number | null;
  testimonial_ar: string | null;
  testimonial_en: string | null;
  clientRole_ar: string | null;
  clientRole_en: string | null;
  rating: number;
  isFeatured: boolean;
}

export interface SnapshotArticle {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  content_ar: string;
  content_en: string;
  tldr_ar: string | null;
  tldr_en: string | null;
  faqsJson_ar: string | null;
  faqsJson_en: string | null;
  featuredImage: string;
  altText_ar: string;
  altText_en: string;
  category_ar: string;
  category_en: string;
  readingTimeMinutes: number;
  author_ar: string;
  author_en: string;
  serviceId: number | null;
  metaTitle_ar: string | null;
  metaTitle_en: string | null;
  metaDesc_ar: string | null;
  metaDesc_en: string | null;
  keywords_ar: string | null;
  keywords_en: string | null;
  canonicalUrl: string | null;
  ogImage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSnapshot {
  version: number;
  generatedAt: string;
  settings: SnapshotSettings;
  services: SnapshotService[];
  projects: SnapshotProject[];
  clientCategories: SnapshotClientCategory[];
  clients: SnapshotClient[];
  articles: SnapshotArticle[];
}

const DEFAULT_SNAPSHOT_SETTINGS: SnapshotSettings = {
  agencyName_ar: DEFAULT_SITE_SETTINGS.agencyName_ar,
  agencyName_en: DEFAULT_SITE_SETTINGS.agencyName_en,
  tagline_ar: DEFAULT_SITE_SETTINGS.tagline_ar,
  tagline_en: DEFAULT_SITE_SETTINGS.tagline_en,
  phone: DEFAULT_SITE_SETTINGS.phone,
  whatsapp: DEFAULT_SITE_SETTINGS.whatsapp,
  email: DEFAULT_SITE_SETTINGS.email,
  address_ar: DEFAULT_SITE_SETTINGS.address_ar,
  address_en: DEFAULT_SITE_SETTINGS.address_en,
  facebookUrl: DEFAULT_SITE_SETTINGS.facebookUrl,
  instagramUrl: DEFAULT_SITE_SETTINGS.instagramUrl,
  tiktokUrl: DEFAULT_SITE_SETTINGS.tiktokUrl,
  linkedinUrl: DEFAULT_SITE_SETTINGS.linkedinUrl,
  twitterUrl: DEFAULT_SITE_SETTINGS.twitterUrl,
  metaTitleDefault_ar: DEFAULT_SITE_SETTINGS.metaTitleDefault_ar,
  metaTitleDefault_en: DEFAULT_SITE_SETTINGS.metaTitleDefault_en,
  metaDescDefault_ar: DEFAULT_SITE_SETTINGS.metaDescDefault_ar,
  metaDescDefault_en: DEFAULT_SITE_SETTINGS.metaDescDefault_en,
  llmsNotes_ar: null,
  llmsNotes_en: null,
  geoLatitude: "30.0444",
  geoLongitude: "31.2357",
  geoRegion: "EG-C",
  geoPlacename: "Cairo, Egypt",
  geoCountry: "EG",
  targetLocations: null,
  targetKeywords_ar: null,
  targetKeywords_en: null,
  googleSiteVerification: null,
  schemaOrgType: "ProfessionalService",
  serviceAreaJson: null,
  ogDefaultImage: "/assets/images/og-cover.webp",
};

export const EMPTY_SNAPSHOT: SiteSnapshot = {
  version: 1,
  generatedAt: "",
  settings: { ...DEFAULT_SNAPSHOT_SETTINGS },
  services: [],
  projects: [],
  clientCategories: [],
  clients: [],
  articles: [],
};

// Keep last known good snapshot in instance memory so transient fetch errors never wipe content
let lastGoodSnapshot: SiteSnapshot | null = null;

function sanitizeAssetUrl(url: string | null | undefined, fallback = ""): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (!trimmed || isDataUrl(trimmed)) return fallback;
  return trimmed;
}

function sanitizeGalleryJson(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const cleaned = parsed.filter(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0 && !isDataUrl(item)
    );
    return cleaned.length > 0 ? JSON.stringify(cleaned) : null;
  } catch {
    return null;
  }
}

export function resolveSnapshotUrl(): string | null {
  const explicit = process.env.SITE_SNAPSHOT_URL?.trim();
  if (explicit) return explicit;

  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (token) {
    // Vercel Blob RW token format: vercel_blob_rw_<storeId>_<secret>
    const match = token.match(/^vercel_blob_rw_([^_]+)_/);
    if (match?.[1]) {
      return `https://${match[1].toLowerCase()}.public.blob.vercel-storage.com/${SNAPSHOT_PATHNAME}`;
    }
  }
  return null;
}

function isValidSnapshot(value: unknown): value is SiteSnapshot {
  if (!value || typeof value !== "object") return false;
  const obj = value as Partial<SiteSnapshot>;
  return (
    typeof obj.version === "number" &&
    obj.settings !== undefined &&
    Array.isArray(obj.services) &&
    Array.isArray(obj.projects) &&
    Array.isArray(obj.clientCategories) &&
    Array.isArray(obj.clients) &&
    Array.isArray(obj.articles)
  );
}

async function fetchSnapshotFromSource(): Promise<SiteSnapshot> {
  // Optional local file source for offline/local verification tests
  const localPath = process.env.SNAPSHOT_FILE_PATH?.trim();
  if (localPath) {
    const raw = await fs.readFile(path.resolve(localPath), "utf8");
    const parsed = JSON.parse(raw);
    if (!isValidSnapshot(parsed)) {
      throw new Error("Invalid local snapshot JSON");
    }
    lastGoodSnapshot = parsed;
    return parsed;
  }

  const snapshotUrl = resolveSnapshotUrl();
  if (!snapshotUrl) {
    throw new Error("Snapshot URL not configured");
  }

  const res = await fetch(snapshotUrl, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`Snapshot HTTP ${res.status}`);
  }

  const parsed = (await res.json()) as unknown;
  if (!isValidSnapshot(parsed)) {
    throw new Error("Invalid snapshot schema");
  }

  lastGoodSnapshot = parsed;
  return parsed;
}

// On-demand cached loader: NEVER polls on a timer, ONLY refreshes via revalidateTag("site-snapshot").
// Throws when source fails so Next.js retains the previous good cached entry instead of caching empty data.
const loadCachedSnapshot = unstable_cache(
  async (): Promise<SiteSnapshot> => fetchSnapshotFromSource(),
  ["site-content-snapshot-v1"],
  { tags: [SNAPSHOT_CACHE_TAG] }
);

export async function getSiteSnapshot(): Promise<SiteSnapshot> {
  try {
    return await loadCachedSnapshot();
  } catch (err) {
    console.warn("[Snapshot Fallback]:", err instanceof Error ? err.message : err);
    if (lastGoodSnapshot) return lastGoodSnapshot;
    return EMPTY_SNAPSHOT;
  }
}

/**
 * Strictly builds a public-only JSON snapshot from PostgreSQL.
 * Excludes ServiceRequest, ContactMessage, User, passwordHash, and all secrets.
 * Strips any legacy data: URLs so the snapshot stays lightweight.
 */
export async function buildSnapshotFromDatabase(): Promise<SiteSnapshot> {
  const [settingsRow, servicesRows, projectsRows, categoriesRows, clientsRows, articlesRows] =
    await Promise.all([
      prisma.siteSettings.findUnique({
        where: { id: 1 },
        select: {
          agencyName_ar: true,
          agencyName_en: true,
          tagline_ar: true,
          tagline_en: true,
          phone: true,
          whatsapp: true,
          email: true,
          address_ar: true,
          address_en: true,
          facebookUrl: true,
          instagramUrl: true,
          tiktokUrl: true,
          linkedinUrl: true,
          twitterUrl: true,
          metaTitleDefault_ar: true,
          metaTitleDefault_en: true,
          metaDescDefault_ar: true,
          metaDescDefault_en: true,
          llmsNotes_ar: true,
          llmsNotes_en: true,
          geoLatitude: true,
          geoLongitude: true,
          geoRegion: true,
          geoPlacename: true,
          geoCountry: true,
          targetLocations: true,
          targetKeywords_ar: true,
          targetKeywords_en: true,
          googleSiteVerification: true,
          schemaOrgType: true,
          serviceAreaJson: true,
          ogDefaultImage: true,
        },
      }),
      prisma.service.findMany({
        where: { isPublished: true },
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          slug: true,
          title_ar: true,
          title_en: true,
          shortDesc_ar: true,
          shortDesc_en: true,
          fullDesc_ar: true,
          fullDesc_en: true,
          icon: true,
          features_ar: true,
          features_en: true,
          displayOrder: true,
          metaTitle_ar: true,
          metaTitle_en: true,
          metaDesc_ar: true,
          metaDesc_en: true,
          keywords_ar: true,
          keywords_en: true,
          canonicalUrl: true,
          ogImage: true,
          tldr_ar: true,
          tldr_en: true,
          faqsJson_ar: true,
          faqsJson_en: true,
          updatedAt: true,
        },
      }),
      prisma.project.findMany({
        where: { isPublished: true },
        orderBy: { id: "asc" },
        select: {
          id: true,
          slug: true,
          title_ar: true,
          title_en: true,
          description_ar: true,
          description_en: true,
          challenge_ar: true,
          challenge_en: true,
          solution_ar: true,
          solution_en: true,
          results_ar: true,
          results_en: true,
          serviceId: true,
          clientName_ar: true,
          clientName_en: true,
          liveUrl: true,
          thumbnail: true,
          galleryJson: true,
          isFeatured: true,
          metaTitle_ar: true,
          metaTitle_en: true,
          metaDesc_ar: true,
          metaDesc_en: true,
          keywords_ar: true,
          keywords_en: true,
          canonicalUrl: true,
          ogImage: true,
          tldr_ar: true,
          tldr_en: true,
          faqsJson_ar: true,
          faqsJson_en: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.clientCategory.findMany({
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        select: {
          id: true,
          name_ar: true,
          name_en: true,
          displayOrder: true,
        },
      }),
      prisma.client.findMany({
        orderBy: { id: "asc" },
        select: {
          id: true,
          name_ar: true,
          name_en: true,
          logoUrl: true,
          industry_ar: true,
          industry_en: true,
          categoryId: true,
          testimonial_ar: true,
          testimonial_en: true,
          clientRole_ar: true,
          clientRole_en: true,
          rating: true,
          isFeatured: true,
        },
      }),
      prisma.article.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          slug: true,
          title_ar: true,
          title_en: true,
          content_ar: true,
          content_en: true,
          tldr_ar: true,
          tldr_en: true,
          faqsJson_ar: true,
          faqsJson_en: true,
          featuredImage: true,
          altText_ar: true,
          altText_en: true,
          category_ar: true,
          category_en: true,
          readingTimeMinutes: true,
          author_ar: true,
          author_en: true,
          serviceId: true,
          metaTitle_ar: true,
          metaTitle_en: true,
          metaDesc_ar: true,
          metaDesc_en: true,
          keywords_ar: true,
          keywords_en: true,
          canonicalUrl: true,
          ogImage: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
    ]);

  const settings: SnapshotSettings = settingsRow
    ? {
        ...settingsRow,
        ogDefaultImage: sanitizeAssetUrl(
          settingsRow.ogDefaultImage,
          "/assets/images/og-cover.webp"
        ),
      }
    : { ...DEFAULT_SNAPSHOT_SETTINGS };

  return {
    version: 1,
    generatedAt: new Date().toISOString(),
    settings,
    services: servicesRows.map((s) => ({
      ...s,
      ogImage: sanitizeAssetUrl(s.ogImage) || null,
      updatedAt: s.updatedAt.toISOString(),
    })),
    projects: projectsRows.map((p) => ({
      ...p,
      thumbnail: sanitizeAssetUrl(p.thumbnail, "/assets/images/og-cover.webp"),
      galleryJson: sanitizeGalleryJson(p.galleryJson),
      ogImage: sanitizeAssetUrl(p.ogImage) || null,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    })),
    clientCategories: categoriesRows,
    clients: clientsRows.map((c) => ({
      ...c,
      logoUrl: sanitizeAssetUrl(c.logoUrl, ""),
    })),
    articles: articlesRows.map((a) => ({
      ...a,
      featuredImage: sanitizeAssetUrl(
        a.featuredImage,
        "/assets/images/og-cover.webp"
      ),
      ogImage: sanitizeAssetUrl(a.ogImage) || null,
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    })),
  };
}

export interface PublishSnapshotResult {
  snapshotUpdated: boolean;
  url?: string;
  generatedAt?: string;
  bytes?: number;
  snapshotWarning?: string;
  counts?: {
    services: number;
    projects: number;
    clientCategories: number;
    clients: number;
    articles: number;
  };
}

export async function publishSnapshotAndRevalidate(
  affectedPaths: string[] = []
): Promise<PublishSnapshotResult> {
  try {
    const snapshot = await buildSnapshotFromDatabase();
    const json = JSON.stringify(snapshot);
    const bytes = Buffer.byteLength(json, "utf8");

    let publishedUrl: string | undefined;

    const localPath = process.env.SNAPSHOT_FILE_PATH?.trim();
    if (localPath) {
      const target = path.resolve(localPath);
      await fs.mkdir(path.dirname(target), { recursive: true });
      const tmp = `${target}.tmp`;
      await fs.writeFile(tmp, json, "utf8");
      await fs.rename(tmp, target);
      publishedUrl = target;
    } else {
      const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
      if (!blobToken) {
        return {
          snapshotUpdated: false,
          snapshotWarning:
            "تم الحفظ في قاعدة البيانات، لكن تعذر تحديث النسخة المنشورة لأن BLOB_READ_WRITE_TOKEN غير مضبوط. النسخة القديمة ما زالت فعّالة.",
        };
      }

      const blob = await put(SNAPSHOT_PATHNAME, json, {
        access: "public",
        allowOverwrite: true,
        addRandomSuffix: false,
        cacheControlMaxAge: 60,
        contentType: "application/json; charset=utf-8",
        token: blobToken,
      });
      publishedUrl = blob.url;
    }

    lastGoodSnapshot = snapshot;

    // On-demand targeted revalidation ONLY
    try {
      revalidateTag(SNAPSHOT_CACHE_TAG);
      for (const p of new Set(affectedPaths)) {
        revalidatePath(p);
      }
    } catch {}

    return {
      snapshotUpdated: true,
      url: publishedUrl,
      generatedAt: snapshot.generatedAt,
      bytes,
      counts: {
        services: snapshot.services.length,
        projects: snapshot.projects.length,
        clientCategories: snapshot.clientCategories.length,
        clients: snapshot.clients.length,
        articles: snapshot.articles.length,
      },
    };
  } catch (err) {
    console.error("[Snapshot Publish Error]:", err);
    return {
      snapshotUpdated: false,
      snapshotWarning:
        "تم الحفظ في قاعدة البيانات، لكن فشل تحديث نسخة الـ snapshot على Blob. النسخة القديمة ما زالت ظاهرة للزوار — يمكنك المحاولة من زر التحديث اليدوي.",
    };
  }
}
