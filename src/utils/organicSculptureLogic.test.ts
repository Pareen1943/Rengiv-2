import test from "node:test";
import assert from "node:assert/strict";
import {
  HERO_PALETTE,
  HERO_PRIMARY_NAV,
  clampParallaxTarget,
  computeEntranceProgress,
  evaluateCrossSectionPoint,
  resolveSculptureViewportConfig,
} from "./organicSculptureLogic";

test("HERO_PALETTE matches cinematic obsidian and crimson specification", () => {
  assert.equal(HERO_PALETTE.bgMain, "#050505");
  assert.equal(HERO_PALETTE.textPrimary, "#F5F5F5");
  assert.equal(HERO_PALETTE.accent, "#D92F42");
  assert.equal(HERO_PALETTE.deepCrimson, "#650D1B");
  assert.equal(HERO_PALETTE.shadow, "#180306");
});

test("HERO_PRIMARY_NAV maps strictly to existing section destinations", () => {
  assert.deepEqual(
    HERO_PRIMARY_NAV.map((item) => item.label),
    ["Explore", "Marketplace", "About"]
  );
  assert.deepEqual(
    HERO_PRIMARY_NAV.map((item) => item.href),
    ["#marketplace-showcase", "#rent-or-buy", "#ecosystem"]
  );
});

test("resolveSculptureViewportConfig adapts scale, position, and detail by viewport", () => {
  const desktop = resolveSculptureViewportConfig(1440);
  const tablet = resolveSculptureViewportConfig(768);
  const mobile = resolveSculptureViewportConfig(390);

  assert.equal(desktop.breakpoint, "desktop");
  assert.equal(tablet.breakpoint, "tablet");
  assert.equal(mobile.breakpoint, "mobile");

  assert.ok(desktop.position[0] > tablet.position[0]);
  assert.ok(tablet.position[0] > mobile.position[0]);
  assert.ok(desktop.segmentMultiplier > tablet.segmentMultiplier);
  assert.ok(tablet.segmentMultiplier > mobile.segmentMultiplier);
  assert.ok(desktop.maxDpr <= 2);
  assert.ok(mobile.maxDpr <= 1.5);
});

test("computeEntranceProgress produces smooth bounded cubic-out easing", () => {
  assert.equal(computeEntranceProgress(-1, 1.5), 0);
  assert.equal(computeEntranceProgress(0, 1.5), 0);
  const mid = computeEntranceProgress(0.75, 1.5);
  assert.ok(mid > 0.7 && mid < 0.95);
  assert.equal(computeEntranceProgress(2, 1.5), 1);
  assert.equal(computeEntranceProgress(NaN, 1.5), 0);
});

test("clampParallaxTarget restrains out-of-range and non-finite inputs", () => {
  const high = clampParallaxTarget(5, -5);
  assert.ok(high.x > 0 && high.x <= 1);
  assert.ok(high.y < 0 && high.y >= -1);

  const zero = clampParallaxTarget(0, 0);
  assert.deepEqual(zero, { x: 0, y: 0 });

  const invalid = clampParallaxTarget(NaN, Infinity);
  assert.deepEqual(invalid, { x: 0, y: 0 });
});

test("evaluateCrossSectionPoint yields finite asymmetrical organic contours", () => {
  const params = {
    baseRadius: 0.48,
    aspectX: 1.55,
    aspectY: 0.72,
    pinchFreq: 3,
    pinchAmp: 0.28,
    lobeFreq: 2,
    lobeAmp: 0.2,
    ridgeAmp: 0.12,
    phase: 0.7,
  };

  const a = evaluateCrossSectionPoint(0.12, 0.3, params);
  const b = evaluateCrossSectionPoint(0.45, 1.8, params);
  assert.ok(Number.isFinite(a.rx) && Number.isFinite(a.ry));
  assert.ok(Number.isFinite(b.rx) && Number.isFinite(b.ry));

  const radiusA = Math.hypot(a.rx, a.ry);
  const radiusB = Math.hypot(b.rx, b.ry);
  assert.ok(radiusA > 0.1);
  assert.ok(radiusB > 0.1);
  // Asymmetrical profile varies significantly across parameter space
  assert.ok(Math.abs(radiusA - radiusB) > 0.04);

  // Strictly periodic at u = 0 and u = 1 so closed loops never tear at seams
  for (const theta of [0, Math.PI * 0.4, Math.PI * 1.1, Math.PI * 1.75]) {
    const start = evaluateCrossSectionPoint(0, theta, params);
    const end = evaluateCrossSectionPoint(1, theta, params);
    assert.ok(Math.abs(start.rx - end.rx) < 1e-10);
    assert.ok(Math.abs(start.ry - end.ry) < 1e-10);
  }
});
