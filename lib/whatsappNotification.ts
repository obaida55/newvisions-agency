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

function normalizePhone(p: string): string {
  let clean = p.replace(/[^0-9]/g, "");
  if (clean.startsWith("00")) clean = clean.substring(2);
  if (clean.startsWith("01") && clean.length === 11) {
    clean = "2" + clean; // Egyptian local to international format (201xxxxxxxxx)
  }
  return clean;
}

export async function notifyWhatsAppLead(data: NotificationData): Promise<void> {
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

  // Observability log
  console.log(`[WhatsApp Lead Notification - Targets: ${phoneList.join(", ")}]:\n${text}`);

  // 1. Wawp API integration (https://wawp.net)
  const wawpInstanceId = process.env.WAWP_INSTANCE_ID;
  const wawpAccessToken = process.env.WAWP_ACCESS_TOKEN;
  if (wawpInstanceId && wawpAccessToken) {
    for (const phone of phoneList) {
      try {
        const chatId = `${phone}@c.us`;
        const response = await fetch("https://api.wawp.net/v2/send/text", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${wawpAccessToken}`,
          },
          body: JSON.stringify({
            instance_id: wawpInstanceId,
            chatId: chatId,
            message: text,
          }),
        });

        if (!response.ok) {
          const errBody = await response.text();
          console.error(`[Wawp API Error to ${phone} - Status ${response.status}]:`, errBody);
        } else {
          console.log(`[Wawp Notification Sent Successfully to ${phone}]`);
        }
      } catch (err) {
        console.error(`[Wawp API Network Error to ${phone}]:`, err);
      }
    }
  }

  // 2. CallMeBot API integration (Fallback)
  const callMeBotKey = process.env.CALLMEBOT_API_KEY;
  if (callMeBotKey) {
    for (const phone of phoneList) {
      try {
        const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${encodeURIComponent(text)}&apikey=${callMeBotKey}`;
        await fetch(url, { method: "GET" });
      } catch (err) {
        console.error("[CallMeBot Error]:", err);
      }
    }
  }

  // 3. Generic WhatsApp Webhook (UltraMsg / Green-API / Zapier / Make / n8n)
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phones: phoneList,
          message: text,
          lead: data,
        }),
      });
    } catch (err) {
      console.error("[WhatsApp Webhook Error]:", err);
    }
  }
}
