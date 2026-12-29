import { NextRequest, NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/auth";
import { publishSnapshotAndRevalidate } from "@/lib/snapshot";

const ALL_PUBLIC_PATHS = [
  "/",
  "/ar",
  "/services",
  "/ar/services",
  "/clients",
  "/ar/clients",
  "/articles",
  "/ar/articles",
  "/blog",
  "/ar/blog",
  "/about",
  "/ar/about",
  "/contact",
  "/ar/contact",
  "/request-service",
  "/ar/request-service",
  "/sitemap.xml",
  "/llms.txt",
  "/llms-full.txt",
];

export async function POST(req: NextRequest) {
  const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR", "SEO_SPECIALIST"]);
  if (auth.response) return auth.response;

  const result = await publishSnapshotAndRevalidate(ALL_PUBLIC_PATHS);
  if (!result.snapshotUpdated) {
    return NextResponse.json(
      {
        success: false,
        error: result.snapshotWarning || "فشل تحديث نسخة المحتوى المنشورة",
        snapshotUpdated: false,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    success: true,
    snapshotUpdated: true,
    generatedAt: result.generatedAt,
    bytes: result.bytes,
    counts: result.counts,
    message: "تم تحديث نسخة المحتوى المنشورة بنجاح!",
  });
}
