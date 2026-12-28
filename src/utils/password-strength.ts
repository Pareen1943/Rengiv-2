/**
 * Password strength evaluation and slingshot pull physics helpers for
 * Rengiv's Slingshot Field authentication component.
 */

export type PasswordStrengthLevel = "empty" | "weak" | "fair" | "strong" | "excellent";

export interface PasswordRuleResult {
  id: "length" | "case" | "number" | "symbol";
  label: string;
  met: boolean;
}

export interface PasswordEvaluation {
  score: number; // 0..100
  level: PasswordStrengthLevel;
  label: string;
  isAcceptable: boolean;
  rules: PasswordRuleResult[];
  feedback: string;
}

export const MIN_PASSWORD_LENGTH = 8;
export const SLINGSHOT_FIRE_THRESHOLD_PX = 82;
export const SLINGSHOT_MAX_PULL_PX = 148;

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function evaluatePasswordStrength(password: string): PasswordEvaluation {
  const hasLength = password.length >= MIN_PASSWORD_LENGTH;
  const hasLong = password.length >= 12;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasCase = hasUpper && hasLower;
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  const rules: PasswordRuleResult[] = [
    { id: "length", label: "8+ chars", met: hasLength },
    { id: "case", label: "Upper & lower", met: hasCase },
    { id: "number", label: "Number", met: hasNumber },
    { id: "symbol", label: "Symbol", met: hasSymbol },
  ];

  if (!password.length) {
    return {
      score: 0,
      level: "empty",
      label: "Enter a password",
      isAcceptable: false,
      rules,
      feedback: "Use 8+ characters with a mix of letters and numbers.",
    };
  }

  let score = 0;
  if (password.length >= 4) score += 10;
  if (hasLength) score += 25;
  if (hasLong) score += 15;
  if (hasCase) score += 20;
  else if (hasUpper || hasLower) score += 8;
  if (hasNumber) score += 15;
  if (hasSymbol) score += 15;

  // Penalize obvious repetition like "aaaaaaaa"
  if (/^(.)\1+$/.test(password)) {
    score = Math.min(score, 18);
  }

  score = Math.max(0, Math.min(100, score));

  const commonWeak = new Set([
    "password",
    "password1",
    "12345678",
    "123456789",
    "qwerty123",
    "letmein1",
  ]);
  if (commonWeak.has(password.toLowerCase())) {
    score = Math.min(score, 25);
  }

  let level: PasswordStrengthLevel = "weak";
  let label = "Weak";
  let feedback = "Too easy to guess. Pull to eject and add stronger characters.";

  if (score >= 85) {
    level = "excellent";
    label = "Excellent";
    feedback = "Ready to launch. Pull back to create your account.";
  } else if (score >= 65) {
    level = "strong";
    label = "Strong";
    feedback = "Great strength. Pull back and release to join Rengiv.";
  } else if (score >= 45) {
    level = "fair";
    label = "Fair";
    feedback = "Almost there — add a number, uppercase letter, or symbol.";
  }

  const isAcceptable = hasLength && score >= 45;

  return {
    score,
    level,
    label,
    isAcceptable,
    rules,
    feedback,
  };
}

/**
 * Applies soft rubber-band resistance so dragging feels physical and never
 * exceeds the maximum slingshot pull distance.
 */
export function computeSlingshotPull(rawDeltaX: number, maxPull: number = SLINGSHOT_MAX_PULL_PX): number {
  if (!Number.isFinite(rawDeltaX) || rawDeltaX >= 0) return 0;
  const dist = Math.abs(rawDeltaX);
  const resisted = maxPull * (1 - Math.exp(-dist / (maxPull * 0.92)));
  return Math.max(0, Math.min(maxPull, resisted));
}

export function shouldFireSlingshot(
  pullPx: number,
  thresholdPx: number = SLINGSHOT_FIRE_THRESHOLD_PX
): boolean {
  return pullPx >= thresholdPx;
}

/**
 * Builds a quadratic SVG bezier curve for the slingshot elastic band anchored
 * at both sides of the password field track.
 */
export function buildSlingshotBandPath(width: number, height: number, pullPx: number): string {
  const safeWidth = Math.max(120, width);
  const midY = height / 2;
  const controlX = Math.max(16, safeWidth * 0.5 - pullPx * 0.9);
  const controlY = midY + Math.min(28, pullPx * 0.22);
  return `M 0 ${midY} Q ${controlX.toFixed(1)} ${controlY.toFixed(1)} ${safeWidth} ${midY}`;
}
