import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import AdminAccessDenied from "@/components/admin/AdminAccessDenied";
import ProjectForm from "@/components/admin/ProjectForm";

export default async function NewProjectPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (!["ADMIN", "EDITOR"].includes(user.role)) {
    return <AdminAccessDenied message="إضافة المشاريع متاحة للمدير والمحرر فقط." />;
  }

  const services = await prisma.service.findMany({
    orderBy: { displayOrder: "asc" },
    select: {
      id: true,
      slug: true,
      title_ar: true,
      title_en: true,
    },
  });

  return <ProjectForm services={services} isEdit={false} />;
}
