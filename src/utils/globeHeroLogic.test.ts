import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_HERO_PLACEHOLDER,
  GLOBE_ACTIVITY_PILLS,
  GLOBE_THETA_MAX,
  GLOBE_THETA_MIN,
  HERO_FILTER_OPTIONS,
  RENGIV_GLOBE_ARCS,
  RENGIV_GLOBE_MARKERS,
  applyGlobeDrag,
  clampGlobeTheta,
  getHeroFilterById,
  getHeroSearchPlaceholder,
  stepGlobeVelocity,
} from "./globeHeroLogic";

test("hero filter options include Rent, Buy, Sell, and Properties with unique placeholders", () => {
  assert.deepEqual(
    HERO_FILTER_OPTIONS.map((o) => o.label),
    ["Rent", "Buy", "Sell", "Properties"]
  );
  const placeholders = new Set(HERO_FILTER_OPTIONS.map((o) => o.placeholder));
  assert.equal(placeholders.size, 4);
  assert.equal(getHeroSearchPlaceholder(null), DEFAULT_HERO_PLACEHOLDER);
  assert.match(getHeroSearchPlaceholder("rent"), /rent/i);
  assert.match(getHeroSearchPlaceholder("properties"), /houses|rooms|land/i);
  assert.equal(getHeroFilterById("sell")?.destinationHref, "#sell");
});

test("globe markers, arcs, and activity pills are properly populated", () => {
  assert.ok(RENGIV_GLOBE_MARKERS.length >= 6);
  assert.ok(RENGIV_GLOBE_ARCS.length >= 3);
  assert.equal(GLOBE_ACTIVITY_PILLS.length, 3);
  for (const m of RENGIV_GLOBE_MARKERS) {
    assert.ok(m.location[0] >= -90 && m.location[0] <= 90);
    assert.ok(m.location[1] >= -180 && m.location[1] <= 180);
  }
});

test("globe drag rotation updates phi smoothly and clamps vertical theta safely", () => {
  const start = { phi: 1.0, theta: 0.25 };
  const dragged = applyGlobeDrag(start, 100, 40, 0.005);
  assert.ok(dragged.phi > start.phi);
  assert.ok(dragged.theta > start.theta);

  assert.equal(clampGlobeTheta(99), GLOBE_THETA_MAX);
  assert.equal(clampGlobeTheta(-99), GLOBE_THETA_MIN);
});

test("globe drag velocity damps smoothly toward zero", () => {
  const damped = stepGlobeVelocity({ vx: 0.02, vy: -0.01 }, 0.9);
  assert.ok(damped.vx < 0.02 && damped.vx > 0);
  assert.ok(damped.vy > -0.01 && damped.vy < 0);

  const settled = stepGlobeVelocity({ vx: 0.00001, vy: -0.00001 }, 0.9);
  assert.deepEqual(settled, { vx: 0, vy: 0 });
});
