"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  CheckCircle2,
  Clock,
  ExternalLink,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Trash2,
  User,
} from "lucide-react";

interface ServiceRequestItem {
  id: number;
  clientName: string;
  phone: string;
  email: string;
  companyName: string | null;
  selectedServices: string;
  budgetRange: string | null;
  projectBrief: string;
  status: string;
  createdAt: string;
}

interface ContactMessageItem {
  id: number;
  name: string;
  phone: string | null;
  email: string;
  subject: string | null;
  message: string;
  status: string;
  createdAt: string;
}

interface LeadsClientProps {
  initialRequests: ServiceRequestItem[];
  initialMessages: ContactMessageItem[];
}

export default function LeadsClient({
  initialRequests,
  initialMessages,
}: LeadsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"requests" | "messages">("requests");
  const [requests, setRequests] = useState<ServiceRequestItem[]>(initialRequests);
  const [messages, setMessages] = useState<ContactMessageItem[]>(initialMessages);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  // Status updates
  const handleStatusChange = async (
    type: "request" | "message",
    id: number,
    newStatus: string
  ) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, id, status: newStatus }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "فشل تعديل الحالة");
      }

      if (type === "request") {
        setRequests((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
        );
      } else {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, status: newStatus } : m))
        );
      }
      router.refresh();
    } catch (err: any) {
      alert(err.message || "حدث خطأ أثناء تعديل الحالة");
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete
  const handleDelete = async (type: "request" | "message", id: number) => {
    if (!confirm("هل أنت متأكد من الحذف نهائياً؟")) return;

    const key = `${type}-${id}`;
    setDeletingKey(key);
    try {
      const res = await fetch(`/api/admin/leads?type=${type}&id=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "فشل حذف العنصر");
      }

      if (type === "request") {
        setRequests((prev) => prev.filter((r) => r.id !== id));
      } else {
        setMessages((prev) => prev.filter((m) => m.id !== id));
      }
      router.refresh();
    } catch (err: any) {
      alert(err.message || "حدث خطأ أثناء الحذف");
    } finally {
      setDeletingKey(null);
    }
  };

  const newRequestsCount = requests.filter((r) => r.status === "NEW").length;
  const newMessagesCount = messages.filter((m) => m.status === "NEW").length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl galaxy-badge-nova">
            <Inbox className="w-5 h-5" />
          </span>
          <h2 className="text-lg font-bold text-[#071A36]">
            طلبات الخدمات
          </h2>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl">
          <button
            onClick={() => setActiveTab("requests")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "requests"
                ? "galaxy-nav-active"
                : "text-slate-600 hover:text-indigo-700"
            }`}
          >
            <span>طلبات الخدمات</span>
            {newRequestsCount > 0 && (
              <span className="px-2 py-0.5 rounded-full galaxy-badge-nova text-[10px]">
                {newRequestsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("messages")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "messages"
                ? "galaxy-nav-active"
                : "text-slate-600 hover:text-indigo-700"
            }`}
          >
            <span>رسائل التواصل</span>
            {newMessagesCount > 0 && (
              <span className="px-2 py-0.5 rounded-full galaxy-badge-cosmic text-[10px]">
                {newMessagesCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* TAB 1: SERVICE REQUESTS */}
      {activeTab === "requests" && (
        <div className="space-y-4">
          {requests.length === 0 ? (
            <div className="py-20 text-center text-slate-400 text-xs bg-white rounded-3xl border border-slate-200">
              لا توجد طلبات خدمات مسجلة حتى الآن.
            </div>
          ) : (
            requests.map((req) => {
              let servicesList: string[] = [];
              try {
                servicesList = JSON.parse(req.selectedServices);
              } catch {
                servicesList = [req.selectedServices];
              }

              const formattedDate = new Date(req.createdAt).toLocaleDateString(
                "ar-EG",
                {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }
              );

              const whatsappNumber = req.phone.replace(/[^0-9]/g, "");

              return (
                <div
                  key={req.id}
                  className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:border-[#0077C8]/30 transition-all space-y-4"
                >
                  {/* Top Row: Client Info & Status Dropdown */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base text-[#071A36]">
                          {req.clientName}
                        </h3>
                        {req.companyName && (
                          <span className="text-xs text-slate-500 font-medium bg-slate-100 px-2.5 py-0.5 rounded-full">
                            {req.companyName}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400 font-medium">
                        {formattedDate}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <select
                        value={req.status}
                        disabled={updatingId === req.id}
                        onChange={(e) =>
                          handleStatusChange("request", req.id, e.target.value)
                        }
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                          req.status === "NEW"
                            ? "bg-amber-50 text-amber-700 border-amber-300"
                            : req.status === "IN_PROGRESS"
                            ? "bg-blue-50 text-blue-700 border-blue-300"
                            : req.status === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                            : "bg-slate-100 text-slate-600 border-slate-300"
                        }`}
                      >
                        <option value="NEW">جديد (NEW)</option>
                        <option value="IN_PROGRESS">قيد المتابعة (IN PROGRESS)</option>
                        <option value="COMPLETED">مكتمل (COMPLETED)</option>
                        <option value="ARCHIVED">مؤرشف (ARCHIVED)</option>
                      </select>

                      <button
                        type="button"
                        disabled={deletingKey === `request-${req.id}`}
                        onClick={() => handleDelete("request", req.id)}
                        className="p-1.5 rounded-lg border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-600 transition-colors disabled:opacity-50"
                        title="حذف الطلب"
                      >
                        {deletingKey === `request-${req.id}` ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Contact Channels */}
                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                    <a
                      href={`tel:${req.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#0A4C95]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#0077C8]" />
                      <span className="font-mono ltr">{req.phone}</span>
                    </a>

                    {whatsappNumber && (
                      <a
                        href={`https://wa.me/${whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 font-bold"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                        <span>محادثة واتساب سريعة</span>
                      </a>
                    )}

                    <a
                      href={`mailto:${req.email}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#0A4C95]"
                    >
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span>{req.email}</span>
                    </a>

                    {req.budgetRange && (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full galaxy-badge-cosmic font-bold">
                        <span>الميزانية:</span>
                        <span>{req.budgetRange}</span>
                      </span>
                    )}
                  </div>

                  {/* Services Selected */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-600">
                      الخدمات:
                    </span>
                    {servicesList.map((srv, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full galaxy-badge-nebula text-[11px] font-bold"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>

                  {/* Project Brief */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <h4 className="text-xs font-bold text-slate-700 mb-1">
                      تفاصيل المشروع ورسالة العميل:
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                      {req.projectBrief}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: CONTACT MESSAGES */}
      {activeTab === "messages" && (
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="py-20 text-center text-slate-400 text-xs bg-white rounded-3xl border border-slate-200">
              لا توجد رسائل تواصل واردة.
            </div>
          ) : (
            messages.map((msg) => {
              const formattedDate = new Date(msg.createdAt).toLocaleDateString(
                "ar-EG",
                {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }
              );

              return (
                <div
                  key={msg.id}
                  className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:border-[#0077C8]/30 transition-all space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base text-[#071A36]">
                          {msg.name}
                        </h3>
                        {msg.subject && (
                          <span className="text-xs text-slate-600 font-bold bg-blue-50 text-[#0077C8] px-2.5 py-0.5 rounded-full border border-blue-200">
                            {msg.subject}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">
                        {formattedDate}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <select
                        value={msg.status}
                        disabled={updatingId === msg.id}
                        onChange={(e) =>
                          handleStatusChange("message", msg.id, e.target.value)
                        }
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                          msg.status === "NEW"
                            ? "bg-purple-50 text-purple-700 border-purple-300"
                            : msg.status === "READ"
                            ? "bg-blue-50 text-blue-700 border-blue-300"
                            : msg.status === "REPLIED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                            : "bg-slate-100 text-slate-600 border-slate-300"
                        }`}
                      >
                        <option value="NEW">جديدة (NEW)</option>
                        <option value="READ">تمت القراءة (READ)</option>
                        <option value="REPLIED">تم الرد (REPLIED)</option>
                        <option value="ARCHIVED">مؤرشفة (ARCHIVED)</option>
                      </select>

                      <button
                        type="button"
                        disabled={deletingKey === `message-${msg.id}`}
                        onClick={() => handleDelete("message", msg.id)}
                        className="p-1.5 rounded-lg border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-600 transition-colors disabled:opacity-50"
                        title="حذف الرسالة"
                      >
                        {deletingKey === `message-${msg.id}` ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Sender Contact details */}
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <a
                      href={`mailto:${msg.email}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#0A4C95]"
                    >
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span>{msg.email}</span>
                    </a>

                    {msg.phone && (
                      <a
                        href={`tel:${msg.phone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#0A4C95]"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#0077C8]" />
                        <span className="font-mono ltr">{msg.phone}</span>
                      </a>
                    )}
                  </div>

                  {/* Message body */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {msg.message}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
