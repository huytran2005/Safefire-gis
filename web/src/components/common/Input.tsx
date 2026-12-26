"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  variant?: "default" | "error";
  size?: "md" | "lg";
  errorMessage?: string;
}

const BASE = "block w-full rounded-input border border-[#E5E7EB] bg-white text-[#111827] placeholder-[#374151] focus:border-2 focus:border-[#2563EB] focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50 transition-colors";

const SIZES: Record<string, string> = {
  md: "h-[40px] px-3 text-sm",
  lg: "h-[48px] px-4 text-sm",
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant = "default", size = "md", errorMessage, ...props }, ref) => {
    const isError = variant === "error" || Boolean(errorMessage);
    return (
      <div className="w-full">
        <input
          ref={ref}
          className={cn(BASE, SIZES[size], isError && "border-[#DC2626] text-[#DC2626] focus:border-[#DC2626]", className)}
          {...props}
        />
        {isError && errorMessage && (
          <p className="mt-1 text-[11px] text-[#DC2626] font-medium leading-none">{errorMessage}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
