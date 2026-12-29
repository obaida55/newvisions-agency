import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AdminAccessDenied from "@/components/admin/AdminAccessDenied";

export const dynamic = "force-dynamic";

export default async function AdminUsersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (user.role !== "ADMIN") {
    return (
      <AdminAccessDenied message="إدارة المستخدمين متاحة للمدير (ADMIN) فقط." />
    );
  }
  return <>{children}</>;
}
