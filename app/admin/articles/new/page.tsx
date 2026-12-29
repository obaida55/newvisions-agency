import React from "react";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ArticleForm from "@/components/admin/ArticleForm";

export default async function NewArticlePage() {
  const isAuth = await isAuthenticated();
  if (!isAuth) {
    redirect("/admin/login");
  }

  const services = await prisma.service.findMany({
    select: { id: true, title_ar: true, title_en: true },
    orderBy: { displayOrder: "asc" },
  });

  return <ArticleForm isEdit={false} services={services} />;
}
