"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { MenuTab } from "@/configs/menu/menuConfig";

export interface PageTabsProps {
  tabs: MenuTab[];
  activeRoute: string;
  accent: string;
  className?: string;
}

export const PageTabs = React.forwardRef<HTMLDivElement, PageTabsProps>(
  ({ className, tabs, activeRoute, accent, ...props }, ref) => {
    const pathname = usePathname() || "";
    const active = tabs.find((t) => pathname === t.route || pathname.startsWith(t.route + "/"));

    return (
      <div
        ref={ref}
        className={cn("flex items-center gap-6 mb-6 border-b border-[#E5E7EB] pb-2", className)}
        {...props}
      >
        {tabs.map((tab) => {
          const isActive = active?.key === tab.key;
          return (
            <a
              key={tab.key}
              href={tab.route}
              className={cn(
                "text-sm font-medium transition-colors",
                isActive ? "font-semibold border-b-2 pb-[1px]" : "text-[#374151] hover:text-[#6D28D9]",
              )}
              style={{
                borderBottomColor: isActive ? accent : "transparent",
                color: isActive ? accent : "#374151",
              }}
            >
              {tab.label}
            </a>
          );
        })}
      </div>
    );
  }
);

PageTabs.displayName = "PageTabs";
