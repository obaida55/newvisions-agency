import { NextRequest, NextResponse } from "next/server";

const PUBLIC_FILE = /\.(.*)$/;

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // 1. Skip Next.js internals, static assets, and special root files
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/assets") ||
    pathname.startsWith("/uploads") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/llms.txt" ||
    pathname === "/llms-full.txt" ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  // 2. Allow public admin login and auth endpoints
  if (pathname === "/admin/login" || pathname.startsWith("/api/admin/auth")) {
    return NextResponse.next();
  }

  // 3. Protect Admin UI & API Routes
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const sessionCookie = req.cookies.get("nv_admin_session");
    const isAuthenticated = Boolean(
      sessionCookie?.value && sessionCookie.value.includes(".")
    );

    if (!isAuthenticated) {
      if (pathname.startsWith("/api/admin")) {
        return NextResponse.json(
          { error: "Unauthorized access - Authentication required" },
          { status: 401 }
        );
      }
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // 4. Pass through public API routes
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // 5. Redirect explicit /en or /en/* permanently (301) to clean root URLs.
  // Allow internal rewrites from step 7 straight through without looping.
  const isInternalRewrite = req.headers.get("x-nv-locale-rewrite") === "1";
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    if (isInternalRewrite) {
      return NextResponse.next();
    }
    const strippedPath = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
    const cleanUrl = new URL(`${strippedPath}${search}`, req.url);
    return NextResponse.redirect(cleanUrl, 301);
  }

  // 6. Arabic locale (/ar or /ar/*) passes through directly
  if (pathname === "/ar" || pathname.startsWith("/ar/")) {
    return NextResponse.next();
  }

  // 7. Default locale (en): internally rewrite clean URLs (/ -> /en, /services -> /en/services)
  // Returns HTTP 200 OK directly with ZERO redirect (ideal for Google Ads & SEO)
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nv-locale-rewrite", "1");
  const rewriteUrl = req.nextUrl.clone();
  rewriteUrl.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
  return NextResponse.rewrite(rewriteUrl, {
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
