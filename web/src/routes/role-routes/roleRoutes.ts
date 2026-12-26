import type { Role } from "@/configs/menu/roles";

/**
 * Cấu hình route theo vai trò.
 * Dùng cho Route Guard và điều hướng sau đăng nhập.
 */
export interface RoleRoute {
  role: Role;
  prefix: string;
  defaultRoute: string;
  label: string;
}

export const ROLE_ROUTES: Record<Role, RoleRoute> = {
  ADMIN: {
    role: "ADMIN",
    prefix: "/admin",
    defaultRoute: "/admin/tai-khoan",
    label: "Quản trị viên",
  },
  LEADER: {
    role: "LEADER",
    prefix: "/leader",
    defaultRoute: "/leader/dashboard",
    label: "Lãnh đạo",
  },
  INSPECTOR: {
    role: "INSPECTOR",
    prefix: "/inspector",
    defaultRoute: "/inspector/co-so",
    label: "Cán bộ kiểm tra",
  },
};

export const PUBLIC_ROUTES = ["/login", "/403", "/404"];

export function getRoleFromPath(pathname: string): Role | null {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return "ADMIN";
  if (pathname === "/leader" || pathname.startsWith("/leader/")) return "LEADER";
  if (pathname === "/inspector" || pathname.startsWith("/inspector/")) return "INSPECTOR";
  return null;
}

export function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.includes(pathname);
}

export function isProtectedRoute(pathname: string): boolean {
  return ["/admin", "/leader", "/inspector"].some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
}

export function getDefaultRoute(role: Role): string {
  return ROLE_ROUTES[role].defaultRoute;
}

export function isAuthorized(role: Role | null, pathname: string): boolean {
  if (!role) return false;
  const expected = getRoleFromPath(pathname);
  return expected === role;
}
