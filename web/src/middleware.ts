import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/admin", "/leader", "/inspector"];
const PREFIX_TO_ROLE: Record<string, string> = {
  "/admin": "ADMIN",
  "/leader": "LEADER",
  "/inspector": "INSPECTOR",
};

function getRoleFromCookie(cookieValue: string): string | null {
  try {
    const decoded = Buffer.from(cookieValue, "base64").toString("utf8");
    const session = JSON.parse(decodeURIComponent(decoded));
    return session?.user?.role || null;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
  if (!isProtected) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get("hkdn_session")?.value;

  // Nếu đã đăng nhập và truy cập trang login -> điều hướng về trang chủ theo role.
  if (pathname === "/login" && sessionCookie) {
    const role = getRoleFromCookie(sessionCookie);
    const url = request.nextUrl.clone();
    url.pathname = role ? `/${role.toLowerCase()}${ROLE_DEFAULT_PATH[role]}` : "/login";
    return NextResponse.redirect(url);
  }

  // Bảo vệ route theo role: phải có session cookie và role khớp với prefix.
  if (isProtected) {
    if (!sessionCookie) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }

    const role = getRoleFromCookie(sessionCookie);
    const matchedPrefix = PROTECTED_PREFIXES.find((p) => pathname === p || pathname.startsWith(p + "/"));
    const expectedRole = matchedPrefix ? PREFIX_TO_ROLE[matchedPrefix] : null;

    if (!role || (expectedRole && role !== expectedRole)) {
      const url = request.nextUrl.clone();
      url.pathname = "/forbidden";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

const ROLE_DEFAULT_PATH: Record<string, string> = {
  ADMIN: "/tai-khoan",
  LEADER: "/dashboard",
  INSPECTOR: "/co-so",
};

export const config = {
  matcher: ["/admin/:path*", "/leader/:path*", "/inspector/:path*", "/login"],
};
