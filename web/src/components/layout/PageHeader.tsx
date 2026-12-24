"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export const PageHeader = React.forwardRef<HTMLDivElement, PageHeaderProps>(
  ({ className, title, subtitle }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col gap-1", className)}
    >
      <span className="text-[#111827] font-semibold text-[20px]">{title}</span>
      {subtitle && <span className="text-[#374151] text-sm">{subtitle}</span>}
    </div>
  )
);

PageHeader.displayName = "PageHeader";
