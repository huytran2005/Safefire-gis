"use client";

import { AppShell } from "@/layouts/AppShell";
import { ROLE_CONFIG } from "@/configs/menu/roles";
import { MENU_CONFIGS } from "@/configs/menu/menuConfig";

/**
 * Layout cho vai trò Quản trị viên (Admin).
 * Màu nhấn: #6D28D9, badge: ADMIN, trang mặc định: Quản lý tài khoản.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      roleConfig={ROLE_CONFIG.ADMIN}
      config={MENU_CONFIGS.ADMIN}
      headerTitle="Người dùng"
      showNotificationDot={true}
    >
      {children}
    </AppShell>
  );
}
