import test from "node:test";
import assert from "node:assert/strict";
import {
  advanceFaceIndices,
  amplitudeOf,
  angleFrom,
  hiddenSide,
  pumpTorque,
  rightOfLine,
  spanOf,
  stepSwing,
  type FaceSyncState,
  type Swing,
} from "./pendulumPhysics";

test("stepSwing integrates free pendulum smoothly without NaN or runaway angles", () => {
  const s: Swing = { a1: -0.5, w1: 0, a2: -0.5, w2: 0 };
  for (let i = 0; i < 240; i++) {
    stepSwing(s, 0, null);
  }
  assert.ok(Number.isFinite(s.a1));
  assert.ok(Number.isFinite(s.w1));
  assert.ok(Math.abs(s.a1) < 1.3);
  assert.ok(s.a1 > -0.5, "pendulum should swing rightward from negative initial angle");
});

test("pumpTorque steers swing energy toward target amplitude", () => {
  const slow: Swing = { a1: 0.1, w1: 0.4, a2: 0.1, w2: 0.4 };
  const target = 0.6;
  assert.ok(amplitudeOf(slow) < target);
  assert.ok(pumpTorque(slow, target) > 0, "positive velocity with low energy gets positive pump torque");
});

test("rightOfLine clips viewport rectangle cleanly on the vertical midline", () => {
  const poly = rightOfLine([500, -400], 0, 1000, 800);
  assert.equal(poly.length, 4);
  const xs = poly.map((pt) => Math.round(pt[0]));
  assert.ok(xs.every((x) => x >= 500));
});

test("spanOf and hiddenSide detect when each face is completely covered", () => {
  const pivot: [number, number] = [720, -1200];
  const zone = spanOf(pivot, 420, 300, 1020, 480);
  assert.ok(zone[0] < 0 && zone[1] > 0);
  assert.equal(hiddenSide(zone[0] - 0.1, zone), "L");
  assert.equal(hiddenSide(zone[1] + 0.1, zone), "R");
  assert.equal(hiddenSide(0, zone), null);
  assert.equal(Math.round(angleFrom(pivot, [720, 400]) * 1000), 0);
});

test("advanceFaceIndices cycles all 4 Rengiv question/answer feature pairs in lockstep", () => {
  const zone: [number, number] = [-0.2, 0.2];
  const state: FaceSyncState = {
    faces: { L: 0, R: 0 },
    armed: { L: false, R: false },
  };

  // Start on left: L hidden (not armed yet), R visible (becomes armed).
  assert.equal(advanceFaceIndices(state, -0.4, zone, 4, 4), false);
  assert.deepEqual(state.faces, { L: 0, R: 0 });

  // Sweep across center: reveals Answer 0 ("RENT OR BUY."), arms L.
  assert.equal(advanceFaceIndices(state, 0, zone, 4, 4), false);

  // Reach right edge: R is now hidden -> advances Question to Feature 2 (index 1: "NOT USING IT?").
  assert.equal(advanceFaceIndices(state, 0.4, zone, 4, 4), true);
  assert.deepEqual(state.faces, { L: 0, R: 1 });

  // Sweep back across center -> reveals Question 1, arms R.
  assert.equal(advanceFaceIndices(state, 0, zone, 4, 4), false);

  // Reach left edge: L is now hidden -> advances Answer to Feature 2 (index 1: "SELL OR RENT IT.").
  assert.equal(advanceFaceIndices(state, -0.4, zone, 4, 4), true);
  assert.deepEqual(state.faces, { L: 1, R: 1 });

  // Continue through Transport (2) and Properties (3) and wrap to 0.
  for (let expected = 2; expected <= 4; expected++) {
    advanceFaceIndices(state, 0, zone, 4, 4);
    advanceFaceIndices(state, 0.4, zone, 4, 4);
    advanceFaceIndices(state, 0, zone, 4, 4);
    advanceFaceIndices(state, -0.4, zone, 4, 4);
    assert.deepEqual(state.faces, { L: expected % 4, R: expected % 4 });
  }
});
