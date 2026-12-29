import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import AdminAccessDenied from "@/components/admin/AdminAccessDenied";
import ProjectsTableClient from "@/components/admin/ProjectsTableClient";
import { Briefcase, Plus } from "lucide-react";

export default async function AdminProjectsListPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (!["ADMIN", "EDITOR"].includes(user.role)) {
    return <AdminAccessDenied message="إدارة المشاريع متاحة للمدير والمحرر فقط." />;
  }

  const projects = await prisma.project.findMany({
    orderBy: { id: "desc" },
    include: {
      service: {
        select: {
          id: true,
          title_ar: true,
          title_en: true,
        },
      },
    },
  });

  const serialized = projects.map((p) => ({
    id: p.id,
    slug: p.slug,
    title_ar: p.title_ar,
    title_en: p.title_en,
    clientName_ar: p.clientName_ar,
    clientName_en: p.clientName_en,
    serviceTitle_ar: p.service?.title_ar,
    isFeatured: p.isFeatured,
    isPublished: p.isPublished,
    createdAt: p.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-blue-50 text-[#0077C8] border border-blue-200">
              <Briefcase className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-[#071A36]">
              إدارة معرض المشاريع ودراسات الحالة
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            توثيق نتائج حملات التسويق، الإنتاج المرئي، البرمجة، والـ SEO لشركاء النجاح.
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] hover:opacity-95 shadow-md shadow-[#0077C8]/20 transition-all hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مشروع جديد</span>
        </Link>
      </div>

      <ProjectsTableClient initialProjects={serialized} />
    </div>
  );
}
