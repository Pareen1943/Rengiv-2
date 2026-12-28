import {
  getOptionalCookiesToClear,
  hasConsentForCategory,
  type ConsentRecord,
  type CookieCategoryId,
} from "./cookieConsentLogic";

export interface ManagedConsentScript {
  id: string;
  category: CookieCategoryId;
  src?: string;
  attributes?: Record<string, string>;
  onAllow?: () => void;
  onRevoke?: () => void;
}

declare global {
  interface Window {
    __rengivConsent?: {
      record: ConsentRecord | null;
      allowed: Record<CookieCategoryId, boolean>;
      loadedScriptIds: string[];
    };
  }
}

const registeredScripts = new Map<string, ManagedConsentScript>();
const activeScriptIds = new Set<string>();

function readCookieNames(): string[] {
  if (typeof document === "undefined" || !document.cookie) return [];
  return document.cookie
    .split(";")
    .map((entry) => entry.split("=")[0]?.trim() ?? "")
    .filter(Boolean);
}

function expireCookie(name: string) {
  if (typeof document === "undefined") return;
  const expired = "Thu, 01 Jan 1970 00:00:00 GMT";
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const paths = ["/"];
  if (typeof window !== "undefined") {
    const segments = window.location.pathname.split("/").filter(Boolean);
    let current = "";
    for (const seg of segments) {
      current += `/${seg}`;
      paths.push(current);
    }
  }

  for (const path of paths) {
    document.cookie = `${name}=; expires=${expired}; Max-Age=0; path=${path}`;
    if (host && host.includes(".")) {
      document.cookie = `${name}=; expires=${expired}; Max-Age=0; path=${path}; domain=${host}`;
      document.cookie = `${name}=; expires=${expired}; Max-Age=0; path=${path}; domain=.${host}`;
    }
  }
}

function mountScriptTag(spec: ManagedConsentScript) {
  if (!spec.src || typeof document === "undefined") return;
  const existing = document.querySelector(`script[data-rengiv-consent-id="${spec.id}"]`);
  if (existing) return;

  const script = document.createElement("script");
  script.src = spec.src;
  script.async = true;
  script.dataset.rengivConsentId = spec.id;
  script.dataset.rengivConsentCategory = spec.category;
  if (spec.attributes) {
    for (const [key, value] of Object.entries(spec.attributes)) {
      script.setAttribute(key, value);
    }
  }
  document.head.appendChild(script);
}

function unmountScriptTag(id: string) {
  if (typeof document === "undefined") return;
  const existing = document.querySelector(`script[data-rengiv-consent-id="${id}"]`);
  if (existing?.parentNode) {
    existing.parentNode.removeChild(existing);
  }
}

export function registerConsentScript(
  spec: ManagedConsentScript,
  currentConsent: ConsentRecord | null
): () => void {
  registeredScripts.set(spec.id, spec);
  applyScriptState(spec, currentConsent);

  return () => {
    registeredScripts.delete(spec.id);
    if (activeScriptIds.has(spec.id)) {
      activeScriptIds.delete(spec.id);
      unmountScriptTag(spec.id);
    }
  };
}

function applyScriptState(spec: ManagedConsentScript, record: ConsentRecord | null) {
  const allowed = hasConsentForCategory(record, spec.category);
  const isActive = activeScriptIds.has(spec.id);

  if (allowed && !isActive) {
    activeScriptIds.add(spec.id);
    mountScriptTag(spec);
    spec.onAllow?.();
  } else if (!allowed && isActive) {
    activeScriptIds.delete(spec.id);
    unmountScriptTag(spec.id);
    spec.onRevoke?.();
  }
}

/**
 * Enforces runtime consent gating across registered optional scripts,
 * removes disallowed optional cookies when consent is rejected/withdrawn,
 * and broadcasts the active permission snapshot to window listeners.
 */
export function syncConsentPermissions(record: ConsentRecord | null): string[] {
  for (const spec of registeredScripts.values()) {
    applyScriptState(spec, record);
  }

  const cookieNamesToClear = getOptionalCookiesToClear(record, readCookieNames());
  for (const name of cookieNamesToClear) {
    expireCookie(name);
  }

  const allowed: Record<CookieCategoryId, boolean> = {
    necessary: true,
    functional: hasConsentForCategory(record, "functional"),
    analytics: hasConsentForCategory(record, "analytics"),
    marketing: hasConsentForCategory(record, "marketing"),
  };

  if (typeof window !== "undefined") {
    window.__rengivConsent = {
      record,
      allowed,
      loadedScriptIds: Array.from(activeScriptIds),
    };
    window.dispatchEvent(
      new CustomEvent("rengiv:consent-change", {
        detail: {
          record,
          allowed,
          clearedCookies: cookieNamesToClear,
        },
      })
    );
  }

  return cookieNamesToClear;
}

export function clearRegisteredScriptsForTest() {
  registeredScripts.clear();
  activeScriptIds.clear();
}
