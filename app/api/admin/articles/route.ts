import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { findDataUrlField } from "@/lib/security";
import { publishSnapshotAndRevalidate } from "@/lib/snapshot";
import { revalidatePath } from "next/cache";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR", "AUTHOR", "SEO_SPECIALIST"]);
    if (auth.response) return auth.response;

    const articles = await prisma.article.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(articles);
  } catch (error) {
    console.error("Error fetching articles:", error);
    return NextResponse.json({ error: "Failed to fetch articles" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR", "AUTHOR", "SEO_SPECIALIST"]);
    if (auth.response) return auth.response;

    const body = await req.json();
    const badField = findDataUrlField({
      featuredImage: body.featuredImage,
      ogImage: body.ogImage,
    });
    if (badField) {
      return NextResponse.json(
        { error: `ممنوع حفظ صور data URL في الحقل (${badField}). ارفع الصورة عبر Vercel Blob أولاً.` },
        { status: 400 }
      );
    }
    const {
      slug,
      title_ar,
      title_en,
      content_ar,
      content_en,
      tldr_ar,
      tldr_en,
      faqsJson_ar,
      faqsJson_en,
      featuredImage,
      altText_ar,
      altText_en,
      category_ar,
      category_en,
      readingTimeMinutes,
      author_ar,
      author_en,
      isPublished,
      metaTitle_ar,
      metaTitle_en,
      metaDesc_ar,
      metaDesc_en,
      keywords_ar,
      keywords_en,
      canonicalUrl,
      ogImage,
      serviceId,
    } = body;

    if (!slug || !title_ar || !title_en || !content_ar || !content_en) {
      return NextResponse.json(
        { error: "Slug, Arabic & English titles and contents are required" },
        { status: 400 }
      );
    }

    // Check slug uniqueness
    const existing = await prisma.article.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: "An article with this URL slug already exists" },
        { status: 400 }
      );
    }

    const article = await prisma.article.create({
      data: {
        slug: slug.trim().toLowerCase(),
        title_ar: title_ar.trim(),
        title_en: title_en.trim(),
        content_ar: content_ar.trim(),
        content_en: content_en.trim(),
        tldr_ar: tldr_ar?.trim() || null,
        tldr_en: tldr_en?.trim() || null,
        faqsJson_ar: faqsJson_ar || null,
        faqsJson_en: faqsJson_en || null,
        featuredImage: featuredImage || "/assets/images/logo-transparent.webp",
        altText_ar: altText_ar?.trim() || title_ar.trim(),
        altText_en: altText_en?.trim() || title_en.trim(),
        category_ar: category_ar?.trim() || "التسويق الرقمي",
        category_en: category_en?.trim() || "Performance Marketing",
        readingTimeMinutes: parseInt(readingTimeMinutes, 10) || 5,
        author_ar: author_ar?.trim() || "فريق نيو فيجنز",
        author_en: author_en?.trim() || "New Visions Team",
        isPublished: Boolean(isPublished),
        serviceId: serviceId ? parseInt(serviceId, 10) : null,
        metaTitle_ar: metaTitle_ar?.trim() || null,
        metaTitle_en: metaTitle_en?.trim() || null,
        metaDesc_ar: metaDesc_ar?.trim() || null,
        metaDesc_en: metaDesc_en?.trim() || null,
        keywords_ar: keywords_ar?.trim() || null,
        keywords_en: keywords_en?.trim() || null,
        canonicalUrl: canonicalUrl?.trim() || null,
        ogImage: ogImage?.trim() || null,
      },
    });

    try {
      revalidatePath("/admin/articles");
    } catch {}

    const snap = await publishSnapshotAndRevalidate([
      "/",
      "/ar",
      "/articles",
      "/ar/articles",
      "/blog",
      "/ar/blog",
      `/articles/${article.slug}`,
      `/ar/articles/${article.slug}`,
      "/sitemap.xml",
      "/llms.txt",
      "/llms-full.txt",
    ]);

    return NextResponse.json(
      { ...article, snapshotUpdated: snap.snapshotUpdated, snapshotWarning: snap.snapshotWarning },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating article:", error);
    return NextResponse.json({ error: "Failed to create article" }, { status: 500 });
  }
}
