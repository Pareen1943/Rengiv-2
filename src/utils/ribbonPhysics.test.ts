import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_RIBBON_CONFIG,
  buildRibbonQuads,
  createRibbonNodes,
  ribbonWidthProfile,
  shadeHexColor,
  stepRibbonNodes,
} from "./ribbonPhysics";

describe("ribbonPhysics simulation", () => {
  it("tracks cursor motion smoothly without NaN or segment explosion", () => {
    const nodes = createRibbonNodes(200, 200, DEFAULT_RIBBON_CONFIG);
    for (let step = 0; step < 60; step++) {
      const tx = 200 + Math.cos(step * 0.14) * 180;
      const ty = 200 + Math.sin(step * 0.22) * 120;
      stepRibbonNodes(nodes, tx, ty, step / 60, DEFAULT_RIBBON_CONFIG);
    }

    for (let i = 0; i < nodes.length; i++) {
      assert.ok(Number.isFinite(nodes[i].x) && Number.isFinite(nodes[i].y), "Node positions must stay finite");
      if (i > 0) {
        const dist = Math.hypot(nodes[i].x - nodes[i - 1].x, nodes[i].y - nodes[i - 1].y);
        assert.ok(dist <= DEFAULT_RIBBON_CONFIG.segmentLength * 1.45, `Segment stretched too far: ${dist}`);
      }
    }
  });

  it("twists in 3D along sweeping paths to reveal both front and back ribbon faces", () => {
    const nodes = createRibbonNodes(300, 300, DEFAULT_RIBBON_CONFIG);
    for (let step = 0; step < 90; step++) {
      const tx = 300 + step * 5;
      const ty = 300 + Math.sin(step * 0.18) * 110;
      stepRibbonNodes(nodes, tx, ty, step / 60, DEFAULT_RIBBON_CONFIG);
    }

    const quads = buildRibbonQuads(nodes, DEFAULT_RIBBON_CONFIG.width);
    assert.equal(quads.length, DEFAULT_RIBBON_CONFIG.segments - 1);

    const hasFront = quads.some((q) => q.isFront);
    const hasBack = quads.some((q) => !q.isFront);
    assert.ok(hasFront && hasBack, "Gymnast ribbon should display both front and back faces as it twists");
  });

  it("tapers gracefully toward the tail tip and shades Rengiv ink/cream hex colors cleanly", () => {
    assert.ok(ribbonWidthProfile(0.2) > ribbonWidthProfile(0.9));
    assert.equal(ribbonWidthProfile(1), 0);
    assert.match(shadeHexColor("#141414", 0.5), /^rgb\(\d+, \d+, \d+\)$/);
    assert.match(shadeHexColor("#ece7dd", 0.5), /^rgb\(\d+, \d+, \d+\)$/);
  });
});
