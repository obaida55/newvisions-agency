import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { notifyWhatsAppLead } from "@/lib/whatsappNotification";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      clientName,
      phone,
      email,
      companyName,
      selectedServices,
      budgetRange,
      projectBrief,
    } = body;

    // Validate required fields
    if (!clientName || typeof clientName !== "string" || clientName.trim() === "") {
      return NextResponse.json(
        { error: "Client name is required" },
        { status: 400 }
      );
    }

    if (!phone || typeof phone !== "string" || phone.trim() === "") {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      );
    }

    if (!projectBrief || typeof projectBrief !== "string" || projectBrief.trim() === "") {
      return NextResponse.json(
        { error: "Project brief is required" },
        { status: 400 }
      );
    }

    // Format selected services as JSON string
    const servicesArray = Array.isArray(selectedServices)
      ? selectedServices
      : selectedServices
      ? [selectedServices]
      : [];

    // 1. Persist to PostgreSQL database first so it is always recorded in Dashboard
    const newRequest = await prisma.serviceRequest.create({
      data: {
        clientName: clientName.trim(),
        phone: phone.trim(),
        email: (email || "").trim(),
        companyName: (companyName || "").trim(),
        selectedServices: JSON.stringify(servicesArray),
        budgetRange: (budgetRange || "").trim(),
        projectBrief: projectBrief.trim(),
        status: "NEW",
      },
    });

    // 2. Revalidate admin dashboard & leads pages
    try {
      revalidatePath("/admin/leads");
      revalidatePath("/admin");
    } catch {}

    // 3. Asynchronously dispatch WhatsApp notification (never fails the request)
    try {
      await notifyWhatsAppLead({
        type: "service_request",
        clientName: clientName.trim(),
        phone: phone.trim(),
        email: (email || "").trim(),
        companyName: (companyName || "").trim(),
        services: servicesArray,
        projectBrief: projectBrief.trim(),
      });
    } catch (notifErr) {
      console.error("[WhatsApp Notification Error]:", notifErr);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Service request submitted successfully",
        id: newRequest.id,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error processing service request:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to submit service request" },
      { status: 500 }
    );
  }
}
