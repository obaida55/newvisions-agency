import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import { revalidatePath } from "next/cache";

interface Params {
  params: Promise<{ id: string }>;
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const categoryId = parseInt(id, 10);
    if (isNaN(categoryId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const body = await req.json();
    const { name_ar, name_en, displayOrder } = body;

    const cleanAr = (name_ar || name_en || "").trim();
    if (!cleanAr) {
      return NextResponse.json(
        { error: "يرجى إدخال اسم القسم" },
        { status: 400 }
      );
    }
    const cleanEn = (name_en || name_ar || "").trim();

    const updated = await prisma.clientCategory.update({
      where: { id: categoryId },
      data: {
        name_ar: cleanAr,
        name_en: cleanEn,
        ...(displayOrder !== undefined
          ? { displayOrder: parseInt(String(displayOrder), 10) || 0 }
          : {}),
      },
      include: {
        _count: {
          select: { clients: true },
        },
      },
    });

    // Also keep industry_ar / industry_en synced on clients in this category
    await prisma.client.updateMany({
      where: { categoryId },
      data: {
        industry_ar: cleanAr,
        industry_en: cleanEn,
      },
    });

    try {
      revalidatePath("/admin/clients");
      revalidatePath("/clients");
      revalidatePath("/ar/clients");
      revalidatePath("/", "layout");
    } catch {}

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("Error updating client category:", error);
    return NextResponse.json(
      { error: error?.message || "فشل تحديث القسم" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const categoryId = parseInt(id, 10);
    if (isNaN(categoryId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    await prisma.clientCategory.deleteMany({
      where: { id: categoryId },
    });

    try {
      revalidatePath("/admin/clients");
      revalidatePath("/clients");
      revalidatePath("/ar/clients");
      revalidatePath("/", "layout");
    } catch {}

    return NextResponse.json({ success: true, deleted: categoryId });
  } catch (error: any) {
    console.error("Error deleting client category:", error);
    return NextResponse.json(
      { error: error?.message || "فشل حذف القسم" },
      { status: 500 }
    );
  }
}
