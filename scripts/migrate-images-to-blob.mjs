/**
 * Manual migration script: moves legacy data: URL images from PostgreSQL to Vercel Blob (WebP).
 *
 * SAFETY:
 * - Default mode is DRY-RUN (no DB writes, no Blob uploads).
 * - Always writes a full JSON backup of all image fields BEFORE any change.
 * - Verifies each uploaded Blob URL responds 200 image/* with non-empty bytes BEFORE updating DB.
 * - Skips SVG data URLs with a warning (never uploads active SVG).
 * - NEVER run automatically during build or deploy.
 *
 * Usage:
 *   node scripts/migrate-images-to-blob.mjs --dry-run
 *   node scripts/migrate-images-to-blob.mjs --apply
 */
import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { put } from "@vercel/blob";

const require = createRequire(import.meta.url);
const { PrismaClient } = require("@prisma/client");
const sharp = require("sharp");

const isApply = process.argv.includes("--apply");
const isDryRun = !isApply;

const DATABASE_URL = process.env.DATABASE_URL?.trim();
const BLOB_TOKEN = process.env.BLOB_READ_WRITE_TOKEN?.trim();

if (!DATABASE_URL) {
  console.error("ERROR: DATABASE_URL is required.");
  process.exit(1);
}
if (isApply && !BLOB_TOKEN) {
  console.error("ERROR: BLOB_READ_WRITE_TOKEN is required when running with --apply.");
  process.exit(1);
}

const prisma = new PrismaClient();

function isDataUrl(v) {
  return typeof v === "string" && v.trim().toLowerCase().startsWith("data:");
}

function parseDataUrl(dataUrl) {
  const m = dataUrl.trim().match(/^data:([^;]+);base64,(.+)$/s);
  if (!m) return null;
  return { mime: m[1].toLowerCase(), buffer: Buffer.from(m[2], "base64") };
}

