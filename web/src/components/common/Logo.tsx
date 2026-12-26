"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface LogoProps extends React.SVGProps<SVGSVGElement> {
  accent?: string;
  accentSoft?: string;
}

export const Logo = React.forwardRef<SVGSVGElement, LogoProps>(
  ({ className, accent, accentSoft, ...props }, ref) => {
    const style = accent || accentSoft ? { backgroundColor: accentSoft, color: accent } : undefined;
    return (
      <svg
        ref={ref}
        className={cn("shrink-0 h-[48px] w-[48px] rounded-[6px] flex items-center justify-center", className)}
        style={style}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Logo hệ thống PCCC"
      >
        <rect width="48" height="48" rx="6" fill="white" />
        {/* Chữ "P" biểu trưng cho PCCC */}
        <rect x="12" y="10" width="6" height="20" fill="currentColor" rx="1" />
        <rect x="16" y="10" width="10" height="6" fill="currentColor" rx="1" />
        <rect x="16" y="14" width="6" height="6" fill="currentColor" rx="1" />
      </svg>
    );
  }
);

Logo.displayName = "Logo";
