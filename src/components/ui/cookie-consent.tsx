"use client";

import * as React from "react";
import { Cookie, ChevronLeft, Lock, ShieldCheck, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "./button";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "./field";
import { Switch } from "./switch";
import {
  COOKIE_CONSENT_STORAGE_KEY,
  COOKIE_POLICY_VERSION,
  RENGIV_COOKIE_CATEGORIES,
  createAcceptAllPreferences,
  createConsentRecord,
  createDefaultPreferences,
  createRejectAllPreferences,
  hasConsentForCategory,
  normalizePreferences,
  parseStoredConsent,
  safeReadStorage,
  safeWriteStorage,
  serializeConsent,
  type ConsentAction,
  type ConsentRecord,
  type CookieCategoryDefinition,
  type CookieCategoryId,
  type CookieCategoryPreferences,
} from "../../utils/cookieConsentLogic";
import { syncConsentPermissions } from "../../utils/consentScriptLoader";

/**
 * Hirael Cookie Consent — adapted from Mohammad Shehadeh (MIT License)
 * Reference: https://21st.dev/@mohammadshehadeh/components/cookie-consent
 * Extended with production versioning, timestamps, cross-tab sync, withdrawal,
 * safe storage fallback, and runtime consent-aware script gating for Rengiv.
 */

export interface CookieConsentContextValue {
  /** Persisted consent record, or null if the visitor has not decided yet. */
  consent: ConsentRecord | null;
  /** Whether the visitor has already saved a valid decision for the current policy version. */
  hasDecision: boolean;
  /** Whether the consent dialog is currently visible. */
  isOpen: boolean;
  /** Whether the Manage categories panel is currently expanded. */
  isManaging: boolean;
  /** Editable draft preferences shown in the Manage panel. */
  draftPreferences: CookieCategoryPreferences;
  /** Active storage key used for persistence. */
  storageKey: string;
  /** Active consent policy version. */
  policyVersion: string;
  /** Configured categories. */
  categories: readonly CookieCategoryDefinition[];
  /** Check whether a specific category is currently allowed. */
  isCategoryAllowed: (category: CookieCategoryId) => boolean;
  /** Persist acceptance of all categories. */
  acceptAll: () => void;
  /** Persist rejection of all optional categories (necessary stays enabled). */
  rejectAll: () => void;
  /** Save custom draft preferences. */
  savePreferences: (custom?: Partial<Record<CookieCategoryId, boolean>>) => void;
  /** Update one optional category in the Manage draft. */
  setDraftCategory: (category: Exclude<CookieCategoryId, "necessary">, enabled: boolean) => void;
  /** Open the Manage view directly. */
  openManage: () => void;
  /** Return from Manage view back to the compact summary view. */
  closeManage: () => void;
  /** Reopen the consent component from anywhere (e.g. Footer "Cookie Settings"). */
  openSettings: () => void;
  /** Close the consent component (only dismissible when a decision already exists). */
  closeBanner: () => void;
}

const CookieConsentContext = React.createContext<CookieConsentContextValue | null>(null);

export function useCookieConsent(): CookieConsentContextValue {
  const ctx = React.useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error("useCookieConsent must be used within a <CookieConsentProvider />.");
  }
  return ctx;
}

export interface CookieConsentProviderProps {
  children: React.ReactNode;
  storageKey?: string;
  policyVersion?: string;
  categories?: readonly CookieCategoryDefinition[];
  onConsentChange?: (record: ConsentRecord) => void;
}

