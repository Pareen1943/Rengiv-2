/**
 * Pure simulation and diagonal wave-flow math for Rengiv's Glass Coins hero.
 * Models a seamless diagonal cascade of thick beveled glass coins flowing from
 * top-left to bottom-right while a continuous staggered flip wave propagates
 * down the chain — matching the React Bits Pro Glass Coins motion reference.
 */

export interface CoinSpec {
  id: string;
  /** Initial slot index along the diagonal cascade (0..N-1). */
  slotIndex: number;
  /** Normalized offset along the diagonal loop path [0, 1). */
  baseProgress: number;
  /** Subtle per-coin perpendicular offset from diagonal axis. */
  perpOffset: number;
  /** Base radius as a fraction of min(width, height). */
  radiusFactor: number;
  /** Physical cylinder thickness ratio relative to radius (chunky crystal disc). */
  thicknessRatio: number;
  /** Subtle per-coin tilt variation around the diagonal axis (rad). */
  tiltBias: number;
  /** Phase offset (rad) for the sequential domino-like flip wave. */
  wavePhase: number;
  /** Slight flip-rate multiplier per coin for organic realism. */
  speedMultiplier: number;
}

export interface CoinRuntimeState {
  id: string;
  /** Current normalized position along the seamless diagonal path [0, 1). */
  progress: number;
  /** Current normalized screen X coordinate. */
  x: number;
  /** Current normalized screen Y coordinate. */
  y: number;
  /** Continuous flip angle around the coin's vertical axis (radians). */
  flipY: number;
  /** Tilt angle around the X axis (radians). */
  tiltX: number;
  /** Roll angle aligning the coin face perpendicular to the sweeping diagonal (radians). */
  roll: number;
  /** Extra transient angular velocity added by pointer flicks or pulses (rad/s). */
  extraFlipVel: number;
  /** Transient subtle glow boost (0..1) triggered by flick/pulse. */
  highlightBoost: number;
  /** Current visual scale multiplier (subtle entry/exit fade and mobile scaling). */
  scale: number;
}

export interface LightVector {
  lx: number;
  ly: number;
  lz: number;
}

export interface PulseEvent {
  /** Normalized pulse origin (0..1). */
  x: number;
  y: number;
  /** Strength multiplier (0..2). */
  strength: number;
}

export const COIN_COUNT = 8;

/** Continuous diagonal flow speed in loop-units per second (slow, hypnotic). */
export const CASCADE_FLOW_SPEED = 0.032;

/** Continuous wave flip speed in radians per second (~10s per full revolution). */
export const CASCADE_FLIP_SPEED = 0.62;

/** Roll angle (rad) orienting the coin chain along the top-left -> bottom-right diagonal. */
export const CASCADE_ROLL_BASE = -0.34;

/** Slight forward tilt (rad) so the thick beveled glass rims always read dimensionally. */
export const CASCADE_TILT_BASE = 0.28;

/**
 * Eight evenly spaced thick glass coins along a single sweeping diagonal arc
 * spanning slightly beyond the viewport corners for seamless wrap-around flow.
 */
export const RENGIV_COIN_SPECS: readonly CoinSpec[] = Array.from(
  { length: COIN_COUNT },
  (_, i) => ({
    id: `glass-coin-${i}`,
    slotIndex: i,
    baseProgress: i / COIN_COUNT,
    perpOffset: 0,
    radiusFactor: 0.145,
    thicknessRatio: 0.31,
    tiltBias: Math.sin(i * 1.15) * 0.04,
    // Sequential wave stagger so neighbors fan smoothly from face-on to edge-on.
    wavePhase: i * 0.66,
    speedMultiplier: 1,
  })
);

export function clampQuality(quality: number): number {
  if (!Number.isFinite(quality)) return 1;
  return Math.max(0.25, Math.min(1, quality));
}

export function clampUnit(value: number, fallback = 0): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(1, value));
}

