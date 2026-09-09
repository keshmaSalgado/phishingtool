import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { authApi, getErrorMessage } from "./api";
import type { User } from "./types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  sessionError: string | null;
  signIn(email: string, password: string): Promise<void>;
  register(username: string, email: string, password: string): Promise<void>;
  signOut(): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const token = sessionStorage.getItem("phishshield-token");
    if (!token) {
      setLoading(false);
      return () => {
        active = false;
      };
    }
    authApi
      .me()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error: unknown) => {
        if (!active) return;
        sessionStorage.removeItem("phishshield-token");
        setSessionError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      sessionError,
      async signIn(email, password) {
        const result = await authApi.login(email, password);
        sessionStorage.setItem("phishshield-token", result.access_token);
        setSessionError(null);
        setUser(result.user);
      },
      async register(username, email, password) {
        const result = await authApi.register(username, email, password);
        sessionStorage.setItem("phishshield-token", result.access_token);
        setSessionError(null);
        setUser(result.user);
      },
      signOut() {
        sessionStorage.removeItem("phishshield-token");
        setUser(null);
      },
    }),
    [user, loading, sessionError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
