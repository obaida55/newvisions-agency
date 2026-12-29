import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { findDataUrlField } from "@/lib/security";
import { publishSnapshotAndRevalidate } from "@/lib/snapshot";
import { revalidatePath } from "next/cache";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR", "SEO_SPECIALIST"]);
    if (auth.response) return auth.response;

    const { id } = await params;
    const serviceId = parseInt(id, 10);
    if (isNaN(serviceId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    return NextResponse.json(service);
  } catch (error) {
    console.error("Error fetching service:", error);
    return NextResponse.json({ error: "Failed to fetch service" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR", "SEO_SPECIALIST"]);
    if (auth.response) return auth.response;

    const { id } = await params;
    const serviceId = parseInt(id, 10);
    if (isNaN(serviceId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const body = await req.json();
    const badField = findDataUrlField({ ogImage: body.ogImage });
    if (badField) {
      return NextResponse.json(
        { error: "ممنوع حفظ صور data URL في قاعدة البيانات. ارفع الصورة عبر Vercel Blob أولاً." },
        { status: 400 }
      );
    }
    const {
      title_ar,
      title_en,
      shortDesc_ar,
      shortDesc_en,
      fullDesc_ar,
      fullDesc_en,
      icon,
      features_ar,
      features_en,
      tldr_ar,
      tldr_en,
      faqsJson_ar,
      faqsJson_en,
      metaTitle_ar,
      metaTitle_en,
      metaDesc_ar,
      metaDesc_en,
      keywords_ar,
      keywords_en,
      canonicalUrl,
      ogImage,
      isPublished,
    } = body;

    const updated = await prisma.service.update({
      where: { id: serviceId },
      data: {
        title_ar: (title_ar || "").trim(),
        title_en: (title_en || "").trim(),
        shortDesc_ar: (shortDesc_ar || "").trim(),
        shortDesc_en: (shortDesc_en || "").trim(),
        fullDesc_ar: (fullDesc_ar || "").trim(),
        fullDesc_en: (fullDesc_en || "").trim(),
        icon: icon?.trim() || "Compass",
        features_ar: typeof features_ar === "string" ? features_ar : JSON.stringify(features_ar),
        features_en: typeof features_en === "string" ? features_en : JSON.stringify(features_en),
        tldr_ar: tldr_ar?.trim() || null,
        tldr_en: tldr_en?.trim() || null,
        faqsJson_ar: faqsJson_ar || null,
        faqsJson_en: faqsJson_en || null,
        metaTitle_ar: metaTitle_ar?.trim() || null,
        metaTitle_en: metaTitle_en?.trim() || null,
        metaDesc_ar: metaDesc_ar?.trim() || null,
        metaDesc_en: metaDesc_en?.trim() || null,
        keywords_ar: keywords_ar?.trim() || null,
        keywords_en: keywords_en?.trim() || null,
        canonicalUrl: canonicalUrl?.trim() || null,
        ogImage: ogImage?.trim() || null,
        isPublished: Boolean(isPublished ?? true),
      },
    });

    try {
      revalidatePath("/admin/services");
    } catch {}

    const snap = await publishSnapshotAndRevalidate([
      "/",
      "/ar",
      "/services",
      "/ar/services",
      `/services/${updated.slug}`,
      `/ar/services/${updated.slug}`,
      "/request-service",
      "/ar/request-service",
      "/sitemap.xml",
      "/llms.txt",
      "/llms-full.txt",
    ]);

    return NextResponse.json({
      ...updated,
      snapshotUpdated: snap.snapshotUpdated,
      snapshotWarning: snap.snapshotWarning,
    });
  } catch (error) {
    console.error("Error updating service:", error);
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 });
  }
}
