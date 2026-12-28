import test from "node:test";
import assert from "node:assert/strict";
import {
  COIN_COUNT,
  RENGIV_COIN_SPECS,
  applyPointerFlick,
  applyPulseImpulse,
  clampQuality,
  computeLightVector,
  createInitialCoinStates,
  sampleDiagonalPath,
  stepCoinState,
} from "./glassCoinsLogic";

test("diagonal cascade evenly spaces coins from top-left to bottom-right with staggered flip phases", () => {
  assert.equal(RENGIV_COIN_SPECS.length, COIN_COUNT);
  assert.ok(COIN_COUNT >= 7, "cascade needs enough discs for continuous diagonal coverage");

  const start = sampleDiagonalPath(0, false);
  const mid = sampleDiagonalPath(0.5, false);
  const end = sampleDiagonalPath(0.95, false);

  assert.ok(start.x < mid.x && mid.x < end.x, "coins flow left to right");
  assert.ok(start.y < mid.y && mid.y < end.y, "coins flow top to bottom");

  const phases = new Set(RENGIV_COIN_SPECS.map((s) => s.wavePhase));
  assert.equal(phases.size, COIN_COUNT, "every coin has a distinct wave flip phase");
});

test("stepCoinState wraps seamlessly across the diagonal path without NaN or jumps", () => {
  const spec = RENGIV_COIN_SPECS[RENGIV_COIN_SPECS.length - 1];
  let state = createInitialCoinStates([spec])[0];

  for (let i = 0; i < 600; i++) {
    state = stepCoinState(state, spec, {
      dt: 0.04,
      elapsed: i * 0.04,
      paused: false,
      isMobile: false,
      pointerX: 0.5,
      pointerY: 0.5,
      parallax: 0.5,
    });
    assert.ok(Number.isFinite(state.progress) && state.progress >= 0 && state.progress < 1);
    assert.ok(Number.isFinite(state.flipY) && state.flipY >= 0 && state.flipY < Math.PI * 2);
  }
});

test("stepCoinState freezes orientation and clears velocity when paused (reduced motion)", () => {
  const spec = RENGIV_COIN_SPECS[2];
  const initial = createInitialCoinStates([spec])[0];
  const disturbed = {
    ...initial,
    progress: 0.9,
    flipY: 3.1,
    extraFlipVel: 2.5,
    highlightBoost: 0.7,
  };

  const stepped = stepCoinState(disturbed, spec, {
    dt: 0.016,
    elapsed: 10,
    paused: true,
    isMobile: false,
    pointerX: 0.9,
    pointerY: 0.1,
    parallax: 1,
  });

  assert.equal(stepped.progress, spec.baseProgress);
  assert.equal(stepped.extraFlipVel, 0);
  assert.equal(stepped.highlightBoost, 0);
  assert.equal(stepped.flipY, initial.flipY);
});

test("applyPointerFlick boosts nearby coins and ignores distant coins", () => {
  const states = createInitialCoinStates(RENGIV_COIN_SPECS);
  const near = states[2];
  const far = states[7];

  const flickedNear = applyPointerFlick(near, near.x + 0.02, near.y, 2.5, 0.2, 1);
  const flickedFar = applyPointerFlick(far, near.x + 0.02, near.y, 2.5, 0.2, 1);

  assert.ok(Math.abs(flickedNear.extraFlipVel) > 0.5);
  assert.ok(flickedNear.highlightBoost > 0);
  assert.equal(flickedFar.extraFlipVel, 0);
  assert.equal(flickedFar.highlightBoost, 0);
});

test("applyPulseImpulse ripples coins outward proportionally to proximity", () => {
  const states = createInitialCoinStates(RENGIV_COIN_SPECS);
  const target = states[3];
  const pulsed = applyPulseImpulse(target, { x: target.x + 0.04, y: target.y, strength: 1 });
  const distant = applyPulseImpulse(target, { x: 0.99, y: 0.99, strength: 1 });

  assert.ok(Math.abs(pulsed.extraFlipVel) > Math.abs(distant.extraFlipVel));
  assert.ok(pulsed.highlightBoost > distant.highlightBoost);
});

test("clampQuality and computeLightVector handle edge inputs safely", () => {
  assert.equal(clampQuality(0.1), 0.25);
  assert.equal(clampQuality(4), 1);
  assert.equal(clampQuality(Number.NaN), 1);

  const v = computeLightVector(1);
  assert.ok(Math.abs(Math.hypot(v.lx, v.ly, v.lz) - 1) < 1e-6);
  assert.ok(v.lx < 0 && v.ly < 0);
});
