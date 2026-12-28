import * as React from "react";

export type RengivRole =
  | "user"
  | "buyer"
  | "seller"
  | "renter"
  | "property_owner"
  | "transporter"
  | "auction_participant";

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  roles: RengivRole[];
  createdAt: string;
}

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthActionResult {
  ok: boolean;
  user?: AuthUser;
  error?: string;
}

export interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  hasRole: (role: RengivRole) => boolean;
  signup: (input: {
    email: string;
    password: string;
    displayName?: string;
    marketingOptIn?: boolean;
  }) => Promise<AuthActionResult>;
  login: (input: { email: string; password: string }) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<AuthUser | null>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

const AUTH_HEADERS = {
  "Content-Type": "application/json",
  "X-Requested-With": "Rengiv-Auth",
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [status, setStatus] = React.useState<AuthStatus>("loading");

  const refreshSession = React.useCallback(async (): Promise<AuthUser | null> => {
    try {
      const res = await fetch("/api/auth/session", {
        method: "GET",
        credentials: "include",
        headers: { "X-Requested-With": "Rengiv-Auth" },
      });
      if (!res.ok) {
        setUser(null);
        setStatus("unauthenticated");
        return null;
      }
      const data = (await res.json()) as { authenticated?: boolean; user?: AuthUser | null };
      if (data.authenticated && data.user) {
        setUser(data.user);
        setStatus("authenticated");
        return data.user;
      }
      setUser(null);
      setStatus("unauthenticated");
      return null;
    } catch {
      setUser(null);
      setStatus("unauthenticated");
      return null;
    }
  }, []);

  React.useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const signup = React.useCallback(
    async (input: {
      email: string;
      password: string;
      displayName?: string;
      marketingOptIn?: boolean;
    }): Promise<AuthActionResult> => {
      try {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          credentials: "include",
          headers: AUTH_HEADERS,
          body: JSON.stringify({
            email: input.email,
            password: input.password,
            displayName: input.displayName,
            marketingOptIn: input.marketingOptIn,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          authenticated?: boolean;
          user?: AuthUser;
          error?: string;
        };
        if (!res.ok || !data.authenticated || !data.user) {
          return {
            ok: false,
            error: data.error || "Could not create your account. Please try again.",
          };
        }
        setUser(data.user);
        setStatus("authenticated");
        return { ok: true, user: data.user };
      } catch {
        return {
          ok: false,
          error: "Network error while creating your account. Please try again.",
        };
      }
    },
    []
  );

  const login = React.useCallback(
    async (input: { email: string; password: string }): Promise<AuthActionResult> => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          credentials: "include",
          headers: AUTH_HEADERS,
          body: JSON.stringify({
            email: input.email,
            password: input.password,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          authenticated?: boolean;
          user?: AuthUser;
          error?: string;
        };
        if (!res.ok || !data.authenticated || !data.user) {
          return {
            ok: false,
            error: data.error || "Incorrect email or password.",
          };
        }
        setUser(data.user);
        setStatus("authenticated");
        return { ok: true, user: data.user };
      } catch {
        return {
          ok: false,
          error: "Network error while signing in. Please try again.",
        };
      }
    },
    []
  );

  const logout = React.useCallback(async (): Promise<void> => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        headers: AUTH_HEADERS,
      });
    } catch {
      // Clear local auth view even if offline.
    } finally {
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  const hasRole = React.useCallback(
    (role: RengivRole) => Boolean(user?.roles.includes(role)),
    [user]
  );

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: status === "authenticated" && user !== null,
      hasRole,
      signup,
      login,
      logout,
      refreshSession,
    }),
    [user, status, hasRole, signup, login, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return ctx;
}
