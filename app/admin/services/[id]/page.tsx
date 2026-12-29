import React from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import AdminAccessDenied from "@/components/admin/AdminAccessDenied";
import ServiceEditForm from "@/components/admin/ServiceEditForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminServiceDetailPage({ params }: PageProps) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (!["ADMIN", "EDITOR", "SEO_SPECIALIST"].includes(user.role)) {
    return <AdminAccessDenied message="تعديل الخدمات متاح للمدير والمحرر وأخصائي السيو فقط." />;
  }

  const { id } = await params;
  const serviceId = parseInt(id, 10);
  if (isNaN(serviceId)) {
    notFound();
  }

  const service = await prisma.service.findUnique({
    where: { id: serviceId },
  });

  if (!service) {
    notFound();
  }

  return <ServiceEditForm initialService={service} />;
}
