/**
 * Pure gymnast's ribbon Verlet physics & 3D twist quad geometry.
 * Decoupled from Canvas/DOM so ribbon dynamics and front/back face flipping can be unit-tested.
 */

export interface RibbonNode {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  twist: number;
}

export interface RibbonConfig {
  segments: number;
  segmentLength: number;
  width: number;
  damping: number;
  gravity: number;
  flutter: number;
  headFollow: number;
  constraintIterations: number;
}

export interface RibbonQuad {
  /** Four corner points in order: topStart, topEnd, bottomEnd, bottomStart */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  x3: number;
  y3: number;
  /** True when the front face is visible, false when twisted to show the back face */
  isFront: boolean;
  /** Normalized facing intensity [0..1] for satin fold shading (0 = edge-on fold, 1 = flat facing) */
  facing: number;
  /** Normalized position along the ribbon [0..1] (0 = cursor head, 1 = tail tip) */
  t: number;
}

export const DEFAULT_RIBBON_CONFIG: RibbonConfig = {
  segments: 38,
  segmentLength: 9,
  width: 22,
  damping: 0.905,
  gravity: 0.14,
  flutter: 0.42,
  headFollow: 0.52,
  constraintIterations: 5,
};

export function createRibbonNodes(startX: number, startY: number, config: RibbonConfig): RibbonNode[] {
  const count = Math.max(4, Math.round(config.segments));
  return Array.from({ length: count }, (_, i) => ({
    x: startX - i * config.segmentLength * 0.45,
    y: startY + i * 0.6,
    prevX: startX - i * config.segmentLength * 0.45,
    prevY: startY + i * 0.6,
    twist: i * 0.08,
  }));
}

/**
 * Smooth gymnast's ribbon taper profile [0..1]:
 * Slender near the cursor attachment, full lush body in the middle, silky tapered point at the tail.
 */
export function ribbonWidthProfile(t: number): number {
  const clamped = t <= 0 ? 0 : t >= 1 ? 1 : t;
  const headRamp = Math.min(1, clamped / 0.14);
  const headEase = 0.28 + 0.72 * Math.sin(headRamp * (Math.PI / 2));
  const tailFade = Math.pow(1 - clamped, 0.72);
  return headEase * tailFade;
}

/**
 * Steps the gymnast's ribbon physics by one tick toward (targetX, targetY).
 * Returns the instantaneous head movement speed (useful for idle sleep detection).
 */
export function stepRibbonNodes(
  nodes: RibbonNode[],
  targetX: number,
  targetY: number,
  elapsedSec: number,
  config: RibbonConfig
): number {
  const n = nodes.length;
  if (n < 2) return 0;

  const head = nodes[0];
  const oldHeadX = head.x;
  const oldHeadY = head.y;
  head.prevX = head.x;
  head.prevY = head.y;
  head.x += (targetX - head.x) * config.headFollow;
  head.y += (targetY - head.y) * config.headFollow;

  const headDx = head.x - oldHeadX;
  const headDy = head.y - oldHeadY;
  const headSpeed = Math.hypot(headDx, headDy);

  // 1. Verlet integration + aerodynamic flutter for trailing body nodes
  const flutterAmp = config.flutter * Math.min(2.4, 0.25 + headSpeed * 0.09);
  for (let i = 1; i < n; i++) {
    const node = nodes[i];
    const t = i / (n - 1);
    const vx = (node.x - node.prevX) * config.damping;
    const vy = (node.y - node.prevY) * config.damping;

    node.prevX = node.x;
    node.prevY = node.y;

    // Gentle perpendicular travelling silk wave along the ribbon tail
    const prev = nodes[i - 1];
    const segDx = node.x - prev.x;
    const segDy = node.y - prev.y;
    const segLen = Math.hypot(segDx, segDy) || 1;
    const perpX = -segDy / segLen;
    const perpY = segDx / segLen;
    const wave = Math.sin(elapsedSec * 8.5 - i * 0.44) * flutterAmp * t;

    node.x += vx + perpX * wave;
    node.y += vy + config.gravity * (0.35 + t * 0.9) + perpY * wave;
  }

  // 2. Position-based segment length constraints (preserves crisp ribbon length)
  for (let iter = 0; iter < config.constraintIterations; iter++) {
    for (let i = 1; i < n; i++) {
      const prev = nodes[i - 1];
      const curr = nodes[i];
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const diff = (dist - config.segmentLength) / dist;

      if (i === 1) {
        // Pin segment 0 solidly to the cursor head
        curr.x -= dx * diff;
        curr.y -= dy * diff;
      } else {
        prev.x += dx * diff * 0.32;
        prev.y += dy * diff * 0.32;
        curr.x -= dx * diff * 0.68;
        curr.y -= dy * diff * 0.68;
      }
    }
  }

  // 3. Propagate 3D ribbon twist from curvature + smooth travelling fold
  const turnBias = Math.atan2(headDy, headDx || 0.001);
  head.twist += ((Math.sin(elapsedSec * 1.9 + turnBias * 0.6) * 0.55) - head.twist) * 0.14;

  for (let i = 1; i < n; i++) {
    const prev = nodes[i - 1];
    const curr = nodes[i];
    const next = nodes[Math.min(n - 1, i + 1)];

    // Compute local signed turning angle so loops & direction changes naturally flip the ribbon
    const ax = curr.x - prev.x;
    const ay = curr.y - prev.y;
    const bx = next.x - curr.x;
    const by = next.y - curr.y;
    const cross = ax * by - ay * bx;
    const norm = (Math.hypot(ax, ay) * Math.hypot(bx, by)) || 1;
    const curvature = Math.max(-1, Math.min(1, cross / norm));

    // Propagate previous node's twist smoothly down the spine + gentle helical turn
    const targetTwist = prev.twist + 0.115 + curvature * 0.65;
    curr.twist += (targetTwist - curr.twist) * 0.28;
  }

  return headSpeed;
}