async function convertAndUpload(dataUrl, folder, maxDim, quality) {
  const parsed = parseDataUrl(dataUrl);
  if (!parsed) {
    throw new Error("Malformed base64 data URL");
  }
  if (parsed.mime.includes("svg")) {
    return { skipped: true, reason: "SVG skipped for security — replace manually with WebP/PNG" };
  }

  const webpBuffer = await sharp(parsed.buffer, { limitInputPixels: 25_000_000 })
    .rotate()
    .resize({ width: maxDim, height: maxDim, fit: "inside", withoutEnlargement: true })
    .webp({ quality })
    .toBuffer();

  if (isDryRun) {
    return { dryRun: true, originalBytes: parsed.buffer.length, webpBytes: webpBuffer.length };
  }

  const key = `${folder}/migrated-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
  const blob = await put(key, webpBuffer, {
    access: "public",
    contentType: "image/webp",
    addRandomSuffix: true,
    cacheControlMaxAge: 31536000,
    token: BLOB_TOKEN,
  });

  // Verify the uploaded image actually opens before mutating the database
  const verify = await fetch(blob.url, { signal: AbortSignal.timeout(15000) });
  const verifyCt = (verify.headers.get("content-type") || "").toLowerCase();
  const verifyBytes = verify.ok ? (await verify.arrayBuffer()).byteLength : 0;
  if (!verify.ok || !verifyCt.startsWith("image/") || verifyBytes <= 0) {
    throw new Error(`Uploaded Blob verification failed (status=${verify.status}, ct=${verifyCt}, bytes=${verifyBytes})`);
  }

  return { url: blob.url, originalBytes: parsed.buffer.length, webpBytes: webpBuffer.length };
}

async function run() {
  console.log(`=== Image Migration (${isDryRun ? "DRY-RUN" : "APPLY"}) ===`);

  const [clients, projects, articles, services, settings] = await Promise.all([
    prisma.client.findMany({ select: { id: true, name_en: true, logoUrl: true } }),
    prisma.project.findMany({ select: { id: true, slug: true, thumbnail: true, ogImage: true, galleryJson: true } }),
    prisma.article.findMany({ select: { id: true, slug: true, featuredImage: true, ogImage: true } }),
    prisma.service.findMany({ select: { id: true, slug: true, ogImage: true } }),
    prisma.siteSettings.findMany({ select: { id: true, ogDefaultImage: true } }),
  ]);

  // 1. Always write backup FIRST before touching anything
  const backupDir = path.resolve("backups");
  await fs.mkdir(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `images-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  const backupPayload = {
    createdAt: new Date().toISOString(),
    mode: isDryRun ? "dry-run" : "apply",
    clients: clients.filter((c) => isDataUrl(c.logoUrl)),
    projects: projects.filter((p) => isDataUrl(p.thumbnail) || isDataUrl(p.ogImage) || (p.galleryJson && p.galleryJson.includes("data:"))),
    articles: articles.filter((a) => isDataUrl(a.featuredImage) || isDataUrl(a.ogImage)),
    services: services.filter((s) => isDataUrl(s.ogImage)),
    settings: settings.filter((s) => isDataUrl(s.ogDefaultImage)),
  };
  await fs.writeFile(backupPath, JSON.stringify(backupPayload, null, 2), "utf8");
  console.log(`Backup written to: ${backupPath}`);

  let migrated = 0;
  let skipped = 0;
  let failed = 0;

  async function processField(label, value, folder, maxDim, quality, onUpdate) {
    if (!isDataUrl(value)) return;
    try {
      const res = await convertAndUpload(value, folder, maxDim, quality);
      if (res.skipped) {
        skipped++;
        console.log(`[SKIP] ${label}: ${res.reason}`);
      } else if (res.dryRun) {
        migrated++;
        console.log(`[DRY-RUN] ${label}: ${res.originalBytes}B -> ${res.webpBytes}B WebP (max ${maxDim}px)`);
      } else {
        await onUpdate(res.url);
        migrated++;
        console.log(`[OK] ${label}: ${res.originalBytes}B -> ${res.webpBytes}B -> ${res.url}`);
      }
    } catch (err) {
      failed++;
      console.error(`[FAIL] ${label}:`, err.message);
    }
  }

  for (const c of clients) {
    await processField(`Client#${c.id}.logoUrl`, c.logoUrl, "clients", 400, 76, (url) =>
      prisma.client.update({ where: { id: c.id }, data: { logoUrl: url } })
    );
  }
  for (const p of projects) {
    await processField(`Project#${p.id}.thumbnail`, p.thumbnail, "projects", 1600, 80, (url) =>
      prisma.project.update({ where: { id: p.id }, data: { thumbnail: url } })
    );
    await processField(`Project#${p.id}.ogImage`, p.ogImage, "og", 1600, 80, (url) =>
      prisma.project.update({ where: { id: p.id }, data: { ogImage: url } })
    );
    if (p.galleryJson && p.galleryJson.includes("data:")) {
      try {
        const arr = JSON.parse(p.galleryJson);
        if (Array.isArray(arr)) {
          let changed = false;
          const nextArr = [];
          for (let i = 0; i < arr.length; i++) {
            const item = arr[i];
            if (isDataUrl(item)) {
              const res = await convertAndUpload(item, "projects", 1600, 80);
              if (res.url) {
                nextArr.push(res.url);
                changed = true;
                migrated++;
                console.log(`[OK] Project#${p.id}.gallery[${i}] -> ${res.url}`);
              } else {
                nextArr.push(item);
                if (res.skipped) skipped++;
                if (res.dryRun) {
                  migrated++;
                  console.log(`[DRY-RUN] Project#${p.id}.gallery[${i}]: ${res.originalBytes}B -> ${res.webpBytes}B WebP`);
                }
              }
            } else {
              nextArr.push(item);
            }
          }
          if (changed && isApply) {
            await prisma.project.update({ where: { id: p.id }, data: { galleryJson: JSON.stringify(nextArr) } });
          }
        }
      } catch (err) {
        failed++;
        console.error(`[FAIL] Project#${p.id}.galleryJson:`, err.message);
      }
    }
  }
  for (const a of articles) {
    await processField(`Article#${a.id}.featuredImage`, a.featuredImage, "articles", 1600, 80, (url) =>
      prisma.article.update({ where: { id: a.id }, data: { featuredImage: url } })
    );
    await processField(`Article#${a.id}.ogImage`, a.ogImage, "og", 1600, 80, (url) =>
      prisma.article.update({ where: { id: a.id }, data: { ogImage: url } })
    );
  }
  for (const s of services) {
    await processField(`Service#${s.id}.ogImage`, s.ogImage, "og", 1600, 80, (url) =>
      prisma.service.update({ where: { id: s.id }, data: { ogImage: url } })
    );
  }
  for (const st of settings) {
    await processField(`SiteSettings#${st.id}.ogDefaultImage`, st.ogDefaultImage, "og", 1600, 80, (url) =>
      prisma.siteSettings.update({ where: { id: st.id }, data: { ogDefaultImage: url } })
    );
  }

  console.log(`\nSummary: ${isDryRun ? "would migrate" : "migrated"}=${migrated}, skipped=${skipped}, failed=${failed}`);
  if (isApply && migrated > 0) {
    console.log("Next step: click 'تحديث النسخة المنشورة' in the Admin Dashboard (or POST /api/admin/snapshot) to rebuild the Blob snapshot.");
  }
}

run()
  .catch((err) => {
    console.error("Migration fatal error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
