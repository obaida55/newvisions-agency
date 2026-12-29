import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import AdminAccessDenied from "@/components/admin/AdminAccessDenied";
import ServiceIcon from "@/components/ui/ServiceIcon";

export const dynamic = "force-dynamic";
import {
  ArrowUpRight,
  CheckCircle2,
  Edit,
  ExternalLink,
  Layers,
} from "lucide-react";

export default async function AdminServicesListPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (!["ADMIN", "EDITOR", "SEO_SPECIALIST"].includes(user.role)) {
    return <AdminAccessDenied message="إدارة الخدمات متاحة للمدير والمحرر وأخصائي السيو فقط." />;
  }

  const services = await prisma.service.findMany({
    orderBy: { displayOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl galaxy-badge-nebula">
            <Layers className="w-5 h-5" />
          </span>
          <h2 className="text-lg font-bold text-[#071A36]">
            الخدمات ({services.length})
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <div
            key={service.id}
            className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:border-[#0077C8]/40 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[#0077C8]/10 text-[#0077C8] flex items-center justify-center">
                  <ServiceIcon name={service.icon} className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold galaxy-badge px-2.5 py-1 rounded-full">
                  #{service.displayOrder}
                </span>
              </div>

              <h3 className="font-bold text-base text-[#071A36] mb-1">
                {service.title_ar}
              </h3>
              <p className="text-xs text-slate-400 mb-3 ltr text-left">
                {service.title_en}
              </p>

              <p className="text-xs text-slate-600 line-clamp-3 mb-6 leading-relaxed">
                {service.shortDesc_ar}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link
                href={`/ar/services/${service.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#0077C8]"
              >
                <span>معاينة بالصفحة</span>
                <ExternalLink className="w-3 h-3" />
              </Link>

              <Link
                href={`/admin/services/${service.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 text-[#0A4C95] hover:bg-[#0A4C95] hover:text-white transition-colors text-xs font-bold"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>تعديل الخدمة</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