/**
 * Builds renderable 3D-projected ribbon quads with explicit front/back face classification
 * and satin lighting intensity.
 */
export function buildRibbonQuads(nodes: RibbonNode[], width: number): RibbonQuad[] {
  const n = nodes.length;
  if (n < 2) return [];

  const leftX = new Float64Array(n);
  const leftY = new Float64Array(n);
  const rightX = new Float64Array(n);
  const rightY = new Float64Array(n);
  const cosTwist = new Float64Array(n);

  for (let i = 0; i < n; i++) {
    const prev = nodes[Math.max(0, i - 1)];
    const next = nodes[Math.min(n - 1, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;

    const t = i / (n - 1);
    const c = Math.cos(nodes[i].twist);
    cosTwist[i] = c;

    // Signed half-width naturally crosses through zero at twist inflection folds
    const halfW = (width * 0.5) * ribbonWidthProfile(t) * c;
    leftX[i] = nodes[i].x + nx * halfW;
    leftY[i] = nodes[i].y + ny * halfW;
    rightX[i] = nodes[i].x - nx * halfW;
    rightY[i] = nodes[i].y - ny * halfW;
  }

  const quads: RibbonQuad[] = [];
  for (let i = 0; i < n - 1; i++) {
    const avgCos = (cosTwist[i] + cosTwist[i + 1]) * 0.5;
    quads.push({
      x0: leftX[i],
      y0: leftY[i],
      x1: leftX[i + 1],
      y1: leftY[i + 1],
      x2: rightX[i + 1],
      y2: rightY[i + 1],
      x3: rightX[i],
      y3: rightY[i],
      isFront: avgCos >= 0,
      facing: Math.min(1, Math.abs(avgCos)),
      t: i / (n - 1),
    });
  }

  return quads;
}

/**
 * Parses a #RRGGBB hex string and blends it toward a highlight/shadow factor
 * to produce crisp satin sheen without introducing unrelated hues.
 */
export function shadeHexColor(hex: string, factor: number): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return hex;

  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  // For very dark inks, lift gently toward satin charcoal on crests; for light cream, shade softly in folds
  const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (luma < 0.25) {
    const lift = Math.max(0, (1 - factor) * 28);
    return `rgb(${clampByte(r + lift)}, ${clampByte(g + lift)}, ${clampByte(b + lift)})`;
  }
  const shade = 0.86 + 0.14 * factor;
  return `rgb(${clampByte(r * shade)}, ${clampByte(g * shade)}, ${clampByte(b * shade)})`;
}
