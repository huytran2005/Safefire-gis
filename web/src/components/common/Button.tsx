"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost" | "icon";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  /** Ghi đè màu nền nút chính (dùng cho màu nhấn theo role). */
  accent?: string;
}

const DEFAULT_CLASS = "inline-flex items-center justify-center font-medium transition-colors rounded-button border border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

const VARIANTS: Record<string, string> = {
  primary: "bg-[#2563EB] text-white hover:bg-[#1d4ed8] focus-visible:ring-[#2563EB]",
  secondary: "bg-[#F9FAFB] text-[#111827] border-[#E5E7EB] hover:bg-[#E5E7EB] focus-visible:ring-[#111827]",
  outline: "border-[#E5E7EB] text-[#111827] hover:bg-[#F9FAFB] focus-visible:ring-[#111827]",
  danger: "bg-[#DC2626] text-white hover:bg-[#b91c1c] focus-visible:ring-[#DC2626]",
  ghost: "text-[#111827] hover:bg-[#F9FAFB] focus-visible:ring-[#111827]",
  icon: "text-[#374151] hover:bg-[#F9FAFB] focus-visible:ring-[#111827]",
};

const SIZES: Record<string, string> = {
  sm: "h-[36px] px-3 text-sm",
  md: "h-[40px] px-4 text-sm",
  lg: "h-[48px] px-6 text-base",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, accent, children, ...props }, ref) => {
    const base = cn(DEFAULT_CLASS, VARIANTS[variant], SIZES[size], className);
    const isDisabled = disabled || loading;
    const style = accent && variant === "primary" ? { backgroundColor: accent } : undefined;

    return (
      <button
        ref={ref}
        className={base}
        disabled={isDisabled}
        style={style}
        {...props}
      >
        {loading && (
          <span className="flex items-center gap-2">
            {children}
            <span className="animate-spin ml-1 h-4 w-4 border-2 border-current rounded-full" />
          </span>
        )}
        {!loading && children}
      </button>
    );
  }
);

Button.displayName = "Button";