export function CookieConsentProvider({
  children,
  storageKey = COOKIE_CONSENT_STORAGE_KEY,
  policyVersion = COOKIE_POLICY_VERSION,
  categories = RENGIV_COOKIE_CATEGORIES,
  onConsentChange,
}: CookieConsentProviderProps) {
  const [consent, setConsent] = React.useState<ConsentRecord | null>(() => {
    if (typeof window === "undefined") return null;
    return parseStoredConsent(safeReadStorage(storageKey), policyVersion);
  });

  const [isOpen, setIsOpen] = React.useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return parseStoredConsent(safeReadStorage(storageKey), policyVersion) === null;
  });

  const [isManaging, setIsManaging] = React.useState(false);
  const [draftPreferences, setDraftPreferences] = React.useState<CookieCategoryPreferences>(() =>
    consent ? normalizePreferences(consent.categories) : createDefaultPreferences()
  );

  // Enforce runtime consent gating whenever consent state initializes or changes.
  React.useEffect(() => {
    syncConsentPermissions(consent);
  }, [consent]);

  // Cross-tab synchronization when consent changes in another browser tab.
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      const synced = parseStoredConsent(event.newValue, policyVersion);
      setConsent(synced);
      if (synced) {
        setDraftPreferences(normalizePreferences(synced.categories));
        setIsOpen(false);
        setIsManaging(false);
      } else {
        setDraftPreferences(createDefaultPreferences());
        setIsOpen(true);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [storageKey, policyVersion]);

  const commitDecision = React.useCallback(
    (action: ConsentAction, preferences: Partial<Record<CookieCategoryId, boolean>>) => {
      const record = createConsentRecord(
        action,
        preferences,
        new Date().toISOString(),
        policyVersion
      );
      setConsent(record);
      setDraftPreferences(normalizePreferences(record.categories));
      setIsOpen(false);
      setIsManaging(false);
      safeWriteStorage(storageKey, serializeConsent(record));
      syncConsentPermissions(record);
      onConsentChange?.(record);
    },
    [onConsentChange, policyVersion, storageKey]
  );

  const acceptAll = React.useCallback(() => {
    commitDecision("accept_all", createAcceptAllPreferences());
  }, [commitDecision]);

  const rejectAll = React.useCallback(() => {
    commitDecision("reject_all", createRejectAllPreferences());
  }, [commitDecision]);

  const savePreferences = React.useCallback(
    (custom?: Partial<Record<CookieCategoryId, boolean>>) => {
      commitDecision("custom", custom ?? draftPreferences);
    },
    [commitDecision, draftPreferences]
  );

  const setDraftCategory = React.useCallback(
    (category: Exclude<CookieCategoryId, "necessary">, enabled: boolean) => {
      setDraftPreferences((prev) => ({
        ...prev,
        necessary: true,
        [category]: enabled,
      }));
    },
    []
  );

  const openManage = React.useCallback(() => {
    setDraftPreferences(
      consent ? normalizePreferences(consent.categories) : createDefaultPreferences()
    );
    setIsOpen(true);
    setIsManaging(true);
  }, [consent]);

  const closeManage = React.useCallback(() => {
    setIsManaging(false);
  }, []);

  const openSettings = React.useCallback(() => {
    setDraftPreferences(
      consent ? normalizePreferences(consent.categories) : createDefaultPreferences()
    );
    setIsOpen(true);
    setIsManaging(true);
  }, [consent]);

  const closeBanner = React.useCallback(() => {
    if (consent) {
      setIsOpen(false);
      setIsManaging(false);
    }
  }, [consent]);

  const isCategoryAllowed = React.useCallback(
    (category: CookieCategoryId) => hasConsentForCategory(consent, category),
    [consent]
  );

  const value = React.useMemo<CookieConsentContextValue>(
    () => ({
      consent,
      hasDecision: consent !== null,
      isOpen,
      isManaging,
      draftPreferences,
      storageKey,
      policyVersion,
      categories,
      isCategoryAllowed,
      acceptAll,
      rejectAll,
      savePreferences,
      setDraftCategory,
      openManage,
      closeManage,
      openSettings,
      closeBanner,
    }),
    [
      acceptAll,
      categories,
      closeBanner,
      closeManage,
      consent,
      draftPreferences,
      isCategoryAllowed,
      isManaging,
      isOpen,
      openManage,
      openSettings,
      policyVersion,
      rejectAll,
      savePreferences,
      setDraftCategory,
      storageKey,
    ]
  );

  return (
    <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>
  );
}

