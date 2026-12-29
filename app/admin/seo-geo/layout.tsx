import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AdminAccessDenied from "@/components/admin/AdminAccessDenied";

export const dynamic = "force-dynamic";

export default async function AdminSeoGeoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (!["ADMIN", "SEO_SPECIALIST"].includes(user.role)) {
    return (
      <AdminAccessDenied message="إعدادات SEO & GEO متاحة للمدير وأخصائي السيو فقط." />
    );
  }
  return <>{children}</>;
}
