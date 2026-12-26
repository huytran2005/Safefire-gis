"use client";

import { AppShell } from "@/layouts/AppShell";
import { ROLE_CONFIG } from "@/configs/menu/roles";
import { MENU_CONFIGS } from "@/configs/menu/menuConfig";

/**
 * Layout cho vai trò Lãnh đạo (Leader).
 * Màu nhấn: #EA580C, badge: LÃNH ĐẠO, trang mặc định: Dashboard Tổng quan.
 * Không có thanh Tab.
 */
export default function LeaderLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      roleConfig={ROLE_CONFIG.LEADER}
      config={MENU_CONFIGS.LEADER}
      headerTitle="Tổng quan"
      showNotificationDot={false}
    >
      {children}
    </AppShell>
  );
}
