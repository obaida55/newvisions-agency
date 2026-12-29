import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import sharp from "sharp";

export async function POST(req: NextRequest) {
  try {
    const isAuth = await isAuthenticated(req);
    if (!isAuth) {
      return NextResponse.json(
        { error: "غير مصرح - يرجى تسجيل الدخول" },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "لم يتم اختيار أي ملف" },
        { status: 400 }
      );
    }

    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
      "image/gif",
    ];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "صيغة الملف غير مدعومة. الصيغ المتاحة: JPG, PNG, WEBP, SVG, GIF" },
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

    // Compact optimization to keep DB/CDN egress minimal even with hundreds of clients
    let finalBuffer: Buffer = buffer;
    let finalMime = file.type;
    let ext = "webp";

    if (file.type === "image/svg+xml") {
      ext = "svg";
    } else {
      try {
        finalBuffer = await sharp(buffer)
          .resize({
            width: 400,
            height: 400,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 72 })
          .toBuffer();
        finalMime = "image/webp";
        ext = "webp";
      } catch {
        ext = file.type.split("/")[1]?.replace("jpeg", "jpg") || "png";
      }
    }

    // If Vercel Blob token is configured, upload to Blob CDN (0 bytes stored in Postgres!)
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
    if (blobToken) {
      const safeName = `clients/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const blobRes = await fetch(
        `https://blob.vercel-storage.com/${safeName}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${blobToken}`,
            "Content-Type": finalMime,
            "x-add-random-suffix": "1",
          },
          body: new Uint8Array(finalBuffer),
        }
      );

      if (blobRes.ok) {
        const blobData = await blobRes.json();
        if (blobData?.url) {
          return NextResponse.json(
            { url: blobData.url, filename: file.name, storage: "vercel-blob" },
            { status: 201 }
          );
        }
      } else {
        console.warn("[Upload] Vercel Blob PUT failed, falling back to compact data URL:", blobRes.status);
      }
    }

    // Fallback: ultra-compact WebP data URL (typically ~5–12 KB instead of 100+ KB)
    const dataUrl = `data:${finalMime};base64,${finalBuffer.toString("base64")}`;
    return NextResponse.json(
      { url: dataUrl, filename: file.name, storage: "compact-inline" },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error?.message || "حدث خطأ أثناء رفع الصورة" },
      { status: 500 }
    );
  }
}
