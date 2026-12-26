"use client";

import { AppShell } from "@/layouts/AppShell";
import { ROLE_CONFIG } from "@/configs/menu/roles";
import { MENU_CONFIGS } from "@/configs/menu/menuConfig";

/**
 * Layout cho vai trò Cán bộ kiểm tra (Inspector).
 * Màu nhấn: #2563EB, badge: CÁN BỘ KT, trang mặc định: Danh sách cơ sở.
 * Có thanh Tab (Quản lý cơ sở, Đánh giá nguy hiểm, Thiết bị PCCC).
 */
export default function InspectorLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      roleConfig={ROLE_CONFIG.INSPECTOR}
      config={MENU_CONFIGS.INSPECTOR}
      headerTitle="Cơ sở"
      showNotificationDot={true}
    >
      {children}
    </AppShell>
  );
}
