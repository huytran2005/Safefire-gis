"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, checked = false, onCheckedChange, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onCheckedChange?.(e.target.checked);
    };

    return (
      <div className={cn("flex items-center gap-2 cursor-pointer", className)}>
        <input
          ref={ref}
          type="checkbox"
          checked={checked}
          onChange={handleChange}
          className={cn(
            "shrink-0 w-5 h-5 rounded-[3px] border border-[#E5E7EB] bg-white text-[#2563EB] focus-visible:ring-2 focus-visible:ring-[#2563EB] transition-colors",
            checked && "bg-[#2563EB] border-[#2563EB]",
            props.disabled && "opacity-50 cursor-not-allowed"
          )}
          {...props}
        />
        {label && <span className="text-sm text-[#111827]">{label}</span>}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";
