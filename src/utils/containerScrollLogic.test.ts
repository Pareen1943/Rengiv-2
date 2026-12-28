import test from "node:test";
import assert from "node:assert/strict";
import {
  getContainerScrollRange,
  interpolateContainerScroll,
} from "./containerScrollLogic";

test("desktop scroll animation starts tilted and settles flat at scale 1", () => {
  const start = interpolateContainerScroll(0, false, false);
  const mid = interpolateContainerScroll(0.5, false, false);
  const end = interpolateContainerScroll(1, false, false);

  assert.equal(start.rotateX, 22);
  assert.equal(start.scale, 1.05);
  assert.equal(start.headerY, 0);

  assert.equal(mid.rotateX, 11);
  assert.equal(mid.scale, 1.025);
  assert.equal(mid.headerY, -50);

  assert.equal(end.rotateX, 0);
  assert.equal(end.scale, 1);
  assert.equal(end.headerY, -100);
  assert.equal(end.cardY, 0);
});

test("mobile scroll animation uses gentler tilt and avoids horizontal overflow scale", () => {
  const range = getContainerScrollRange(true, false);
  assert.ok(range.rotateStart < 20);
  assert.equal(range.rotateEnd, 0);
  assert.ok(range.scaleStart < 1);
  assert.equal(range.scaleEnd, 1);
});

test("reduced motion disables tilt, scaling, and vertical translation", () => {
  const start = interpolateContainerScroll(0, false, true);
  const end = interpolateContainerScroll(1, true, true);

  assert.deepEqual(start, { rotateX: 0, scale: 1, headerY: 0, cardY: 0 });
  assert.deepEqual(end, { rotateX: 0, scale: 1, headerY: 0, cardY: 0 });
});

test("out-of-bounds or NaN progress values clamp safely to [0, 1]", () => {
  assert.deepEqual(
    interpolateContainerScroll(-5, false, false),
    interpolateContainerScroll(0, false, false)
  );
  assert.deepEqual(
    interpolateContainerScroll(2.5, false, false),
    interpolateContainerScroll(1, false, false)
  );
  assert.deepEqual(
    interpolateContainerScroll(Number.NaN, false, false),
    interpolateContainerScroll(0, false, false)
  );
});
