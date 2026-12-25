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
  ({ className, tabs, activeRoute, accent }, ref) => {
    const pathname = usePathname() || activeRoute;

    const active = tabs.find(
      (tab) =>
        pathname === tab.route || pathname.startsWith(tab.route + "/")
    );

    return (
      <nav
        ref={ref}
        aria-label="Điều hướng trang"
        className={cn(
          "flex items-center gap-7 mb-6 border-b border-[#E5E7EB]",
          className
        )}
      >
        {tabs.map((tab) => {
          const isActive = active?.key === tab.key;

          return (
            <a
              key={tab.key}
              href={tab.route}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative -mb-px py-3 text-[14px] transition-colors duration-200",
                isActive
                  ? "font-semibold border-b-[2.5px]"
                  : "font-medium border-b-[2.5px] border-transparent text-[#6B7280] hover:text-[#111827]"
              )}
              style={
                isActive
                  ? { color: accent, borderBottomColor: accent }
                  : undefined
              }
            >
              {tab.label}
            </a>
          );
        })}
      </nav>
    );
  }
);

PageTabs.displayName = "PageTabs";
