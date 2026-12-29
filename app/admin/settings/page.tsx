import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import SettingsForm from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const isAuth = await isAuthenticated();
  if (!isAuth) {
    redirect("/admin/login");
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
