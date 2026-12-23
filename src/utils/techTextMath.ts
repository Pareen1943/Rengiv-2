/**
 * Pure deterministic math & spring physics helpers for TechText.
 * Decoupled from DOM/SVG so behavior can be directly unit-tested.
 */

export interface GlyphSpringState {
  /** Vertical displacement in px (negative = kicked upward). */
  y: number;
  /** Vertical velocity in px/s. */
  vy: number;
  /** Slight angular tilt in degrees during kick/settle. */
  rot: number;
  /** Angular velocity in deg/s. */
  vrot: number;
  /** Recent kick highlight intensity [0..1] that keeps outline visible while bouncing. */
  kickGlow: number;
}

export interface AssembleTransform {
  dx: number;
  dy: number;
  outlineOpacity: number;
  solidOpacity: number;
  settled: boolean;
}

export interface SpeckDef {
  /** Normalized x inside glyph bounding box [-0.15..1.15]. */
  nx: number;
  /** Normalized y inside glyph bounding box [-0.1..1.1]. */
  ny: number;
  /** Pixel square size (1.5 to 3). */
  size: number;
  /** Phase offset in radians for deterministic blink cadence. */
  phase: number;
  /** Blink frequency multiplier. */
  freq: number;
}

export function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

/** Smooth hermite interpolation for soft proximity falloff. */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Computes responsive font size so the full wordmark (including trailing ".")
 * fits cleanly inside the container without horizontal clipping or overflow.
 */
export function computeFittedFontSize(params: {
  desiredFontSize: number;
  measuredWidthAt100: number;
  containerWidth: number;
  containerHeight: number;
  horizontalPadding?: number;
  maxHeightRatio?: number;
  minFontSize?: number;
}): number {
  const {
    desiredFontSize,
    measuredWidthAt100,
    containerWidth,
    containerHeight,
    horizontalPadding = 40,
    maxHeightRatio = 0.72,
    minFontSize = 36,
  } = params;

  if (containerWidth <= 0 || containerHeight <= 0 || measuredWidthAt100 <= 0) {
    return Math.max(minFontSize, desiredFontSize);
  }

  const availW = Math.max(120, containerWidth - horizontalPadding * 2);
  const byWidth = (availW / measuredWidthAt100) * 100;
  const byHeight = containerHeight * maxHeightRatio;
  const fitted = Math.min(desiredFontSize, byWidth, byHeight);
  return Math.max(minFontSize, Math.floor(fitted));
}

/**
 * Pointer proximity reveal strength [0..1] for a single glyph center.
 * `softness` controls how gradual the falloff is across `reach`.
 */
export function computePointerReveal(params: {
  pointerX: number;
  pointerY: number;
  glyphCx: number;
  glyphCy: number;
  reach: number;
  softness: number;
  active: boolean;
}): number {
  const { pointerX, pointerY, glyphCx, glyphCy, reach, softness, active } = params;
  if (!active || reach <= 0) return 0;

  const dist = Math.hypot(pointerX - glyphCx, pointerY - glyphCy);
  if (dist >= reach) return 0;

  const s = clamp01(softness);
  const innerRadius = reach * (1 - s) * 0.65;
  if (dist <= innerRadius) return 1;

  const normalized = 1 - (dist - innerRadius) / Math.max(1, reach - innerRadius);
  return smoothstep(0, 1, normalized);
}

/**
 * Calm periodic idle sweep wave [0..1] moving left-to-right across the wordmark
 * with a clean rest pause between passes so the brand mark feels composed.
 */
export function computeSweepReveal(params: {
  elapsedSec: number;
  glyphCx: number;
  wordLeft: number;
  wordWidth: number;
  reach: number;
  speed: number;
  enabled: boolean;
}): number {
  const { elapsedSec, glyphCx, wordLeft, wordWidth, reach, speed, enabled } = params;
  if (!enabled || wordWidth <= 0 || speed <= 0) return 0;

  const cycleDuration = 5.4 / Math.max(0.15, speed);
  const activeRatio = 0.56; // 56% gentle scan, 44% calm solid pause
  const phase = (elapsedSec % cycleDuration) / cycleDuration;
  if (phase > activeRatio) return 0;

  const progress = phase / activeRatio;
  const pad = Math.max(90, reach * 0.85);
  const scanX = wordLeft - pad + progress * (wordWidth + pad * 2);
  const bandHalfWidth = Math.max(75, reach * 0.68);
  const dist = Math.abs(glyphCx - scanX);
  if (dist >= bandHalfWidth) return 0;

  const raw = 1 - dist / bandHalfWidth;
  return smoothstep(0, 1, raw) * 0.92;
}

/**
 * Staggered `intro="assemble"` interpolation for each glyph over `introDuration`.
 */
