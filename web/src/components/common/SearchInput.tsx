"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, placeholder = "Tìm kiếm...", ...props }, ref) => (
    <div className="relative w-full max-w-[400px]">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#374151]" />
      <input
        ref={ref}
        placeholder={placeholder}
        className={cn(
          "w-full h-[40px] pl-10 pr-3 rounded-[6px] border border-[#E5E7EB] bg-white text-[#111827] text-sm placeholder-[#374151] focus:border-2 focus:border-[#2563EB] focus-visible:ring-0",
          className
        )}
        {...props}
      />
    </div>
  )
);

SearchInput.displayName = "SearchInput";
