import { NextRequest, NextResponse } from "next/server";
import {
  verifyCredentials,
  generateSessionToken,
  getAuthSecret,
  COOKIE_NAME,
  getSessionUser,
  checkRateLimit,
  recordFailedLogin,
  resetFailedLogin,
} from "@/lib/auth";
import { getClientIp } from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    if (!getAuthSecret()) {
      return NextResponse.json(
        { error: "إعدادات الأمان غير مكتملة على السيرفر. يرجى التواصل مع مدير النظام." },
        { status: 503 }
      );
    }

    const ip = getClientIp(req);
    const body = await req.json();
    const loginIdentifier = String(body?.identifier || body?.email || body?.username || "").trim().slice(0, 160);
    const password = String(body?.password || "").trim().slice(0, 256);

    if (!loginIdentifier || !password) {
      return NextResponse.json(
        { error: "اسم المستخدم أو البريد الإلكتروني وكلمة المرور مطلوبان" },
        { status: 400 }
      );
    }

    const rateLimitKey = `${ip}:${loginIdentifier.toLowerCase()}`;
    const rateCheck = checkRateLimit(rateLimitKey);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `تم حظر المحاولات مؤقتاً لتكرار كلمات المرور الخاطئة. يرجى المحاولة بعد ${rateCheck.waitMinutes} دقيقة.`,
        },
        { status: 429 }
      );
    }

    const user = await verifyCredentials(loginIdentifier, password);

    if (!user) {
      recordFailedLogin(rateLimitKey);
      return NextResponse.json(
        { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" },
        { status: 401 }
      );
    }

    resetFailedLogin(rateLimitKey);

    const token = generateSessionToken(user);
    const isHttps = req.nextUrl.protocol === "https:" || process.env.NODE_ENV === "production";

    const res = NextResponse.json({
      success: true,
      message: "تم تسجيل الدخول بنجاح",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

    res.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return res;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "حدث خطأ غير متوقع في الخادم" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const isHttps = req.nextUrl.protocol === "https:" || process.env.NODE_ENV === "production";
  const res = NextResponse.json({ success: true, message: "تم تسجيل الخروج بنجاح" });
  res.cookies.set({
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  return NextResponse.json({
    authenticated: user !== null,
    user: user
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        }
      : null,
  });
}
