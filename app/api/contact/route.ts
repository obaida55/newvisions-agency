import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { buildDirectWhatsAppUrl, notifyWhatsAppLead } from "@/lib/whatsappNotification";
import {
  checkRequestRateLimit,
  cleanText,
  FIELD_LIMITS,
  getClientIp,
  isHoneypotTriggered,
  isValidEmail,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rateCheck = checkRequestRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again shortly." },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    // Silent honeypot discard for automated bots
    if (isHoneypotTriggered(body)) {
      return NextResponse.json(
        { success: true, message: "Message sent successfully" },
        { status: 200 }
      );
    }

    const rawName = typeof body.name === "string" ? body.name.trim() : "";
    const rawEmail = typeof body.email === "string" ? body.email.trim() : "";
    const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
    const rawSubject = typeof body.subject === "string" ? body.subject.trim() : "";
    const rawMessage = typeof body.message === "string" ? body.message.trim() : "";

    if (!rawName) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    if (rawName.length > FIELD_LIMITS.name) {
      return NextResponse.json({ error: "Name is too long" }, { status: 400 });
    }
    if (!rawEmail && !rawPhone) {
      return NextResponse.json(
        { error: "At least email or phone number is required" },
        { status: 400 }
      );
    }
    if (rawEmail && !isValidEmail(rawEmail)) {
      return NextResponse.json({ error: "Please provide a valid email address" }, { status: 400 });
    }
    if (rawPhone.length > FIELD_LIMITS.phone) {
      return NextResponse.json({ error: "Phone number is too long" }, { status: 400 });
    }
    if (rawSubject.length > FIELD_LIMITS.subject) {
      return NextResponse.json({ error: "Subject is too long" }, { status: 400 });
    }
    if (!rawMessage) {
      return NextResponse.json({ error: "Message content is required" }, { status: 400 });
    }
    if (rawMessage.length > FIELD_LIMITS.message) {
      return NextResponse.json({ error: "Message is too long" }, { status: 400 });
    }

    const name = cleanText(rawName, FIELD_LIMITS.name);
    const email = cleanText(rawEmail, FIELD_LIMITS.email);
    const phone = cleanText(rawPhone, FIELD_LIMITS.phone);
    const subject = cleanText(rawSubject, FIELD_LIMITS.subject) || "General Inquiry";
    const message = cleanText(rawMessage, FIELD_LIMITS.message);

    const leadPayload = {
      type: "contact" as const,
      clientName: name,
      phone,
      email,
      subject,
      message,
    };

    // 1. Try persisting to PostgreSQL
    let dbSaved = false;
    let savedId: number | undefined;
    try {
      const newMessage = await prisma.contactMessage.create({
        data: { name, phone: phone || null, email, subject, message, status: "NEW" },
        select: { id: true },
      });
      dbSaved = true;
      savedId = newMessage.id;
      try {
        revalidatePath("/admin/leads");
        revalidatePath("/admin");
      } catch {}
    } catch (dbErr) {
      console.error("[Contact DB Save Error]:", dbErr);
    }

    // 2. Always attempt WhatsApp notification even if DB save failed
    const waResult = await notifyWhatsAppLead(leadPayload);
    const whatsappSent = waResult.ok;

    if (dbSaved || whatsappSent) {
      return NextResponse.json(
        {
          success: true,
          message: "Message sent successfully",
          id: savedId,
          dbSaved,
          whatsappSent,
        },
        { status: dbSaved ? 201 : 200 }
      );
    }

    // 3. Both DB & WhatsApp failed -> return error with direct WhatsApp fallback link
    return NextResponse.json(
      {
        success: false,
        error: "Unable to send your message automatically right now. Please reach us directly via WhatsApp.",
        whatsappUrl: buildDirectWhatsAppUrl(leadPayload),
      },
      { status: 503 }
    );
  } catch (error) {
    console.error("Error creating contact message:", error);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please try again later." },
      { status: 500 }
    );
  }
}
