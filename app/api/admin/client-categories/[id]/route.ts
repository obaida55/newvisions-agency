import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { publishSnapshotAndRevalidate } from "@/lib/snapshot";
import { revalidatePath } from "next/cache";

interface Params {
  params: Promise<{ id: string }>;
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR"]);
    if (auth.response) return auth.response;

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
    } catch {}

    const snap = await publishSnapshotAndRevalidate([
      "/clients",
      "/ar/clients",
    ]);

    return NextResponse.json({
      ...updated,
      snapshotUpdated: snap.snapshotUpdated,
      snapshotWarning: snap.snapshotWarning,
    });
  } catch (error: any) {
    console.error("Error updating client category:", error);
    return NextResponse.json(
      { error: "فشل تحديث القسم" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR"]);
    if (auth.response) return auth.response;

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
    } catch {}

    const snap = await publishSnapshotAndRevalidate([
      "/clients",
      "/ar/clients",
    ]);

    return NextResponse.json({
      success: true,
      deleted: categoryId,
      snapshotUpdated: snap.snapshotUpdated,
      snapshotWarning: snap.snapshotWarning,
    });
  } catch (error: any) {
    console.error("Error deleting client category:", error);
    return NextResponse.json(
      { error: "فشل حذف القسم" },
      { status: 500 }
    );
  }
}
