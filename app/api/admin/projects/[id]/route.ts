import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import { revalidatePath } from "next/cache";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const projectId = parseInt(id, 10);
    if (isNaN(projectId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { service: true },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(project);
  } catch (error) {
    console.error("Error fetching project:", error);
    return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const projectId = parseInt(id, 10);
    if (isNaN(projectId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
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

    const updated = await prisma.project.update({
      where: { id: projectId },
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
    revalidatePath(`/ar/projects/${updated.slug}`);
    revalidatePath(`/en/projects/${updated.slug}`);
    revalidatePath("/", "layout");

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const projectId = parseInt(id, 10);
    if (isNaN(projectId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    await prisma.project.deleteMany({
      where: { id: projectId },
    });

    try {
      revalidatePath("/admin/projects");
      revalidatePath("/admin");
      revalidatePath("/ar/projects");
      revalidatePath("/en/projects");
      revalidatePath("/", "layout");
    } catch {}

    return NextResponse.json({ success: true, deleted: projectId });
  } catch (error) {
    console.error("Error deleting project:", error);
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
