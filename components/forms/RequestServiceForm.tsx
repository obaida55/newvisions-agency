"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Send,
  Loader2,
  Layers,
  Compass,
  AlertCircle,
  TrendingUp,
  MessageSquare,
  ExternalLink,
} from "lucide-react";
import ServiceIcon from "@/components/ui/ServiceIcon";

interface ServiceOption {
  slug: string;
  title: string;
  icon: string;
}

interface RequestServiceFormProps {
  locale: "ar" | "en";
  services: ServiceOption[];
  initialServiceSlug?: string;
}

export default function RequestServiceForm({
  locale,
  services,
  initialServiceSlug,
}: RequestServiceFormProps) {
  const isAr = locale === "ar";

  const [selectedServices, setSelectedServices] = useState<string[]>(
    initialServiceSlug ? [initialServiceSlug] : []
  );
  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [projectBrief, setProjectBrief] = useState("");
  const [contactRefCode, setContactRefCode] = useState(""); // honeypot
  const [fallbackWhatsappUrl, setFallbackWhatsappUrl] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showDirectFallback, setShowDirectFallback] = useState(false);

  const getDirectWhatsappUrl = () => {
    const selectedTitles = selectedServices
      .map((slug) => services.find((s) => s.slug === slug)?.title || slug)
      .join(" • ");

    const text = [
      "🚀 *طلب خدمة جديد - وكالة نيو فيجنز (New Visions)*",
      "━━━━━━━━━━━━━━━━━━━━",
      `👤 *الاسم:* ${clientName.trim()}`,
      `📱 *الهاتف:* ${phone.trim()}`,
      companyName.trim() ? `🏢 *الشركة:* ${companyName.trim()}` : null,
      email.trim() ? `📧 *البريد الإلكتروني:* ${email.trim()}` : null,
      `💼 *الخدمات المطلوبة:* ${selectedTitles || "استشارة عامة"}`,
      "━━━━━━━━━━━━━━━━━━━━",
      "📝 *تفاصيل ومتطلبات المشروع:*",
      projectBrief.trim(),
      "━━━━━━━━━━━━━━━━━━━━",
      "تم الإرسال مباشرة من نموذج طلب الخدمة في الموقع.",
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/201111072479?text=${encodeURIComponent(text)}`;
  };

  const toggleService = (slug: string) => {
    if (selectedServices.includes(slug)) {
      setSelectedServices(selectedServices.filter((s) => s !== slug));
    } else {
      setSelectedServices([...selectedServices, slug]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!clientName.trim()) {
      setErrorMessage(isAr ? "يرجى إدخال اسمك الكريم" : "Please enter your name");
      return;
    }

    if (!phone.trim()) {
      setErrorMessage(isAr ? "يرجى إدخال رقم الهاتف أو الواتساب" : "Please enter your phone/WhatsApp number");
      return;
    }

    if (selectedServices.length === 0) {
      setErrorMessage(
        isAr
          ? "يرجى اختيار خدمة واحدة على الأقل"
          : "Please select at least one service"
      );
      return;
    }

    if (!projectBrief.trim()) {
      setErrorMessage(
        isAr ? "يرجى كتابة نبذة مختصرة عن متطلبات مشروعك" : "Please describe your project brief"
      );
      return;
    }

    setIsLoading(true);
    setFallbackWhatsappUrl("");

    try {
      const res = await fetch("/api/service-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          phone,
          email,
          companyName,
          selectedServices,
          projectBrief,
          contact_ref_code: contactRefCode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.whatsappUrl) {
          setFallbackWhatsappUrl(data.whatsappUrl);
        }
        throw new Error(data.error || (isAr ? "حدث خطأ أثناء الإرسال" : "Submission failed"));
      }

      setIsSuccess(true);
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(
        error.message ||
          (isAr
            ? "تعذر الإرسال التلقائي عبر السيرفر حالياً. لا تقلق، بياناتك محفوظة بالكامل ويمكنك إرسالها الآن مباشرة عبر الواتساب بضغطة واحدة بالأسفل!"
            : "Automatic submission failed. Your details are preserved! Click below to send directly via WhatsApp:")
      );
      setShowDirectFallback(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    const waUrl = getDirectWhatsappUrl();
    return (
      <div className="glass-card p-8 sm:p-12 rounded-3xl text-center max-w-2xl mx-auto space-y-6 border border-emerald-500/30 shadow-lg bg-white">
        <div className="w-20 h-20 mx-auto rounded-full bg-emerald-50 border border-emerald-400 flex items-center justify-center text-emerald-600 shadow-sm">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {isAr ? "تم استلام طلبك بنجاح!" : "Request Received Successfully!"}
          </h3>
          <p className="text-slate-600 leading-relaxed max-w-lg mx-auto text-sm sm:text-base">
            {isAr
              ? "شكراً لثقتك في نيو فيجنز. يقوم فريقنا بدراسة متطلبات مشروعك، وسنتواصل معك عبر الواتساب أو الهاتف خلال ساعات لتحديد جلسة الاستكشاف والبدء في التنفيذ."
              : "Thank you for trusting New Visions. Our team is reviewing your project requirements and will reach out via WhatsApp/Phone shortly to discuss next steps."}
          </p>
        </div>

        {/* WhatsApp Direct Confirmation Button */}
        <div className="pt-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#25D366]/25 hover:shadow-xl hover:scale-[1.02] transition-all"
          >
            <MessageSquare className="w-5 h-5 fill-current" />
            <span>
              {isAr ? "تأكيد ومتابعة الطلب فوراً عبر الواتساب 💬" : "Confirm & Chat on WhatsApp Directly"}
            </span>
            <ExternalLink className="w-4 h-4 opacity-75" />
          </a>
          <p className="text-[11px] text-slate-400 mt-2">
            {isAr
              ? "بيانات طلبك مجهزة ومكتوبة بالكامل، اضغط لتفتح محادثة مباشرة مع مسؤولي الحسابات لدينا."
              : "Your request details are pre-filled. Tap to start a direct chat with our account leads."}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <button
            onClick={() => {
              setIsSuccess(false);
              setShowDirectFallback(false);
              setClientName("");
              setPhone("");
              setEmail("");
              setCompanyName("");
              setProjectBrief("");
              setSelectedServices([]);
            }}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-cobalt border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm"
          >
            {isAr ? "إرسال طلب مشروع آخر" : "Submit Another Project Request"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative glass-card p-6 sm:p-10 rounded-3xl space-y-8 border border-slate-200/90 shadow-md bg-white">
      {errorMessage && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm space-y-3">
          <div className="flex items-center gap-2.5 font-bold">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-600" />
            <span>{errorMessage}</span>
          </div>
          {showDirectFallback && (
            <div className="pt-1">
              <a
                href={fallbackWhatsappUrl || getDirectWhatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs shadow-md transition-all"
              >
                <MessageSquare className="w-4 h-4 fill-current" />
                <span>{isAr ? "إرسال الطلب الآن مباشرة عبر الواتساب" : "Send via WhatsApp Direct"}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      )}

      {/* Honeypot anti-spam field */}
      <div
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}
      >
        <label htmlFor="req-ref-code">Ref</label>
        <input
          id="req-ref-code"
          type="text"
          name="contact_ref_code"
          tabIndex={-1}
          autoComplete="off"
          value={contactRefCode}
          onChange={(e) => setContactRefCode(e.target.value)}
        />
      </div>

      {/* Step 1: Select Services */}
      <div className="space-y-3">
        <label className="block text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-4 h-4 text-ocean" />
          <span>{isAr ? "1. حدد الخدمة أو الخدمات المطلوبة (يمكنك اختيار أكثر من خدمة)" : "1. Select Desired Services (Multi-select allowed)"}</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {services.map((s) => {
            const isSelected = selectedServices.includes(s.slug);
            return (
              <button
                type="button"
                key={s.slug}
                onClick={() => toggleService(s.slug)}
                className={`p-3.5 rounded-xl border text-start flex items-center gap-3 transition-all duration-200 ${
                  isSelected
                    ? "bg-gradient-to-r from-cobalt to-ocean border-ocean text-white shadow-md"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:border-ocean/40 hover:bg-white"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                    isSelected ? "bg-white text-cobalt" : "bg-white text-ocean border border-slate-200 shadow-sm"
                  }`}
                >
                  <ServiceIcon name={s.icon} className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs sm:text-sm font-bold block truncate">
                    {s.title}
                  </span>
                </div>
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                    isSelected ? "bg-white border-white text-cobalt" : "border-slate-300 bg-white"
                  }`}
                >
                  {isSelected && <CheckCircle2 className="w-4 h-4 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Client & Contact Info */}
      <div className="space-y-4">
        <label className="block text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <Compass className="w-4 h-4 text-ocean" />
          <span>{isAr ? "2. بيانات التواصل الأساسية" : "2. Contact Information"}</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {isAr ? "الاسم الكريم *" : "Full Name *"}
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder={isAr ? "مثال: أحمد محمود" : "e.g. John Doe"}
              className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/10 transition-colors text-sm shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {isAr ? "رقم الهاتف / الواتساب *" : "Phone / WhatsApp Number *"}
            </label>
            <input
              type="tel"
              required
              maxLength={40}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={isAr ? "+20 1x xxx xxxx" : "+1 555 123 4567"}
              dir="ltr"
              className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/10 transition-colors text-sm font-mono shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {isAr ? "البريد الإلكتروني" : "Email Address"}
            </label>
            <input
              type="email"
              maxLength={160}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              dir="ltr"
              className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/10 transition-colors text-sm font-mono shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {isAr ? "اسم الشركة أو المشروع" : "Company / Brand Name"}
            </label>
            <input
              type="text"
              maxLength={160}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder={isAr ? "مثال: شركة آفاق المستقبل" : "e.g. Apex Corp"}
              className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/10 transition-colors text-sm shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Step 3: Project Requirements */}
      <div className="space-y-4">
        <label className="block text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-ocean" />
          <span>{isAr ? "3. تفاصيل ومتطلبات المشروع" : "3. Project Requirements & Brief"}</span>
        </label>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            {isAr ? "نبذة عن متطلبات وأهداف المشروع *" : "Project Brief & Objectives *"}
          </label>
          <textarea
            required
            rows={4}
            maxLength={4000}
            value={projectBrief}
            onChange={(e) => setProjectBrief(e.target.value)}
            placeholder={
              isAr
                ? "اشرح لنا طبيعة منتجك، أهدافك الإعلانية أو البرمجية، الجدول الزمني المتوقع، وأي تفاصيل أخرى تساعدنا في تقديم العرض الأنسب لك..."
                : "Describe your product, campaign goals, expected timeline, and any specific requirements to help us prepare the best proposal..."
            }
            className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/10 transition-colors text-sm leading-relaxed shadow-sm"
          />
        </div>
      </div>

      {/* Submit Action */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-xl font-bold text-base text-white brand-gradient-bg hover:brand-gradient-bg-hover transition-all duration-300 shadow-[0_8px_20px_rgba(0,119,200,0.25)] flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer animate-shimmer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{isAr ? "جارٍ إرسال الطلب وحفظ البيانات..." : "Submitting Your Request..."}</span>
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              <span>{isAr ? "إرسال الطلب وحجز استشارة مجانية" : "Submit Request & Book Free Consultation"}</span>
            </>
          )}
        </button>
        <p className="text-center text-xs text-slate-500 mt-3 font-medium">
          {isAr
            ? "🔒 بياناتك محمية تماماً ولن تتم مشاركتها مع أي طرف خارجي. سنرد عليك خلال أقل من 24 ساعة."
            : "🔒 Your information is 100% confidential. We respond within 24 business hours."}
        </p>
      </div>
    </form>
  );
}
