import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { requireAdminAuth } from "@/lib/auth";
import sharp from "sharp";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function looksLikeSvgOrXml(buffer: Buffer, fileName: string): boolean {
  if (/\.svgz?$/i.test(fileName)) return true;
  const head = buffer.subarray(0, 512).toString("utf8").toLowerCase();
  return head.includes("<svg") || head.includes("<?xml") || head.includes("<!doctype svg");
}

type UploadKind = "client" | "project" | "article" | "og";

function parseUploadKind(raw: FormDataEntryValue | null): UploadKind {
  const val = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (val === "project" || val === "article" || val === "og") return val;
  return "client";
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, ["ADMIN", "EDITOR", "AUTHOR", "SEO_SPECIALIST"]);
    if (auth.response) return auth.response;

    const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
    if (!blobToken) {
      return NextResponse.json(
        {
          error:
            "خدمة تخزين الصور (Vercel Blob) غير مفعّلة حالياً. يرجى ربط Blob وإضافة BLOB_READ_WRITE_TOKEN قبل رفع الصور.",
        },
        { status: 503 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const kind = parseUploadKind(formData.get("kind"));

    if (!file) {
      return NextResponse.json(
        { error: "لم يتم اختيار أي ملف" },
        { status: 400 }
      );
    }

    if (file.type === "image/svg+xml" || !ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error:
            "صيغة الملف غير مدعومة أو محظورة (SVG غير مسموح به). الصيغ المتاحة: JPG, PNG, WEBP, GIF",
        },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "حجم الصورة يتجاوز الحد الأقصى (10 ميجابايت)" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (looksLikeSvgOrXml(buffer, file.name)) {
      return NextResponse.json(
        { error: "ملفات SVG غير مسموح برفعها لأسباب أمنية" },
        { status: 400 }
      );
    }

    // Strict max dimensions: 400px for client logos, 1600px for articles/projects/OG
    const maxDim = kind === "client" ? 400 : 1600;
    const quality = kind === "client" ? 76 : 80;

    let finalBuffer: Buffer;
    try {
      const metadata = await sharp(buffer, { limitInputPixels: 25_000_000 }).metadata();
      if (!metadata.format || !["jpeg", "png", "webp", "gif"].includes(metadata.format)) {
        return NextResponse.json(
          { error: "محتوى الملف ليس صورة صالحة" },
          { status: 400 }
        );
      }

      finalBuffer = await sharp(buffer, { limitInputPixels: 25_000_000 })
        .rotate()
        .resize({
          width: maxDim,
          height: maxDim,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality })
        .toBuffer();
    } catch {
      return NextResponse.json(
        { error: "تعذر معالجة الصورة — تأكد أن الملف صورة صالحة" },
        { status: 400 }
      );
    }

    const folder = kind === "client" ? "clients" : kind === "article" ? "articles" : kind === "project" ? "projects" : "og";
    const pathname = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;

    let blobUrl: string;
    try {
      const blob = await put(pathname, finalBuffer, {
        access: "public",
        contentType: "image/webp",
        addRandomSuffix: true,
        cacheControlMaxAge: 31536000, // 1 year immutable CDN cache
        token: blobToken,
      });
      blobUrl = blob.url;
    } catch (blobErr) {
      console.error("[Upload] Vercel Blob put failed:", blobErr);
      return NextResponse.json(
        {
          error:
            "فشل رفع الصورة إلى Vercel Blob. لم يتم حفظ الصورة في قاعدة البيانات — يرجى المحاولة مرة أخرى.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        url: blobUrl,
        filename: file.name,
        storage: "vercel-blob",
        format: "webp",
        bytes: finalBuffer.length,
        maxDim,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء رفع الصورة" },
      { status: 500 }
    );
  }
}
