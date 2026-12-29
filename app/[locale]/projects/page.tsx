import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProjectsFilter from "@/components/projects/ProjectsFilter";
import { ArrowUpRight, Award, Compass, Zap } from "lucide-react";
import {Locale, localePath } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  return {
    title: isAr
      ? "أعمالنا وقصص النجاح | وكالة نيو فيجنز للتسويق"
      : "Our Projects & Case Studies | New Visions Agency",
    description: isAr
      ? "تصفح محفظة أعمال وكالة نيو فيجنز: حملات تسويقية رائدة، تصوير تجاري عالي الدقة، هويات بصرية متكاملة، وحلول برمجية متطورة في مصر والخليج."
      : "Explore New Visions portfolio of successful marketing campaigns, cinema-grade commercial shoots, brand identities, and high-performance digital platforms across Egypt & MENA.",
    alternates: {
      canonical: localePath(locale, `/projects`),
      languages: {
        ar: "/ar/projects",
        en: "/projects",
      },
    },
    openGraph: {
      title: isAr
        ? "أعمال نيو فيجنز وقصص التحول الرقمي"
        : "New Visions Portfolio & Case Studies",
      description: isAr
        ? "مشاريع استثنائية حققت عوائد استثمارية قياسية وتأثيراً مرئياً مستداماً لعملائنا."
        : "Exceptional marketing & technology projects delivering measurable ROI and market leadership.",
      images: ["/assets/images/logo-transparent.webp"],
    },
  };
}

import { redirect } from "next/navigation";

export default async function ProjectsPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  redirect(localePath(locale, "/clients"));
}
