export interface ContainerScrollRange {
  rotateStart: number;
  rotateEnd: number;
  scaleStart: number;
  scaleEnd: number;
  headerTranslateStart: number;
  headerTranslateEnd: number;
  cardTranslateStart: number;
  cardTranslateEnd: number;
}

export const MOBILE_BREAKPOINT_PX = 768;

/**
 * Returns calibrated Framer Motion scroll transform ranges for Manu Arora's
 * Container Scroll Animation across desktop, mobile, and reduced-motion modes.
 */
export function getContainerScrollRange(
  isMobile: boolean,
  prefersReducedMotion: boolean
): ContainerScrollRange {
  if (prefersReducedMotion) {
    return {
      rotateStart: 0,
      rotateEnd: 0,
      scaleStart: 1,
      scaleEnd: 1,
      headerTranslateStart: 0,
      headerTranslateEnd: 0,
      cardTranslateStart: 0,
      cardTranslateEnd: 0,
    };
  }

  if (isMobile) {
    return {
      rotateStart: 16,
      rotateEnd: 0,
      scaleStart: 0.86,
      scaleEnd: 1,
      headerTranslateStart: 0,
      headerTranslateEnd: -48,
      cardTranslateStart: 18,
      cardTranslateEnd: 0,
    };
  }

  return {
    rotateStart: 22,
    rotateEnd: 0,
    scaleStart: 1.05,
    scaleEnd: 1,
    headerTranslateStart: 0,
    headerTranslateEnd: -100,
    cardTranslateStart: 24,
    cardTranslateEnd: 0,
  };
}

/**
 * Clamps scroll progress to [0, 1] and computes an exact interpolated snapshot
 * for deterministic verification and tests.
 */
export function interpolateContainerScroll(
  progress: number,
  isMobile: boolean,
  prefersReducedMotion: boolean
): {
  rotateX: number;
  scale: number;
  headerY: number;
  cardY: number;
} {
  const t = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const range = getContainerScrollRange(isMobile, prefersReducedMotion);
  const lerp = (a: number, b: number) => a + (b - a) * t;

  return {
    rotateX: lerp(range.rotateStart, range.rotateEnd),
    scale: lerp(range.scaleStart, range.scaleEnd),
    headerY: lerp(range.headerTranslateStart, range.headerTranslateEnd),
    cardY: lerp(range.cardTranslateStart, range.cardTranslateEnd),
  };
}
