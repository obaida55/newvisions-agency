"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  User,
} from "lucide-react";

interface ContactFormProps {
  locale: "ar" | "en";
}

export default function ContactForm({ locale }: ContactFormProps) {
  const isAr = locale === "ar";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    contact_ref_code: "", // honeypot
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fallbackWhatsappUrl, setFallbackWhatsappUrl] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    setFallbackWhatsappUrl("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.whatsappUrl) {
          setFallbackWhatsappUrl(data.whatsappUrl);
        }
        throw new Error(
          data.error ||
            (isAr
              ? "حدث خطأ أثناء إرسال الرسالة، يرجى المحاولة لاحقاً"
              : "Failed to send message, please try again later")
        );
      }

      setIsSuccess(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
        contact_ref_code: "",
      });
    } catch (err: any) {
      setErrorMessage(
        err.message ||
          (isAr
            ? "تعذر إرسال الرسالة، تحقق من الاتصال بالإنترنت"
            : "Error sending message, please check your connection")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-emerald-200 shadow-xl text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-sm border border-emerald-100">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-2xl font-bold text-[#071A36] mb-3">
          {isAr ? "تم إرسال رسالتك بنجاح!" : "Message Received Successfully!"}
        </h3>
        <p className="text-slate-600 max-w-md mx-auto mb-6 leading-relaxed text-sm sm:text-base">
          {isAr
            ? "شكراً لتواصلك مع وكالة نيو فيجنز. سيقوم أحد مستشارينا بالرد عليك خلال أقل من ساعتي عمل."
            : "Thank you for reaching out to New Visions. One of our senior strategists will connect with you within 2 business hours."}
        </p>

        {/* WhatsApp Direct Option */}
        <div className="mb-6">
          <a
            href="https://wa.me/201111072479?text=مرحباً%20وكالة%20نيو%20فيجن،%20لقد%20أرسلت%20رسالة%20عبر%20الموقع%20وأود%20المتابعة%20معكم%20مباشرة"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm shadow-md shadow-[#25D366]/20 transition-all"
          >
            <MessageSquare className="w-4 h-4 fill-current" />
            <span>{isAr ? "المتابعة السريعة عبر الواتساب" : "Chat on WhatsApp Directly"}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <button
          onClick={() => setIsSuccess(false)}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs bg-slate-100 text-[#0A4C95] hover:bg-slate-200 transition-colors"
        >
          <span>{isAr ? "إرسال رسالة أخرى" : "Send Another Message"}</span>
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-[0_10px_40px_-10px_rgba(10,76,149,0.08)]"
    >
      <div className="mb-8">
        <h3 className="text-2xl font-bold text-[#071A36] mb-2">
          {isAr ? "أرسل لنا رسالة مباشرة" : "Send Us a Message"}
        </h3>
        <p className="text-slate-500 text-sm">
          {isAr
            ? "املأ النموذج وسنتواصل معك فوراً لمناقشة التفاصيل"
            : "Fill in the details below and we will get back to you promptly"}
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold space-y-3">
          <div>{errorMessage}</div>
          {fallbackWhatsappUrl && (
            <a
              href={fallbackWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs shadow-sm transition-all"
            >
              <MessageSquare className="w-4 h-4 fill-current" />
              <span>{isAr ? "أرسل رسالتك مباشرة عبر الواتساب" : "Send Directly on WhatsApp"}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      <div className="space-y-5 relative">
        {/* Honeypot anti-spam field */}
        <div
          aria-hidden="true"
          style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}
        >
          <label htmlFor="contact-ref-code">Ref</label>
          <input
            id="contact-ref-code"
            type="text"
            name="contact_ref_code"
            tabIndex={-1}
            autoComplete="off"
            value={formData.contact_ref_code}
            onChange={handleChange}
          />
        </div>

        {/* Name */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            {isAr ? "الاسم الكامل *" : "Full Name *"}
          </label>
          <div className="relative">
            <User className="absolute start-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              name="name"
              required
              maxLength={120}
              value={formData.name}
              onChange={handleChange}
              placeholder={isAr ? "مثال: أحمد محمد" : "e.g. John Doe"}
              className="w-full ps-11 pe-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077C8] focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* Email & Phone Dual row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              {isAr ? "البريد الإلكتروني *" : "Business Email *"}
            </label>
            <div className="relative">
              <Mail className="absolute start-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                name="email"
                required
                maxLength={160}
                value={formData.email}
                onChange={handleChange}
                placeholder="name@company.com"
                className="w-full ps-11 pe-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077C8] focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              {isAr ? "رقم الهاتف / الواتساب" : "Phone / WhatsApp"}
            </label>
            <div className="relative">
              <Phone className="absolute start-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="tel"
                name="phone"
                maxLength={40}
                value={formData.phone}
                onChange={handleChange}
                placeholder="01111072479"
                className="w-full ps-11 pe-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077C8] focus:bg-white transition-all"
              />
            </div>
          </div>
        </div>

        {/* Subject */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            {isAr ? "موضوع الرسالة" : "Subject"}
          </label>
          <input
            type="text"
            name="subject"
            maxLength={180}
            value={formData.subject}
            onChange={handleChange}
            placeholder={
              isAr
                ? "مثال: استفسار حول إدارة الحملات الإعلانية"
                : "e.g. Growth Campaign Consultation"
            }
            className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077C8] focus:bg-white transition-all"
          />
        </div>

        {/* Message */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            {isAr ? "نص الرسالة أو تفاصيل المشروع *" : "Your Message *"}
          </label>
          <div className="relative">
            <MessageSquare className="absolute start-4 top-4 w-4 h-4 text-slate-400" />
            <textarea
              name="message"
              required
              rows={4}
              maxLength={3000}
              value={formData.message}
              onChange={handleChange}
              placeholder={
                isAr
                  ? "اكتب تفاصيل استفسارك أو أهداف علامتك التجارية..."
                  : "Describe your project, objectives, or questions..."
              }
              className="w-full ps-11 pe-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077C8] focus:bg-white transition-all resize-none"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] hover:opacity-95 shadow-lg hover:shadow-[#0077C8]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{isAr ? "جاري الإرسال..." : "Sending..."}</span>
            </>
          ) : (
            <>
              <span>{isAr ? "إرسال الرسالة الآن" : "Send Message"}</span>
              <Send className="w-4 h-4 rtl:rotate-180" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
