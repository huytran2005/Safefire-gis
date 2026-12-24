"use client";

import { useAuth } from "@/contexts/auth/AuthContext";
import type { Role } from "@/types/auth";

export function useCurrentUser() {
  const { session, isAuthenticated, isLoading } = useAuth();
  return { user: session?.user ?? null, isAuthenticated, isLoading };
}

export function useRequireRole(allowedRoles: Role[]) {
  const { session, isAuthenticated, isLoading, logout } = useAuth();

  const isAllowed = isAuthenticated && session != null && allowedRoles.includes(session.user.role);

  return {
    isAuthenticated,
    isLoading,
    isAllowed,
    user: session?.user ?? null,
    logout,
  };
}

export function useRoleLabel(role?: Role | null): string {
  const labels: Record<Role, string> = {
    ADMIN: "Quản trị viên",
    LEADER: "Lãnh đạo",
    INSPECTOR: "Cán bộ kiểm tra",
  };
  if (!role) return "";
  return labels[role];
}
