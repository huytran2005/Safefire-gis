"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { SidebarItem } from "@/components/layout/SidebarItem";
import { SidebarFooter } from "@/components/layout/SidebarFooter";
import type { MenuConfig } from "@/configs/menu/menuConfig";
import type { Role } from "@/configs/menu/roles";
import { getRoleConfig } from "@/configs/menu/roles";

export interface SidebarProps {
  className?: string;
  config: MenuConfig;
  role: Role;
  activeKey: string | null;
  accent: string;
  accentSoft: string;
  onItemClick: (key: string) => void;
}

export const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(
  ({ className, config, role, activeKey, accent, accentSoft, onItemClick }, ref) => {
    const { items, footer } = config;
    const roleConfig = getRoleConfig(role);

    return (
      <aside
        ref={ref}
        className={cn(
          "shrink-0 w-[80px] min-h-[896px] rounded-8 border border-[#E5E7EB] bg-white p-4 flex flex-col",
          className
        )}
        aria-label={`Menu điều hướng ${roleConfig.label}`}
      >
        {/* Nhóm menu chính neo trên */}
        <div className="flex flex-col items-center gap-1">
          {items.map((item) => {
            const active = activeKey === item.key;
            return (
              <SidebarItem
                key={item.key}
                label={item.label}
                icon={item.icon}
                active={active}
                accent={accent}
                accentSoft={accentSoft}
                onClick={() => onItemClick(item.key)}
              />
            );
          })}
        </div>

        {/* Khoảng trống co giãn giữa hai cụm */}
        <div className="flex-1" />

        {/* Cụm nút neo đáy */}
        <SidebarFooter
          items={footer}
          onItemClick={onItemClick}
          activeKey={activeKey}
          accent={accent}
          accentSoft={accentSoft}
        />
      </aside>
    );
  }
);

Sidebar.displayName = "Sidebar";
