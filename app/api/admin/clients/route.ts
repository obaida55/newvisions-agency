import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { findDataUrlField } from "@/lib/security";
import { publishSnapshotAndRevalidate } from "@/lib/snapshot";
import { revalidatePath } from "next/cache";

const CLIENT_LIST_SELECT = {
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

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR"]);
    if (auth.response) return auth.response;

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") || "24", 10) || 24));
    const categoryParam = searchParams.get("categoryId")?.trim() || "";
    const search = searchParams.get("search")?.trim() || "";

    const where: any = {};
    if (categoryParam === "UNCATEGORIZED") {
      where.categoryId = null;
    } else if (categoryParam && categoryParam !== "ALL") {
      const catId = parseInt(categoryParam, 10);
      if (!isNaN(catId)) where.categoryId = catId;
    }
    if (search) {
      where.OR = [
        { name_ar: { contains: search } },
        { name_en: { contains: search } },
        { industry_ar: { contains: search } },
        { industry_en: { contains: search } },
      ];
    }

    const [clients, total, uncategorizedCount] = await Promise.all([
      prisma.client.findMany({
        where,
        orderBy: { id: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: CLIENT_LIST_SELECT,
      }),
      prisma.client.count({ where }),
      prisma.client.count({ where: { categoryId: null } }),
    ]);

    return NextResponse.json({
      clients,
      total,
      uncategorizedCount,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    });
  } catch (error) {
    console.error("Error fetching clients:", error);
    return NextResponse.json({ error: "Failed to fetch clients" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR"]);
    if (auth.response) return auth.response;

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

    const finalNameAr = (name_ar || name_en)?.trim() || "عميل نيو فيجنز";
    const finalNameEn = (name_en || name_ar)?.trim() || "New Visions Partner";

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

    const client = await prisma.client.create({
      data: {
        name_ar: finalNameAr,
        name_en: finalNameEn,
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
      select: CLIENT_LIST_SELECT,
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

    return NextResponse.json(
      {
        ...client,
        snapshotUpdated: snap.snapshotUpdated,
        snapshotWarning: snap.snapshotWarning,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating client:", error);
    return NextResponse.json({ error: "Failed to create client" }, { status: 500 });
  }
}
