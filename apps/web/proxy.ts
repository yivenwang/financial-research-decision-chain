import { NextRequest, NextResponse } from "next/server";
import { REVIEW_ACCESS_COOKIE, hasReviewBearer, hasReviewSession, reviewAccessIsPublic, reviewSessionConfigured, reviewSessionExpiresAt, reviewSessionSeconds, reviewSessionValue } from "@/lib/reviewer-access";
import { publicReviewPath, reviewBearerPath } from "@/lib/review-security";

function protect(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
  response.headers.set("Referrer-Policy", "same-origin");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  // Compatible with Next hydration; strict script nonces remain a follow-up.
  response.headers.set("Content-Security-Policy", "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'");
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Current product uses fixed static images and no next/image transformation.
  if (pathname === "/_next/image") return protect(new NextResponse(null, { status: 404 }));
  if (publicReviewPath(pathname)) return protect(NextResponse.next());

  const accessCode = process.env.RESEARCH_DEMO_TOKEN ?? "";
  if (reviewAccessIsPublic()) {
    // Public pages stay public even if anonymous session signing is misconfigured.
    if (accessCode.length < 16 || !reviewSessionConfigured()) {
      if (pathname.startsWith("/api/")) {
        return protect(NextResponse.json({ code: "REVIEW_SESSION_UNAVAILABLE", error: "研究会话暂不可用。" }, { status: 503 }));
      }
      return protect(NextResponse.next());
    }
    if (await hasReviewSession(request, accessCode)) return protect(NextResponse.next());
    const now = Date.now();
    const value = await reviewSessionValue(accessCode, now);
    // Replace stale cookies in the forwarded request so route handlers see the new session immediately.
    request.cookies.set(REVIEW_ACCESS_COOKIE, value);
    const requestHeaders = new Headers(request.headers);
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    const expires = reviewSessionExpiresAt(now);
    const configuredOrigin = process.env.RESEARCH_APP_ORIGIN?.trim();
    const secure = configuredOrigin?.startsWith("https://") || request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() === "https" || request.nextUrl.protocol === "https:";
    response.cookies.set(REVIEW_ACCESS_COOKIE, value, {
      httpOnly: true,
      secure,
      sameSite: "strict",
      path: "/",
      maxAge: reviewSessionSeconds(now, expires),
      expires: new Date(expires),
    });
    return protect(response);
  }
  const bearerAllowed = reviewBearerPath(pathname) && (pathname !== "/api/research-question" || request.method === "GET" && !request.nextUrl.searchParams.has("operationId"));
  if ((bearerAllowed && hasReviewBearer(request, accessCode)) || await hasReviewSession(request, accessCode)) return protect(NextResponse.next());

  if (pathname.startsWith("/api/")) {
    return protect(NextResponse.json({ code: "REVIEW_ACCESS_REQUIRED", error: "请先使用审验访问码进入系统。" }, { status: 401 }));
  }

  const target = request.nextUrl.clone();
  target.pathname = "/access";
  target.search = "";
  target.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
  return protect(NextResponse.redirect(target));
}

export const config = { matcher: "/:path*" };
