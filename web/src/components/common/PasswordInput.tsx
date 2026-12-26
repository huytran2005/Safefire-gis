"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/common/Input";

export interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  errorMessage?: string;
  disabled?: boolean;
  size?: "md" | "lg";
}

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, errorMessage, disabled, size = "lg", ...props }, ref) => {
    const [show, setShow] = React.useState(false);

    return (
      <div className="w-full relative">
        <Input
          ref={ref}
          size={size}
          variant={errorMessage ? "error" : "default"}
          className={cn(className, "pr-[72px]")}
          type={show ? "text" : "password"}
          disabled={disabled}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          disabled={disabled}
          className="absolute right-3 top-1/2 -translate-y-1/2 h-6 w-6 items-center justify-center text-[#2563EB] text-[11px] font-medium hover:text-[#1d4ed8] transition-colors"
          aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        >
          {show ? "Ẩn" : "Hiện"}
        </button>
        {errorMessage && (
          <p className="mt-1 text-[11px] text-[#DC2626] font-medium leading-none">{errorMessage}</p>
        )}
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";
