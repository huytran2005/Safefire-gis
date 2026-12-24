"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  size?: "sm" | "md";
  disabled?: boolean;
  ariaLabel: string;
  children?: React.ReactNode;
}

const SIZES: Record<string, string> = {
  sm: "h-9 w-9",
  md: "h-10 w-10",
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, icon, size = "md", disabled, ariaLabel, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center rounded-6 border border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#F9FAFB] hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] transition-colors disabled:pointer-events-none disabled:opacity-50",
        SIZES[size],
        className
      )}
      aria-label={ariaLabel}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
);

IconButton.displayName = "IconButton";
