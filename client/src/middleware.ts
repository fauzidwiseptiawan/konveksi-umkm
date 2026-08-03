import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const publicPaths = [
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Cek apakah path adalah public
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));

  // Cek keberadaan refresh token cookie sebagai indikator session
  const hasRefreshToken = request.cookies.has("refreshToken");

  // Jika sudah login dan akses halaman auth → redirect ke dashboard
  if (isPublicPath && hasRefreshToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Jika belum login dan akses halaman protected → redirect ke login
  if (!isPublicPath && !hasRefreshToken && pathname.startsWith("/dashboard")) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth/:path*"],
};
