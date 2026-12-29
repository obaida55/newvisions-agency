import React from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import ArticleForm from "@/components/admin/ArticleForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditArticlePage({ params }: PageProps) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const articleId = parseInt(id, 10);
  if (isNaN(articleId)) {
    notFound();
  }

  const [article, services] = await Promise.all([
    prisma.article.findUnique({
      where: { id: articleId },
    }),
    prisma.service.findMany({
      select: { id: true, title_ar: true, title_en: true },
      orderBy: { displayOrder: "asc" },
    }),
  ]);

  if (!article) {
    notFound();
  }

  return <ArticleForm initialData={article} isEdit={true} services={services} />;
}
