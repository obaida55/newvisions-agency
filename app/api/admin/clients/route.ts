import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function GET(req: NextRequest) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const clients = await prisma.client.findMany({
      orderBy: { id: "desc" },
      include: {
        category: true,
      },
    });
    return NextResponse.json(clients);
  } catch (error) {
    console.error("Error fetching clients:", error);
    return NextResponse.json({ error: "Failed to fetch clients" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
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
      include: {
        category: true,
      },
    });

    try {
      revalidatePath("/admin/clients");
      revalidatePath("/admin");
      revalidatePath("/clients");
      revalidatePath("/ar/clients");
      revalidatePath("/en/clients");
      revalidatePath("/", "layout");
    } catch {}

    return NextResponse.json(client, { status: 201 });
  } catch (error) {
    console.error("Error creating client:", error);
    return NextResponse.json({ error: "Failed to create client" }, { status: 500 });
  }
}
