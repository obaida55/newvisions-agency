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

    const categories = await prisma.clientCategory.findMany({
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      include: {
        _count: {
          select: { clients: true },
        },
      },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error("Error fetching client categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

    const maxOrder = await prisma.clientCategory.aggregate({
      _max: { displayOrder: true },
    });
    const nextOrder =
      displayOrder !== undefined && displayOrder !== null
        ? parseInt(String(displayOrder), 10) || 0
        : (maxOrder._max.displayOrder ?? 0) + 1;

    const category = await prisma.clientCategory.create({
      data: {
        name_ar: cleanAr,
        name_en: cleanEn,
        displayOrder: nextOrder,
      },
      include: {
        _count: {
          select: { clients: true },
        },
      },
    });

    try {
      revalidatePath("/admin/clients");
      revalidatePath("/clients");
      revalidatePath("/ar/clients");
      revalidatePath("/", "layout");
    } catch {}

    return NextResponse.json(category, { status: 201 });
  } catch (error: any) {
    console.error("Error creating client category:", error);
    return NextResponse.json(
      { error: error?.message || "فشل إنشاء القسم" },
      { status: 500 }
    );
  }
}
