import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function GET(req: NextRequest) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const projects = await prisma.project.findMany({
      orderBy: { id: "desc" },
      include: { service: true },
    });
    return NextResponse.json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      slug,
      title_ar,
      title_en,
      description_ar,
      description_en,
      challenge_ar,
      challenge_en,
      solution_ar,
      solution_en,
      results_ar,
      results_en,
      serviceId,
      clientName_ar,
      clientName_en,
      liveUrl,
      thumbnail,
      isFeatured,
      isPublished,
      metaTitle_ar,
      metaTitle_en,
      metaDesc_ar,
      metaDesc_en,
      keywords_ar,
      keywords_en,
      canonicalUrl,
      ogImage,
    } = body;

    if (!slug || !title_ar || !title_en) {
      return NextResponse.json(
        { error: "Slug, title_ar and title_en are required" },
        { status: 400 }
      );
    }

    const existing = await prisma.project.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: "A project with this URL slug already exists" },
        { status: 400 }
      );
    }

    const project = await prisma.project.create({
      data: {
        slug: slug.trim().toLowerCase(),
        title_ar: title_ar.trim(),
        title_en: title_en.trim(),
        description_ar: description_ar?.trim() || "",
        description_en: description_en?.trim() || "",
        challenge_ar: challenge_ar?.trim() || "",
        challenge_en: challenge_en?.trim() || "",
        solution_ar: solution_ar?.trim() || "",
        solution_en: solution_en?.trim() || "",
        results_ar: results_ar?.trim() || "",
        results_en: results_en?.trim() || "",
        serviceId: serviceId ? parseInt(serviceId, 10) : null,
        clientName_ar: clientName_ar?.trim() || "عميل نيو فيجنز",
        clientName_en: clientName_en?.trim() || "New Visions Client",
        liveUrl: liveUrl?.trim() || null,
        thumbnail: thumbnail || "/assets/images/logo-transparent.webp",
        isFeatured: Boolean(isFeatured),
        isPublished: Boolean(isPublished ?? true),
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

    revalidatePath("/ar/projects");
    revalidatePath("/en/projects");
    revalidatePath(`/ar/projects/${project.slug}`);
    revalidatePath(`/en/projects/${project.slug}`);
    revalidatePath("/", "layout");

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
