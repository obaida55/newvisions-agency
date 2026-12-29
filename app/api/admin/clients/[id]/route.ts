import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import { revalidatePath } from "next/cache";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const clientId = parseInt(id, 10);
    if (isNaN(clientId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const client = await prisma.client.findUnique({
      where: { id: clientId },
      include: { category: true },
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
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const clientId = parseInt(id, 10);
    if (isNaN(clientId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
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
      include: { category: true },
    });

    try {
      revalidatePath("/admin/clients");
      revalidatePath("/admin");
      revalidatePath("/clients");
      revalidatePath("/ar/clients");
      revalidatePath("/en/clients");
      revalidatePath(`/api/client-logo/${updated.id}`);
      revalidatePath("/", "layout");
    } catch {}

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating client:", error);
    return NextResponse.json({ error: "Failed to update client" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
      revalidatePath("/admin");
      revalidatePath("/clients");
      revalidatePath("/ar/clients");
      revalidatePath("/en/clients");
      revalidatePath(`/api/client-logo/${clientId}`);
      revalidatePath("/", "layout");
    } catch {}

    return NextResponse.json({ success: true, deleted: clientId });
  } catch (error: any) {
    console.error("Error deleting client:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to delete client" },
      { status: 500 }
    );
  }
}
