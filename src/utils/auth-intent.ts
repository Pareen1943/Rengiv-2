/**
 * Pure, framework-agnostic authentication intent helpers for Rengiv's
 * Universal Slingshot Authentication Gateway.
 *
 * Ensures every protected action intent is validated, sanitized against open
 * redirects, stored safely (without credentials or PII), and consumed at most
 * once after authentication completes.
 */

export type AuthActionType =
  | "rent_item"
  | "buy_item"
  | "save_wishlist"
  | "checkout_order"
  | "publish_listing"
  | "delete_listing"
  | "place_bid"
  | "view_bid_history"
  | "book_transport"
  | "register_transporter"
  | "submit_property_inquiry"
  | "select_elite_tier"
  | "navigate_account";

export interface AuthIntent {
  id: string;
  action: AuthActionType;
  label: string;
  destination?: string;
  resourceId?: string;
  metadata?: Record<string, string | number | boolean>;
  createdAt: number;
}

export const AUTH_INTENT_STORAGE_KEY = "rengiv-pending-auth-intent";
export const AUTH_INTENT_TTL_MS = 15 * 60 * 1000; // 15 minutes

const ALLOWED_ACTIONS: ReadonlySet<string> = new Set<AuthActionType>([
  "rent_item",
  "buy_item",
  "save_wishlist",
  "checkout_order",
  "publish_listing",
  "delete_listing",
  "place_bid",
  "view_bid_history",
  "book_transport",
  "register_transporter",
  "submit_property_inquiry",
  "select_elite_tier",
  "navigate_account",
]);

const ALLOWED_DESTINATION_PREFIXES = [
  "/",
  "/elite-club",
  "/register",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
  "#rent-or-buy",
  "#sell",
  "#transport",
  "#properties",
  "#auctions",
  "#ecosystem",
  "#top",
] as const;

/**
 * Only permit same-app relative paths or known section hash anchors.
 * Blocks protocol-relative URLs (`//evil.com`), external schemes, and control chars.
 */
export function sanitizeAuthDestination(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (/[\u0000-\u001f\u007f\\]/.test(trimmed)) return undefined;
  if (trimmed.startsWith("//")) return undefined;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return undefined;

  if (trimmed.startsWith("#")) {
    return ALLOWED_DESTINATION_PREFIXES.some(
      (prefix) => prefix.startsWith("#") && trimmed === prefix
    )
      ? trimmed
      : undefined;
  }

  if (trimmed.startsWith("/")) {
    const pathname = trimmed.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
    const isAllowed =
      pathname === "/" ||
      ALLOWED_DESTINATION_PREFIXES.some(
        (prefix) => prefix !== "/" && prefix.startsWith("/") && pathname === prefix
      );
    return isAllowed ? pathname : undefined;
  }

  return undefined;
}

function sanitizeMetadata(
  raw: unknown
): Record<string, string | number | boolean> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const out: Record<string, string | number | boolean> = {};
  const entries = Object.entries(raw as Record<string, unknown>);
  for (const [key, value] of entries.slice(0, 12)) {
    const lower = key.toLowerCase();
    // Never persist passwords, secrets, or tokens in an AuthIntent.
    if (
      lower.includes("password") ||
      lower.includes("token") ||
      lower.includes("secret") ||
      lower.includes("authorization")
    ) {
      continue;
    }
    if (typeof value === "string") {
      out[key] = value.slice(0, 180);
    } else if (typeof value === "number" && Number.isFinite(value)) {
      out[key] = value;
    } else if (typeof value === "boolean") {
      out[key] = value;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export function createAuthIntent(
  input: Omit<AuthIntent, "id" | "createdAt">,
  now: number = Date.now()
): AuthIntent {
  const randomSuffix = Math.random().toString(36).slice(2, 10);
  return {
    id: `intent-${now}-${randomSuffix}`,
    action: input.action,
    label: input.label.trim().slice(0, 120) || "Continue on Rengiv",
    destination: sanitizeAuthDestination(input.destination),
    resourceId: typeof input.resourceId === "string" ? input.resourceId.slice(0, 80) : undefined,
    metadata: sanitizeMetadata(input.metadata),
    createdAt: now,
  };
}

export function isValidAuthIntent(
  value: unknown,
  now: number = Date.now()
): value is AuthIntent {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const rec = value as Record<string, unknown>;
  if (typeof rec.id !== "string" || rec.id.length < 4 || rec.id.length > 80) return false;
  if (typeof rec.action !== "string" || !ALLOWED_ACTIONS.has(rec.action)) return false;
  if (typeof rec.label !== "string" || rec.label.trim().length === 0) return false;
  if (typeof rec.createdAt !== "number" || !Number.isFinite(rec.createdAt)) return false;
  if (now - rec.createdAt > AUTH_INTENT_TTL_MS || rec.createdAt > now + 60_000) return false;
  if (rec.destination !== undefined && !sanitizeAuthDestination(rec.destination)) return false;
  if (rec.resourceId !== undefined && typeof rec.resourceId !== "string") return false;
  return true;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function saveAuthIntent(
  storage: StorageLike | null | undefined,
  intent: AuthIntent
): boolean {
  if (!storage) return false;
  try {
    const safeIntent: AuthIntent = {
      id: intent.id,
      action: intent.action,
      label: intent.label.slice(0, 120),
      destination: sanitizeAuthDestination(intent.destination),
      resourceId: intent.resourceId?.slice(0, 80),
      metadata: sanitizeMetadata(intent.metadata),
      createdAt: intent.createdAt,
    };
    storage.setItem(AUTH_INTENT_STORAGE_KEY, JSON.stringify(safeIntent));
    return true;
  } catch {
    return false;
  }
}

export function readAuthIntent(
  storage: StorageLike | null | undefined,
  now: number = Date.now()
): AuthIntent | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(AUTH_INTENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidAuthIntent(parsed, now)) {
      storage.removeItem(AUTH_INTENT_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    try {
      storage.removeItem(AUTH_INTENT_STORAGE_KEY);
    } catch {
      // ignore
    }
    return null;
  }
}

/**
 * Atomically reads and clears the stored intent so page refreshes or
 * duplicate auth callbacks cannot replay the same protected action twice.
 */
export function consumeAuthIntent(
  storage: StorageLike | null | undefined,
  now: number = Date.now()
): AuthIntent | null {
  const intent = readAuthIntent(storage, now);
  clearAuthIntent(storage);
  return intent;
}

export function clearAuthIntent(storage: StorageLike | null | undefined): void {
  if (!storage) return;
  try {
    storage.removeItem(AUTH_INTENT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function getIntentContextCopy(intent: AuthIntent | null): string {
  if (!intent) return "One account. Endless possibilities.";
  switch (intent.action) {
    case "rent_item":
      return "Create your account to rent this item.";
    case "buy_item":
      return "Create your account to buy from local neighbors.";
    case "save_wishlist":
      return "Create your account to save listings to your wishlist.";
    case "checkout_order":
      return "Create your account to confirm your local request.";
    case "publish_listing":
      return "Create your account to publish listings on Rengiv.";
    case "delete_listing":
      return "Sign in to manage your published listings.";
    case "place_bid":
      return "Create your account to place live auction bids.";
    case "view_bid_history":
      return "Create your account to inspect full bid history.";
    case "book_transport":
      return "Create your account to book local transport.";
    case "register_transporter":
      return "Create your account to offer transport services.";
    case "submit_property_inquiry":
      return "Create your account to message owners and book tours.";
    case "select_elite_tier":
      return "Create your account to reserve Elite Club access.";
    default:
      return "One account. Endless possibilities.";
  }
}
