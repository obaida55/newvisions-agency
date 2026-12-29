import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { findDataUrlField } from "@/lib/security";
import { publishSnapshotAndRevalidate } from "@/lib/snapshot";
import { revalidatePath } from "next/cache";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "SEO_SPECIALIST"]);
    if (auth.response) return auth.response;

    let settings = await prisma.siteSettings.findUnique({
      where: { id: 1 },
    });

    if (!settings) {
      settings = await prisma.siteSettings.create({
        data: { id: 1 },
      });
    }

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error("Error fetching SEO/GEO settings:", error);
    return NextResponse.json({ error: "Failed to fetch SEO settings" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "SEO_SPECIALIST"]);
    if (auth.response) return auth.response;

    const body = await req.json();
    const badField = findDataUrlField({ ogDefaultImage: body.ogDefaultImage });
    if (badField) {
      return NextResponse.json(
        { error: "ممنوع حفظ صور data URL في قاعدة البيانات. ارفع الصورة عبر Vercel Blob أولاً." },
        { status: 400 }
      );
    }
    const {
      metaTitleDefault_ar,
      metaTitleDefault_en,
      metaDescDefault_ar,
      metaDescDefault_en,
      geoLatitude,
      geoLongitude,
      geoRegion,
      geoPlacename,
      geoCountry,
      targetLocations,
      targetKeywords_ar,
      targetKeywords_en,
      googleSiteVerification,
      schemaOrgType,
      serviceAreaJson,
      ogDefaultImage,
      llmsNotes_ar,
      llmsNotes_en,
    } = body;

    const updated = await prisma.siteSettings.upsert({
      where: { id: 1 },
      update: {
        metaTitleDefault_ar: metaTitleDefault_ar?.trim() || "",
        metaTitleDefault_en: metaTitleDefault_en?.trim() || "",
        metaDescDefault_ar: metaDescDefault_ar?.trim() || "",
        metaDescDefault_en: metaDescDefault_en?.trim() || "",
        geoLatitude: geoLatitude?.trim() || "30.0444",
        geoLongitude: geoLongitude?.trim() || "31.2357",
        geoRegion: geoRegion?.trim() || "EG-C",
        geoPlacename: geoPlacename?.trim() || "Cairo, Egypt",
        geoCountry: geoCountry?.trim() || "EG",
        targetLocations: targetLocations?.trim() || "",
        targetKeywords_ar: targetKeywords_ar?.trim() || "",
        targetKeywords_en: targetKeywords_en?.trim() || "",
        googleSiteVerification: googleSiteVerification?.trim() || null,
        schemaOrgType: schemaOrgType?.trim() || "ProfessionalService",
        serviceAreaJson: serviceAreaJson?.trim() || "",
        ogDefaultImage: ogDefaultImage?.trim() || "/assets/images/og-cover.webp",
        llmsNotes_ar: llmsNotes_ar?.trim() || null,
        llmsNotes_en: llmsNotes_en?.trim() || null,
      },
      create: {
        id: 1,
        metaTitleDefault_ar: metaTitleDefault_ar?.trim() || "",
        metaTitleDefault_en: metaTitleDefault_en?.trim() || "",
        metaDescDefault_ar: metaDescDefault_ar?.trim() || "",
        metaDescDefault_en: metaDescDefault_en?.trim() || "",
        geoLatitude: geoLatitude?.trim() || "30.0444",
        geoLongitude: geoLongitude?.trim() || "31.2357",
        geoRegion: geoRegion?.trim() || "EG-C",
        geoPlacename: geoPlacename?.trim() || "Cairo, Egypt",
        geoCountry: geoCountry?.trim() || "EG",
        targetLocations: targetLocations?.trim() || "",
        targetKeywords_ar: targetKeywords_ar?.trim() || "",
        targetKeywords_en: targetKeywords_en?.trim() || "",
        googleSiteVerification: googleSiteVerification?.trim() || null,
        schemaOrgType: schemaOrgType?.trim() || "ProfessionalService",
        serviceAreaJson: serviceAreaJson?.trim() || "",
        ogDefaultImage: ogDefaultImage?.trim() || "/assets/images/og-cover.webp",
      },
    });

    try {
      revalidatePath("/admin/seo-geo");
    } catch {}

    const snap = await publishSnapshotAndRevalidate([
      "/",
      "/ar",
      "/llms.txt",
      "/llms-full.txt",
      "/sitemap.xml",
    ]);

    return NextResponse.json({
      success: true,
      message: snap.snapshotUpdated
        ? "تم حفظ إعدادات الـ SEO & GEO وتحديث النسخة المنشورة بنجاح!"
        : "تم حفظ إعدادات الـ SEO & GEO، لكن فشل تحديث النسخة المنشورة.",
      settings: updated,
      snapshotUpdated: snap.snapshotUpdated,
      snapshotWarning: snap.snapshotWarning,
    });
  } catch (error: any) {
    console.error("Error saving SEO/GEO settings:", error);
    return NextResponse.json(
      { error: "Failed to update SEO settings" },
      { status: 500 }
    );
  }
}