export function computeAssembleTransform(params: {
  intro: string;
  elapsedSec: number;
  durationSec: number;
  index: number;
  count: number;
  reducedMotion: boolean;
}): AssembleTransform {
  const { intro, elapsedSec, durationSec, index, count, reducedMotion } = params;
  if (reducedMotion || intro !== "assemble" || durationSec <= 0) {
    return { dx: 0, dy: 0, outlineOpacity: 0, solidOpacity: 1, settled: true };
  }

  const safeCount = Math.max(1, count);
  const staggerSpan = durationSec * 0.42;
  const letterWindow = durationSec - staggerSpan;
  const start = (index / Math.max(1, safeCount - 1)) * staggerSpan;
  const localT = clamp01((elapsedSec - start) / Math.max(0.08, letterWindow));

  if (localT >= 1) {
    return { dx: 0, dy: 0, outlineOpacity: 0, solidOpacity: 1, settled: true };
  }

  // Deterministic alternating offsets for technical assembly feel
  const seed = Math.sin((index + 1) * 12.9898) * 43758.5453;
  const frac = seed - Math.floor(seed);
  const dirY = index % 2 === 0 ? -1 : 1;
  const startDy = dirY * (26 + frac * 18);
  const startDx = (index - (safeCount - 1) / 2) * 8;

  // Smooth cubic-out deceleration
  const easePos = 1 - Math.pow(1 - localT, 3);
  const dx = startDx * (1 - easePos);
  const dy = startDy * (1 - easePos);

  // Dashed outline appears first, then solid ink fills in cleanly
  const outlineOpacity =
    localT < 0.55 ? smoothstep(0, 0.25, localT) : 1 - smoothstep(0.55, 1, localT);
  const solidOpacity = smoothstep(0.38, 0.96, localT);

  return { dx, dy, outlineOpacity, solidOpacity, settled: false };
}

export function createInitialSprings(count: number): GlyphSpringState[] {
  return Array.from({ length: count }, () => ({
    y: 0,
    vy: 0,
    rot: 0,
    vrot: 0,
    kickGlow: 0,
  }));
}

/**
 * Applies a click-kick impulse to `clickedIndex` and a decaying ripple to neighbors.
 */
export function applyClickKick(
  springs: GlyphSpringState[],
  clickedIndex: number,
  fontSize: number
): void {
  if (clickedIndex < 0 || clickedIndex >= springs.length) return;
  const baseImpulse = -Math.max(320, fontSize * 3.1);

  for (let i = 0; i < springs.length; i++) {
    const dist = Math.abs(i - clickedIndex);
    if (dist > 3) continue;
    const falloff = dist === 0 ? 1 : dist === 1 ? 0.44 : dist === 2 ? 0.18 : 0.08;
    const s = springs[i];
    s.vy += baseImpulse * falloff;
    const tiltDir = i === clickedIndex ? (i % 2 === 0 ? -1 : 1) : Math.sign(i - clickedIndex);
    s.vrot += tiltDir * 85 * falloff;
    s.kickGlow = Math.max(s.kickGlow, dist === 0 ? 1 : 0.65 * falloff);
  }
}

/**
 * Advances spring physics for a single glyph by `dt` seconds.
 * `bounce` [0..1] controls underdamped spring rebound (0.25 = crisp tactile bounce).
 */
export function stepGlyphSpring(state: GlyphSpringState, dt: number, bounce: number): boolean {
  const clampedDt = Math.min(0.04, Math.max(0.001, dt));
  const b = clamp01(bounce);
  const stiffness = 240 + b * 140;
  // Lower damping with higher bounce; bounce=0.25 gives a refined 1-2 cycle settle
  const damping = 18 - b * 10;

  const ay = -stiffness * state.y - damping * state.vy;
  state.vy += ay * clampedDt;
  state.y += state.vy * clampedDt;

  const arot = -(stiffness * 0.85) * state.rot - (damping * 0.95) * state.vrot;
  state.vrot += arot * clampedDt;
  state.rot += state.vrot * clampedDt;

  if (state.kickGlow > 0) {
    state.kickGlow = Math.max(0, state.kickGlow - clampedDt * 1.45);
  }

  const moving =
    Math.abs(state.y) > 0.08 ||
    Math.abs(state.vy) > 0.35 ||
    Math.abs(state.rot) > 0.04 ||
    state.kickGlow > 0.01;

  if (!moving) {
    state.y = 0;
    state.vy = 0;
    state.rot = 0;
    state.vrot = 0;
    state.kickGlow = 0;
  }
  return moving;
}

/**
 * Deterministic seeded micro-specks per glyph so layout is stable across frames.
 */
export function generateGlyphSpecks(glyphIndex: number, specksPerGlyph: number): SpeckDef[] {
  const count = Math.max(0, Math.min(24, Math.round(specksPerGlyph)));
  const out: SpeckDef[] = [];
  for (let i = 0; i < count; i++) {
    const h1 = Math.sin((glyphIndex * 31 + i * 17 + 1) * 12.9898) * 43758.5453;
    const h2 = Math.sin((glyphIndex * 47 + i * 29 + 3) * 78.233) * 24634.6345;
    const h3 = Math.sin((glyphIndex * 19 + i * 41 + 7) * 45.164) * 19384.2134;
    const r1 = h1 - Math.floor(h1);
    const r2 = h2 - Math.floor(h2);
    const r3 = h3 - Math.floor(h3);

    // Place specks slightly biased around the perimeter and inside glyph bounds
    out.push({
      nx: -0.12 + r1 * 1.24,
      ny: -0.08 + r2 * 1.16,
      size: 1.5 + r3 * 1.6,
      phase: r1 * Math.PI * 2,
      freq: 2.2 + r2 * 3.4,
    });
  }
  return out;
}
