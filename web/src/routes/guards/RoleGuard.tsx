"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth/AuthContext";
import type { Role } from "@/configs/menu/roles";

export interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: Role[];
  redirectTo?: string;
}

/**
 * Route Guard dựa trên vai trò: chỉ render children khi role của user
 * nằm trong allowedRoles. Nếu không -> chuyển về /403.
 */
export function RoleGuard({ children, allowedRoles, redirectTo = "/403" }: RoleGuardProps) {
  const { session, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !session) {
      router.replace("/login");
      return;
    }
    if (!allowedRoles.includes(session.user.role)) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, session, isLoading, allowedRoles, router, redirectTo]);

  if (isLoading) {
    return <div className="flex h-full w-full items-center justify-center">Đang tải...</div>;
  }
  if (!isAuthenticated || !session || !allowedRoles.includes(session.user.role)) return null;
  return <>{children}</>;
}
