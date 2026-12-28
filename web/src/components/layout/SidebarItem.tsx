"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "@/components/layout/icons";

export interface SidebarItemProps {
  className?: string;
  label: string;
  icon: IconName;
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
  accent?: string;      // màu nhấn của role, ví dụ #6D28D9
  accentSoft?: string;  // màu nền nhạt của role, ví dụ #F5F3FF
}

export const SidebarItem = React.forwardRef<HTMLDivElement, SidebarItemProps>(
  ({ className, label, icon, active, onClick, disabled, accent, accentSoft, ...props }, ref) => {
    const handleClick = () => {
      if (disabled) return;
      onClick();
    };

    const isActive = active && !disabled;

    return (
      <div
        ref={ref}
        role="menuitem"
        aria-label={label}
        aria-checked={active}
        tabIndex={disabled ? -1 : 0}
        onClick={handleClick}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            e.preventDefault();
            onClick();
          }
        }}
        className={cn(
          "flex items-center justify-center w-[3rem] h-[2.5rem] rounded-[0.375rem] transition-colors cursor-pointer",
          isActive
            ? accent
              ? `bg-[${accent}] text-white`
              : "bg-[#6D28D9] text-white"
            : `bg-transparent text-[#374151] hover:bg-[${accentSoft ?? "#F9FAFB"}]`,
          disabled && "opacity-50 cursor-not-allowed",
          className
        )}
        {...props}
      >
        <Icon
          name={icon}
          className={cn(
            "h-5 w-5 transition-colors",
            isActive ? "text-white" : `text-[#374151] hover:text-[#111827]`
          )}
        />
      </div>
    );
  }
);

SidebarItem.displayName = "SidebarItem";
