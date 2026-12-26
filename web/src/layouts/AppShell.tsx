"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth/AuthContext";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { ContentPanel } from "@/components/layout/ContentPanel";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageTabs } from "@/components/layout/PageTabs";
import {
  isItemActive,
  getActiveTab,
  getGroupDefaultRoute,
  type MenuConfig,
} from "@/configs/menu/menuConfig";
import type { RoleConfig } from "@/configs/menu/roles";

export interface AppShellProps {
  roleConfig: RoleConfig;
  config: MenuConfig;
  headerTitle: string;
  showNotificationDot?: boolean;
  children: React.ReactNode;
}

/**
 * Khung App Shell duy nhất, nhận cấu hình theo vai trò.
 * Không chứa nội dung nghiệp vụ; chỉ renders Header, Sidebar, Content Panel
 * và Outlet (children) để các trang nghiệp vụ của thành viên khác inject vào.
 */
export function AppShell({
  roleConfig,
  config,
  headerTitle,
  showNotificationDot = false,
  children,
}: AppShellProps) {
  const { session, isAuthenticated, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname() || "";
  const [mounted, setMounted] = React.useState(false);

  // Đánh dấu đã mount để tránh hydration mismatch (server không có localStorage)
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // Sau khi mounted, điều hướng nếu không đúng quyền
  React.useEffect(() => {
    if (!mounted) return;
    if (!isAuthenticated || !session) {
      router.replace("/login");
      return;
    }
    if (session.user.role !== roleConfig.role) {
      router.replace("/forbidden");
      return;
    }
  }, [mounted, isAuthenticated, session, roleConfig.role, router]);

  const logoutCountRef = React.useRef(0);

  const handleItemClick = async (key: string) => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    const item = [...config.items, ...config.footer].find((i) => i.key === key);
    if (!item) return;

    if (key === "dang-xuat") {
      logoutCountRef.current += 1;
      console.log(`[LOGOUT] Số lần nhấn nút Đăng xuất: ${logoutCountRef.current}`);
      await logout();
      return;
    }
    if (key === "ho-so") {
      router.push(roleConfig.defaultRoute);
      return;
    }

    const target = getGroupDefaultRoute(item);
    if (target) router.push(target);
  };

  // Tránh hydration mismatch: chưa mounted thì render null
  if (!mounted || isLoading) return null;
  if (!isAuthenticated || !session || session.user.role !== roleConfig.role) {
    return null;
  }

  const activeItem = config.items.find((i) => isItemActive(i, pathname));
  const activeKey = activeItem ? activeItem.key : null;
  const activeTab = getActiveTab(activeItem, pathname);

  const hasTabs = Boolean(activeItem?.children && activeItem.children.length > 0);

  return (
    <div className="flex flex-col h-full w-full bg-[#F9FAFB] p-[2rem]">
      <Header
        title={headerTitle}
        badgeLabel={roleConfig.badge}
        accent={roleConfig.accent}
        accentSoft={roleConfig.accentSoft}
        showNotificationDot={showNotificationDot}
      />

      <div className="mt-[1.5rem] flex gap-[1.5rem] flex-1">
        <Sidebar
          config={config}
          role={roleConfig.role}
          activeKey={activeKey}
          accent={roleConfig.accent}
          accentSoft={roleConfig.accentSoft}
          onItemClick={handleItemClick}
        />

        <ContentPanel>
          <PageHeader
             title={activeItem?.label || headerTitle}
             subtitle={
               roleConfig.role === "ADMIN"
                ? "Quyền: Cấu hình hệ thống · Phân quyền"
                : `Quyền: ${roleConfig.label}`
           }
          />
          {hasTabs && activeTab && (
            <PageTabs
              tabs={activeItem!.children!}
              activeRoute={pathname || ""}
              accent={roleConfig.accent}
            />
          )}
          {children}
        </ContentPanel>
      </div>
    </div>
  );
}
