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

    const [requests, messages] = await Promise.all([
      prisma.serviceRequest.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({ requests, messages });
  } catch (error) {
    console.error("Error fetching leads:", error);
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { type, id, status } = await req.json();

    if (!type || !id || !status) {
      return NextResponse.json(
        { error: "Type, ID, and Status are required" },
        { status: 400 }
      );
    }

    const leadId = parseInt(id, 10);
    if (isNaN(leadId)) {
      return NextResponse.json({ error: "معرف غير صالح" }, { status: 400 });
    }

    if (type === "request") {
      const updated = await prisma.serviceRequest.update({
        where: { id: leadId },
        data: { status },
      });
      try {
        revalidatePath("/admin/leads");
        revalidatePath("/admin");
      } catch {}
      return NextResponse.json(updated);
    } else if (type === "message") {
      const updated = await prisma.contactMessage.update({
        where: { id: leadId },
        data: { status },
      });
      try {
        revalidatePath("/admin/leads");
        revalidatePath("/admin");
      } catch {}
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: "Invalid lead type" }, { status: 400 });
  } catch (error: any) {
    console.error("Error updating lead status:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to update status" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");

    if (!type || !id) {
      return NextResponse.json(
        { error: "Type and ID are required" },
        { status: 400 }
      );
    }

    const leadId = parseInt(id, 10);
    if (isNaN(leadId)) {
      return NextResponse.json({ error: "معرف غير صالح" }, { status: 400 });
    }

    if (type === "request") {
      await prisma.serviceRequest.deleteMany({ where: { id: leadId } });
      try {
        revalidatePath("/admin/leads");
        revalidatePath("/admin");
      } catch {}
      return NextResponse.json({ success: true, deleted: leadId });
    } else if (type === "message") {
      await prisma.contactMessage.deleteMany({ where: { id: leadId } });
      try {
        revalidatePath("/admin/leads");
        revalidatePath("/admin");
      } catch {}
      return NextResponse.json({ success: true, deleted: leadId });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error: any) {
    console.error("Error deleting lead:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to delete lead" },
      { status: 500 }
    );
  }
}
