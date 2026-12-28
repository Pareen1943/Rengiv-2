import { COOKIE_POLICY_VERSION } from "./cookieConsentLogic";

export const TERMS_VERSION = "2026-12-01";
export const PRIVACY_POLICY_VERSION = "2026-12-01";
export const LEGAL_ACCEPTANCE_STORAGE_KEY = "rengiv-legal-acceptances";

export const PRIVACY_PATH = "/privacy";
export const TERMS_PATH = "/terms";
export const COOKIE_POLICY_PATH = "/cookies";
export const CONTACT_PATH = "/contact";
export const REGISTER_PATH = "/register";

export type AppPageRoute =
  | "home"
  | "elite-club"
  | "privacy"
  | "terms"
  | "cookies"
  | "contact"
  | "register";

export interface RegistrationInput {
  fullName: string;
  email: string;
  password: string;
  acceptedTermsAndPrivacy: boolean;
  marketingOptIn: boolean;
}

export interface RegistrationValidationResult {
  valid: boolean;
  errors: Partial<Record<"fullName" | "email" | "password" | "acceptedTermsAndPrivacy", string>>;
}

export interface LegalAcceptanceRecord {
  email: string;
  fullName: string;
  acceptedAt: string;
  termsVersion: string;
  privacyVersion: string;
  cookiePolicyVersion: string;
  marketingOptIn: boolean;
}

export function resolveAppRoute(pathname: string, hash: string = ""): AppPageRoute {
  const normalizedPath = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const normalizedHash = hash.replace(/^#/, "").replace(/\/+$/, "").toLowerCase();

  if (normalizedPath === "/elite-club" || normalizedHash === "elite-club" || normalizedHash === "/elite-club") {
    return "elite-club";
  }
  if (normalizedPath === PRIVACY_PATH || normalizedHash === "privacy" || normalizedHash === "/privacy") {
    return "privacy";
  }
  if (normalizedPath === TERMS_PATH || normalizedHash === "terms" || normalizedHash === "/terms") {
    return "terms";
  }
  if (normalizedPath === COOKIE_POLICY_PATH || normalizedHash === "cookies" || normalizedHash === "/cookies") {
    return "cookies";
  }
  if (normalizedPath === CONTACT_PATH || normalizedHash === "contact" || normalizedHash === "/contact") {
    return "contact";
  }
  if (normalizedPath === REGISTER_PATH || normalizedHash === "register" || normalizedHash === "/register") {
    return "register";
  }
  return "home";
}

export function getRoutePath(route: AppPageRoute): string {
  switch (route) {
    case "elite-club":
      return "/elite-club";
    case "privacy":
      return PRIVACY_PATH;
    case "terms":
      return TERMS_PATH;
    case "cookies":
      return COOKIE_POLICY_PATH;
    case "contact":
      return CONTACT_PATH;
    case "register":
      return REGISTER_PATH;
    default:
      return "/";
  }
}

export function validateRegistrationForm(input: RegistrationInput): RegistrationValidationResult {
  const errors: RegistrationValidationResult["errors"] = {};
  const trimmedName = input.fullName.trim();
  const trimmedEmail = input.email.trim();

  if (trimmedName.length < 2) {
    errors.fullName = "Please enter your full name.";
  }

  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!input.password || input.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  if (!input.acceptedTermsAndPrivacy) {
    errors.acceptedTermsAndPrivacy =
      "You must accept the Terms & Conditions and Privacy Policy to create an account.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createLegalAcceptanceRecord(
  input: RegistrationInput,
  nowIso: string = new Date().toISOString()
): LegalAcceptanceRecord {
  return {
    email: input.email.trim().toLowerCase(),
    fullName: input.fullName.trim(),
    acceptedAt: nowIso,
    termsVersion: TERMS_VERSION,
    privacyVersion: PRIVACY_POLICY_VERSION,
    cookiePolicyVersion: COOKIE_POLICY_VERSION,
    marketingOptIn: Boolean(input.marketingOptIn),
  };
}

export function parseStoredLegalAcceptances(raw: string | null | undefined): LegalAcceptanceRecord[] {
  if (!raw || typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is LegalAcceptanceRecord => {
      if (!item || typeof item !== "object") return false;
      const rec = item as Record<string, unknown>;
      return (
        typeof rec.email === "string" &&
        typeof rec.fullName === "string" &&
        typeof rec.acceptedAt === "string" &&
        typeof rec.termsVersion === "string" &&
        typeof rec.privacyVersion === "string" &&
        typeof rec.marketingOptIn === "boolean"
      );
    });
  } catch {
    return [];
  }
}

export function validateContactForm(input: {
  name: string;
  email: string;
  message: string;
}): { valid: boolean; errors: Partial<Record<"name" | "email" | "message", string>> } {
  const errors: Partial<Record<"name" | "email" | "message", string>> = {};
  if (input.name.trim().length < 2) {
    errors.name = "Please enter your name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (input.message.trim().length < 10) {
    errors.message = "Please enter a message of at least 10 characters.";
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
