import test from "node:test";
import assert from "node:assert/strict";
import {
  COOKIE_POLICY_VERSION,
  RENGIV_COOKIE_CATEGORIES,
  createConsentRecord,
  createDefaultPreferences,
  getAcceptedCategoryIds,
  getOptionalCookiesToClear,
  getRevokedCategories,
  hasConsentForCategory,
  parseStoredConsent,
  serializeConsent,
} from "./cookieConsentLogic";
import {
  PRIVACY_POLICY_VERSION,
  TERMS_VERSION,
  createLegalAcceptanceRecord,
  parseStoredLegalAcceptances,
  resolveAppRoute,
  validateContactForm,
  validateRegistrationForm,
} from "./legalLogic";
import {
  clearRegisteredScriptsForTest,
  registerConsentScript,
  syncConsentPermissions,
} from "./consentScriptLoader";

test("configured cookie categories match required Rengiv structure", () => {
  assert.deepEqual(
    RENGIV_COOKIE_CATEGORIES.map((c) => c.id),
    ["necessary", "functional", "analytics", "marketing"]
  );
  assert.equal(RENGIV_COOKIE_CATEGORIES[0].required, true);
  assert.equal(RENGIV_COOKIE_CATEGORIES.slice(1).every((c) => !c.required), true);
});

test("first-time visitor defaults allow only necessary category", () => {
  const defaults = createDefaultPreferences();
  assert.deepEqual(defaults, {
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
  });
  assert.equal(hasConsentForCategory(null, "necessary"), true);
  assert.equal(hasConsentForCategory(null, "functional"), false);
  assert.equal(hasConsentForCategory(null, "analytics"), false);
  assert.equal(hasConsentForCategory(null, "marketing"), false);
});

test("accept all saves every category with version and timestamp", () => {
  const record = createConsentRecord("accept_all", {}, "2026-12-24T20:00:00.000Z");
  assert.equal(record.action, "accept_all");
  assert.equal(record.version, COOKIE_POLICY_VERSION);
  assert.equal(record.timestamp, "2026-12-24T20:00:00.000Z");
  assert.deepEqual(getAcceptedCategoryIds(record), [
    "necessary",
    "functional",
    "analytics",
    "marketing",
  ]);
  const parsed = parseStoredConsent(serializeConsent(record));
  assert.deepEqual(parsed, record);
});

test("reject all keeps only necessary enabled even if caller passes true for optional categories", () => {
  const record = createConsentRecord(
    "reject_all",
    { functional: true, analytics: true, marketing: true },
    "2026-12-24T20:00:00.000Z"
  );
  assert.deepEqual(record.categories, {
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
  });
  assert.deepEqual(getAcceptedCategoryIds(record), ["necessary"]);
});

test("custom save always forces necessary true and rejects stale policy versions", () => {
  const custom = createConsentRecord(
    "custom",
    { necessary: false, functional: true, analytics: false, marketing: true },
    "2026-12-24T20:00:00.000Z"
  );
  assert.equal(custom.categories.necessary, true);
  assert.equal(custom.categories.functional, true);
  assert.equal(custom.categories.analytics, false);
  assert.equal(custom.categories.marketing, true);

  assert.equal(parseStoredConsent(serializeConsent(custom), "2099-01-01"), null);
  assert.equal(parseStoredConsent("not-json"), null);
  assert.equal(parseStoredConsent(null), null);
});

test("withdrawal computes revoked categories and identifies optional cookies to clear", () => {
  const prev = createConsentRecord("accept_all", {}, "2026-12-24T20:00:00.000Z");
  const next = createConsentRecord(
    "custom",
    { functional: true, analytics: false, marketing: false },
    "2026-12-24T20:05:00.000Z"
  );
  assert.deepEqual(getRevokedCategories(prev, next), ["analytics", "marketing"]);

  const toClear = getOptionalCookiesToClear(next, [
    "rengiv_session",
    "rengiv_pref_density",
    "_ga",
    "_ga_XYZ123",
    "_fbp",
    "rengiv_mkt_src",
  ]);
  assert.deepEqual(toClear, ["_ga", "_ga_XYZ123", "_fbp", "rengiv_mkt_src"]);
});

