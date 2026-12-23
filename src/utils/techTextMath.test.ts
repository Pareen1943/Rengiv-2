import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  applyClickKick,
  computeAssembleTransform,
  computeFittedFontSize,
  computePointerReveal,
  computeSweepReveal,
  createInitialSprings,
  generateGlyphSpecks,
  stepGlyphSpring,
} from "./techTextMath";

describe("techTextMath responsive sizing", () => {
  it("preserves desired 150px size on wide desktop when text fits", () => {
    const size = computeFittedFontSize({
      desiredFontSize: 150,
      measuredWidthAt100: 390,
      containerWidth: 1440,
      containerHeight: 240,
    });
    assert.equal(size, 150);
  });

  it("scales RENGIV. down cleanly on 390px mobile so trailing full stop never clips", () => {
    const size = computeFittedFontSize({
      desiredFontSize: 150,
      measuredWidthAt100: 410,
      containerWidth: 390,
      containerHeight: 180,
      horizontalPadding: 24,
    });
    const renderedWidth = (410 * size) / 100;
    assert.ok(renderedWidth <= 390 - 48 + 1, `Expected ${renderedWidth} <= 343`);
    assert.ok(size >= 60 && size <= 95, `Expected legible mobile size, got ${size}`);
  });
});

describe("techTextMath reveal & sweep", () => {
  it("reveals letters smoothly within reach and returns 0 outside reach", () => {
    const center = computePointerReveal({
      pointerX: 200,
      pointerY: 120,
      glyphCx: 200,
      glyphCy: 120,
      reach: 180,
      softness: 0.7,
      active: true,
    });
    const mid = computePointerReveal({
      pointerX: 290,
      pointerY: 120,
      glyphCx: 200,
      glyphCy: 120,
      reach: 180,
      softness: 0.7,
      active: true,
    });
    const outside = computePointerReveal({
      pointerX: 420,
      pointerY: 120,
      glyphCx: 200,
      glyphCy: 120,
      reach: 180,
      softness: 0.7,
      active: true,
    });

    assert.equal(center, 1);
    assert.ok(mid > 0.1 && mid < 0.9, `Expected mid reveal between 0.1 and 0.9, got ${mid}`);
    assert.equal(outside, 0);
  });

  it("produces an idle sweep pulse across glyphs and pauses cleanly when disabled", () => {
    const disabled = computeSweepReveal({
      elapsedSec: 1.2,
      glyphCx: 300,
      wordLeft: 100,
      wordWidth: 500,
      reach: 180,
      speed: 0.7,
      enabled: false,
    });
    assert.equal(disabled, 0);

    let peak = 0;
    for (let t = 0; t < 6; t += 0.1) {
      const val = computeSweepReveal({
        elapsedSec: t,
        glyphCx: 350,
        wordLeft: 100,
        wordWidth: 500,
        reach: 180,
        speed: 0.7,
        enabled: true,
      });
      if (val > peak) peak = val;
    }
    assert.ok(peak > 0.75, `Expected sweep peak > 0.75, got ${peak}`);
  });
});

describe("techTextMath assemble intro & clickKick springs", () => {
  it("assembles letters over introDuration and settles completely to rest", () => {
    const start = computeAssembleTransform({
      intro: "assemble",
      elapsedSec: 0.05,
      durationSec: 1.8,
      index: 0,
      count: 7,
      reducedMotion: false,
    });
    const end = computeAssembleTransform({
      intro: "assemble",
      elapsedSec: 1.85,
      durationSec: 1.8,
      index: 6,
      count: 7,
      reducedMotion: false,
    });
    assert.equal(start.settled, false);
    assert.ok(Math.abs(start.dy) > 10);
    assert.equal(end.settled, true);
    assert.equal(end.dx, 0);
    assert.equal(end.dy, 0);
    assert.equal(end.solidOpacity, 1);
  });

  it("kicks clicked glyph upward, ripples neighbors, and settles back to baseline", () => {
    const springs = createInitialSprings(7);
    applyClickKick(springs, 2, 150);

    assert.ok(springs[2].vy < -300, "Clicked letter should get upward velocity");
    assert.ok(springs[1].vy < 0 && springs[3].vy < 0, "Immediate neighbors should ripple");
    assert.equal(springs[6].vy, 0, "Distant letter beyond ripple range stays still");

    let minY = 0;
    for (let step = 0; step < 300; step++) {
      stepGlyphSpring(springs[2], 1 / 60, 0.25);
      if (springs[2].y < minY) minY = springs[2].y;
    }
    assert.ok(minY < -12, `Expected visible upward bounce, got minY=${minY}`);
    assert.ok(Math.abs(springs[2].y) < 0.2, `Expected spring to settle, got y=${springs[2].y}`);
  });

  it("generates deterministic speck counts per glyph", () => {
    const a = generateGlyphSpecks(3, 8);
    const b = generateGlyphSpecks(3, 8);
    assert.equal(a.length, 8);
    assert.deepEqual(a, b);
  });
});