export function wrapUnit(value: number): number {
  if (value >= 0 && value < 1) return value;
  return ((value % 1) + 1) % 1;
}

export function wrapAngle(angle: number): number {
  const tau = Math.PI * 2;
  if (angle >= 0 && angle < tau) return angle;
  return ((angle % tau) + tau) % tau;
}

/**
 * Maps a normalized loop progress [0, 1) onto the sweeping diagonal path from
 * outside top-left to outside bottom-right with a very subtle graceful curve.
 */
export function sampleDiagonalPath(
  progress: number,
  isMobile: boolean
): { x: number; y: number } {
  const t = wrapUnit(progress);
  // Span slightly past [0, 1] so coins enter and exit smoothly off-screen.
  const spanStart = -0.14;
  const spanEnd = 1.14;
  const u = spanStart + (spanEnd - spanStart) * t;

  if (isMobile) {
    // Slightly steeper diagonal ribbon framed cleanly across tall portrait screens.
    const x = -0.12 + 1.24 * t;
    const y = 0.08 + 0.84 * t - Math.sin(t * Math.PI) * 0.06;
    return { x, y };
  }

  // Matches the video's iconic graceful shallow diagonal sweep across the frame.
  const x = u;
  const y = 0.04 + 0.92 * t - Math.sin(t * Math.PI) * 0.07;
  return { x, y };
}

/**
 * Converts a light angle in degrees into a normalized 3D studio key-light vector.
 * Default upper-left studio lighting yields blazing edge bevels on the violet glass rims.
 */
export function computeLightVector(lightAngleDeg: number): LightVector {
  const safeDeg = Number.isFinite(lightAngleDeg) ? lightAngleDeg : 1;
  const rad = ((safeDeg - 135) * Math.PI) / 180;
  const lx = Math.cos(rad) * 0.78;
  const ly = Math.sin(rad) * 0.78;
  const lz = 0.62;
  const len = Math.hypot(lx, ly, lz) || 1;
  return { lx: lx / len, ly: ly / len, lz: lz / len };
}

/**
 * Builds deterministic resting pose mirroring the exact reference frame (00:00–00:01):
 * coins staggered smoothly from edge-on in the center to broad translucent faces along flanks.
 */
export function createInitialCoinStates(
  specs: readonly CoinSpec[] = RENGIV_COIN_SPECS,
  isMobile = false
): CoinRuntimeState[] {
  return specs.map((spec) => {
    const pos = sampleDiagonalPath(spec.baseProgress, isMobile);
    return {
      id: spec.id,
      progress: spec.baseProgress,
      x: pos.x,
      y: pos.y,
      flipY: wrapAngle(0.45 + spec.wavePhase),
      tiltX: CASCADE_TILT_BASE + spec.tiltBias,
      roll: CASCADE_ROLL_BASE,
      extraFlipVel: 0,
      highlightBoost: 0,
      scale: isMobile ? 0.72 : 1,
    };
  });
}

export interface StepCoinParams {
  dt: number;
  elapsed: number;
  paused: boolean;
  isMobile: boolean;
  pointerX: number;
  pointerY: number;
  parallax: number;
}

/**
 * Advances one coin along the seamless diagonal cascade while propagating the
 * continuous domino flip wave, subtle pointer parallax, and damped flick momentum.
 * When `paused` is true (or prefers-reduced-motion is active), returns the crisp static pose.
 */
