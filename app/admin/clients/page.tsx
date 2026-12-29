import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import ClientsClient from "@/components/admin/ClientsClient";

export const dynamic = "force-dynamic";

export default async function AdminClientsListPage() {
  const isAuth = await isAuthenticated();
  if (!isAuth) {
    redirect("/admin/login");
  }

  const [clients, categories] = await Promise.all([
    prisma.client.findMany({
      orderBy: { id: "desc" },
      include: { category: true },
    }),
    prisma.clientCategory.findMany({
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      include: {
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
    />
  );
}
