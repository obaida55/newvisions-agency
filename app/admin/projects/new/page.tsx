import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import ProjectForm from "@/components/admin/ProjectForm";

export default async function NewProjectPage() {
  const isAuth = await isAuthenticated();
  if (!isAuth) {
    redirect("/admin/login");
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
