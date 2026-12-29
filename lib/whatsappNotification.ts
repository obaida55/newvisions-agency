interface NotificationData {
  type: "service_request" | "contact";
  clientName: string;
  phone: string;
  email?: string;
  companyName?: string;
  services?: string[];
  projectBrief?: string;
  subject?: string;
  message?: string;
}

export interface WhatsAppNotifyResult {
  ok: boolean;
  sentCount: number;
  error?: string;
}

function normalizePhone(p: string): string {
  let clean = p.replace(/[^0-9]/g, "");
  if (clean.startsWith("00")) clean = clean.substring(2);
  if (clean.startsWith("01") && clean.length === 11) {
    clean = "2" + clean;
  }
  return clean;
}

export function buildDirectWhatsAppUrl(data: NotificationData): string {
  const rawTargetPhones = process.env.NOTIFICATION_WHATSAPP_PHONE || "201111072479";
  const firstPhone = normalizePhone(rawTargetPhones.split(",")[0] || "201111072479");
  const lines =
    data.type === "service_request"
      ? [
          "طلب خدمة جديد - وكالة نيو فيجنز",
          `الاسم: ${data.clientName}`,
          `الهاتف: ${data.phone}`,
          data.companyName ? `الشركة: ${data.companyName}` : null,
          data.email ? `البريد: ${data.email}` : null,
          data.services?.length ? `الخدمات: ${data.services.join(" • ")}` : null,
          `التفاصيل: ${data.projectBrief || ""}`,
        ]
      : [
          "رسالة تواصل جديدة - وكالة نيو فيجنز",
          `الاسم: ${data.clientName}`,
          data.phone ? `الهاتف: ${data.phone}` : null,
          data.email ? `البريد: ${data.email}` : null,
          data.subject ? `الموضوع: ${data.subject}` : null,
          `الرسالة: ${data.message || ""}`,
        ];
  return `https://wa.me/${firstPhone}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`;
}

export async function notifyWhatsAppLead(
  data: NotificationData
): Promise<WhatsAppNotifyResult> {
  const rawTargetPhones = process.env.NOTIFICATION_WHATSAPP_PHONE || "201111072479";
  const phoneList = rawTargetPhones
    .split(",")
    .map(normalizePhone)
    .filter(Boolean);

  let text = "";
  if (data.type === "service_request") {
    text = [
      "🚀 *طلب خدمة جديد - وكالة نيو فيجنز*",
      "━━━━━━━━━━━━━━━━━━━━",
      `👤 *العميل:* ${data.clientName}`,
      `📱 *الهاتف:* ${data.phone}`,
      data.companyName ? `🏢 *الشركة:* ${data.companyName}` : null,
      data.email ? `📧 *البريد الإلكتروني:* ${data.email}` : null,
      data.services && data.services.length > 0
        ? `💼 *الخدمات المطلوبة:* ${data.services.join(" • ")}`
        : null,
      "━━━━━━━━━━━━━━━━━━━━",
      "📝 *تفاصيل ومتطلبات المشروع:*",
      data.projectBrief || "لم يتم إدخال تفاصيل إضافية",
      "━━━━━━━━━━━━━━━━━━━━",
      `⏰ *الوقت:* ${new Date().toLocaleString("ar-EG", { timeZone: "Africa/Cairo" })}`,
    ]
      .filter(Boolean)
      .join("\n");
  } else {
    text = [
      "📩 *رسالة تواصل جديدة - وكالة نيو فيجنز*",
      "━━━━━━━━━━━━━━━━━━━━",
      `👤 *الاسم:* ${data.clientName}`,
      `📱 *الهاتف:* ${data.phone || "غير محدد"}`,
      data.email ? `📧 *البريد الإلكتروني:* ${data.email}` : null,
      data.subject ? `📌 *الموضوع:* ${data.subject}` : null,
      "━━━━━━━━━━━━━━━━━━━━",
      "💬 *نص الرسالة:*",
      data.message || "",
      "━━━━━━━━━━━━━━━━━━━━",
      `⏰ *الوقت:* ${new Date().toLocaleString("ar-EG", { timeZone: "Africa/Cairo" })}`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  let sentCount = 0;

  // 1. Wawp API integration
  const wawpInstanceId = process.env.WAWP_INSTANCE_ID;
  const wawpAccessToken = process.env.WAWP_ACCESS_TOKEN;
  if (wawpInstanceId && wawpAccessToken) {
    for (const phone of phoneList) {
      try {
        const response = await fetch("https://api.wawp.net/v2/send/text", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${wawpAccessToken}`,
          },
          body: JSON.stringify({
            instance_id: wawpInstanceId,
            chatId: `${phone}@c.us`,
            message: text,
          }),
          signal: AbortSignal.timeout(8000),
        });

        if (response.ok) {
          sentCount += 1;
        } else {
          console.error(`[Wawp API Error to ${phone} - Status ${response.status}]`);
        }
      } catch (err) {
        console.error(`[Wawp API Network Error to ${phone}]:`, err);
      }
    }
  }

  // 2. CallMeBot API integration (Fallback if Wawp didn't succeed)
  const callMeBotKey = process.env.CALLMEBOT_API_KEY;
  if (sentCount === 0 && callMeBotKey) {
    for (const phone of phoneList) {
      try {
        const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${encodeURIComponent(text)}&apikey=${callMeBotKey}`;
        const response = await fetch(url, {
          method: "GET",
          signal: AbortSignal.timeout(8000),
        });
        if (response.ok) sentCount += 1;
      } catch (err) {
        console.error("[CallMeBot Error]:", err);
      }
    }
  }

  // 3. Generic WhatsApp Webhook (Fallback if still not sent)
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;
  if (sentCount === 0 && webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phones: phoneList,
          message: text,
          lead: data,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) sentCount += 1;
    } catch (err) {
      console.error("[WhatsApp Webhook Error]:", err);
    }
  }

  if (sentCount > 0) {
    return { ok: true, sentCount };
  }
  return { ok: false, sentCount: 0, error: "No WhatsApp channel succeeded" };
}
