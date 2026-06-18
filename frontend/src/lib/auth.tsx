import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { apiGetApi, apiPostApi } from "./api";

type User = {
  id: number;
  username: string;
  display_name: string;
};

type SessionResponse = {
  authenticated: boolean;
  user: User | null;
};

type LoginResponse = {
  authenticated: boolean;
  user: User;
  csrftoken: string;
};

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    apiGetApi<SessionResponse>("auth/session/")
      .then((session) => setUser(session.user))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  async function login(username: string, password: string) {
    await apiGetApi<{ csrftoken: string }>("auth/csrf/");
    const response = await apiPostApi<LoginResponse, { username: string; password: string }>(
      "auth/login/",
      { username, password }
    );
    await apiGetApi<{ csrftoken: string }>("auth/csrf/");
    setUser(response.user);
  }

  async function logout() {
    await apiPostApi<{ authenticated: false }, Record<string, never>>("auth/logout/", {});
    setUser(null);
  }

  const value = useMemo(
    () => ({ user, isLoading, login, logout }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
}