export function stepCoinState(
  state: CoinRuntimeState,
  spec: CoinSpec,
  params: StepCoinParams
): CoinRuntimeState {
  if (params.paused) {
    const restPos = sampleDiagonalPath(spec.baseProgress, params.isMobile);
    return {
      ...state,
      progress: spec.baseProgress,
      x: restPos.x,
      y: restPos.y,
      flipY: wrapAngle(0.45 + spec.wavePhase),
      tiltX: CASCADE_TILT_BASE + spec.tiltBias,
      roll: CASCADE_ROLL_BASE,
      extraFlipVel: 0,
      highlightBoost: 0,
      scale: params.isMobile ? 0.72 : 1,
    };
  }

  const dt = Math.max(0, Math.min(0.05, params.dt));
  const damping = Math.exp(-dt * 2.2);
  const nextExtraFlipVel = state.extraFlipVel * damping;
  const nextHighlightBoost = state.highlightBoost * Math.exp(-dt * 2.8);

  const progress = wrapUnit(state.progress + CASCADE_FLOW_SPEED * dt);
  const basePos = sampleDiagonalPath(progress, params.isMobile);

  const pStrength = Math.max(0, Math.min(2, params.parallax));
  const pxOffset = (params.pointerX - 0.5) * 0.03 * pStrength;
  const pyOffset = (params.pointerY - 0.5) * 0.025 * pStrength;

  // Seamless staggered flip wave with damped pointer flick spin layered on top.
  const flipY = wrapAngle(
    state.flipY + (CASCADE_FLIP_SPEED * spec.speedMultiplier + nextExtraFlipVel) * dt
  );
  const tiltX =
    CASCADE_TILT_BASE +
    spec.tiltBias +
    Math.sin(params.elapsed * 0.52 + spec.wavePhase) * 0.08 +
    (params.pointerY - 0.5) * 0.14 * pStrength;

  const roll =
    CASCADE_ROLL_BASE +
    Math.cos(params.elapsed * 0.3 + spec.wavePhase) * 0.03 +
    (params.pointerX - 0.5) * 0.06 * pStrength;

  // Subtle depth scale curve peaking near center for graceful perspective framing.
  const centerWeight = 1 - Math.abs(progress - 0.5) * 0.14;

  return {
    ...state,
    progress,
    x: basePos.x + pxOffset,
    y: basePos.y + pyOffset,
    flipY,
    tiltX,
    roll,
    extraFlipVel: Math.abs(nextExtraFlipVel) < 0.002 ? 0 : nextExtraFlipVel,
    highlightBoost: nextHighlightBoost < 0.002 ? 0 : nextHighlightBoost,
    scale: (params.isMobile ? 0.72 : 1) * centerWeight,
  };
}

/**
 * Imparts smooth spin momentum to coins swept by the pointer.
 */
export function applyPointerFlick(
  state: CoinRuntimeState,
  pointerX: number,
  pointerY: number,
  velX: number,
  _velY: number,
  flickStrength: number
): CoinRuntimeState {
  if (flickStrength <= 0) return state;
  const dist = Math.hypot(state.x - pointerX, state.y - pointerY);
  const influenceRadius = 0.28;
  if (dist >= influenceRadius) return state;

  const falloff = 1 - dist / influenceRadius;
  const impulse = falloff * falloff * flickStrength;
  const flipDelta = Math.max(-4.5, Math.min(4.5, velX * 1.4 * impulse));

  return {
    ...state,
    extraFlipVel: Math.max(-5.5, Math.min(5.5, state.extraFlipVel + flipDelta)),
    highlightBoost: Math.min(1, state.highlightBoost + impulse * 0.65),
  };
}

/**
 * Ripples an outward flipping pulse along the chain from a click/tap coordinate (0..1).
 */
export function applyPulseImpulse(
  state: CoinRuntimeState,
  pulse: PulseEvent
): CoinRuntimeState {
  if (pulse.strength <= 0) return state;
  const dx = state.x - pulse.x;
  const dy = state.y - pulse.y;
  const dist = Math.hypot(dx, dy);
  const maxDist = 1.25;
  const proximity = Math.max(0.18, 1 - Math.min(dist, maxDist) / maxDist);
  const dir = dx >= 0 ? 1 : -1;
  const magnitude = proximity * Math.min(2, pulse.strength);

  return {
    ...state,
    extraFlipVel: Math.max(
      -5.5,
      Math.min(5.5, state.extraFlipVel + dir * 2.6 * magnitude)
    ),
    highlightBoost: Math.min(1, state.highlightBoost + magnitude * 0.8),
  };
}
