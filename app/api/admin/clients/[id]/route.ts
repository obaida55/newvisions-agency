import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { findDataUrlField } from "@/lib/security";
import { publishSnapshotAndRevalidate } from "@/lib/snapshot";
import { revalidatePath } from "next/cache";

interface Params {
  params: Promise<{ id: string }>;
}

const CLIENT_SELECT = {
  id: true,
  name_ar: true,
  name_en: true,
  logoUrl: true,
  industry_ar: true,
  industry_en: true,
  categoryId: true,
  category: {
    select: { id: true, name_ar: true, name_en: true },
  },
  testimonial_ar: true,
  testimonial_en: true,
  clientRole_ar: true,
  clientRole_en: true,
  rating: true,
  isFeatured: true,
} as const;

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR"]);
    if (auth.response) return auth.response;

    const { id } = await params;
    const clientId = parseInt(id, 10);
    if (isNaN(clientId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const client = await prisma.client.findUnique({
      where: { id: clientId },
      select: CLIENT_SELECT,
    });

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    return NextResponse.json(client);
  } catch (error) {
    console.error("Error fetching client:", error);
    return NextResponse.json({ error: "Failed to fetch client" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR"]);
    if (auth.response) return auth.response;

    const { id } = await params;
    const clientId = parseInt(id, 10);
    if (isNaN(clientId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const body = await req.json();
    const badField = findDataUrlField({ logoUrl: body.logoUrl });
    if (badField) {
      return NextResponse.json(
        { error: "ممنوع حفظ صور بصيغة data URL في قاعدة البيانات. يرجى رفع الصورة عبر Vercel Blob أولاً." },
        { status: 400 }
      );
    }

    const {
      name_ar,
      name_en,
      logoUrl,
      industry_ar,
      industry_en,
      categoryId,
      testimonial_ar,
      testimonial_en,
      clientRole_ar,
      clientRole_en,
      rating,
      isFeatured,
    } = body;

    const parsedCategoryId =
      categoryId !== undefined && categoryId !== null && categoryId !== ""
        ? parseInt(String(categoryId), 10)
        : null;

    let resolvedIndustryAr = industry_ar?.trim() || "شريك نجاح";
    let resolvedIndustryEn = industry_en?.trim() || "Success Partner";

    if (parsedCategoryId && !isNaN(parsedCategoryId)) {
      const cat = await prisma.clientCategory.findUnique({
        where: { id: parsedCategoryId },
        select: { name_ar: true, name_en: true },
      });
      if (cat) {
        resolvedIndustryAr = cat.name_ar;
        resolvedIndustryEn = cat.name_en;
      }
    }

    const updated = await prisma.client.update({
      where: { id: clientId },
      data: {
        name_ar: (name_ar || name_en)?.trim() || "عميل نيو فيجنز",
        name_en: (name_en || name_ar)?.trim() || "New Visions Partner",
        logoUrl: logoUrl?.trim() || "/assets/images/logo-transparent.webp",
        industry_ar: resolvedIndustryAr,
        industry_en: resolvedIndustryEn,
        categoryId: parsedCategoryId && !isNaN(parsedCategoryId) ? parsedCategoryId : null,
        testimonial_ar: testimonial_ar?.trim() || null,
        testimonial_en: testimonial_en?.trim() || null,
        clientRole_ar: clientRole_ar?.trim() || null,
        clientRole_en: clientRole_en?.trim() || null,
        rating: rating ? parseInt(String(rating), 10) : 5,
        isFeatured: Boolean(isFeatured ?? true),
      },
      select: CLIENT_SELECT,
    });

    try {
      revalidatePath("/admin/clients");
    } catch {}

    const snap = await publishSnapshotAndRevalidate([
      "/",
      "/ar",
      "/clients",
      "/ar/clients",
      "/llms-full.txt",
    ]);

    return NextResponse.json({
      ...updated,
      snapshotUpdated: snap.snapshotUpdated,
      snapshotWarning: snap.snapshotWarning,
    });
  } catch (error) {
    console.error("Error updating client:", error);
    return NextResponse.json({ error: "Failed to update client" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR"]);
    if (auth.response) return auth.response;

    const { id } = await params;
    const clientId = parseInt(id, 10);
    if (isNaN(clientId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    await prisma.client.deleteMany({
      where: { id: clientId },
    });

    try {
      revalidatePath("/admin/clients");
    } catch {}

    const snap = await publishSnapshotAndRevalidate([
      "/",
      "/ar",
      "/clients",
      "/ar/clients",
      "/llms-full.txt",
    ]);

    return NextResponse.json({
      success: true,
      deleted: clientId,
      snapshotUpdated: snap.snapshotUpdated,
      snapshotWarning: snap.snapshotWarning,
    });
  } catch (error) {
    console.error("Error deleting client:", error);
    return NextResponse.json({ error: "Failed to delete client" }, { status: 500 });
  }
}
