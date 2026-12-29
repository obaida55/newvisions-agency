import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { publishSnapshotAndRevalidate } from "@/lib/snapshot";
import { revalidatePath } from "next/cache";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN"]);
    if (auth.response) return auth.response;

    let settings = await prisma.siteSettings.findUnique({
      where: { id: 1 },
    });

    if (!settings) {
      settings = await prisma.siteSettings.create({
        data: { id: 1 },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN"]);
    if (auth.response) return auth.response;

    const body = await req.json();
    const {
      agencyName_ar,
      agencyName_en,
      tagline_ar,
      tagline_en,
      phone,
      whatsapp,
      email,
      address_ar,
      address_en,
      facebookUrl,
      instagramUrl,
      tiktokUrl,
      linkedinUrl,
      twitterUrl,
      metaTitleDefault_ar,
      metaTitleDefault_en,
      metaDescDefault_ar,
      metaDescDefault_en,
      llmsNotes_ar,
      llmsNotes_en,
    } = body;

    const updated = await prisma.siteSettings.upsert({
      where: { id: 1 },
      update: {
        agencyName_ar: agencyName_ar?.trim() || "وكالة نيو فيجنز للتسويق الرقمي",
        agencyName_en: agencyName_en?.trim() || "New Visions Marketing Agency",
        tagline_ar: tagline_ar?.trim() || "",
        tagline_en: tagline_en?.trim() || "",
        phone: phone?.trim() || "01111072479",
        whatsapp: whatsapp?.trim() || "+201111072479",
        email: email?.trim() || "info@newvisions-agency.com",
        address_ar: address_ar?.trim() || "",
        address_en: address_en?.trim() || "",
        facebookUrl: facebookUrl?.trim() || null,
        instagramUrl: instagramUrl?.trim() || null,
        tiktokUrl: tiktokUrl?.trim() || null,
        linkedinUrl: linkedinUrl?.trim() || null,
        twitterUrl: twitterUrl?.trim() || null,
        metaTitleDefault_ar: metaTitleDefault_ar?.trim() || "",
        metaTitleDefault_en: metaTitleDefault_en?.trim() || "",
        metaDescDefault_ar: metaDescDefault_ar?.trim() || "",
        metaDescDefault_en: metaDescDefault_en?.trim() || "",
        llmsNotes_ar: llmsNotes_ar?.trim() || null,
        llmsNotes_en: llmsNotes_en?.trim() || null,
      },
      create: {
        id: 1,
        agencyName_ar: agencyName_ar?.trim() || "وكالة نيو فيجنز للتسويق الرقمي",
        agencyName_en: agencyName_en?.trim() || "New Visions Marketing Agency",
        tagline_ar: tagline_ar?.trim() || "",
        tagline_en: tagline_en?.trim() || "",
        phone: phone?.trim() || "01111072479",
        whatsapp: whatsapp?.trim() || "+201111072479",
        email: email?.trim() || "info@newvisions-agency.com",
        address_ar: address_ar?.trim() || "",
        address_en: address_en?.trim() || "",
        facebookUrl: facebookUrl?.trim() || null,
        instagramUrl: instagramUrl?.trim() || null,
        tiktokUrl: tiktokUrl?.trim() || null,
        linkedinUrl: linkedinUrl?.trim() || null,
        twitterUrl: twitterUrl?.trim() || null,
        metaTitleDefault_ar: metaTitleDefault_ar?.trim() || "",
        metaTitleDefault_en: metaTitleDefault_en?.trim() || "",
        metaDescDefault_ar: metaDescDefault_ar?.trim() || "",
        metaDescDefault_en: metaDescDefault_en?.trim() || "",
        llmsNotes_ar: llmsNotes_ar?.trim() || null,
        llmsNotes_en: llmsNotes_en?.trim() || null,
      },
    });

    try {
      revalidatePath("/admin/settings");
    } catch {}

    const snap = await publishSnapshotAndRevalidate([
      "/",
      "/ar",
      "/contact",
      "/ar/contact",
      "/llms.txt",
      "/llms-full.txt",
    ]);

    return NextResponse.json({
      ...updated,
      snapshotUpdated: snap.snapshotUpdated,
      snapshotWarning: snap.snapshotWarning,
    });
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
