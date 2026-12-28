import test from "node:test";
import assert from "node:assert/strict";
import { stepSwing, type Swing } from "./pendulumPhysics";
import {
  SPATIAL_CATEGORIES,
  STOP_ANGLES,
  angleToCategoryIndex,
  computeParallaxOffset,
  getMagneticPendulumTorque,
} from "./spatialHeroLogic";

test("SPATIAL_CATEGORIES contains the four ordered pendulum stops with valid angles", () => {
  assert.deepEqual(
    SPATIAL_CATEGORIES.map((c) => c.label),
    ["RENT", "BUY", "TRANSPORT", "PROPERTIES"]
  );
  for (let i = 1; i < STOP_ANGLES.length; i++) {
    assert.ok(STOP_ANGLES[i] > STOP_ANGLES[i - 1], "stop angles should increase left-to-right");
  }
  for (const cat of SPATIAL_CATEGORIES) {
    assert.ok(cat.cards.length >= 2, `${cat.label} should provide floating listing cards`);
    assert.ok(cat.dioramaImage.startsWith("/src/assets/images/"));
  }
});

test("angleToCategoryIndex selects nearest stop and applies hysteresis around midpoints", () => {
  assert.equal(angleToCategoryIndex(-0.52, 0), 0);
  assert.equal(angleToCategoryIndex(-0.18, 0), 1);
  assert.equal(angleToCategoryIndex(0.18, 1), 2);
  assert.equal(angleToCategoryIndex(0.52, 2), 3);

  // Midpoint between RENT (-0.52) and BUY (-0.175) is -0.3475; slight past midpoint stays on current stop
  assert.equal(angleToCategoryIndex(-0.33, 0, 0.045), 0);
  assert.equal(angleToCategoryIndex(-0.36, 1, 0.045), 1);
});

test("getMagneticPendulumTorque guides stepSwing smoothly to any angled category stop", () => {
  const s: Swing = { a1: -0.52, w1: 0, a2: -0.52, w2: 0 };
  const target = STOP_ANGLES[3]; // PROPERTIES (+0.52)
  for (let i = 0; i < 650; i++) {
    const torque = getMagneticPendulumTorque(s, target);
    stepSwing(s, torque, null);
  }
  assert.ok(Number.isFinite(s.a1));
  assert.ok(Math.abs(s.a1 - target) < 0.09, `expected ${s.a1} near ${target}`);
});

test("computeParallaxOffset bounds motion and zeroes output when reducedMotion is true", () => {
  const reduced = computeParallaxOffset(1, -1, 1.5, true);
  assert.deepEqual(reduced, { x: 0, y: 0, rotateX: 0, rotateY: 0 });

  const clamped = computeParallaxOffset(4, -5, 1, false);
  const normal = computeParallaxOffset(1, -1, 1, false);
  assert.deepEqual(clamped, normal);
  assert.ok(normal.x < 0 && normal.y > 0);
});
