import test from "node:test";
import assert from "node:assert/strict";
import {
  SLINGSHOT_FIRE_THRESHOLD_PX,
  buildSlingshotBandPath,
  computeSlingshotPull,
  evaluatePasswordStrength,
  isValidEmail,
  shouldFireSlingshot,
} from "./password-strength";

test("isValidEmail validates common formats and rejects malformed input", () => {
  assert.equal(isValidEmail("alex@rengiv.app"), true);
  assert.equal(isValidEmail("  maya.chen+1@example.co  "), true);
  assert.equal(isValidEmail(""), false);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidEmail("a@b"), false);
});

test("evaluatePasswordStrength rejects empty and weak passwords", () => {
  assert.equal(evaluatePasswordStrength("").level, "empty");
  assert.equal(evaluatePasswordStrength("").isAcceptable, false);
  assert.equal(evaluatePasswordStrength("1234").isAcceptable, false);
  assert.equal(evaluatePasswordStrength("password").isAcceptable, false);
  assert.equal(evaluatePasswordStrength("aaaaaaaa").isAcceptable, false);
});

test("evaluatePasswordStrength accepts strong passwords with mixed characters", () => {
  const strong = evaluatePasswordStrength("Rengiv2026!");
  assert.equal(strong.isAcceptable, true);
  assert.ok(strong.score >= 85);
  assert.equal(strong.level, "excellent");
  assert.ok(strong.rules.every((r) => r.met));
});

test("slingshot pull physics apply resistance and fire only past threshold", () => {
  assert.equal(computeSlingshotPull(15), 0);
  const partial = computeSlingshotPull(-40);
  const full = computeSlingshotPull(-260);
  assert.ok(partial > 0 && partial < 40);
  assert.ok(full > SLINGSHOT_FIRE_THRESHOLD_PX);
  assert.equal(shouldFireSlingshot(partial), false);
  assert.equal(shouldFireSlingshot(full), true);

  const path = buildSlingshotBandPath(320, 44, full);
  assert.ok(path.startsWith("M 0 22 Q "));
});
