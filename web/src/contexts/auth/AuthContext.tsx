"use client";

import { createContext, useContext, useCallback, useState } from "react";
import type { AuthState, LoginCredentials, Session } from "@/types/auth";
import { authService } from "@/services/auth.service";

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = useState<Session | null>(() =>
    authService.getSession()
  );
  const [isLoading, setIsLoading] = useState(!session);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      setIsLoading(true);
      try {
        const result = await authService.login(credentials);
        if (result.ok && result.session) {
          setSessionState(result.session);
        }
        return result;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } catch {
      // Nếu backend chưa triển khai, vẫn xóa session phía client để quay về login.
    } finally {
      authService.clearSession();
      setSessionState(null);
      setIsLoading(false);
    }
  }, []);

  const value: AuthState = {
    session,
    isAuthenticated: !!session,
    isLoading,
    login,
    logout,
    setSession: (s: Session) => {
      authService.setSession(s);
      setSessionState(s);
    },
    clearSession: () => {
      authService.clearSession();
      setSessionState(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth phải được sử dụng bên trong AuthProvider.");
  }
  return ctx;
}
