import * as React from "react";
import {
  clearAuthIntent,
  consumeAuthIntent,
  createAuthIntent,
  saveAuthIntent,
  type AuthActionType,
  type AuthIntent,
} from "../../utils/auth-intent";
import { useAuth } from "./auth-provider";

export type AuthDialogMode = "signup" | "login";

export interface RequireAuthIntentInput {
  action: AuthActionType;
  label: string;
  destination?: string;
  resourceId?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface AuthGatewayContextValue {
  dialogOpen: boolean;
  dialogMode: AuthDialogMode;
  pendingIntent: AuthIntent | null;
  requireAuth: (intent: RequireAuthIntentInput, onAuthorized: () => void) => boolean;
  openAuthDialog: (mode?: AuthDialogMode, intent?: RequireAuthIntentInput) => void;
  switchDialogMode: (mode: AuthDialogMode) => void;
  closeAuthDialog: () => void;
  completeAuth: () => void;
}

const AuthGatewayContext = React.createContext<AuthGatewayContextValue | null>(null);

function getSessionStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function AuthGatewayProvider({
  children,
  onNavigate,
}: {
  children: React.ReactNode;
  onNavigate?: (href: string) => void;
}) {
  const { isAuthenticated } = useAuth();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [dialogMode, setDialogMode] = React.useState<AuthDialogMode>("signup");
  const [pendingIntent, setPendingIntent] = React.useState<AuthIntent | null>(null);

  // Single-use in-memory continuation ref paired with the stored intent id.
  const pendingCallbackRef = React.useRef<{ id: string; fn: () => void } | null>(null);
  const executedIntentIdsRef = React.useRef<Set<string>>(new Set());

  const clearPendingState = React.useCallback(() => {
    clearAuthIntent(getSessionStorage());
    pendingCallbackRef.current = null;
    setPendingIntent(null);
  }, []);

  const openAuthDialog = React.useCallback(
    (mode: AuthDialogMode = "signup", intentInput?: RequireAuthIntentInput) => {
      if (intentInput) {
        const intent = createAuthIntent(intentInput);
        saveAuthIntent(getSessionStorage(), intent);
        setPendingIntent(intent);
        pendingCallbackRef.current = null;
      } else {
        clearPendingState();
      }
      setDialogMode(mode);
      setDialogOpen(true);
    },
    [clearPendingState]
  );

  const requireAuth = React.useCallback(
    (intentInput: RequireAuthIntentInput, onAuthorized: () => void): boolean => {
      if (isAuthenticated) {
        onAuthorized();
        return true;
      }

      const intent = createAuthIntent(intentInput);
      saveAuthIntent(getSessionStorage(), intent);
      pendingCallbackRef.current = { id: intent.id, fn: onAuthorized };
      setPendingIntent(intent);
      setDialogMode("signup");
      setDialogOpen(true);
      return false;
    },
    [isAuthenticated]
  );

  const switchDialogMode = React.useCallback((mode: AuthDialogMode) => {
    // Switching between signup and login preserves the active AuthIntent and callback.
    setDialogMode(mode);
  }, []);

  const closeAuthDialog = React.useCallback(() => {
    // Cancelling closes cleanly and discards any pending action without running it.
    setDialogOpen(false);
    clearPendingState();
  }, [clearPendingState]);

  const completeAuth = React.useCallback(() => {
    const storedIntent = consumeAuthIntent(getSessionStorage());
    const activeIntent = storedIntent ?? pendingIntent;
    const pendingEntry = pendingCallbackRef.current;

    pendingCallbackRef.current = null;
    setPendingIntent(null);
    setDialogOpen(false);

    if (activeIntent && !executedIntentIdsRef.current.has(activeIntent.id)) {
      executedIntentIdsRef.current.add(activeIntent.id);
      if (pendingEntry && pendingEntry.id === activeIntent.id) {
        pendingEntry.fn();
      } else if (activeIntent.destination && onNavigate) {
        onNavigate(activeIntent.destination);
      }
    } else if (pendingEntry && !executedIntentIdsRef.current.has(pendingEntry.id)) {
      executedIntentIdsRef.current.add(pendingEntry.id);
      pendingEntry.fn();
    }
  }, [onNavigate, pendingIntent]);

  const value = React.useMemo<AuthGatewayContextValue>(
    () => ({
      dialogOpen,
      dialogMode,
      pendingIntent,
      requireAuth,
      openAuthDialog,
      switchDialogMode,
      closeAuthDialog,
      completeAuth,
    }),
    [
      dialogOpen,
      dialogMode,
      pendingIntent,
      requireAuth,
      openAuthDialog,
      switchDialogMode,
      closeAuthDialog,
      completeAuth,
    ]
  );

  return (
    <AuthGatewayContext.Provider value={value}>{children}</AuthGatewayContext.Provider>
  );
}

export function useAuthGateway(): AuthGatewayContextValue {
  const ctx = React.useContext(AuthGatewayContext);
  if (!ctx) {
    throw new Error("useAuthGateway must be used inside <AuthGatewayProvider>.");
  }
  return ctx;
}
