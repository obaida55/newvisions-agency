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
    const rateCheck = checkRequestRateLimit(`service-request:${ip}`, 5, 10 * 60 * 1000);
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
        { success: true, message: "Service request submitted successfully" },
        { status: 200 }
      );
    }

    const rawClientName = typeof body.clientName === "string" ? body.clientName.trim() : "";
    const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
    const rawEmail = typeof body.email === "string" ? body.email.trim() : "";
    const rawCompanyName = typeof body.companyName === "string" ? body.companyName.trim() : "";
    const rawBudgetRange = typeof body.budgetRange === "string" ? body.budgetRange.trim() : "";
    const rawProjectBrief = typeof body.projectBrief === "string" ? body.projectBrief.trim() : "";

    if (!rawClientName) {
      return NextResponse.json({ error: "Client name is required" }, { status: 400 });
    }
    if (rawClientName.length > FIELD_LIMITS.name) {
      return NextResponse.json({ error: "Client name is too long" }, { status: 400 });
    }
    if (!rawPhone) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }
    if (rawPhone.length > FIELD_LIMITS.phone) {
      return NextResponse.json({ error: "Phone number is too long" }, { status: 400 });
    }
    if (rawEmail && !isValidEmail(rawEmail)) {
      return NextResponse.json({ error: "Please provide a valid email address" }, { status: 400 });
    }
    if (rawCompanyName.length > FIELD_LIMITS.companyName) {
      return NextResponse.json({ error: "Company name is too long" }, { status: 400 });
    }
    if (rawBudgetRange.length > FIELD_LIMITS.budgetRange) {
      return NextResponse.json({ error: "Budget value is too long" }, { status: 400 });
    }
    if (!rawProjectBrief) {
      return NextResponse.json({ error: "Project brief is required" }, { status: 400 });
    }
    if (rawProjectBrief.length > FIELD_LIMITS.projectBrief) {
      return NextResponse.json({ error: "Project brief is too long" }, { status: 400 });
    }

    const rawServices = Array.isArray(body.selectedServices)
      ? body.selectedServices
      : typeof body.selectedServices === "string" && body.selectedServices.trim()
      ? [body.selectedServices]
      : [];

    const servicesArray = rawServices
      .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      .slice(0, FIELD_LIMITS.maxServices)
      .map((item) => cleanText(item, FIELD_LIMITS.serviceItem));

    const clientName = cleanText(rawClientName, FIELD_LIMITS.name);
    const phone = cleanText(rawPhone, FIELD_LIMITS.phone);
    const email = cleanText(rawEmail, FIELD_LIMITS.email);
    const companyName = cleanText(rawCompanyName, FIELD_LIMITS.companyName);
    const budgetRange = cleanText(rawBudgetRange, FIELD_LIMITS.budgetRange);
    const projectBrief = cleanText(rawProjectBrief, FIELD_LIMITS.projectBrief);

    const leadPayload = {
      type: "service_request" as const,
      clientName,
      phone,
      email,
      companyName,
      services: servicesArray,
      projectBrief,
    };

    // 1. Try persisting to PostgreSQL
    let dbSaved = false;
    let savedId: number | undefined;
    try {
      const newRequest = await prisma.serviceRequest.create({
        data: {
          clientName,
          phone,
          email,
          companyName,
          selectedServices: JSON.stringify(servicesArray),
          budgetRange,
          projectBrief,
          status: "NEW",
        },
        select: { id: true },
      });
      dbSaved = true;
      savedId = newRequest.id;
      try {
        revalidatePath("/admin/leads");
        revalidatePath("/admin");
      } catch {}
    } catch (dbErr) {
      console.error("[ServiceRequest DB Save Error]:", dbErr);
    }

    // 2. Always attempt WhatsApp notification even if DB save failed
    const waResult = await notifyWhatsAppLead(leadPayload);
    const whatsappSent = waResult.ok;

    if (dbSaved || whatsappSent) {
      return NextResponse.json(
        {
          success: true,
          message: "Service request submitted successfully",
          id: savedId,
          dbSaved,
          whatsappSent,
        },
        { status: dbSaved ? 201 : 200 }
      );
    }

    // 3. Both failed -> return error with direct WhatsApp link
    return NextResponse.json(
      {
        success: false,
        error: "Unable to submit your request automatically right now. Please send it directly via WhatsApp.",
        whatsappUrl: buildDirectWhatsAppUrl(leadPayload),
      },
      { status: 503 }
    );
  } catch (error) {
    console.error("Error processing service request:", error);
    return NextResponse.json(
      { error: "Unable to submit your request right now. Please try again later." },
      { status: 500 }
    );
  }
}
