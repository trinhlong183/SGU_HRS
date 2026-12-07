"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type {
  AuthUserDto,
  LoginDto,
  LoginResponseDto,
} from "@sgu-hrs/shared";
import {
  apiFetch,
  refreshSession,
  setAccessToken,
  setOnUnauthorized,
} from "@/lib/api-client";

interface AuthContextValue {
  user: AuthUserDto | null;
  isLoading: boolean;
  login: (credentials: LoginDto) => Promise<AuthUserDto>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setOnUnauthorized(() => {
      setUser(null);
      setAccessToken(null);
    });

    let active = true;
    (async () => {
      const session = await refreshSession();
      if (active) {
        setUser(session?.user ?? null);
        setIsLoading(false);
      }
    })();

    return () => {
      active = false;
      setOnUnauthorized(null);
    };
  }, []);

  const login = useCallback(async (credentials: LoginDto) => {
    const data = await apiFetch<LoginResponseDto>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
      skipAuthRefresh: true,
    });
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch<{ message: string }>("/auth/logout", {
        method: "POST",
        skipAuthRefresh: true,
      });
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
