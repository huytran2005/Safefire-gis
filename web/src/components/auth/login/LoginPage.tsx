"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/auth/AuthContext";
import { ROLE_CONFIG } from "@/configs/menu/roles";
import { LoginBrandPanel } from "@/components/auth/login/LoginBrandPanel";
import { LoginForm } from "@/components/auth/login/LoginForm";

export default function LoginPage() {
  const { session } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Nếu đã có phiên, điều hướng về trang chủ theo vai trò.
  React.useEffect(() => {
    if (session) {
      const role = session.user.role;
      const defaultRoute = ROLE_CONFIG[role]?.defaultRoute || "/login";
      router.replace(defaultRoute);
    }
  }, [session, router]);

  // Nếu đang ở trang login và có tham số redirect, có thể xử lý sau này khi Backend có API.
  return (
    <div className="flex items-center justify-center min-h-screen w-full bg-[#F9FAFB] px-4">
      {/* Card đăng nhập: 2 cột 650 (xanh) : 790 (trắng), bo góc 12 */}
      <div className="w-full max-w-[1440px] rounded-[12px] overflow-hidden flex">
        {/* Cột trái: thương hiệu, nền #1D4ED8 */}
        <div className="hidden lg:flex w-[650px] flex-col bg-[#1D4ED8]">
          <LoginBrandPanel />
        </div>

        {/* Cột phải: form, nền trắng */}
        <div className="w-[790px] bg-white flex items-center justify-center p-8">
          <div className="w-full max-w-[440px]">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
