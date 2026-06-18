import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  // 1. Handle Dashboard root redirect
  if (
    pathname === "/dashboard" ||
    pathname === "/dashboard/student" ||
    pathname === "/dashboard/faculty" ||
    pathname === "/dashboard/admin"
  ) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    const role = token.role;
    if (role === "STUDENT") {
      return NextResponse.redirect(new URL("/student/dashboard", req.url));
    } else if (role === "FACULTY") {
      return NextResponse.redirect(new URL("/faculty/dashboard", req.url));
    } else if (role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin/dashboard", req.url));
    }
  }

  // 2. Protect role-specific routes
  if (pathname.startsWith("/dashboard/student") || pathname.startsWith("/student/")) {
    if (!token || token.role !== "STUDENT") {
      return NextResponse.redirect(new URL("/login?error=AccessDenied", req.url));
    }
  }

  if (pathname.startsWith("/dashboard/faculty") || pathname.startsWith("/faculty/")) {
    if (!token || token.role !== "FACULTY") {
      return NextResponse.redirect(new URL("/login?error=AccessDenied", req.url));
    }
  }

  if (pathname.startsWith("/dashboard/admin") || pathname.startsWith("/admin/")) {
    if (!token || token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/login?error=AccessDenied", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/student/:path*",
    "/faculty/:path*",
    "/admin/:path*",
  ],
};
