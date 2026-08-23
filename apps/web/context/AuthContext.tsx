"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "@/lib/api";
import { clearToken, getToken, setToken } from "@/lib/auth-storage";
import type { AuthResponse, AuthTenant, AuthUser, MeResponse } from "@/lib/types";

type SignupInput = {
  name: string;
  email: string;
  password: string;
  companyName: string;
};

type LoginInput = {
  email: string;
  password: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  tenant: AuthTenant | null;
  isReady: boolean;
  isAuthenticated: boolean;
  signup: (input: SignupInput) => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tenant, setTenant] = useState<AuthTenant | null>(null);
  const [isReady, setIsReady] = useState(false);

  const applySession = useCallback((token: string, nextUser: AuthUser, nextTenant: AuthTenant) => {
    setToken(token);
    setUser(nextUser);
    setTenant(nextTenant);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    setTenant(null);
  }, []);

  useEffect(() => {
    const token = getToken();

    if (!token) {
      setIsReady(true);
      return;
    }

    api<MeResponse>("/api/auth/me")
      .then((data) => {
        setUser(data.user);
        setTenant(data.tenant);
      })
      .catch(() => {
        clearToken();
        setUser(null);
        setTenant(null);
      })
      .finally(() => setIsReady(true));
  }, []);

  const signup = useCallback(
    async (input: SignupInput) => {
      const data = await api<AuthResponse>("/api/auth/signup", {
        method: "POST",
        body: input,
        token: null,
      });
      applySession(data.token, data.user, data.tenant);
    },
    [applySession],
  );

  const login = useCallback(
    async (input: LoginInput) => {
      const data = await api<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: input,
        token: null,
      });
      applySession(data.token, data.user, data.tenant);
    },
    [applySession],
  );

  const value = useMemo(
    () => ({
      user,
      tenant,
      isReady,
      isAuthenticated: Boolean(user),
      signup,
      login,
      logout,
    }),
    [user, tenant, isReady, signup, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
