"use client";

import type { LoginCredentials, LoginResult, Role, Session } from "@/types/auth";

const SESSION_STORAGE_KEY = "hkdn_session";
const SESSION_COOKIE_NAME = "hkdn_session";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

/**
 * DANH SÁCH TÀI KHOẢN DEMO HIỆN THỜI (CHỢ BACKEND API)
 * Dữ liệu này được lấy từ file README.md của dự án.
 * Khi Backend đã triển khai API /api/v1/auth/login, thành viên Backend sẽ
 * gán lại hàm authService.login để gọi API thật thay vì dùng danh sách dưới đây.
 */
const DEMO_ACCOUNTS: Array<{
  username: string;
  password: string;
  email: string;
  role: Role;
  fullName: string;
}> = [
  {
    username: "admin_demo",
    password: "admin123@",
    email: "admin@safefire.dev",
    role: "ADMIN",
    fullName: "Quản trị viên hệ thống",
  },
  {
    username: "leader_demo",
    password: "admin123@",
    email: "leader@safefire.dev",
    role: "LEADER",
    fullName: "Lãnh đạo điều hành",
  },
  {
    username: "inspector_demo",
    password: "admin123@",
    email: "inspector@safefire.dev",
    role: "INSPECTOR",
    fullName: "Cán bộ kiểm tra PCCC",
  },
];

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function base64EncodeJson(obj: unknown): string {
  if (typeof btoa === "undefined") return "";
  return btoa(encodeURIComponent(JSON.stringify(obj)));
}

function base64DecodeJson(str: string): unknown {
  if (typeof atob === "undefined") return null;
  try {
    return JSON.parse(decodeURIComponent(atob(str)));
  } catch {
    return null;
  }
}

function setCookie(name: string, value: string, maxAgeSeconds: number) {
  if (!isBrowser()) return;
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${
    location.protocol === "https:" ? "; Secure" : ""
  }`;
}

function getCookie(name: string): string | null {
  if (!isBrowser()) return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function removeCookie(name: string) {
  if (!isBrowser()) return;
  document.cookie = `${name}=; Path=/; Max-Age=0`;
}

/**
 * Tìm tài khoản demo theo username + password.
 * Trả về null nếu không tìm thấy hoặc sai mật khẩu.
 */
function findDemoAccount(username: string, password: string) {
  return DEMO_ACCOUNTS.find(
    (a) => a.username === username && a.password === password
  );
}

export const authService = {
  /**
   * Đăng nhập (HIỆN THỜI: hardcode 3 tài khoản demo, chờ Backend API).
   * Trả về LoginResult.
   */
  async login(credentials: LoginCredentials): Promise<LoginResult> {
    if (!credentials.username || !credentials.password) {
      return {
        ok: false,
        error: { message: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.", code: "VALIDATION_REQUIRED" },
      };
    }

    const account = findDemoAccount(credentials.username.trim(), credentials.password);

    if (!account) {
      return {
        ok: false,
        error: {
          message: "Sai tên đăng nhập hoặc mật khẩu. Vui lòng thử lại.",
          code: "INVALID_CREDENTIALS",
        },
      };
    }

    const session: Session = {
      user: {
        id: `demo-${account.role.toLowerCase()}-001`,
        username: account.username,
        email: account.email,
        fullName: account.fullName,
        role: account.role,
      },
      accessToken: `mock-access-token-${account.role}`,
      expiresAt: new Date(Date.now() + COOKIE_MAX_AGE_SECONDS * 1000).toISOString(),
    };

    this.setSession(session);
    return { ok: true, session };
  },

  async logout(): Promise<void> {
    this.clearSession();
  },

  /** Lưu phiên vào localStorage + cookie (để Middleware có thể đọc). */
  setSession(session: Session) {
    if (!isBrowser()) return;
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    setCookie(SESSION_COOKIE_NAME, base64EncodeJson(session), COOKIE_MAX_AGE_SECONDS);
  },

  /** Lấy phiên từ localStorage (fallback cookie). */
  getSession(): Session | null {
    if (!isBrowser()) return null;
    try {
      const stored = localStorage.getItem(SESSION_STORAGE_KEY);
      if (stored) return JSON.parse(stored) as Session;
      const cookie = getCookie(SESSION_COOKIE_NAME);
      if (cookie) return base64DecodeJson(cookie) as Session | null;
    } catch {
      return null;
    }
    return null;
  },

  clearSession() {
    if (!isBrowser()) return;
    localStorage.removeItem(SESSION_STORAGE_KEY);
    removeCookie(SESSION_COOKIE_NAME);
  },

  getRoleFromToken(): Role | null {
    const session = this.getSession();
    return session ? session.user.role : null;
  },
} as const;

export type AuthService = typeof authService;
