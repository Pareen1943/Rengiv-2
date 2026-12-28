import test, { describe } from "node:test";
import assert from "node:assert/strict";
import {
  ELITE_CLUB_HASH,
  ELITE_CLUB_PATH,
  ELITE_CLUB_TIERS,
  formatTierPriceDisplay,
  getEliteTierById,
  isEliteClubRoute,
  resolveDisplayedFeatureSlots,
  validateInterestEmail,
} from "./eliteClubLogic";

describe("eliteClubLogic tiers and placeholders", () => {
  test("preserves exact desktop order: Elite, Elite Supreme (centre), Elite Plus", () => {
    assert.deepEqual(
      ELITE_CLUB_TIERS.map((tier) => tier.name),
      ["Elite", "Elite Supreme", "Elite Plus"]
    );
    assert.equal(ELITE_CLUB_TIERS[0].variant, "standard");
    assert.equal(ELITE_CLUB_TIERS[1].variant, "flagship");
    assert.equal(ELITE_CLUB_TIERS[2].variant, "standard");
  });

  test("contains no invented prices, billing periods, or fictional features by default", () => {
    for (const tier of ELITE_CLUB_TIERS) {
      assert.equal(tier.price, null);
      assert.equal(tier.billingPeriod, null);
      assert.equal(tier.description, null);
      assert.equal(tier.features.length, 0);
      assert.ok(tier.reservedSlots.length >= 2);
      const price = formatTierPriceDisplay(tier);
      assert.equal(price.isAnnounced, false);
      assert.equal(price.primary, "To be announced");
    }
  });

  test("automatically switches from placeholders to real pricing and features when supplied later", () => {
    const base = getEliteTierById("elite-supreme")!;
    const populated = {
      ...base,
      price: 240,
      billingPeriod: "year",
      features: [
        { id: "f1", label: "Priority access", detail: "Early reservation window." },
      ],
    };

    const price = formatTierPriceDisplay(populated);
    assert.equal(price.isAnnounced, true);
    assert.equal(price.primary, "$240");
    assert.equal(price.secondary, "per year");

    const slots = resolveDisplayedFeatureSlots(populated);
    assert.equal(slots.length, 1);
    assert.equal(slots[0].isPlaceholder, false);
    assert.equal(slots[0].heading, "Priority access");
  });
});

describe("eliteClubLogic routing and validation", () => {
  test("matches both pathname and hash variants without affecting main routes", () => {
    assert.equal(isEliteClubRoute(ELITE_CLUB_PATH, ""), true);
    assert.equal(isEliteClubRoute("/elite-club/", ""), true);
    assert.equal(isEliteClubRoute("/", ELITE_CLUB_HASH), true);
    assert.equal(isEliteClubRoute("/", "#elite-club"), true);
    assert.equal(isEliteClubRoute("/", ""), false);
    assert.equal(isEliteClubRoute("/", "#properties"), false);
  });

  test("validates interest email addresses cleanly", () => {
    assert.equal(validateInterestEmail(""), "Please enter an email address.");
    assert.equal(validateInterestEmail("invalid@"), "Please enter a valid email address.");
    assert.equal(validateInterestEmail("member@rengiv.com"), null);
  });
});
