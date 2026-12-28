export const HERO_PALETTE = {
  bgMain: "#050505",
  bgSecondary: "#0A0707",
  textPrimary: "#F5F5F5",
  textSecondary: "#A1A1AA",
  accent: "#D92F42",
  highlight: "#FF354F",
  deepCrimson: "#650D1B",
  shadow: "#180306",
} as const;

export interface HeroPrimaryNavItem {
  label: string;
  href: string;
}

export const HERO_PRIMARY_NAV: HeroPrimaryNavItem[] = [
  { label: "Explore", href: "#marketplace-showcase" },
  { label: "Marketplace", href: "#rent-or-buy" },
  { label: "About", href: "#ecosystem" },
];

export type HeroBreakpoint = "desktop" | "tablet" | "mobile";

export interface SculptureViewportConfig {
  breakpoint: HeroBreakpoint;
  position: [number, number, number];
  scale: number;
  cameraZ: number;
  fov: number;
  lookAt: [number, number, number];
  segmentMultiplier: number;
  maxDpr: number;
  parallaxStrength: number;
}

export interface LoftProfileParams {
  baseRadius: number;
  aspectX: number;
  aspectY: number;
  pinchFreq: number;
  pinchAmp: number;
  lobeFreq: number;
  lobeAmp: number;
  ridgeAmp: number;
  phase: number;
}

/**
 * Computes responsive composition constants so the organic sculpture anchors
 * center-right on desktop, scales cleanly on tablet, and frames behind/above
 * the left-aligned headline on mobile without clipping or crowding copy.
 */
export function resolveSculptureViewportConfig(width: number): SculptureViewportConfig {
  const safeWidth = Number.isFinite(width) && width > 0 ? width : 1440;

  if (safeWidth < 640) {
    return {
      breakpoint: "mobile",
      position: [0.0, 1.24, 0],
      scale: 0.58,
      cameraZ: 8.6,
      fov: 42,
      lookAt: [0, 0.25, 0],
      segmentMultiplier: 0.72,
      maxDpr: 1.5,
      parallaxStrength: 0.22,
    };
  }

  if (safeWidth < 1024) {
    return {
      breakpoint: "tablet",
      position: [1.38, 0.1, 0],
      scale: 0.72,
      cameraZ: 8.1,
      fov: 38,
      lookAt: [0.22, 0.0, 0],
      segmentMultiplier: 0.85,
      maxDpr: 1.75,
      parallaxStrength: 0.5,
    };
  }

  return {
    breakpoint: "desktop",
    position: [2.02, 0.04, 0],
    scale: 0.84,
    cameraZ: 7.75,
    fov: 36,
    lookAt: [0.35, 0.0, 0],
    segmentMultiplier: 1.0,
    maxDpr: 2,
    parallaxStrength: 0.85,
  };
}

/**
 * Smooth cubic-out ramp used for the initial fade-from-darkness lighting reveal
 * and subtle camera settle.
 */
export function computeEntranceProgress(elapsedSec: number, durationSec: number = 1.5): number {
  if (!Number.isFinite(elapsedSec) || elapsedSec <= 0) return 0;
  if (!Number.isFinite(durationSec) || durationSec <= 0) return 1;
  const t = Math.min(1, elapsedSec / durationSec);
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Restrained pointer parallax normalizer clamped to [-1, 1] with deadzone-free
 * soft curve so cursor interaction always feels architectural and weighted.
 */
export function clampParallaxTarget(nx: number, ny: number): { x: number; y: number } {
  const clamp = (v: number) => {
    if (!Number.isFinite(v)) return 0;
    return Math.max(-1, Math.min(1, v));
  };
  const cx = clamp(nx);
  const cy = clamp(ny);
  return {
    x: cx * (1 - 0.15 * Math.abs(cx)),
    y: cy * (1 - 0.15 * Math.abs(cy)),
  };
}

/**
 * Evaluates a smooth, strictly 2π-periodic asymmetrical organic cross-section
 * offset (x, y) in the curve's local frame so closed loops weld seamlessly with
 * zero jump discontinuity between u = 0 and u = 1.
 */
export function evaluateCrossSectionPoint(
  u: number,
  theta: number,
  params: LoftProfileParams
): { rx: number; ry: number } {
  const twoPi = Math.PI * 2;
  const uAngle = u * twoPi;

  const pinch =
    1 + params.pinchAmp * Math.sin(uAngle * params.pinchFreq + params.phase);
  const secondarySwell =
    1 +
    params.lobeAmp *
      Math.cos(uAngle * params.lobeFreq - params.phase * 1.35) *
      (0.6 + 0.4 * Math.sin(theta * 2 + uAngle));
  const ridge =
    1 +
    params.ridgeAmp *
      Math.sin(theta * 2 + uAngle * 2.0 + params.phase) *
      (0.55 + 0.45 * Math.cos(uAngle + params.phase));

  // Strictly integer u-harmonic (1.0) so closed loops match identically at u=0 and u=1
  const asymmetry = 1 + 0.12 * Math.sin(theta - uAngle + params.phase);
  const scale = Math.max(0.08, params.baseRadius * pinch * secondarySwell * ridge * asymmetry);

  const rx = Math.cos(theta) * scale * params.aspectX;
  const ry = Math.sin(theta) * scale * params.aspectY;

  return { rx, ry };
}
