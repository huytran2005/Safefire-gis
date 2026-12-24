export type Role = "ADMIN" | "LEADER" | "INSPECTOR";

export interface RoleConfig {
  role: Role;
  label: string;
  badge: string;
  accent: string;     // màu nhấn (dạng chuỗi hex)
  accentSoft: string; // màu nền nhạt
  defaultRoute: string;
  prefix: string;
}

export const ROLE_CONFIG: Record<Role, RoleConfig> = {
  ADMIN: {
    role: "ADMIN",
    label: "Quản trị viên",
    badge: "ADMIN",
    accent: "#6D28D9",
    accentSoft: "#F5F3FF",
    defaultRoute: "/admin/tai-khoan",
    prefix: "/admin",
  },
  LEADER: {
    role: "LEADER",
    label: "Lãnh đạo",
    badge: "LÃNH ĐẠO",
    accent: "#EA580C",
    accentSoft: "#FFF7ED",
    defaultRoute: "/leader/dashboard",
    prefix: "/leader",
  },
  INSPECTOR: {
    role: "INSPECTOR",
    label: "Cán bộ kiểm tra",
    badge: "CÁN BỘ KT",
    accent: "#2563EB",
    accentSoft: "#EFF6FF",
    defaultRoute: "/inspector/co-so",
    prefix: "/inspector",
  },
};

export function getRoleConfig(role: Role): RoleConfig {
  return ROLE_CONFIG[role];
}

export function getRoleFromPath(pathname: string): Role | null {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return "ADMIN";
  if (pathname === "/leader" || pathname.startsWith("/leader/")) return "LEADER";
  if (pathname === "/inspector" || pathname.startsWith("/inspector/")) return "INSPECTOR";
  return null;
}

export function isRolePath(pathname: string, role: Role): boolean {
  return getRoleFromPath(pathname) === role;
}