test("consent script loader blocks optional scripts before consent and revokes on withdrawal", () => {
  clearRegisteredScriptsForTest();
  let analyticsLoads = 0;
  let analyticsRevokes = 0;
  let necessaryLoads = 0;

  registerConsentScript(
    {
      id: "essential-boot",
      category: "necessary",
      onAllow: () => {
        necessaryLoads += 1;
      },
    },
    null
  );
  registerConsentScript(
    {
      id: "test-analytics",
      category: "analytics",
      onAllow: () => {
        analyticsLoads += 1;
      },
      onRevoke: () => {
        analyticsRevokes += 1;
      },
    },
    null
  );

  assert.equal(necessaryLoads, 1);
  assert.equal(analyticsLoads, 0);

  const rejected = createConsentRecord("reject_all", {});
  syncConsentPermissions(rejected);
  assert.equal(analyticsLoads, 0);

  const accepted = createConsentRecord("custom", { analytics: true });
  syncConsentPermissions(accepted);
  assert.equal(analyticsLoads, 1);
  assert.equal(analyticsRevokes, 0);

  syncConsentPermissions(rejected);
  assert.equal(analyticsRevokes, 1);
  clearRegisteredScriptsForTest();
});

test("legal routes resolve accurately", () => {
  assert.equal(resolveAppRoute("/"), "home");
  assert.equal(resolveAppRoute("/elite-club"), "elite-club");
  assert.equal(resolveAppRoute("/privacy"), "privacy");
  assert.equal(resolveAppRoute("/terms/"), "terms");
  assert.equal(resolveAppRoute("/cookies"), "cookies");
  assert.equal(resolveAppRoute("/contact"), "contact");
  assert.equal(resolveAppRoute("/register"), "register");
  assert.equal(resolveAppRoute("/", "#privacy"), "privacy");
});

test("registration validation enforces unchecked legal acceptance separately from marketing opt-in", () => {
  const missingTerms = validateRegistrationForm({
    fullName: "Ada Lovelace",
    email: "ada@example.com",
    password: "securePassword1",
    acceptedTermsAndPrivacy: false,
    marketingOptIn: true,
  });
  assert.equal(missingTerms.valid, false);
  assert.ok(missingTerms.errors.acceptedTermsAndPrivacy);

  const validNoMarketing = validateRegistrationForm({
    fullName: "Ada Lovelace",
    email: "ada@example.com",
    password: "securePassword1",
    acceptedTermsAndPrivacy: true,
    marketingOptIn: false,
  });
  assert.equal(validNoMarketing.valid, true);

  const record = createLegalAcceptanceRecord(
    {
      fullName: "Ada Lovelace",
      email: "ADA@Example.com",
      password: "securePassword1",
      acceptedTermsAndPrivacy: true,
      marketingOptIn: false,
    },
    "2026-12-24T20:10:00.000Z"
  );
  assert.equal(record.email, "ada@example.com");
  assert.equal(record.termsVersion, TERMS_VERSION);
  assert.equal(record.privacyVersion, PRIVACY_POLICY_VERSION);
  assert.equal(record.marketingOptIn, false);

  const parsed = parseStoredLegalAcceptances(JSON.stringify([record]));
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].acceptedAt, "2026-12-24T20:10:00.000Z");
});

test("contact form validates required fields", () => {
  assert.equal(validateContactForm({ name: "A", email: "bad", message: "hi" }).valid, false);
  assert.equal(
    validateContactForm({
      name: "Sam Patel",
      email: "sam@example.com",
      message: "Question regarding local rental listings.",
    }).valid,
    true
  );
});
