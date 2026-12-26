"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface RoleBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  label: string;
  accent: string;
  accentSoft: string;
  className?: string;
}

export const RoleBadge = React.forwardRef<HTMLSpanElement, RoleBadgeProps>(
  ({ className, label, accent, accentSoft, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-badge border px-3 py-1 text-[11px] font-semibold uppercase tracking-tighter transition-colors",
        className
      )}
      style={{
        backgroundColor: accentSoft,
        color: accent,
        borderColor: accentSoft,
      }}
      {...props}
    >
      {label}
    </span>
  )
);

RoleBadge.displayName = "RoleBadge";
