import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express, { type NextFunction, type Request, type Response } from "express";
import {
  isTrustedMutationOrigin,
  isValidAuthEmail,
  normalizeEmail,
  parseCookies,
  signSessionToken,
  toPublicUser,
  validateSignupPassword,
  verifyPassword,
  verifySessionToken,
  type PublicUser,
  type RengivRole,
  type SessionPayload,
} from "./server/auth-core.ts";
import { authStore } from "./server/auth-store.ts";

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";
const SESSION_COOKIE_NAME = "rengiv_session";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

// Session signing key from environment, with a CSPRNG in-memory fallback for preview.
const SESSION_SECRET =
  process.env.AUTH_SESSION_SECRET && process.env.AUTH_SESSION_SECRET.length >= 16
    ? process.env.AUTH_SESSION_SECRET
    : crypto.randomBytes(32).toString("hex");

interface AuthedRequest extends Request {
  authSession?: SessionPayload;
  authUser?: PublicUser;
}

// Lightweight sliding-window rate limiter for auth endpoints.
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 40;

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

function getClientKey(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "local";
}

function extractSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim() || null;
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] ?? null;
}

function setSessionCookie(res: Response, token: string): void {
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${SESSION_TTL_SECONDS}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function requireTrustedOrigin(req: Request, res: Response, next: NextFunction): void {
  const ok = isTrustedMutationOrigin({
    origin: typeof req.headers.origin === "string" ? req.headers.origin : undefined,
    host: typeof req.headers.host === "string" ? req.headers.host : undefined,
    forwardedHost:
      typeof req.headers["x-forwarded-host"] === "string"
        ? req.headers["x-forwarded-host"]
        : undefined,
    customHeader:
      typeof req.headers["x-requested-with"] === "string"
        ? req.headers["x-requested-with"]
        : undefined,
  });
  if (!ok) {
    res.status(403).json({ error: "Request origin could not be verified." });
    return;
  }
  next();
}

function requireAuth(allowedRoles?: RengivRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    const token = extractSessionToken(req);
    const payload = verifySessionToken(token, SESSION_SECRET);
    if (!payload) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }
    const stored = authStore.findById(payload.sub);
    if (!stored) {
      clearSessionCookie(res);
      res.status(401).json({ error: "Session is no longer valid." });
      return;
    }
    if (allowedRoles && allowedRoles.length > 0) {
      const hasRole = allowedRoles.some((r) => stored.roles.includes(r));
      if (!hasRole) {
        res.status(403).json({ error: "Insufficient permissions for this action." });
        return;
      }
    }
    req.authSession = payload;
    req.authUser = toPublicUser(stored);
    next();
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(express.json({ limit: "32kb" }));

  // Ensure auth responses are never cached by intermediaries.
  app.use("/api/auth", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/auth/session", (req: AuthedRequest, res: Response) => {
    const token = extractSessionToken(req);
    const payload = verifySessionToken(token, SESSION_SECRET);
    if (!payload) {
      res.json({ authenticated: false, user: null });
      return;
    }
    const stored = authStore.findById(payload.sub);
    if (!stored) {
      clearSessionCookie(res);
      res.json({ authenticated: false, user: null });
      return;
    }
    res.json({
      authenticated: true,
      user: toPublicUser(stored),
    });
  });

  app.post("/api/auth/signup", requireTrustedOrigin, async (req: Request, res: Response) => {
    const clientKey = `signup:${getClientKey(req)}`;
    if (!checkRateLimit(clientKey)) {
      res.status(429).json({ error: "Too many attempts. Please wait a few minutes and try again." });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawEmail = typeof body.email === "string" ? body.email : "";
    const rawPassword = typeof body.password === "string" ? body.password : "";
    const displayName = typeof body.displayName === "string" ? body.displayName : undefined;
    const marketingOptIn = Boolean(body.marketingOptIn);
    const termsVersion = typeof body.termsVersion === "string" ? body.termsVersion.slice(0, 32) : undefined;
    const privacyVersion =
      typeof body.privacyVersion === "string" ? body.privacyVersion.slice(0, 32) : undefined;

    if (!isValidAuthEmail(rawEmail)) {
      res.status(400).json({ error: "Please enter a valid email address." });
      return;
    }

    const passwordError = validateSignupPassword(rawPassword);
    if (passwordError) {
      res.status(400).json({ error: passwordError });
      return;
    }

    try {
      const record = await authStore.createUser({
        email: rawEmail,
        password: rawPassword,
        displayName,
        marketingOptIn,
        termsVersion,
        privacyVersion,
      });
      const publicUser = toPublicUser(record);
      const token = signSessionToken(publicUser, SESSION_SECRET, Date.now(), SESSION_TTL_SECONDS);
      setSessionCookie(res, token);
      res.status(201).json({
        authenticated: true,
        user: publicUser,
      });
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === "DUPLICATE_EMAIL") {
        res.status(409).json({
          error: "An account with this email already exists. Log in instead.",
        });
        return;
      }
      res.status(500).json({ error: "Could not create your account right now. Please try again." });
    }
  });

  app.post("/api/auth/login", requireTrustedOrigin, async (req: Request, res: Response) => {
    const clientKey = `login:${getClientKey(req)}`;
    if (!checkRateLimit(clientKey)) {
      res.status(429).json({ error: "Too many login attempts. Please wait a few minutes and try again." });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawEmail = typeof body.email === "string" ? body.email : "";
    const rawPassword = typeof body.password === "string" ? body.password : "";

    if (!isValidAuthEmail(rawEmail) || !rawPassword) {
      res.status(400).json({ error: "Enter both a valid email address and your password." });
      return;
    }

    const record = authStore.findByEmail(normalizeEmail(rawEmail));
    const passwordMatches = record ? await verifyPassword(rawPassword, record.passwordHash) : false;

    if (!record || !passwordMatches) {
      res.status(401).json({ error: "Incorrect email or password." });
      return;
    }

    const publicUser = toPublicUser(record);
    const token = signSessionToken(publicUser, SESSION_SECRET, Date.now(), SESSION_TTL_SECONDS);
    setSessionCookie(res, token);
    res.json({
      authenticated: true,
      user: publicUser,
    });
  });

  app.post("/api/auth/logout", requireTrustedOrigin, (_req: Request, res: Response) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // Protected action verification endpoint used to confirm server-side authorization.
  app.post(
    "/api/auth/authorize-action",
    requireTrustedOrigin,
    requireAuth(["user"]),
    (req: AuthedRequest, res: Response) => {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const action = typeof body.action === "string" ? body.action.slice(0, 64) : "general";
      res.json({
        authorized: true,
        action,
        userId: req.authUser?.id,
      });
    }
  );

  // Unknown API routes return clean JSON 404 instead of HTML.
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API route not found." });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get(/^(?!\/api).*/, (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Rengiv server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Rengiv server:", err);
  process.exit(1);
});
