"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth/AuthContext";
import { isPublicRoute } from "@/routes/role-routes/roleRoutes";

export interface RequireAuthProps {
  children: React.ReactNode;
  redirectTo?: string;
}

/**
 * Route Guard: chỉ render children khi người dùng đã xác thực.
 * Nếu chưa xác thực -> chuyển về trang đăng nhập.
 */
export function RequireAuth({ children, redirectTo = "/login" }: RequireAuthProps) {
  const { session, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !session) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, session, isLoading, router, redirectTo]);

  if (isLoading) {
    return <div className="flex h-full w-full items-center justify-center">Đang tải...</div>;
  }
  if (!isAuthenticated || !session) return null;
  return <>{children}</>;
}
