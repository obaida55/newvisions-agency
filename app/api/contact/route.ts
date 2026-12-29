import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { notifyWhatsAppLead } from "@/lib/whatsappNotification";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, phone, email, subject, message } = body;

    // Validate required fields
    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    if (!email && !phone) {
      return NextResponse.json(
        { error: "At least email or phone number is required" },
        { status: 400 }
      );
    }

    if (!message || typeof message !== "string" || message.trim() === "") {
      return NextResponse.json(
        { error: "Message content is required" },
        { status: 400 }
      );
    }

    // 1. Persist to PostgreSQL database
    const newMessage = await prisma.contactMessage.create({
      data: {
        name: name.trim(),
        phone: (phone || "").trim() || null,
        email: (email || "").trim(),
        subject: (subject || "").trim() || "General Inquiry",
        message: message.trim(),
        status: "NEW",
      },
    });

    // 2. Revalidate admin dashboard & leads pages
    try {
      revalidatePath("/admin/leads");
      revalidatePath("/admin");
    } catch {}

    // 3. Dispatch WhatsApp notification
    try {
      await notifyWhatsAppLead({
        type: "contact",
        clientName: name.trim(),
        phone: (phone || "").trim(),
        email: (email || "").trim(),
        subject: (subject || "").trim(),
        message: message.trim(),
      });
    } catch (notifErr) {
      console.error("[WhatsApp Notification Error]:", notifErr);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Message sent successfully",
        id: newMessage.id,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating contact message:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to send contact message" },
      { status: 500 }
    );
  }
}
