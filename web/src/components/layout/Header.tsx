"use client";

import * as React from "react";
import { useAuth } from "@/contexts/auth/AuthContext";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/common/Avatar";
import { RoleBadge } from "@/components/common/RoleBadge";
import { IconButton } from "@/components/common/IconButton";
import { SearchInput } from "@/components/common/SearchInput";
import { Icon } from "@/components/layout/icons";

export interface HeaderProps {
  className?: string;
  title: string;
  badgeLabel: string;
  accent: string;
  accentSoft: string;
  showNotificationDot?: boolean;
  onSettings?: () => void;
  onNotifications?: () => void;
}

export const Header = React.forwardRef<HTMLDivElement, HeaderProps>(
  ({
    className,
    title,
    badgeLabel,
    accent,
    accentSoft,
    showNotificationDot = false,
    onSettings,
    onNotifications,
  },
  ref,
) => {
  const { session } = useAuth();
  const userLabel = session?.user?.fullName || session?.user?.username || "NA";

  return (
    <header
      ref={ref}
      className={cn("flex w-full items-center h-[40px] border-b-0", className)}
    >
      {/* Nhóm trái: avatar + tiêu đề + badge */}
      <div className="flex items-center gap-3">
        <Avatar label={userLabel} accent={accent} accentSoft={accentSoft} size="md" />
        <div className="flex flex-col items-start leading-none">
          <span className="text-[#111827] font-semibold text-[24px]">{title}</span>
          <RoleBadge label={badgeLabel} accent={accent} accentSoft={accentSoft} />
        </div>
      </div>

      {/* Ô tìm kiếm canh giữa khung (giảng giữa hai khoảng trắng bằng nhau) */}
      <div className="flex-1 hidden md:flex" />
      <SearchInput placeholder="Tìm kiếm..." className="hidden md:block" />
      <div className="flex-1 hidden md:flex" />

      {/* Nhóm phải: cài đặt + thông báo */}
      <div className="flex items-center gap-3">
        <IconButton
          icon={<Icon name="Settings" className="h-5 w-5" />}
          ariaLabel="Cài đặt"
          onClick={onSettings}
        />
        <IconButton
          icon={<Icon name="Bell" className="h-5 w-5" />}
          ariaLabel="Thông báo"
          onClick={onNotifications}
          className="relative"
        >
          {showNotificationDot && (
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#DC2626] border-2 border-white" />
          )}
        </IconButton>
      </div>
    </header>
  );
});

Header.displayName = "Header";
