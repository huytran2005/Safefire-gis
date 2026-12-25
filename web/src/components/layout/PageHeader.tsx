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
      className={cn("flex flex-col gap-1.5 mb-5", className)}
    >
      <h1 className="text-[#111827] font-bold text-[22px] tracking-[-0.4px] leading-tight">
        {title}
      </h1>

      {subtitle && (
        <p className="text-[#6B7280] text-[13px] font-medium leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  )
);

PageHeader.displayName = "PageHeader";
