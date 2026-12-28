import crypto from "node:crypto";

export type RengivRole =
  | "user"
  | "buyer"
  | "seller"
  | "renter"
  | "property_owner"
  | "transporter"
  | "auction_participant";

export const DEFAULT_USER_ROLES: RengivRole[] = [
  "user",
  "buyer",
  "seller",
  "renter",
  "property_owner",
  "transporter",
  "auction_participant",
];

export interface PublicUser {
  id: string;
  email: string;
  displayName: string;
  roles: RengivRole[];
  createdAt: string;
}

export interface StoredUserRecord extends PublicUser {
  passwordHash: string;
  termsAcceptedAt: string;
  termsVersion: string;
  privacyVersion: string;
  marketingOptIn: boolean;
}

export interface SessionPayload {
  sub: string;
  email: string;
  roles: RengivRole[];
  iat: number;
  exp: number;
}

const SCRYPT_KEY_LENGTH = 64;
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidAuthEmail(raw: string): boolean {
  const email = normalizeEmail(raw);
  if (!email || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function validateSignupPassword(password: string): string | null {
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (password.length > 128) {
    return "Password must be 128 characters or fewer.";
  }
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumberOrSymbol = /[^A-Za-z\s]/.test(password);
  if (!hasLetter || !hasNumberOrSymbol) {
    return "Password must include letters and at least one number or symbol.";
  }
  return null;
}

export function deriveDisplayName(email: string, provided?: string): string {
  if (typeof provided === "string") {
    const cleaned = provided.trim().replace(/\s+/g, " ").slice(0, 80);
    if (cleaned.length >= 2) return cleaned;
  }
  const local = normalizeEmail(email).split("@")[0] ?? "Member";
  const words = local
    .replace(/[._-]+/g, " ")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3);
  if (!words.length) return "Rengiv Member";
  return words.map((w) => w[0].toUpperCase() + w.slice(1)).join(" ").slice(0, 60);
}

export function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString("hex");
    crypto.scrypt(password, salt, SCRYPT_KEY_LENGTH, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString("hex")}`);
    });
  });
}

export function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof password !== "string" || typeof storedHash !== "string") {
      resolve(false);
      return;
    }
    const parts = storedHash.split(":");
    if (parts.length !== 2) {
      resolve(false);
      return;
    }
    const [salt, keyHex] = parts;
    if (!salt || !keyHex || keyHex.length !== SCRYPT_KEY_LENGTH * 2) {
      resolve(false);
      return;
    }
    const expected = Buffer.from(keyHex, "hex");
    crypto.scrypt(password, salt, SCRYPT_KEY_LENGTH, (err, derivedKey) => {
      if (err) return resolve(false);
      if (expected.length !== derivedKey.length) return resolve(false);
      resolve(crypto.timingSafeEqual(expected, derivedKey));
    });
  });
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input).toString("base64url");
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

export function signSessionToken(
  user: Pick<PublicUser, "id" | "email" | "roles">,
  secret: string,
  nowMs: number = Date.now(),
  ttlSeconds: number = SESSION_TTL_SECONDS
): string {
  const iat = Math.floor(nowMs / 1000);
  const payload: SessionPayload = {
    sub: user.id,
    email: user.email,
    roles: user.roles,
    iat,
    exp: iat + ttlSeconds,
  };
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const data = `${header}.${body}`;
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined | null,
  secret: string,
  nowMs: number = Date.now()
): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  if (!header || !body || !sig) return null;

  const data = `${header}.${body}`;
  const expectedSig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(body)) as Partial<SessionPayload>;
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      !Array.isArray(payload.roles) ||
      typeof payload.iat !== "number" ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }
    const nowSec = Math.floor(nowMs / 1000);
    if (payload.exp <= nowSec) return null;
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

export function toPublicUser(record: StoredUserRecord): PublicUser {
  return {
    id: record.id,
    email: record.email,
    displayName: record.displayName,
    roles: [...record.roles],
    createdAt: record.createdAt,
  };
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(rawVal);
    } catch {
      out[key] = rawVal;
    }
  }
  return out;
}

/**
 * Verifies same-origin intent for cookie-authenticated mutations to defend
 * against CSRF while supporting reverse proxies (X-Forwarded-Host).
 */
export function isTrustedMutationOrigin(params: {
  origin?: string;
  host?: string;
  forwardedHost?: string;
  customHeader?: string;
}): boolean {
  if (params.customHeader === "Rengiv-Auth") {
    if (!params.origin) return true;
  }
  const expectedHost = (params.forwardedHost || params.host || "").split(",")[0].trim().toLowerCase();
  if (!params.origin) {
    return params.customHeader === "Rengiv-Auth";
  }
  try {
    const parsed = new URL(params.origin);
    return parsed.host.toLowerCase() === expectedHost;
  } catch {
    return false;
  }
}
