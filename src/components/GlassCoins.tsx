"use client";

import * as React from "react";
import {
  RENGIV_COIN_SPECS,
  applyPointerFlick,
  applyPulseImpulse,
  clampQuality,
  clampUnit,
  computeLightVector,
  createInitialCoinStates,
  stepCoinState,
  type CoinRuntimeState,
  type CoinSpec,
  type LightVector,
} from "../utils/glassCoinsLogic";

export interface GlassCoinsHandle {
  /** Triggers an outward flipping pulse ripple from normalized coordinates (0..1). */
  pulse: (x?: number, y?: number) => void;
}

export interface GlassCoinsProps {
  /** How strongly the glass tints light traveling through it (0 turns tint off). */
  density?: number;
  /** Satin finish on the rim, from polished (0) to frosted (1). Faces stay clear. */
  frost?: number;
  /** Bloom around the brightest highlights (0..1). */
  glow?: number;
  /** Overall brightness of the studio lighting. */
  intensity?: number;
  /** Rotates studio key light around the view in degrees (upper-left at default 1). */
  lightAngle?: number;
  /** Enables pointer flicking, click pulse ripple, and parallax response. */
  interactive?: boolean;
  /** Spin momentum multiplier when a pointer sweeps across coins (0 turns it off). */
  flick?: number;
  /** Strength of flip ripple spreading from click/tap (0 turns it off). */
  pulse?: number;
  /** How much the coin cascade leans subtly toward the pointer (0..2). */
  parallax?: number;
  /** Freezes motion cleanly (also automatically honors prefers-reduced-motion). */
  paused?: boolean;
  /** Render resolution multiplier from 0.25 to 1. */
  quality?: number;
  /** Visual polarity matching Rengiv dark/light mode. */
  theme?: "dark" | "light";
  /** Optional content placed directly over the glass coins stage. */
  children?: React.ReactNode;
  /** When true, listens to window pointermove/document click (ignoring controls & globe canvas) so coins stay interactive behind foreground layers. */
  globalPointer?: boolean;
  /** Optional overall canvas opacity (0..1) applied via ctx.globalAlpha without creating an extra CSS compositor layer. */
  layerOpacity?: number;
  className?: string;
  style?: React.CSSProperties;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPt {
  x: number;
  y: number;
  z: number;
}

const RIM_SAMPLES = 64;
const INNER_WINDOW_RATIO = 0.84;

function rotatePoint(p: Vec3, tiltX: number, flipY: number, roll: number): Vec3 {
  // 1. Rotate around Y (primary continuous flip wave)
  const cy = Math.cos(flipY);
  const sy = Math.sin(flipY);
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;
  const y1 = p.y;

  // 2. Rotate around X (dimensional tilt revealing the thick glass rim)
  const cx = Math.cos(tiltX);
  const sx = Math.sin(tiltX);
  const y2 = y1 * cx - z1 * sx;
  const z2 = y1 * sx + z1 * cx;
  const x2 = x1;

  // 3. Rotate around Z (aligns the coin along the diagonal cascade)
  const cz = Math.cos(roll);
  const sz = Math.sin(roll);
  return {
    x: x2 * cz - y2 * sz,
    y: x2 * sz + y2 * cz,
    z: z2,
  };
}

function projectPoint(p: Vec3, cx: number, cy: number, radius: number): ProjectedPt {
  const fov = 4.4;
  const scale = fov / (fov - p.z * 0.58);
  return {
    x: cx + p.x * radius * scale,
    y: cy + p.y * radius * scale,
    z: p.z,
  };
}

function traceEllipse(ctx: CanvasRenderingContext2D, pts: ProjectedPt[], close = true) {
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  if (close) ctx.closePath();
}

function buildRingPts(
  cx: number,
  cy: number,
  radius: number,
  ringScale: number,
  zLocal: number,
  tiltX: number,
  flipY: number,
  roll: number
): ProjectedPt[] {
  const pts: ProjectedPt[] = new Array(RIM_SAMPLES);
  for (let i = 0; i < RIM_SAMPLES; i++) {
    const theta = (i / RIM_SAMPLES) * Math.PI * 2;
    const p = rotatePoint(
      { x: Math.cos(theta) * ringScale, y: Math.sin(theta) * ringScale, z: zLocal },
      tiltX,
      flipY,
      roll
    );
    pts[i] = projectPoint(p, cx, cy, radius);
  }
  return pts;
}

/**
 * Builds the exact smooth silhouette envelope connecting two parallel 3D ellipses
 * (front & back of a thick glass cylinder) so zero flat polygon seam lines ever appear.
 */
function buildCylinderEnvelopePath(
  nearPts: ProjectedPt[],
  farPts: ProjectedPt[],
  nearCenter: ProjectedPt,
  farCenter: ProjectedPt
): Path2D | null {
  const ax = nearCenter.x - farCenter.x;
  const ay = nearCenter.y - farCenter.y;
  const axisLen = Math.hypot(ax, ay);
  if (axisLen < 0.75) return null;

  // Normal perpendicular to the projected cylinder axis.
  const nx = -ay / axisLen;
  const ny = ax / axisLen;

  let maxIdx = 0;
  let minIdx = 0;
  let maxProj = -Infinity;
  let minProj = Infinity;
  for (let i = 0; i < nearPts.length; i++) {
    const proj = (nearPts[i].x - nearCenter.x) * nx + (nearPts[i].y - nearCenter.y) * ny;
    if (proj > maxProj) {
      maxProj = proj;
      maxIdx = i;
    }
    if (proj < minProj) {
      minProj = proj;
      minIdx = i;
    }
  }

  // Build continuous closed ribbon connecting the outer-side arc of `farPts` to `nearPts`.
  const path = new Path2D();
  const n = farPts.length;

  // Test which half of farPts lies further away from nearCenter along cylinder axis (-ax, -ay).
  const midA = (maxIdx + Math.floor(((minIdx - maxIdx + n) % n) / 2)) % n;
  const dotA = (farPts[midA].x - farCenter.x) * (-ax) + (farPts[midA].y - farCenter.y) * (-ay);
  const goForward = dotA >= 0;

  // Walk far outer silhouette arc from maxIdx -> minIdx
  path.moveTo(farPts[maxIdx].x, farPts[maxIdx].y);
  let idx = maxIdx;
  let guard = 0;
  const step = goForward ? 1 : -1;
  while (idx !== minIdx && guard < n) {
    idx = (idx + step + n) % n;
    path.lineTo(farPts[idx].x, farPts[idx].y);
    guard++;
  }

  // Connect seamlessly across cylinder side to nearPts[minIdx] and walk the opposite outer arc back to maxIdx
  path.lineTo(nearPts[minIdx].x, nearPts[minIdx].y);
  idx = minIdx;
  guard = 0;
  while (idx !== maxIdx && guard < n) {
    idx = (idx + step + n) % n;
    path.lineTo(nearPts[idx].x, nearPts[idx].y);
    guard++;
  }
  path.closePath();

  // Union with far ellipse so the back curved lip is always covered cleanly.
  const fullFar = new Path2D();
  fullFar.moveTo(farPts[0].x, farPts[0].y);
  for (let i = 1; i < n; i++) fullFar.lineTo(farPts[i].x, farPts[i].y);
  fullFar.closePath();

  return path;
}

/**
 * Strokes only the brightest specular arc segments of an ellipse where the outward
 * 2D rim normal aligns with the studio key light — producing crisp liquid-glass highlights.
 */
function strokeSpecularRim(
  ctx: CanvasRenderingContext2D,
  pts: ProjectedPt[],
  center: ProjectedPt,
  dirX: number,
  dirY: number,
  opts: {
    color: string;
    glowColor: string;
    coreWidth: number;
    glowWidth: number;
    threshold: number;
    peakAlpha: number;
  }
) {
  if (pts.length < 3) return;
  let maxR = 1;
  for (let i = 0; i < pts.length; i++) {
    const r = Math.hypot(pts[i].x - center.x, pts[i].y - center.y);
    if (r > maxR) maxR = r;
  }

  const startStop = Math.max(0.05, Math.min(0.85, (1 - opts.threshold) * 0.62));
  const buildSmoothGrad = (template: string, peak: number) => {
    const g = ctx.createLinearGradient(
      center.x + dirX * maxR,
      center.y + dirY * maxR,
      center.x - dirX * maxR,
      center.y - dirY * maxR
    );
    g.addColorStop(0, template.replace("ALPHA", peak.toFixed(3)));
    g.addColorStop(startStop * 0.65, template.replace("ALPHA", (peak * 0.48).toFixed(3)));
    g.addColorStop(startStop, template.replace("ALPHA", "0"));
    g.addColorStop(1, template.replace("ALPHA", "0"));
    return g;
  };

  ctx.beginPath();
  traceEllipse(ctx, pts);
  ctx.lineJoin = "round";

  // Soft wide optical glow stroke (single seamless closed path — zero beads!)
  ctx.strokeStyle = buildSmoothGrad(opts.glowColor, opts.peakAlpha * 0.42);
  ctx.lineWidth = opts.glowWidth;
  ctx.stroke();

  // Razor-sharp core highlight stroke
  ctx.strokeStyle = buildSmoothGrad(opts.color, opts.peakAlpha);
  ctx.lineWidth = opts.coreWidth;
  ctx.stroke();
}

export function renderGlowingGlassCoin(
  ctx: CanvasRenderingContext2D,
  spec: CoinSpec,
  state: CoinRuntimeState,
  width: number,
  height: number,
  light: LightVector,
  opts: {
    density: number;
    frost: number;
    glow: number;
    intensity: number;
    isDark: boolean;
  }
) {
  const minDim = Math.min(width, height);
  const radius = minDim * spec.radiusFactor * state.scale;
  if (radius < 10) return;

  const cx = state.x * width;
  const cy = state.y * height;

  // Quick offscreen cull
  if (cx < -radius * 1.9 || cx > width + radius * 1.9 || cy < -radius * 1.9 || cy > height + radius * 1.9) {
    return;
  }

  const halfT = spec.thicknessRatio * 0.52;
  const boost = state.highlightBoost;
  const effGlow = opts.glow * (1 + boost * 0.65) * opts.intensity;
  const effInt = opts.intensity * (1 + boost * 0.25);

  const faceNormal = rotatePoint({ x: 0, y: 0, z: 1 }, state.tiltX, state.flipY, state.roll);
  const frontFacing = faceNormal.z >= 0;
  const zNear = frontFacing ? halfT : -halfT;
  const zFar = frontFacing ? -halfT : halfT;
  const facingMag = Math.abs(faceNormal.z); // 0 = pure edge-on, 1 = flat face-on

  const nearOuter = buildRingPts(cx, cy, radius, 1, zNear, state.tiltX, state.flipY, state.roll);
  const farOuter = buildRingPts(cx, cy, radius, 1, zFar, state.tiltX, state.flipY, state.roll);
  const nearInner = buildRingPts(
    cx,
    cy,
    radius,
    INNER_WINDOW_RATIO,
    zNear,
    state.tiltX,
    state.flipY,
    state.roll
  );
  const recessedFloor = buildRingPts(
    cx,
    cy,
    radius,
    INNER_WINDOW_RATIO * 0.99,
    zNear - (frontFacing ? halfT * 0.34 : -halfT * 0.34),
    state.tiltX,
    state.flipY,
    state.roll
  );
  const farInner = buildRingPts(
    cx,
    cy,
    radius,
    INNER_WINDOW_RATIO,
    zFar,
    state.tiltX,
    state.flipY,
    state.roll
  );

  const nearCenter = projectPoint(
    rotatePoint({ x: 0, y: 0, z: zNear }, state.tiltX, state.flipY, state.roll),
    cx,
    cy,
    radius
  );
  const farCenter = projectPoint(
    rotatePoint({ x: 0, y: 0, z: zFar }, state.tiltX, state.flipY, state.roll),
    cx,
    cy,
    radius
  );

  // Cylinder axis vector in 2D screen space (used for smooth continuous rim shading).
  const ax = nearCenter.x - farCenter.x;
  const ay = nearCenter.y - farCenter.y;
  const axisLen = Math.hypot(ax, ay) || 1;
  const perpX = -ay / axisLen;
  const perpY = ax / axisLen;

  // Normalized 2D key light direction
  const lLen = Math.hypot(light.lx, light.ly) || 1;
  const ldx = light.lx / lLen;
  const ldy = light.ly / lLen;

  ctx.save();

  // ---------------------------------------------------------------------------
  // 0. Atmospheric luminous violet-orchid bloom halo (rich studio backlight)
  // ---------------------------------------------------------------------------
  if (effGlow > 0.01) {
    ctx.save();
    if (opts.isDark) ctx.globalCompositeOperation = "screen";
    const haloR = radius * (1.46 + effGlow * 0.42);
    const haloGrad = ctx.createRadialGradient(
      cx + ldx * radius * 0.16,
      cy + ldy * radius * 0.16,
      radius * 0.18,
      cx,
      cy,
      haloR
    );
    const haloA = Math.min(0.46, (opts.isDark ? 0.36 : 0.16) * effGlow);
    haloGrad.addColorStop(0, `rgba(232, 174, 255, ${haloA.toFixed(3)})`);
    haloGrad.addColorStop(0.38, `rgba(170, 82, 250, ${(haloA * 0.52).toFixed(3)})`);
    haloGrad.addColorStop(0.72, `rgba(104, 30, 192, ${(haloA * 0.16).toFixed(3)})`);
    haloGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Tight crisp white-orchid rim bloom anchored directly on the key-light edge
    const edgeGlowX = nearCenter.x + ldx * radius * 0.84;
    const edgeGlowY = nearCenter.y + ldy * radius * 0.84;
    const edgeR = radius * 0.54;
    const edgeBloom = ctx.createRadialGradient(edgeGlowX, edgeGlowY, 0, edgeGlowX, edgeGlowY, edgeR);
    const edgeA = Math.min(0.3, (opts.isDark ? 0.24 : 0.12) * effGlow);
    edgeBloom.addColorStop(0, `rgba(255, 246, 255, ${edgeA.toFixed(3)})`);
    edgeBloom.addColorStop(0.38, `rgba(224, 146, 255, ${(edgeA * 0.38).toFixed(3)})`);
    edgeBloom.addColorStop(1, "rgba(180, 90, 255, 0)");
    ctx.fillStyle = edgeBloom;
    ctx.beginPath();
    ctx.arc(edgeGlowX, edgeGlowY, edgeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Light-mode delicate grounded lavender-plum shadow
  if (!opts.isDark) {
    const sx = cx - light.lx * radius * 0.24;
    const sy = cy - light.ly * radius * 0.24 + radius * 0.16;
    const sg = ctx.createRadialGradient(sx, sy, radius * 0.08, sx, sy, radius * 1.12);
    sg.addColorStop(0, "rgba(76, 36, 128, 0.14)");
    sg.addColorStop(0.55, "rgba(76, 36, 128, 0.05)");
    sg.addColorStop(1, "rgba(76, 36, 128, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(sx, sy, radius * 1.04, radius * 0.86, state.roll, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---------------------------------------------------------------------------
  // 1. Far (rear) glass face & translucent amethyst inner cavity
  // ---------------------------------------------------------------------------
  ctx.beginPath();
  traceEllipse(ctx, farOuter);
  const farGrad = ctx.createLinearGradient(
    farCenter.x + ldx * radius,
    farCenter.y + ldy * radius,
    farCenter.x - ldx * radius,
    farCenter.y - ldy * radius
  );
  const tintFactor = 0.45 + opts.density * 0.55;
  if (opts.isDark) {
    farGrad.addColorStop(0, `rgba(218, 164, 255, ${(0.24 * tintFactor).toFixed(3)})`);
    farGrad.addColorStop(0.32, `rgba(116, 48, 198, ${(0.26 * tintFactor).toFixed(3)})`);
    farGrad.addColorStop(0.68, `rgba(38, 10, 68, ${(0.38 * tintFactor).toFixed(3)})`);
    farGrad.addColorStop(1, `rgba(164, 92, 242, ${(0.32 * tintFactor).toFixed(3)})`);
  } else {
    farGrad.addColorStop(0, `rgba(232, 206, 255, ${(0.55 * tintFactor).toFixed(3)})`);
    farGrad.addColorStop(0.5, `rgba(156, 102, 224, ${(0.26 * tintFactor).toFixed(3)})`);
    farGrad.addColorStop(1, `rgba(98, 44, 170, ${(0.22 * tintFactor).toFixed(3)})`);
  }
  ctx.fillStyle = farGrad;
  ctx.fill();

  // Rear inner rim bright refraction ring (shows dramatically through oblique front window!)
  ctx.beginPath();
  traceEllipse(ctx, farInner);
  ctx.strokeStyle = opts.isDark
    ? `rgba(232, 184, 255, ${(0.46 + (1 - facingMag) * 0.34).toFixed(3)})`
    : `rgba(140, 72, 220, ${(0.38 + (1 - facingMag) * 0.25).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.2, radius * 0.022);
  ctx.stroke();

  // ---------------------------------------------------------------------------
  // 2. Smooth seamless extruded outer glass cylinder rim wall (ZERO seams/creases)
  // ---------------------------------------------------------------------------
  const sideVis = Math.max(0, Math.min(1, (1 - facingMag) * 2.4));
  const envelope = sideVis > 0.04 ? buildCylinderEnvelopePath(nearOuter, farOuter, nearCenter, farCenter) : null;
  if (envelope) {
    ctx.save();
    // Clip to the visible outer cylinder side band ONLY so nothing bleeds straight across the crystal face!
    const sideOnly = new Path2D();
    sideOnly.addPath(envelope);
    sideOnly.moveTo(nearOuter[0].x, nearOuter[0].y);
    for (let i = 1; i < nearOuter.length; i++) sideOnly.lineTo(nearOuter[i].x, nearOuter[i].y);
    sideOnly.closePath();
    ctx.clip(sideOnly, "evenodd");

    // Primary cylindrical frosted-violet body gradient running across rim thickness & girth
    const rimGrad = ctx.createLinearGradient(
      cx + perpX * radius * 1.05,
      cy + perpY * radius * 1.05,
      cx - perpX * radius * 1.05,
      cy - perpY * radius * 1.05
    );
    const frostAlpha = (0.72 + opts.frost * 0.22) * sideVis;
    if (opts.isDark) {
      rimGrad.addColorStop(0, `rgba(255, 240, 255, ${Math.min(0.96, 0.92 * effInt * sideVis).toFixed(3)})`);
      rimGrad.addColorStop(0.14, `rgba(218, 138, 255, ${(0.86 * frostAlpha).toFixed(3)})`);
      rimGrad.addColorStop(0.36, `rgba(134, 54, 222, ${(0.74 * frostAlpha).toFixed(3)})`);
      rimGrad.addColorStop(0.54, `rgba(68, 22, 118, ${(0.68 * tintFactor * sideVis).toFixed(3)})`);
      rimGrad.addColorStop(0.76, `rgba(164, 82, 242, ${(0.8 * frostAlpha).toFixed(3)})`);
      rimGrad.addColorStop(0.92, `rgba(238, 182, 255, ${(0.9 * frostAlpha).toFixed(3)})`);
      rimGrad.addColorStop(1, `rgba(255, 244, 255, ${Math.min(0.96, 0.92 * effInt * sideVis).toFixed(3)})`);
    } else {
      rimGrad.addColorStop(0, `rgba(248, 236, 255, ${frostAlpha.toFixed(3)})`);
      rimGrad.addColorStop(0.18, `rgba(182, 122, 244, ${(0.76 * frostAlpha).toFixed(3)})`);
      rimGrad.addColorStop(0.48, `rgba(112, 56, 188, ${(0.62 * tintFactor * sideVis).toFixed(3)})`);
      rimGrad.addColorStop(0.76, `rgba(168, 108, 232, ${(0.72 * frostAlpha).toFixed(3)})`);
      rimGrad.addColorStop(1, `rgba(238, 210, 255, ${(0.88 * frostAlpha).toFixed(3)})`);
    }
    ctx.fillStyle = rimGrad;
    ctx.fill(sideOnly, "evenodd");

    // Secondary depth gradient along cylinder axis (bright beveled edges sandwiching smoky violet core)
    const axialGrad = ctx.createLinearGradient(farCenter.x, farCenter.y, nearCenter.x, nearCenter.y);
    axialGrad.addColorStop(0, `rgba(255, 232, 255, ${(0.52 * sideVis).toFixed(3)})`);
    axialGrad.addColorStop(0.2, `rgba(186, 104, 255, ${(0.12 * sideVis).toFixed(3)})`);
    axialGrad.addColorStop(0.5, `rgba(42, 8, 78, ${(0.36 * sideVis).toFixed(3)})`);
    axialGrad.addColorStop(0.8, `rgba(206, 134, 255, ${(0.16 * sideVis).toFixed(3)})`);
    axialGrad.addColorStop(1, `rgba(255, 242, 255, ${(0.58 * sideVis).toFixed(3)})`);
    ctx.fillStyle = axialGrad;
    ctx.fill(sideOnly, "evenodd");

    // Internal longitudinal crystal light-pipe refraction streaks (rich mirror reflections on rim wall)
    if (sideVis > 0.2) {
      ctx.save();
      if (opts.isDark) ctx.globalCompositeOperation = "screen";
      const streakPositions = [-0.88, -0.62, -0.26, 0.16, 0.56, 0.84];
      for (let s = 0; s < streakPositions.length; s++) {
        const pPos = streakPositions[s];
        const isPrimary = s === 0 || s === 5;
        const sw = radius * (isPrimary ? 0.16 : s === 2 ? 0.11 : 0.065);
        const sx0 = cx + perpX * radius * pPos;
        const sy0 = cy + perpY * radius * pPos;
        const streakGrad = ctx.createLinearGradient(
          sx0 - perpX * sw,
          sy0 - perpY * sw,
          sx0 + perpX * sw,
          sy0 + perpY * sw
        );
        const peak = Math.min(0.95, (isPrimary ? 0.78 : s === 2 ? 0.42 : 0.32) * effInt * sideVis);
        const tintColor = s === 1 ? "214, 232, 255" : s === 4 ? "255, 198, 248" : "248, 224, 255";
        streakGrad.addColorStop(0, "rgba(255,255,255,0)");
        streakGrad.addColorStop(0.42, `rgba(${tintColor}, ${peak.toFixed(3)})`);
        streakGrad.addColorStop(0.54, `rgba(255, 255, 255, ${Math.min(0.98, peak * 1.1).toFixed(3)})`);
        streakGrad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = streakGrad;
        ctx.fill(sideOnly, "evenodd");
      }

      // Bright oblique glass highlight sweep along rim mid-band
      const wallSpec = ctx.createLinearGradient(
        cx + ldx * radius,
        cy + ldy * radius,
        cx - ldx * radius,
        cy - ldy * radius
      );
      wallSpec.addColorStop(0, `rgba(255, 252, 255, ${Math.min(0.55, 0.42 * sideVis * effInt).toFixed(3)})`);
      wallSpec.addColorStop(0.28, "rgba(255, 255, 255, 0)");
      wallSpec.addColorStop(0.76, "rgba(240, 180, 255, 0)");
      wallSpec.addColorStop(1, `rgba(255, 228, 255, ${Math.min(0.42, 0.3 * sideVis * effInt).toFixed(3)})`);
      ctx.fillStyle = wallSpec;
      ctx.fill(sideOnly, "evenodd");
      ctx.restore();
    }

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 3. Recessed clear optical glass window inside the raised front flange
  // ---------------------------------------------------------------------------
  // First draw the tiny inner recessed side-step lip (gives authentic glass-dish depth)
  const innerLipPath = new Path2D();
  innerLipPath.moveTo(nearInner[0].x, nearInner[0].y);
  for (let i = 1; i < nearInner.length; i++) innerLipPath.lineTo(nearInner[i].x, nearInner[i].y);
  innerLipPath.closePath();
  innerLipPath.moveTo(recessedFloor[0].x, recessedFloor[0].y);
  for (let i = 1; i < recessedFloor.length; i++) innerLipPath.lineTo(recessedFloor[i].x, recessedFloor[i].y);
  innerLipPath.closePath();

  const innerLipGrad = ctx.createLinearGradient(
    nearCenter.x + ldx * radius * 0.85,
    nearCenter.y + ldy * radius * 0.85,
    nearCenter.x - ldx * radius * 0.85,
    nearCenter.y - ldy * radius * 0.85
  );
  innerLipGrad.addColorStop(0, "rgba(42, 10, 74, 0.72)");
  innerLipGrad.addColorStop(0.5, "rgba(182, 114, 248, 0.56)");
  innerLipGrad.addColorStop(1, "rgba(255, 236, 255, 0.88)");
  ctx.fillStyle = innerLipGrad;
  ctx.fill(innerLipPath, "evenodd");

  // Clear lens window interior: glowing lilac-lavender sheen when face-on, ultra-clear smoky amethyst when oblique!
  ctx.save();
  ctx.beginPath();
  traceEllipse(ctx, nearInner);
  ctx.clip();

  const faceOpacity = opts.isDark
    ? 0.14 + Math.pow(facingMag, 1.35) * 0.62
    : 0.24 + Math.pow(facingMag, 1.25) * 0.56;

  const faceGrad = ctx.createRadialGradient(
    nearCenter.x + ldx * radius * 0.28,
    nearCenter.y + ldy * radius * 0.28,
    radius * 0.05,
    nearCenter.x,
    nearCenter.y,
    radius * 0.96
  );
  if (opts.isDark) {
    faceGrad.addColorStop(0, `rgba(246, 226, 255, ${Math.min(0.86, faceOpacity * 1.15).toFixed(3)})`);
    faceGrad.addColorStop(0.42, `rgba(202, 152, 246, ${(faceOpacity * 0.88).toFixed(3)})`);
    faceGrad.addColorStop(0.78, `rgba(116, 56, 186, ${(faceOpacity * 0.68).toFixed(3)})`);
    faceGrad.addColorStop(1, `rgba(46, 14, 82, ${(faceOpacity * 0.72).toFixed(3)})`);
  } else {
    faceGrad.addColorStop(0, `rgba(255, 250, 255, ${Math.min(0.92, faceOpacity * 1.18).toFixed(3)})`);
    faceGrad.addColorStop(0.45, `rgba(222, 192, 252, ${(faceOpacity * 0.86).toFixed(3)})`);
    faceGrad.addColorStop(0.82, `rgba(164, 114, 224, ${(faceOpacity * 0.64).toFixed(3)})`);
    faceGrad.addColorStop(1, `rgba(112, 58, 178, ${(faceOpacity * 0.52).toFixed(3)})`);
  }
  ctx.fillStyle = faceGrad;
  ctx.fill();

  // Primary broad studio softbox diagonal glide across the clear crystal window
  const bandAng = Math.atan2(ldy, ldx) + Math.PI * 0.45;
  const bx = nearCenter.x + ldx * radius * (0.3 - facingMag * 0.16);
  const by = nearCenter.y + ldy * radius * (0.3 - facingMag * 0.16);
  const band = ctx.createLinearGradient(
    bx - Math.cos(bandAng) * radius * 0.68,
    by - Math.sin(bandAng) * radius * 0.68,
    bx + Math.cos(bandAng) * radius * 0.68,
    by + Math.sin(bandAng) * radius * 0.68
  );
  const bandPeak = Math.min(0.84, (0.24 + facingMag * 0.44 + boost * 0.18) * effInt);
  band.addColorStop(0, "rgba(255,255,255,0)");
  band.addColorStop(0.38, `rgba(244, 220, 255, ${(bandPeak * 0.62).toFixed(3)})`);
  band.addColorStop(0.48, `rgba(255, 252, 255, ${bandPeak.toFixed(3)})`);
  band.addColorStop(0.58, `rgba(220, 168, 255, ${(bandPeak * 0.52).toFixed(3)})`);
  band.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = band;
  ctx.fill();

  // Secondary razor-sharp overhead strip-light reflection gliding opposite the primary softbox
  const stripX = nearCenter.x - ldx * radius * (0.14 + (1 - facingMag) * 0.12);
  const stripY = nearCenter.y - ldy * radius * (0.14 + (1 - facingMag) * 0.12);
  const stripGrad = ctx.createLinearGradient(
    stripX - Math.cos(bandAng) * radius * 0.16,
    stripY - Math.sin(bandAng) * radius * 0.16,
    stripX + Math.cos(bandAng) * radius * 0.16,
    stripY + Math.sin(bandAng) * radius * 0.16
  );
  const stripPeak = Math.min(0.72, (0.22 + facingMag * 0.36 + boost * 0.16) * effInt);
  stripGrad.addColorStop(0, "rgba(255,255,255,0)");
  stripGrad.addColorStop(0.46, `rgba(255, 248, 255, ${stripPeak.toFixed(3)})`);
  stripGrad.addColorStop(0.54, `rgba(218, 232, 255, ${(stripPeak * 0.72).toFixed(3)})`);
  stripGrad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = stripGrad;
  ctx.fill();

  // Tight focused upper-left specular reflection just inside the key-light rim
  const keyPoolX = nearCenter.x + ldx * radius * 0.56;
  const keyPoolY = nearCenter.y + ldy * radius * 0.56;
  const keyPool = ctx.createRadialGradient(keyPoolX, keyPoolY, 0, keyPoolX, keyPoolY, radius * 0.36);
  keyPool.addColorStop(0, `rgba(255, 252, 255, ${Math.min(0.62, (0.26 + facingMag * 0.2) * effInt).toFixed(3)})`);
  keyPool.addColorStop(0.44, `rgba(232, 186, 255, ${Math.min(0.28, 0.16 * effInt).toFixed(3)})`);
  keyPool.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = keyPool;
  ctx.beginPath();
  ctx.arc(keyPoolX, keyPoolY, radius * 0.36, 0, Math.PI * 2);
  ctx.fill();

  // Internal opposite-edge prismatic caustic crescent bent through the thick rim
  const causticX = nearCenter.x - ldx * radius * 0.52;
  const causticY = nearCenter.y - ldy * radius * 0.52;
  const causticG = ctx.createRadialGradient(causticX, causticY, 0, causticX, causticY, radius * 0.62);
  causticG.addColorStop(0, `rgba(246, 186, 255, ${Math.min(0.68, (0.28 + opts.density * 0.26) * effInt).toFixed(3)})`);
  causticG.addColorStop(0.45, `rgba(196, 112, 255, ${Math.min(0.34, 0.22 * effInt).toFixed(3)})`);
  causticG.addColorStop(1, "rgba(180, 90, 255, 0)");
  ctx.fillStyle = causticG;
  ctx.beginPath();
  ctx.arc(causticX, causticY, radius * 0.62, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // ---------------------------------------------------------------------------
  // 4. Chunky raised beveled front glass flange ring (nearOuter minus nearInner)
  // ---------------------------------------------------------------------------
  const flangePath = new Path2D();
  flangePath.moveTo(nearOuter[0].x, nearOuter[0].y);
  for (let i = 1; i < nearOuter.length; i++) flangePath.lineTo(nearOuter[i].x, nearOuter[i].y);
  flangePath.closePath();
  flangePath.moveTo(nearInner[0].x, nearInner[0].y);
  for (let i = 1; i < nearInner.length; i++) flangePath.lineTo(nearInner[i].x, nearInner[i].y);
  flangePath.closePath();

  const flangeGrad = ctx.createLinearGradient(
    nearCenter.x + ldx * radius,
    nearCenter.y + ldy * radius,
    nearCenter.x - ldx * radius,
    nearCenter.y - ldy * radius
  );
  if (opts.isDark) {
    flangeGrad.addColorStop(0, `rgba(255, 246, 255, ${Math.min(0.96, 0.9 * effInt).toFixed(3)})`);
    flangeGrad.addColorStop(0.28, "rgba(216, 146, 255, 0.78)");
    flangeGrad.addColorStop(0.62, "rgba(128, 52, 212, 0.68)");
    flangeGrad.addColorStop(1, "rgba(244, 198, 255, 0.88)");
  } else {
    flangeGrad.addColorStop(0, "rgba(255, 250, 255, 0.94)");
    flangeGrad.addColorStop(0.32, "rgba(202, 152, 248, 0.82)");
    flangeGrad.addColorStop(0.68, "rgba(124, 64, 198, 0.68)");
    flangeGrad.addColorStop(1, "rgba(232, 196, 255, 0.88)");
  }
  ctx.fillStyle = flangeGrad;
  ctx.fill(flangePath, "evenodd");

  // Crisp subtle base outlines on front outer & inner bevel rings
  ctx.beginPath();
  traceEllipse(ctx, nearOuter);
  ctx.strokeStyle = opts.isDark
    ? "rgba(244, 214, 255, 0.65)"
    : "rgba(132, 68, 208, 0.45)";
  ctx.lineWidth = Math.max(0.9, radius * 0.015);
  ctx.stroke();

  ctx.beginPath();
  traceEllipse(ctx, nearInner);
  ctx.strokeStyle = opts.isDark
    ? "rgba(255, 236, 255, 0.55)"
    : "rgba(116, 56, 188, 0.4)";
  ctx.lineWidth = Math.max(0.8, radius * 0.012);
  ctx.stroke();

  // ---------------------------------------------------------------------------
  // 5. Blazing white-hot specular bevel arcs + delicate key-edge crystal glint
  // ---------------------------------------------------------------------------
  ctx.save();
  if (opts.isDark) ctx.globalCompositeOperation = "screen";

  // Primary upper-left key highlight on outer front bevel
  strokeSpecularRim(ctx, nearOuter, nearCenter, ldx, ldy, {
    color: "rgba(255, 253, 255, ALPHA)",
    glowColor: "rgba(232, 152, 255, ALPHA)",
    coreWidth: Math.max(1.6, radius * 0.028),
    glowWidth: Math.max(5.0, radius * 0.11),
    threshold: 0.02,
    peakAlpha: Math.min(1, 1.0 * effInt),
  });

  // Secondary opposite bottom-right back-bounce reflection on outer front bevel
  strokeSpecularRim(ctx, nearOuter, nearCenter, -ldx, -ldy, {
    color: "rgba(255, 240, 255, ALPHA)",
    glowColor: "rgba(216, 112, 255, ALPHA)",
    coreWidth: Math.max(1.3, radius * 0.022),
    glowWidth: Math.max(4.0, radius * 0.085),
    threshold: 0.22,
    peakAlpha: Math.min(0.98, 0.9 * effInt),
  });

  // Crisp inner recessed window sparkle opposing key light
  strokeSpecularRim(ctx, nearInner, nearCenter, -ldx, -ldy, {
    color: "rgba(255, 252, 255, ALPHA)",
    glowColor: "rgba(228, 144, 255, ALPHA)",
    coreWidth: Math.max(1.2, radius * 0.02),
    glowWidth: Math.max(3.5, radius * 0.07),
    threshold: 0.18,
    peakAlpha: Math.min(0.96, 0.88 * effInt),
  });

  // Crisp secondary inner upper-left bounce ring
  strokeSpecularRim(ctx, nearInner, nearCenter, ldx, ldy, {
    color: "rgba(234, 244, 255, ALPHA)",
    glowColor: "rgba(196, 134, 255, ALPHA)",
    coreWidth: Math.max(0.95, radius * 0.015),
    glowWidth: Math.max(2.6, radius * 0.052),
    threshold: 0.26,
    peakAlpha: Math.min(0.84, 0.72 * effInt),
  });

  // Luminous back-rim glow catching far silhouette edge
  strokeSpecularRim(ctx, farOuter, farCenter, ldx, ldy, {
    color: "rgba(255, 238, 255, ALPHA)",
    glowColor: "rgba(198, 96, 255, ALPHA)",
    coreWidth: Math.max(1.1, radius * 0.018),
    glowWidth: Math.max(3.2, radius * 0.068),
    threshold: 0.16,
    peakAlpha: Math.min(0.92, 0.82 * effInt),
  });

  // Pin-sharp jewel crystal glint + delicate anamorphic streak right at the brightest rim point
  if (opts.isDark && effGlow > 0.1) {
    let bestPt = nearOuter[0];
    let bestAlign = -Infinity;
    for (let i = 0; i < nearOuter.length; i++) {
      const dx = nearOuter[i].x - nearCenter.x;
      const dy = nearOuter[i].y - nearCenter.y;
      const align = dx * ldx + dy * ldy;
      if (align > bestAlign) {
        bestAlign = align;
        bestPt = nearOuter[i];
      }
    }
    const flareR = radius * (0.14 + effGlow * 0.08);
    const flareAlpha = Math.min(0.88, (0.5 + boost * 0.26) * effGlow * effInt);
    const flareG = ctx.createRadialGradient(bestPt.x, bestPt.y, 0, bestPt.x, bestPt.y, flareR);
    flareG.addColorStop(0, `rgba(255, 255, 255, ${flareAlpha.toFixed(3)})`);
    flareG.addColorStop(0.2, `rgba(246, 206, 255, ${(flareAlpha * 0.54).toFixed(3)})`);
    flareG.addColorStop(0.55, `rgba(196, 98, 255, ${(flareAlpha * 0.14).toFixed(3)})`);
    flareG.addColorStop(1, "rgba(180, 90, 255, 0)");
    ctx.fillStyle = flareG;
    ctx.beginPath();
    ctx.arc(bestPt.x, bestPt.y, flareR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crisp tangent glint hugging the outer rim bevel
    const tangX = -ldy;
    const tangY = ldx;
    const glintHalf = radius * 0.24;
    const glintGrad = ctx.createLinearGradient(
      bestPt.x - tangX * glintHalf,
      bestPt.y - tangY * glintHalf,
      bestPt.x + tangX * glintHalf,
      bestPt.y + tangY * glintHalf
    );
    glintGrad.addColorStop(0, "rgba(255,255,255,0)");
    glintGrad.addColorStop(0.42, `rgba(232, 224, 255, ${(flareAlpha * 0.52).toFixed(3)})`);
    glintGrad.addColorStop(0.5, `rgba(255, 255, 255, ${(flareAlpha * 0.92).toFixed(3)})`);
    glintGrad.addColorStop(0.58, `rgba(255, 214, 255, ${(flareAlpha * 0.52).toFixed(3)})`);
    glintGrad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = glintGrad;
    ctx.lineWidth = Math.max(1.2, radius * 0.016);
    ctx.beginPath();
    ctx.moveTo(bestPt.x - tangX * glintHalf, bestPt.y - tangY * glintHalf);
    ctx.lineTo(bestPt.x + tangX * glintHalf, bestPt.y + tangY * glintHalf);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

export const GlassCoins = React.forwardRef<GlassCoinsHandle, GlassCoinsProps>(
  function GlassCoins(
    {
      density = 0.55,
      frost = 0.45,
      glow = 0.5,
      intensity = 1,
      lightAngle = 1,
      interactive = true,
      flick = 1,
      pulse = 1,
      parallax = 0.5,
      paused = false,
      quality = 1,
      theme = "dark",
      children,
      globalPointer = false,
      layerOpacity = 1,
      className,
      style,
    },
    ref
  ) {
    const rootRef = React.useRef<HTMLDivElement>(null);
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const [reducedMotion, setReducedMotion] = React.useState(false);

    const propsRef = React.useRef({
      density,
      frost,
      glow,
      intensity,
      lightAngle,
      interactive,
      flick,
      pulse,
      parallax,
      paused,
      quality,
      theme,
      layerOpacity,
    });
    propsRef.current = {
      density,
      frost,
      glow,
      intensity,
      lightAngle,
      interactive,
      flick,
      pulse,
      parallax,
      paused,
      quality,
      theme,
      layerOpacity,
    };

    const statesRef = React.useRef<CoinRuntimeState[]>(
      createInitialCoinStates(RENGIV_COIN_SPECS, false)
    );
    const pointerRef = React.useRef({
      targetX: 0.5,
      targetY: 0.5,
      currX: 0.5,
      currY: 0.5,
      lastMoveX: 0.5,
      lastMoveY: 0.5,
      lastMoveTime: 0,
    });
    const renderOneFrameRef = React.useRef<(() => void) | null>(null);

    const triggerPulse = React.useCallback((nx = 0.5, ny = 0.5) => {
      const p = propsRef.current;
      if (p.pulse <= 0 || p.paused) return;
      const origin = { x: clampUnit(nx, 0.5), y: clampUnit(ny, 0.5), strength: p.pulse };
      statesRef.current = statesRef.current.map((s) => applyPulseImpulse(s, origin));
    }, []);

    React.useImperativeHandle(
      ref,
      () => ({
        pulse: triggerPulse,
      }),
      [triggerPulse]
    );

    React.useEffect(() => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(mq.matches);
      const onChange = () => setReducedMotion(mq.matches);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }, []);

    React.useEffect(() => {
      const root = rootRef.current;
      const canvas = canvasRef.current;
      if (!root || !canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let width = 1;
      let height = 1;
      let isMobile = false;
      let visible = true;
      let rafId = 0;
      let lastTime = performance.now();
      let elapsed = 0;

      const resize = () => {
        const rect = root.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(240, rect.height);
        isMobile = width < 768;
        const q = clampQuality(propsRef.current.quality);
        const baseDpr = Math.min(window.devicePixelRatio || 1, 2);
        const dpr = Math.max(0.75, baseDpr * q);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const draw = (dt: number) => {
        const p = propsRef.current;
        const isPaused = p.paused || reducedMotion;
        const isDark = p.theme !== "light";

        if (!isPaused) {
          elapsed += dt;
        }

        const ptr = pointerRef.current;
        const ease = isPaused ? 1 : Math.min(1, dt * 4.5);
        ptr.currX += (ptr.targetX - ptr.currX) * ease;
        ptr.currY += (ptr.targetY - ptr.currY) * ease;

        const nextStates = new Array<CoinRuntimeState>(RENGIV_COIN_SPECS.length);
        for (let i = 0; i < RENGIV_COIN_SPECS.length; i++) {
          nextStates[i] = stepCoinState(statesRef.current[i], RENGIV_COIN_SPECS[i], {
            dt,
            elapsed,
            paused: isPaused,
            isMobile,
            pointerX: ptr.currX,
            pointerY: ptr.currY,
            parallax: p.interactive ? p.parallax : 0,
          });
        }
        statesRef.current = nextStates;

        ctx.clearRect(0, 0, width, height);

        const light = computeLightVector(p.lightAngle);

        // Sort smoothly by cascade progress so advancing coins overlap naturally like the reference video
        const order = RENGIV_COIN_SPECS.map((spec, idx) => ({ spec, state: nextStates[idx] })).sort(
          (a, b) => a.state.progress - b.state.progress
        );

        const renderOpts = {
          density: Math.max(0, Math.min(1, p.density)),
          frost: Math.max(0, Math.min(1, p.frost)),
          glow: Math.max(0, Math.min(1, p.glow)),
          intensity: Math.max(0.2, Math.min(2, p.intensity)),
          isDark,
        };

        const alpha = Math.max(0.05, Math.min(1, p.layerOpacity));
        ctx.save();
        ctx.globalAlpha = alpha;
        for (let i = 0; i < order.length; i++) {
          renderGlowingGlassCoin(ctx, order[i].spec, order[i].state, width, height, light, renderOpts);
        }
        ctx.restore();
      };

      renderOneFrameRef.current = () => {
        resize();
        draw(0);
      };

      resize();
      draw(0);

      const ro = new ResizeObserver(() => {
        resize();
        draw(0);
      });
      ro.observe(root);

      const io = new IntersectionObserver((entries) => {
        visible = entries[0] ? entries[0].isIntersecting : true;
        if (visible) lastTime = performance.now();
      });
      io.observe(root);

      if (!(propsRef.current.paused || reducedMotion)) {
        const tick = (now: number) => {
          rafId = requestAnimationFrame(tick);
          if (!visible) return;
          const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
          lastTime = now;
          draw(dt);
        };
        rafId = requestAnimationFrame(tick);
      }

      return () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        io.disconnect();
        renderOneFrameRef.current = null;
      };
    }, [reducedMotion, paused, quality]);

    React.useEffect(() => {
      if (paused || reducedMotion) {
        renderOneFrameRef.current?.();
      }
    }, [theme, density, frost, glow, intensity, lightAngle, paused, reducedMotion]);

    const handlePointerMoveEvent = React.useCallback((clientX: number, clientY: number) => {
      const p = propsRef.current;
      if (!p.interactive || !rootRef.current) return;
      const rect = rootRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = clampUnit((clientX - rect.left) / rect.width, 0.5);
      const ny = clampUnit((clientY - rect.top) / rect.height, 0.5);
      const ptr = pointerRef.current;
      ptr.targetX = nx;
      ptr.targetY = ny;

      const now = performance.now();
      const dt = Math.max(0.008, (now - ptr.lastMoveTime) / 1000);
      if (p.flick > 0 && !p.paused && !reducedMotion && ptr.lastMoveTime > 0 && dt < 0.12) {
        const vx = (nx - ptr.lastMoveX) / dt;
        const vy = (ny - ptr.lastMoveY) / dt;
        if (Math.hypot(vx, vy) > 0.08) {
          statesRef.current = statesRef.current.map((s) =>
            applyPointerFlick(s, nx, ny, vx, vy, p.flick * 0.34)
          );
        }
      }
      ptr.lastMoveX = nx;
      ptr.lastMoveY = ny;
      ptr.lastMoveTime = now;
    }, [reducedMotion]);

    const handlePointerLeaveEvent = React.useCallback(() => {
      pointerRef.current.targetX = 0.5;
      pointerRef.current.targetY = 0.5;
    }, []);

    const handleClickEvent = React.useCallback((clientX: number, clientY: number, target: HTMLElement | null) => {
      const p = propsRef.current;
      if (!p.interactive || !rootRef.current || p.pulse <= 0) return;
      if (
        target?.closest(
          "button, a, input, select, textarea, [role='listbox'], [role='dialog'], [data-testid='rengiv-globe-canvas']"
        )
      ) {
        return;
      }
      const rect = rootRef.current.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return;
      }
      const nx = clampUnit((clientX - rect.left) / Math.max(1, rect.width), 0.5);
      const ny = clampUnit((clientY - rect.top) / Math.max(1, rect.height), 0.5);
      triggerPulse(nx, ny);
    }, [triggerPulse]);

    React.useEffect(() => {
      if (!globalPointer || !interactive) return;
      const onMove = (e: PointerEvent) => handlePointerMoveEvent(e.clientX, e.clientY);
      const onLeave = () => handlePointerLeaveEvent();
      const onClick = (e: MouseEvent) =>
        handleClickEvent(e.clientX, e.clientY, e.target as HTMLElement | null);

      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      window.addEventListener("click", onClick);
      return () => {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("click", onClick);
      };
    }, [globalPointer, interactive, handlePointerMoveEvent, handlePointerLeaveEvent, handleClickEvent]);

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (globalPointer) return;
      handlePointerMoveEvent(e.clientX, e.clientY);
    };

    const handlePointerLeave = () => {
      if (globalPointer) return;
      handlePointerLeaveEvent();
    };

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (globalPointer) return;
      handleClickEvent(e.clientX, e.clientY, e.target as HTMLElement | null);
    };

    return (
      <div
        ref={rootRef}
        className={`relative min-h-[240px] w-full overflow-hidden ${
          globalPointer ? "pointer-events-none" : ""
        } ${className ?? ""}`}
        style={style}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          data-testid="glass-coins-canvas"
          data-coin-count={RENGIV_COIN_SPECS.length}
          data-paused={paused || reducedMotion ? "true" : "false"}
          data-reduced-motion={reducedMotion ? "true" : "false"}
          data-theme={theme}
          className="pointer-events-none absolute inset-0 h-full w-full block"
        />
        {children && <div className="relative z-10 h-full w-full">{children}</div>}
      </div>
    );
  }
);

export default GlassCoins;
