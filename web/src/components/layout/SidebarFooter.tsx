"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { SidebarItem } from "@/components/layout/SidebarItem";
import type { MenuItem } from "@/configs/menu/menuConfig";

export interface SidebarFooterProps {
  className?: string;
  items: MenuItem[];
  onItemClick: (key: string) => void;
  activeKey: string | null;
  accent?: string;
  accentSoft?: string;
}

export const SidebarFooter = React.forwardRef<HTMLDivElement, SidebarFooterProps>(
  ({ className, items, onItemClick, activeKey, accent, accentSoft }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col items-center gap-1", className)}
    >
      {items.map((item) => {
        const active = activeKey === item.key;
        return (
          <SidebarItem
            key={item.key}
            label={item.label}
            icon={item.icon}
            active={active}
            disabled={item.key === "dang-xuat" ? false : undefined}
            accent={accent}
            accentSoft={accentSoft}
            onClick={() => onItemClick(item.key)}
          />
        );
      })}
    </div>
  )
);

SidebarFooter.displayName = "SidebarFooter";
