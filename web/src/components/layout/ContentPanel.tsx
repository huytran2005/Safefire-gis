"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ContentPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const ContentPanel = React.forwardRef<HTMLDivElement, ContentPanelProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex-1 min-h-[896px] rounded-8 border border-[#E5E7EB] bg-white p-6 flex flex-col",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);

ContentPanel.displayName = "ContentPanel";
