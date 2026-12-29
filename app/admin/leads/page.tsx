import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import LeadsClient from "@/components/admin/LeadsClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const isAuth = await isAuthenticated();
  if (!isAuth) {
    redirect("/admin/login");
  }

  const [requests, messages] = await Promise.all([
    prisma.serviceRequest.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const serializedRequests = requests.map((r) => ({
    id: r.id,
    clientName: r.clientName,
    phone: r.phone,
    email: r.email,
    companyName: r.companyName,
    selectedServices: r.selectedServices,
    budgetRange: r.budgetRange,
    projectBrief: r.projectBrief,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }));

  const serializedMessages = messages.map((m) => ({
    id: m.id,
    name: m.name,
    phone: m.phone,
    email: m.email,
    subject: m.subject,
    message: m.message,
    status: m.status,
    createdAt: m.createdAt.toISOString(),
  }));

  return (
    <LeadsClient
      initialRequests={serializedRequests}
      initialMessages={serializedMessages}
    />
  );
}
