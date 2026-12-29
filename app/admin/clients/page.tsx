import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import ClientsClient from "@/components/admin/ClientsClient";
import AdminAccessDenied from "@/components/admin/AdminAccessDenied";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export default async function AdminClientsListPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (!["ADMIN", "EDITOR"].includes(user.role)) {
    return <AdminAccessDenied message="إدارة العملاء متاحة للمدير والمحرر فقط." />;
  }

  const [clients, totalClients, uncategorizedCount, categories] = await Promise.all([
    prisma.client.findMany({
      orderBy: { id: "desc" },
      take: PAGE_SIZE,
      select: {
        id: true,
        name_ar: true,
        name_en: true,
        logoUrl: true,
        industry_ar: true,
        industry_en: true,
        categoryId: true,
        category: {
          select: { id: true, name_ar: true, name_en: true },
        },
        testimonial_ar: true,
        testimonial_en: true,
        clientRole_ar: true,
        clientRole_en: true,
        rating: true,
        isFeatured: true,
      },
    }),
    prisma.client.count(),
    prisma.client.count({ where: { categoryId: null } }),
    prisma.clientCategory.findMany({
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      select: {
        id: true,
        name_ar: true,
        name_en: true,
        displayOrder: true,
        _count: {
          select: { clients: true },
        },
      },
    }),
  ]);

  return (
    <ClientsClient
      initialClients={clients}
      initialCategories={categories}
      initialTotal={totalClients}
      initialUncategorizedCount={uncategorizedCount}
      pageSize={PAGE_SIZE}
    />
  );
}
