"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt?: string;
  label?: string;
  accent?: string;
  accentSoft?: string;
  size?: "sm" | "md";
}

const SIZES: Record<string, string> = {
  sm: "h-9 w-9 text-[11px]",
  md: "h-10 w-10 text-sm",
};

export const Avatar = React.forwardRef<HTMLImageElement, AvatarProps>(
  ({ className, src, alt, label, accent, accentSoft, size = "md", ...props }, ref) => {
    const initials = (label || "NA")
      .split(" ")
      .map((w) => w[0])
      .filter(Boolean)
      .join("")
      .toUpperCase()
      .slice(0, 2) || "NA";

    const style = accent || accentSoft ? { backgroundColor: accentSoft, color: accent } : undefined;

    return (
      <span
        ref={ref as React.Ref<HTMLSpanElement>}
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full overflow-hidden font-semibold",
          SIZES[size],
          className
        )}
        style={style}
        aria-label={label || "Avatar người dùng"}
      >
        {src ? (
          <img
            src={src}
            alt={alt ?? label ?? "Avatar"}
            className="h-full w-full object-cover"
            {...props}
          />
        ) : (
          initials
        )}
      </span>
    );
  }
);

Avatar.displayName = "Avatar";
