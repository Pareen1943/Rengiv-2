import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  DEFAULT_USER_ROLES,
  deriveDisplayName,
  hashPassword,
  normalizeEmail,
  type PublicUser,
  type StoredUserRecord,
} from "./auth-core.ts";

interface AuthDatabaseSchema {
  version: number;
  users: StoredUserRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "rengiv-auth.json");

function ensureDbFile(): AuthDatabaseSchema {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  if (!fs.existsSync(DB_FILE)) {
    const initial: AuthDatabaseSchema = { version: 1, users: [] };
    writeDbAtomic(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<AuthDatabaseSchema>;
    if (!parsed || !Array.isArray(parsed.users)) {
      return { version: 1, users: [] };
    }
    return { version: 1, users: parsed.users };
  } catch {
    return { version: 1, users: [] };
  }
}

function writeDbAtomic(db: AuthDatabaseSchema): void {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), { encoding: "utf8", mode: 0o600 });
  fs.renameSync(tmpFile, DB_FILE);
}

export class AuthStore {
  private writeQueue: Promise<unknown> = Promise.resolve();

  private withLock<T>(task: () => Promise<T>): Promise<T> {
    const next = this.writeQueue.then(task, task);
    this.writeQueue = next.catch(() => undefined);
    return next;
  }

  public findByEmail(email: string): StoredUserRecord | null {
    const normalized = normalizeEmail(email);
    const db = ensureDbFile();
    return db.users.find((u) => u.email === normalized) ?? null;
  }

  public findById(id: string): StoredUserRecord | null {
    const db = ensureDbFile();
    return db.users.find((u) => u.id === id) ?? null;
  }

  public createUser(input: {
    email: string;
    password: string;
    displayName?: string;
    marketingOptIn?: boolean;
    termsVersion?: string;
    privacyVersion?: string;
  }): Promise<StoredUserRecord> {
    return this.withLock(async () => {
      const normalized = normalizeEmail(input.email);
      const db = ensureDbFile();
      if (db.users.some((u) => u.email === normalized)) {
        const err = new Error("An account with this email already exists.");
        (err as { code?: string }).code = "DUPLICATE_EMAIL";
        throw err;
      }

      const passwordHash = await hashPassword(input.password);
      const nowIso = new Date().toISOString();
      const record: StoredUserRecord = {
        id: `usr_${crypto.randomUUID()}`,
        email: normalized,
        displayName: deriveDisplayName(normalized, input.displayName),
        roles: [...DEFAULT_USER_ROLES],
        createdAt: nowIso,
        passwordHash,
        termsAcceptedAt: nowIso,
        termsVersion: input.termsVersion ?? "2026-12-01",
        privacyVersion: input.privacyVersion ?? "2026-12-01",
        marketingOptIn: Boolean(input.marketingOptIn),
      };

      db.users.push(record);
      writeDbAtomic(db);
      return record;
    });
  }

  public getUserCount(): number {
    return ensureDbFile().users.length;
  }

  public sanitize(record: StoredUserRecord): PublicUser {
    return {
      id: record.id,
      email: record.email,
      displayName: record.displayName,
      roles: [...record.roles],
      createdAt: record.createdAt,
    };
  }
}

export const authStore = new AuthStore();
