import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  Globe,
  Inbox,
  Layers,
  MessageSquare,
  Plus,
  Settings,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardOverview() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  const isAdmin = user.role === "ADMIN";
  const canEditClients = ["ADMIN", "EDITOR"].includes(user.role);
  const canEditServices = ["ADMIN", "EDITOR", "SEO_SPECIALIST"].includes(user.role);
  const canEditSeo = ["ADMIN", "SEO_SPECIALIST"].includes(user.role);

  let totalArticles = 0;
  let totalClients = 0;
  let newServiceRequests = 0;
  let newContactMessages = 0;
  let recentRequests: Array<{
    id: number;
    clientName: string;
    companyName: string | null;
    phone: string;
    selectedServices: string;
    status: string;
    createdAt: Date;
  }> = [];

  try {
    const [articlesCount, clientsCount, requestsCount, messagesCount, requestsList] =
      await Promise.all([
        prisma.article.count(),
        canEditClients ? prisma.client.count() : Promise.resolve(0),
        isAdmin ? prisma.serviceRequest.count({ where: { status: "NEW" } }) : Promise.resolve(0),
        isAdmin ? prisma.contactMessage.count({ where: { status: "NEW" } }) : Promise.resolve(0),
        isAdmin
          ? prisma.serviceRequest.findMany({
              take: 6,
              orderBy: { createdAt: "desc" },
            })
          : Promise.resolve([]),
      ]);
    totalArticles = articlesCount;
    totalClients = clientsCount;
    newServiceRequests = requestsCount;
    newContactMessages = messagesCount;
    recentRequests = requestsList;
  } catch (err) {
    console.warn("[AdminDashboardOverview DB Fallback]:", err);
  }

  const statCards = [
    {
      title: "المقالات",
      count: totalArticles,
      href: "/admin/articles",
      icon: BookOpen,
      accent: "galaxy-badge-nebula",
      show: true,
    },
    {
      title: "العملاء",
      count: totalClients,
      href: "/admin/clients",
      icon: Users,
      accent: "galaxy-badge-aurora",
      show: canEditClients,
    },
    {
      title: "طلبات جديدة",
      count: newServiceRequests,
      href: "/admin/leads",
      icon: Inbox,
      accent: "galaxy-badge-nova",
      show: isAdmin,
    },
    {
      title: "رسائل جديدة",
      count: newContactMessages,
      href: "/admin/leads",
      icon: MessageSquare,
      accent: "galaxy-badge-cosmic",
      show: isAdmin,
    },
  ].filter((c) => c.show);

  return (
    <div className="space-y-6">
      {/* Compact Galaxy Hero */}
      <div className="galaxy-hero rounded-3xl p-6 sm:p-7 text-white shadow-lg relative overflow-hidden border border-indigo-400/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold">
              أهلاً بك في لوحة التحكم
            </h2>
            <p className="text-indigo-100/80 text-xs sm:text-sm">
              إدارة سريعة للموقع والطلبات والمحتوى.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canEditSeo && (
              <Link
                href="/admin/seo-geo"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-950 font-bold text-xs shadow-md hover:bg-indigo-50 transition-all"
              >
                <Globe className="w-4 h-4 text-indigo-600" />
                <span>SEO & GEO</span>
              </Link>
            )}
            {isAdmin && (
              <Link
                href="/admin/users"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>المستخدمون</span>
              </Link>
            )}
            <Link
              href="/admin/articles/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>مقال جديد</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Database Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Link
              key={idx}
              href={stat.href}
              className="group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:border-[#18B7E0]/50 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-4">
                <span className={`p-2.5 rounded-xl border ${stat.accent}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#0077C8] transition-colors" />
              </div>
              <div>
                <span className="text-3xl font-bold text-[#071A36] block mb-1">
                  {stat.count}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {stat.title}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Operations Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {canEditServices && (
          <Link
            href="/admin/services"
            className="bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-indigo-400/50 shadow-sm flex items-center gap-3.5 transition-all hover:-translate-y-0.5"
          >
            <div className="w-11 h-11 rounded-xl galaxy-badge-nebula flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#071A36]">الخدمات</h4>
              <p className="text-xs text-slate-500">تعديل تفاصيل الخدمات</p>
            </div>
          </Link>
        )}

        {canEditClients && (
          <Link
            href="/admin/clients"
            className="bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-indigo-400/50 shadow-sm flex items-center gap-3.5 transition-all hover:-translate-y-0.5"
          >
            <div className="w-11 h-11 rounded-xl galaxy-badge-aurora flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#071A36]">العملاء</h4>
              <p className="text-xs text-slate-500">إدارة الشعارات والصور</p>
            </div>
          </Link>
        )}

        {isAdmin && (
          <Link
            href="/admin/settings"
            className="bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-indigo-400/50 shadow-sm flex items-center gap-3.5 transition-all hover:-translate-y-0.5"
          >
            <div className="w-11 h-11 rounded-xl galaxy-badge-cosmic flex items-center justify-center shrink-0">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#071A36]">الإعدادات</h4>
              <p className="text-xs text-slate-500">بيانات الوكالة والتواصل</p>
            </div>
          </Link>
        )}
      </div>

      {/* Latest Service Requests Section (ADMIN only) */}
      {isAdmin && (
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl galaxy-badge-nova flex items-center justify-center">
              <Inbox className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#071A36]">
                أحدث طلبات الخدمات
              </h3>
            </div>
          </div>

          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900 transition-colors"
          >
            <span>عرض الكل</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentRequests.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            لا توجد طلبات واردة حالياً.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-6 text-start">العميل</th>
                  <th className="py-3 px-6 text-start">الشركة</th>
                  <th className="py-3 px-6 text-start">الهاتف والواتساب</th>
                  <th className="py-3 px-6 text-start">الخدمات المطلوبة</th>
                  <th className="py-3 px-6 text-start">الحالة</th>
                  <th className="py-3 px-6 text-start">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentRequests.map((req) => {
                  let servicesList: string[] = [];
                  try {
                    servicesList = JSON.parse(req.selectedServices);
                  } catch {
                    servicesList = [req.selectedServices];
                  }

                  const formattedDate = new Date(req.createdAt).toLocaleDateString("ar-EG", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  return (
                    <tr key={req.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-6 font-bold text-[#071A36]">
                        {req.clientName}
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        {req.companyName || "—"}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-700">{req.phone}</span>
                          <a
                            href={`https://wa.me/${req.phone.replace(/[^0-9]/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 hover:bg-emerald-100 transition-colors"
                          >
                            واتساب
                          </a>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {servicesList.map((s, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-0.5 rounded-full galaxy-badge-nebula text-[10px] font-bold"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            req.status === "NEW"
                              ? "galaxy-badge-nova"
                              : req.status === "IN_PROGRESS"
                              ? "galaxy-badge-nebula"
                              : req.status === "COMPLETED"
                              ? "galaxy-badge-aurora"
                              : "galaxy-badge"
                          }`}
                        >
                          {req.status === "NEW"
                            ? "جديد"
                            : req.status === "IN_PROGRESS"
                            ? "قيد المتابعة"
                            : req.status === "COMPLETED"
                            ? "مكتمل"
                            : "مؤرشف"}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-400 font-medium">
                        {formattedDate}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
