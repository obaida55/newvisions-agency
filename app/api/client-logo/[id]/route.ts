import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const revalidate = 86400; // Cache logos for 24h at edge

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const clientId = parseInt(id, 10);
    if (isNaN(clientId)) {
      return new NextResponse("Invalid ID", { status: 400 });
    }

    const client = await prisma.client.findUnique({
      where: { id: clientId },
      select: { logoUrl: true },
    });

    if (!client || !client.logoUrl) {
      return NextResponse.redirect(
        new URL("/assets/images/logo-transparent.webp", _req.url),
        302
      );
    }

    // If stored as an external or local path URL, redirect permanently so CDN caches it
    if (!client.logoUrl.startsWith("data:")) {
      const target = client.logoUrl.startsWith("http")
        ? client.logoUrl
        : new URL(client.logoUrl, _req.url).toString();
      return NextResponse.redirect(target, {
        status: 302,
        headers: {
          "Cache-Control": "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400",
        },
      });
    }

    // Decode data URL once and cache immutably on browser + Vercel CDN
    const match = client.logoUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) {
      return new NextResponse("Invalid image data", { status: 422 });
    }

    const [, mimeType, base64Data] = match;
    const buffer = Buffer.from(base64Data, "base64");
    const isSvg = mimeType.toLowerCase().includes("svg");

    const headers: Record<string, string> = {
      "Content-Type": mimeType,
      "Content-Length": String(buffer.length),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    };

    if (isSvg) {
      headers["Content-Security-Policy"] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
    }

    return new NextResponse(buffer, {
      status: 200,
      headers,
    });
  } catch (err) {
    console.error("Error serving client logo:", err);
    return new NextResponse("Logo unavailable", { status: 503 });
  }
}
