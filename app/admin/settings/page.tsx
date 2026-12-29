import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import SettingsForm from "@/components/admin/SettingsForm";
import AdminAccessDenied from "@/components/admin/AdminAccessDenied";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (user.role !== "ADMIN") {
    return <AdminAccessDenied message="إعدادات الموقع متاحة للمدير (ADMIN) فقط." />;
  }

  let settings = await prisma.siteSettings.findUnique({
    where: { id: 1 },
  });

  if (!settings) {
    settings = await prisma.siteSettings.create({
      data: { id: 1 },
    });
  }

  return <SettingsForm initialSettings={settings} />;
}
