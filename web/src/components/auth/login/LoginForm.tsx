"use client";

import * as React from "react";
import { useState } from "react";
import { useAuth } from "@/contexts/auth/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Checkbox } from "@/components/common/Checkbox";
import { AlertCircle } from "lucide-react";
import { ROLE_CONFIG } from "@/configs/menu/roles";

interface LoginFormProps {
  onSuccess?: () => void;
}

export const LoginForm = React.forwardRef<HTMLFormElement, LoginFormProps>(
  ({ onSuccess, ...rest }, ref) => {
    const { login, setSession } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({ username: "", password: "", remember: false });
    const [errors, setErrors] = useState({ username: "", password: "" });
    const [submitError, setSubmitError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const validate = (): boolean => {
      const next: { username: string; password: string } = { username: "", password: "" };
      let ok = true;
      if (!form.username.trim()) {
        next.username = "Vui lòng nhập email hoặc tên đăng nhập.";
        ok = false;
      }
      if (!form.password) {
        next.password = "Vui lòng nhập mật khẩu.";
        ok = false;
      }
      setErrors(next);
      return ok;
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitError("");
      if (!validate()) return;
      setSubmitting(true);
      try {
        const result = await login({
          username: form.username.trim(),
          password: form.password,
        });
        if (result.ok && result.session) {
          onSuccess?.();
          setSession(result.session);
          const role = result.session.user.role;
          const defaultRoute = ROLE_CONFIG[role]?.defaultRoute || "/login";
          router.push(defaultRoute);
        } else {
          setSubmitError(result.error?.message || "Đăng nhập thất bại.");
        }
      } catch (err) {
        setSubmitError(
          err instanceof Error ? err.message : "Đăng nhập thất bại. Vui lòng thử lại sau."
        );
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <form
        ref={ref}
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 w-full"
        noValidate
      >
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-[#111827]">
            Email / Tên đăng nhập
          </label>
          <Input
            size="lg"
            variant={errors.username ? "error" : "default"}
            placeholder="Nhập email hoặc tên đăng nhập"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            errorMessage={errors.username || undefined}
            autoComplete="username"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-[#111827]">Mật khẩu</label>
          <PasswordInput
            size="lg"
            errorMessage={errors.password || undefined}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            disabled={submitting}
            autoComplete="current-password"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={form.remember}
              onCheckedChange={(v) => setForm({ ...form, remember: v })}
            />
            <span className="text-sm text-[#111827]">Ghi nhớ đăng nhập</span>
          </div>
          <a href="#" className="text-sm text-[#2563EB] font-medium hover:text-[#1d4ed8] underline">
            Quên mật khẩu?
          </a>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={submitting}
          disabled={submitting}
          className="w-full"
        >
          Đăng nhập
        </Button>

        {submitError && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-input border border-[#DC2626] bg-[#FEF2F2] text-[#DC2626] text-sm">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{submitError}</span>
          </div>
        )}
      </form>
    );
  }
);

LoginForm.displayName = "LoginForm";
