"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Edit,
  ExternalLink,
  Layers,
  Loader2,
  Search,
  Trash2,
} from "lucide-react";

interface SerializedProject {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  clientName_ar: string;
  clientName_en: string;
  serviceTitle_ar?: string;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: string;
}

export default function ProjectsTableClient({
  initialProjects,
}: {
  initialProjects: SerializedProject[];
}) {
  const [projects, setProjects] = useState<SerializedProject[]>(initialProjects);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const filtered = projects.filter((p) => {
    return (
      searchQuery.trim() === "" ||
      p.title_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.title_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.clientName_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`هل أنت متأكد من حذف المشروع "${title}" نهائياً؟`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/projects/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete project");
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.message || "حدث خطأ أثناء حذف المشروع");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
      {/* Search Bar */}
      <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم المشروع أو العميل أو الرابط..."
            className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
          />
        </div>
        <div className="text-xs font-bold text-slate-400">
          إجمالي {filtered.length} مشروع
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-slate-400 text-xs">
          لا توجد مشاريع مطابقة للبحث.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-100">
              <tr>
                <th className="py-3.5 px-6 text-start">المشروع والعميل</th>
                <th className="py-3.5 px-6 text-start">الخدمة التابعة</th>
                <th className="py-3.5 px-6 text-start">الرابط</th>
                <th className="py-3.5 px-6 text-start">المميزات</th>
                <th className="py-3.5 px-6 text-start">الحالة</th>
                <th className="py-3.5 px-6 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((project) => (
                <tr
                  key={project.id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="py-4 px-6">
                    <div className="max-w-md">
                      <span className="font-bold text-[#071A36] text-sm block mb-1">
                        {project.title_ar}
                      </span>
                      <div className="text-slate-500 text-[11px] flex items-center gap-1.5">
                        <span className="font-semibold text-slate-600">
                          {project.clientName_ar}
                        </span>
                        <span>•</span>
                        <span className="text-slate-400 ltr text-left">
                          {project.title_en}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0077C8] border border-blue-200 text-[11px] font-bold">
                      {project.serviceTitle_ar || "عام"}
                    </span>
                  </td>

                  <td className="py-4 px-6">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-600 ltr text-left">
                      <span>/{project.slug}</span>
                      <Link
                        href={`/ar/projects/${project.slug}`}
                        target="_blank"
                        title="معاينة دراسة الحالة"
                        className="text-[#0077C8] hover:text-[#0A4C95]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </td>

                  <td className="py-4 px-6">
                    {project.isFeatured && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold">
                        <Award className="w-3 h-3 text-amber-600" />
                        <span>مميز</span>
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-6">
                    {project.isPublished ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[11px]">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>منشور</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-[11px]">
                        <span>مسودة</span>
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-6 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/admin/projects/${project.id}`}
                        className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-[#0A4C95] transition-colors"
                        title="تعديل المشروع"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        disabled={deletingId === project.id}
                        onClick={() => handleDelete(project.id, project.title_ar)}
                        className="p-2 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-600 transition-colors disabled:opacity-50"
                        title="حذف المشروع"
                      >
                        {deletingId === project.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
