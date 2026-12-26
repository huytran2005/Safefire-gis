export type Role = "ADMIN" | "LEADER" | "INSPECTOR";

export interface User {
  id: string;
  username: string;
  email?: string;
  fullName?: string;
  role: Role;
}

export interface Session {
  user: User;
  accessToken: string;
  expiresAt?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResult {
  ok: boolean;
  session?: Session;
  error?: {
    message: string;
    code?: string;
  };
}

export interface AuthState {
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<LoginResult>;
  logout: () => Promise<void>;
  setSession: (session: Session) => void;
  clearSession: () => void;
}

export interface RoleRouteConfig {
  role: Role;
  prefix: string;
  defaultRoute: string;
  label: string;
}
