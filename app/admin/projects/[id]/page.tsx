import React from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import AdminAccessDenied from "@/components/admin/AdminAccessDenied";
import ProjectForm from "@/components/admin/ProjectForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProjectPage({ params }: PageProps) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (!["ADMIN", "EDITOR"].includes(user.role)) {
    return <AdminAccessDenied message="تعديل المشاريع متاح للمدير والمحرر فقط." />;
  }

  const { id } = await params;
  const projectId = parseInt(id, 10);
  if (isNaN(projectId)) {
    notFound();
  }

  const [project, services] = await Promise.all([
    prisma.project.findUnique({
      where: { id: projectId },
    }),
    prisma.service.findMany({
      orderBy: { displayOrder: "asc" },
      select: {
        id: true,
        slug: true,
        title_ar: true,
        title_en: true,
      },
    }),
  ]);

  if (!project) {
    notFound();
  }

  return <ProjectForm initialData={project} services={services} isEdit={true} />;
}
