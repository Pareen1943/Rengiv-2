export const COOKIE_CONSENT_STORAGE_KEY = "rengiv-cookie-consent";
export const COOKIE_POLICY_VERSION = "2026-12-01";

export type CookieCategoryId = "necessary" | "functional" | "analytics" | "marketing";
export type ConsentAction = "accept_all" | "reject_all" | "custom";

export interface CookieCategoryDefinition {
  id: CookieCategoryId;
  label: string;
  description: string;
  details: readonly string[];
  required: boolean;
}

export interface CookieCategoryPreferences {
  necessary: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

export interface ConsentRecord {
  version: string;
  timestamp: string;
  action: ConsentAction;
  categories: CookieCategoryPreferences;
}

export const RENGIV_COOKIE_CATEGORIES: readonly CookieCategoryDefinition[] = [
  {
    id: "necessary",
    label: "Necessary",
    description:
      "Authentication, security, essential marketplace functionality, and remembering your cookie preferences. Always enabled.",
    details: [
      "Authentication and login sessions",
      "Security and fraud prevention",
      "Essential application functionality",
      "Remembering cookie consent",
    ],
    required: true,
  },
  {
    id: "functional",
    label: "Functional",
    description:
      "Remembering your preferences, interface customizations, and relevant location or language choices.",
    details: [
      "Remembering user preferences",
      "Interface customizations",
      "Relevant location and language preferences",
    ],
    required: false,
  },
  {
    id: "analytics",
    label: "Analytics",
    description:
      "Understanding marketplace usage, measuring page views and feature interactions, and improving performance.",
    details: [
      "Understanding marketplace usage",
      "Measuring page views and feature interactions",
      "Improving Rengiv's performance",
    ],
    required: false,
  },
  {
    id: "marketing",
    label: "Marketing",
    description:
      "Campaign attribution, advertising measurement, and personalized marketing where applicable.",
    details: [
      "Campaign attribution",
      "Advertising measurement",
      "Personalized marketing, where applicable",
    ],
    required: false,
  },
] as const;

const OPTIONAL_COOKIE_PATTERNS: Record<Exclude<CookieCategoryId, "necessary">, readonly RegExp[]> = {
  functional: [/^rengiv_pref_/i, /^rengiv_locale$/i, /^rengiv_region$/i],
  analytics: [/^_ga($|_)/i, /^_gid$/i, /^_gat/i, /^_hj/i, /^mp_/i, /^ph_/i, /^rengiv_analytics_/i],
  marketing: [/^_fbp$/i, /^_fbc$/i, /^_gcl_/i, /^_uet/i, /^_tt/i, /^rengiv_mkt_/i, /^utm_/i],
};

export function createDefaultPreferences(): CookieCategoryPreferences {
  return {
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
  };
}

export function createAcceptAllPreferences(): CookieCategoryPreferences {
  return {
    necessary: true,
    functional: true,
    analytics: true,
    marketing: true,
  };
}

export function createRejectAllPreferences(): CookieCategoryPreferences {
  return {
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
  };
}

export function normalizePreferences(
  input?: Partial<Record<CookieCategoryId, boolean>> | null
): CookieCategoryPreferences {
  return {
    necessary: true,
    functional: Boolean(input?.functional),
    analytics: Boolean(input?.analytics),
    marketing: Boolean(input?.marketing),
  };
}

export function createConsentRecord(
  action: ConsentAction,
  preferences: Partial<Record<CookieCategoryId, boolean>>,
  nowIso: string = new Date().toISOString(),
  version: string = COOKIE_POLICY_VERSION
): ConsentRecord {
  const categories =
    action === "accept_all"
      ? createAcceptAllPreferences()
      : action === "reject_all"
        ? createRejectAllPreferences()
        : normalizePreferences(preferences);

  return {
    version,
    timestamp: nowIso,
    action,
    categories,
  };
}

export function serializeConsent(record: ConsentRecord): string {
  return JSON.stringify(record);
}

export function parseStoredConsent(
  raw: string | null | undefined,
  expectedVersion: string = COOKIE_POLICY_VERSION
): ConsentRecord | null {
  if (!raw || typeof raw !== "string") return null;

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;

    const record = parsed as Record<string, unknown>;
    if (record.version !== expectedVersion) return null;
    if (typeof record.timestamp !== "string" || Number.isNaN(Date.parse(record.timestamp))) {
      return null;
    }

    const action = record.action;
    if (action !== "accept_all" && action !== "reject_all" && action !== "custom") {
      return null;
    }

    const cats = record.categories;
    if (!cats || typeof cats !== "object") return null;
    const catMap = cats as Record<string, unknown>;

    if (
      typeof catMap.functional !== "boolean" ||
      typeof catMap.analytics !== "boolean" ||
      typeof catMap.marketing !== "boolean"
    ) {
      return null;
    }

    return {
      version: expectedVersion,
      timestamp: record.timestamp,
      action,
      categories: {
        necessary: true,
        functional: catMap.functional,
        analytics: catMap.analytics,
        marketing: catMap.marketing,
      },
    };
  } catch {
    return null;
  }
}

export function hasConsentForCategory(
  record: ConsentRecord | null | undefined,
  category: CookieCategoryId
): boolean {
  if (category === "necessary") return true;
  if (!record) return false;
  return Boolean(record.categories[category]);
}

export function getAcceptedCategoryIds(record: ConsentRecord | null | undefined): CookieCategoryId[] {
  if (!record) return ["necessary"];
  const accepted: CookieCategoryId[] = ["necessary"];
  if (record.categories.functional) accepted.push("functional");
  if (record.categories.analytics) accepted.push("analytics");
  if (record.categories.marketing) accepted.push("marketing");
  return accepted;
}

export function getRevokedCategories(
  previous: ConsentRecord | null | undefined,
  next: ConsentRecord | null | undefined
): Exclude<CookieCategoryId, "necessary">[] {
  const optional: Exclude<CookieCategoryId, "necessary">[] = [
    "functional",
    "analytics",
    "marketing",
  ];
  return optional.filter((cat) => {
    const wasAllowed = hasConsentForCategory(previous, cat);
    const isNowAllowed = hasConsentForCategory(next, cat);
    return wasAllowed && !isNowAllowed;
  });
}

export function getOptionalCookiesToClear(
  next: ConsentRecord | null | undefined,
  existingCookieNames: readonly string[]
): string[] {
  const optional: Exclude<CookieCategoryId, "necessary">[] = [
    "functional",
    "analytics",
    "marketing",
  ];
  const disallowed = optional.filter((cat) => !hasConsentForCategory(next, cat));
  if (disallowed.length === 0) return [];

  const toClear = new Set<string>();
  for (const name of existingCookieNames) {
    const trimmed = name.trim();
    if (!trimmed) continue;
    for (const cat of disallowed) {
      if (OPTIONAL_COOKIE_PATTERNS[cat].some((rx) => rx.test(trimmed))) {
        toClear.add(trimmed);
        break;
      }
    }
  }
  return Array.from(toClear);
}

export function safeReadStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeWriteStorage(key: string, value: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveStorage(key: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
