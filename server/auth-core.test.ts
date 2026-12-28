import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_USER_ROLES,
  deriveDisplayName,
  hashPassword,
  isTrustedMutationOrigin,
  isValidAuthEmail,
  signSessionToken,
  validateSignupPassword,
  verifyPassword,
  verifySessionToken,
} from "./auth-core.ts";

test("hashPassword and verifyPassword securely validate scrypt hashes", async () => {
  const hash = await hashPassword("RengivStrong99!");
  assert.ok(hash.includes(":"));
  assert.equal(hash.includes("RengivStrong99!"), false);
  assert.equal(await verifyPassword("RengivStrong99!", hash), true);
  assert.equal(await verifyPassword("WrongPassword1!", hash), false);
  assert.equal(await verifyPassword("anything", "malformed"), false);
});

test("signSessionToken and verifySessionToken reject tampering and expiry", () => {
  const secret = "test-secret-key-for-unit-tests-only-1234";
  const now = 1_700_000_000_000;
  const token = signSessionToken(
    { id: "usr_1", email: "alex@example.com", roles: DEFAULT_USER_ROLES },
    secret,
    now,
    3600
  );

  const verified = verifySessionToken(token, secret, now + 1000);
  assert.equal(verified?.sub, "usr_1");
  assert.equal(verified?.email, "alex@example.com");

  assert.equal(verifySessionToken(token, "wrong-secret", now + 1000), null);
  assert.equal(verifySessionToken(`${token}x`, secret, now + 1000), null);
  assert.equal(verifySessionToken(token, secret, now + 3601 * 1000), null);
});

test("email validation, password rules, and display name derivation", () => {
  assert.equal(isValidAuthEmail("member@rengiv.io"), true);
  assert.equal(isValidAuthEmail("bad"), false);
  assert.equal(validateSignupPassword("short1"), "Password must be at least 8 characters long.");
  assert.equal(
    validateSignupPassword("onlyletters"),
    "Password must include letters and at least one number or symbol."
  );
  assert.equal(validateSignupPassword("StrongPass1!"), null);
  assert.equal(deriveDisplayName("alex.rivera@example.com"), "Alex Rivera");
});

test("isTrustedMutationOrigin enforces same-origin or custom header", () => {
  assert.equal(
    isTrustedMutationOrigin({
      origin: "https://rengiv.example",
      forwardedHost: "rengiv.example",
      customHeader: "Rengiv-Auth",
    }),
    true
  );
  assert.equal(
    isTrustedMutationOrigin({
      origin: "https://evil.example",
      host: "localhost:3000",
      customHeader: "Rengiv-Auth",
    }),
    false
  );
  assert.equal(
    isTrustedMutationOrigin({
      host: "localhost:3000",
    }),
    false
  );
});