export interface CookieConsentProps {
  /** Positioning mode — use "fixed" in production. */
  position?: "fixed" | "absolute";
  title?: string;
  description?: string;
  privacyLinkLabel?: string;
  privacyHref?: string;
  onPrivacyClick?: () => void;
  className?: string;
}

export function CookieConsent({
  position = "fixed",
  title = "Your Privacy Matters",
  description = "Rengiv uses cookies to keep the marketplace running smoothly, remember your preferences, and understand how people use our platform. You can customize your choices at any time.",
  privacyLinkLabel = "Privacy Policy",
  privacyHref = "/privacy",
  onPrivacyClick,
  className,
}: CookieConsentProps) {
  const {
    consent,
    hasDecision,
    isOpen,
    isManaging,
    draftPreferences,
    categories,
    policyVersion,
    acceptAll,
    rejectAll,
    savePreferences,
    setDraftCategory,
    openManage,
    closeManage,
    closeBanner,
  } = useCookieConsent();

  const dialogRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!isOpen || !hasDecision) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeBanner();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeBanner, hasDecision, isOpen]);

  if (!isOpen) return null;

  const positionClass =
    position === "fixed"
      ? "fixed bottom-4 left-4 right-4 z-[60] sm:right-auto sm:bottom-5 sm:left-5"
      : "absolute bottom-4 left-4 right-4 z-40 sm:right-auto sm:bottom-5 sm:left-5";

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby="rengiv-cookie-consent-title"
      aria-describedby="rengiv-cookie-consent-description"
      data-testid="cookie-consent-banner"
      data-state={isManaging ? "managing" : "summary"}
      className={cn(
        positionClass,
        "w-auto sm:w-full",
        isManaging ? "sm:max-w-[420px]" : "sm:max-w-[388px]",
        "rounded-2xl border border-[#141413]/12 bg-white/95 text-[#141413] shadow-[0_24px_64px_-20px_rgba(20,20,19,0.28),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl transition-all duration-200 dark:border-white/[0.11] dark:bg-[#0d0d11]/95 dark:text-[#f3f0e8] dark:shadow-[0_28px_72px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.1)]",
        className
      )}
    >
      <div className="p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#141413]/10 bg-[#f6f4ef] text-[#1f5c45] dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-[#f2be72]"
            >
              {isManaging ? (
                <ShieldCheck className="h-4 w-4" />
              ) : (
                <Cookie className="h-4 w-4" />
              )}
            </span>
            <div>
              <h2
                id="rengiv-cookie-consent-title"
                className="text-[14.5px] font-semibold tracking-[-0.01em] text-[#141413] dark:text-[#faf7f0]"
              >
                {title}
              </h2>
              {isManaging && (
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6b665d] dark:text-[#868178]">
                  Policy v{policyVersion}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            {isManaging && !hasDecision && (
              <button
                type="button"
                onClick={closeManage}
                aria-label="Back to summary"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#5e5950] transition-colors hover:bg-[#141413]/[0.06] hover:text-[#141413] dark:text-[#9c968b] dark:hover:bg-white/[0.08] dark:hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {hasDecision && (
              <button
                type="button"
                onClick={closeBanner}
                aria-label="Close cookie settings"
                data-testid="cookie-consent-close"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#5e5950] transition-colors hover:bg-[#141413]/[0.06] hover:text-[#141413] dark:text-[#9c968b] dark:hover:bg-white/[0.08] dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Summary Copy */}
        <p
          id="rengiv-cookie-consent-description"
          className="mt-2.5 text-[12.5px] leading-[1.55] text-[#4b473f] dark:text-[#b2ada2]"
        >
          {description}{" "}
          <a
            href={privacyHref}
            onClick={(event) => {
              if (onPrivacyClick) {
                event.preventDefault();
                onPrivacyClick();
              }
            }}
            data-testid="cookie-privacy-link"
            className="font-medium text-[#1f5c45] underline underline-offset-3 transition-colors hover:text-[#141413] dark:text-[#f2be72] dark:hover:text-white"
          >
            {privacyLinkLabel}
          </a>
        </p>

        {/* Manage Categories Panel */}
        {isManaging && (
          <div
            data-testid="cookie-consent-manage-panel"
            className="mt-3.5 max-h-[46vh] overflow-y-auto pr-1"
          >
            <FieldGroup className="gap-2">
              {categories.map((category) => {
                const switchId = `rengiv-cookie-${category.id}`;
                const checked = category.required ? true : draftPreferences[category.id];
                return (
                  <div
                    key={category.id}
                    className="rounded-xl border border-[#141413]/8 bg-[#f6f4ef]/75 p-3 dark:border-white/[0.07] dark:bg-white/[0.03]"
                  >
                    <Field orientation="horizontal" className="items-start gap-3">
                      <FieldContent>
                        <FieldLabel htmlFor={switchId} className="text-[12.5px] font-semibold">
                          <span>{category.label}</span>
                          {category.required && (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#1f5c45] dark:text-[#f2be72]">
                              <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                              Always on
                            </span>
                          )}
                        </FieldLabel>
                        <FieldDescription className="text-[11.5px]">
                          {category.description}
                        </FieldDescription>
                      </FieldContent>
                      <Switch
                        id={switchId}
                        data-testid={`cookie-switch-${category.id}`}
                        checked={checked}
                        disabled={category.required}
                        aria-label={`${category.label} cookies`}
                        onCheckedChange={(nextChecked) => {
                          if (!category.required) {
                            setDraftCategory(
                              category.id as Exclude<CookieCategoryId, "necessary">,
                              nextChecked
                            );
                          }
                        }}
                        className="mt-0.5"
                      />
                    </Field>
                  </div>
                );
              })}
            </FieldGroup>

            {consent && (
              <p className="mt-2.5 font-mono text-[10px] text-[#6b665d] dark:text-[#868178]">
                Last saved:{" "}
                <time dateTime={consent.timestamp}>
                  {new Date(consent.timestamp).toLocaleString()}
                </time>
              </p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-4 flex flex-col gap-2">
          {isManaging ? (
            <>
              <Button
                type="button"
                data-testid="cookie-save-choices"
                onClick={() => savePreferences()}
                className="rg-liquid-glass-solid h-9 w-full rounded-full bg-[#141413] text-[12.5px] font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0b0b0e] dark:hover:bg-white"
              >
                Save choices
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  data-testid="cookie-reject-all"
                  onClick={rejectAll}
                  className="rg-liquid-glass h-8.5 rounded-full border border-[#141413]/12 bg-white/70 text-[12px] font-medium text-[#141413] hover:bg-white dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/[0.11]"
                >
                  Reject all
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  data-testid="cookie-accept-all"
                  onClick={acceptAll}
                  className="rg-liquid-glass h-8.5 rounded-full border border-[#141413]/12 bg-white/70 text-[12px] font-medium text-[#141413] hover:bg-white dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/[0.11]"
                >
                  Accept all
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  data-testid="cookie-accept-all"
                  onClick={acceptAll}
                  className="rg-liquid-glass-solid h-9 rounded-full bg-[#141413] text-[12.5px] font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0b0b0e] dark:hover:bg-white"
                >
                  Accept all
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  data-testid="cookie-reject-all"
                  onClick={rejectAll}
                  className="rg-liquid-glass h-9 rounded-full border border-[#141413]/12 bg-white/70 text-[12.5px] font-medium text-[#141413] hover:bg-white dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/[0.11]"
                >
                  Reject all
                </Button>
              </div>
              <Button
                type="button"
                variant="ghost"
                data-testid="cookie-manage"
                onClick={openManage}
                className="rg-liquid-glass h-8.5 w-full rounded-full border border-[#141413]/10 bg-transparent text-[12px] font-medium text-[#3f3c36] hover:bg-[#141413]/[0.04] hover:text-[#141413] dark:border-white/[0.1] dark:bg-white/[0.02] dark:text-[#c7c2b8] dark:hover:bg-white/[0.08] dark:hover:text-white"
              >
                Manage
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
