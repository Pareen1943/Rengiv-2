import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  SLINGSHOT_FIRE_THRESHOLD_PX,
  SLINGSHOT_MAX_PULL_PX,
  buildSlingshotBandPath,
  computeSlingshotPull,
  evaluatePasswordStrength,
  isValidEmail,
  shouldFireSlingshot,
} from "../../utils/password-strength";

export interface SlingshotCreatePayload {
  email: string;
  password: string;
}

export interface SlingshotCreateResult {
  ok: boolean;
  error?: string;
}

export interface SlingshotFieldProps {
  title?: string;
  subtitle?: string;
  contextBadge?: string | null;
  onCreate: (payload: SlingshotCreatePayload) => Promise<SlingshotCreateResult>;
  onSuccess?: (email: string) => void;
  onSwitchToLogin?: () => void;
  className?: string;
}

type FieldPhase = "idle" | "ejecting" | "firing" | "loading" | "success" | "error";

const STRENGTH_COLOR: Record<string, string> = {
  empty: "bg-black/10 dark:bg-white/10",
  weak: "bg-rose-500",
  fair: "bg-amber-400",
  strong: "bg-emerald-400",
  excellent: "bg-gradient-to-r from-purple-400 via-fuchsia-400 to-emerald-400",
};

const BAND_STROKE: Record<string, string> = {
  empty: "rgba(168, 85, 247, 0.35)",
  weak: "rgba(244, 63, 94, 0.75)",
  fair: "rgba(251, 191, 36, 0.8)",
  strong: "rgba(52, 211, 153, 0.85)",
  excellent: "rgba(192, 132, 252, 0.95)",
};

export function SlingshotField({
  title = "Join Rengiv",
  subtitle = "One account. Endless possibilities.",
  contextBadge,
  onCreate,
  onSuccess,
  onSwitchToLogin,
  className = "",
}: SlingshotFieldProps) {
  const prefersReducedMotion = useReducedMotion();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [phase, setPhase] = React.useState<FieldPhase>("idle");
  const [emailError, setEmailError] = React.useState<string | null>(null);
  const [statusError, setStatusError] = React.useState<string | null>(null);
  const [ejectMessage, setEjectMessage] = React.useState<string | null>(null);
  const [pullPx, setPullPx] = React.useState(0);
  const [isDragging, setIsDragging] = React.useState(false);
  const [trackWidth, setTrackWidth] = React.useState(320);

  const trackRef = React.useRef<HTMLDivElement>(null);
  const dragStartXRef = React.useRef<number | null>(null);
  const pullRef = React.useRef(0);
  const mountedRef = React.useRef(true);
  const successTimerRef = React.useRef<number | null>(null);
  const resetTimerRef = React.useRef<number | null>(null);

  const strength = React.useMemo(() => evaluatePasswordStrength(password), [password]);
  const isReadyToFire = shouldFireSlingshot(pullPx);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (successTimerRef.current !== null) window.clearTimeout(successTimerRef.current);
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  React.useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const updateWidth = () => setTrackWidth(Math.max(180, el.clientWidth));
    updateWidth();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const triggerEject = React.useCallback(
    (message: string) => {
      setPhase("ejecting");
      setEjectMessage(message);
      setStatusError(null);
      setPullPx(0);
      pullRef.current = 0;

      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = window.setTimeout(() => {
        if (!mountedRef.current) return;
        setPassword("");
        setPhase("idle");
      }, prefersReducedMotion ? 160 : 540);
    },
    [prefersReducedMotion]
  );

  const executeLaunch = React.useCallback(async () => {
    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      setStatusError(null);
      setPullPx(0);
      pullRef.current = 0;
      setPhase("error");
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = window.setTimeout(() => {
        if (mountedRef.current) setPhase("idle");
      }, 360);
      return;
    }

    setEmailError(null);
    setEjectMessage(null);

    if (!strength.isAcceptable) {
      triggerEject("Weak password flung out! Use 8+ chars with letters and a number or symbol.");
      return;
    }

    setStatusError(null);
    setPullPx(0);
    pullRef.current = 0;
    setPhase("firing");

    // Let the launch spring play briefly before awaiting the real backend request.
    await new Promise<void>((resolve) =>
      window.setTimeout(resolve, prefersReducedMotion ? 60 : 280)
    );
    if (!mountedRef.current) return;

    setPhase("loading");
    let result: SlingshotCreateResult;
    try {
      result = await onCreate({ email: trimmedEmail, password });
    } catch {
      result = {
        ok: false,
        error: "Unable to reach Rengiv right now. Please try again.",
      };
    }

    if (!mountedRef.current) return;

    if (!result.ok) {
      setStatusError(result.error || "Could not create your account. Please try again.");
      setPhase("error");
      return;
    }

    setPhase("success");
    setPassword("");
    if (successTimerRef.current !== null) window.clearTimeout(successTimerRef.current);
    successTimerRef.current = window.setTimeout(() => {
      if (!mountedRef.current) return;
      onSuccess?.(trimmedEmail);
    }, prefersReducedMotion ? 320 : 950);
  }, [email, onCreate, onSuccess, password, prefersReducedMotion, strength.isAcceptable, triggerEject]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === "loading" || phase === "firing" || phase === "success") return;
    void executeLaunch();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (phase === "loading" || phase === "firing" || phase === "success") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartXRef.current = e.clientX;
    setIsDragging(true);
    setEjectMessage(null);
    setStatusError(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isDragging || dragStartXRef.current === null) return;
    const deltaX = e.clientX - dragStartXRef.current;
    const nextPull = computeSlingshotPull(deltaX, SLINGSHOT_MAX_PULL_PX);
    pullRef.current = nextPull;
    setPullPx(nextPull);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartXRef.current = null;
    const releasePull = pullRef.current;

    if (shouldFireSlingshot(releasePull)) {
      void executeLaunch();
    } else {
      pullRef.current = 0;
      setPullPx(0);
    }
  };

  const bandPath = buildSlingshotBandPath(trackWidth, 44, pullPx);
  const bandStroke = BAND_STROKE[strength.level] ?? BAND_STROKE.empty;

  const isBusy = phase === "firing" || phase === "loading";

  return (
    <div
      data-testid="slingshot-auth-card"
      data-phase={phase}
      className={`relative w-full ${className}`}
    >
      {/* Header */}
      <div className="mb-6">
        {contextBadge && (
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-purple-500/25 bg-purple-500/10 px-3 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-purple-700 dark:border-purple-400/25 dark:bg-purple-500/15 dark:text-purple-200">
            <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{contextBadge}</span>
          </div>
        )}

        <h2 className="text-[1.75rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#141413] dark:text-white">
          {title}
          <span className="text-purple-600 dark:text-purple-400">.</span>
        </h2>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[#585164] dark:text-white/65">
          {subtitle}
        </p>
      </div>

      {/* Success state with expanding ring effect */}
      <AnimatePresence mode="wait">
        {phase === "success" ? (
          <motion.div
            key="slingshot-success"
            data-testid="slingshot-success-state"
            role="status"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-purple-500/30 bg-purple-500/[0.06] px-6 py-10 text-center dark:border-purple-400/30 dark:bg-purple-500/[0.1]"
          >
            {/* Expanding launch ring */}
            {!prefersReducedMotion && (
              <>
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.4, opacity: 0.85 }}
                  animate={{ scale: 3.1, opacity: 0 }}
                  transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute h-20 w-20 rounded-full border-2 border-purple-400"
                />
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.3, opacity: 0.65 }}
                  animate={{ scale: 2.5, opacity: 0 }}
                  transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute h-20 w-20 rounded-full border border-fuchsia-400"
                />
              </>
            )}

            <motion.div
              initial={prefersReducedMotion ? undefined : { scale: 0.5, rotate: -14 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
              className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-500 text-white shadow-[0_0_32px_rgba(168,85,247,0.55)]"
            >
              <Check className="h-7 w-7 stroke-[2.5]" aria-hidden="true" />
            </motion.div>
            <h3 className="relative z-10 mt-4 text-xl font-bold text-[#141413] dark:text-white">
              Welcome to Rengiv!
            </h3>
            <p className="relative z-10 mt-1 text-sm text-[#585164] dark:text-white/65">
              Account ready — resuming your action now.
            </p>
          </motion.div>
        ) : (
          <motion.form
            key="slingshot-form"
            onSubmit={handleSubmit}
            noValidate
            initial={false}
            animate={
              phase === "error" && !prefersReducedMotion
                ? { x: [0, -7, 7, -4, 4, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.32 }}
            className="space-y-4"
          >
            {/* Email Input */}
            <div>
              <label
                htmlFor="slingshot-email"
                className="mb-1.5 block text-[12.5px] font-semibold text-[#1e1a26] dark:text-white/85"
              >
                Email address
              </label>
              <input
                id="slingshot-email"
                data-testid="slingshot-email-input"
                type="email"
                autoComplete="email"
                required
                disabled={isBusy}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(null);
                  if (statusError) setStatusError(null);
                }}
                placeholder="you@example.com"
                aria-invalid={Boolean(emailError)}
                className="h-11 w-full rounded-xl border border-[#141413]/14 bg-white/85 px-3.5 text-[14px] text-[#141413] placeholder:text-[#7c7587] backdrop-blur-md transition-all focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 disabled:opacity-60 dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-white/40 dark:focus:border-purple-400 dark:focus:ring-purple-400/20"
              />
              {emailError && (
                <p
                  role="alert"
                  data-testid="slingshot-email-error"
                  className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-rose-600 dark:text-rose-400"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{emailError}</span>
                </p>
              )}
            </div>

            {/* Slingshot Password Field */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="slingshot-password"
                  className="text-[12.5px] font-semibold text-[#1e1a26] dark:text-white/85"
                >
                  Password
                </label>
                <span
                  data-testid="slingshot-strength-label"
                  className={`font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] ${
                    strength.level === "weak"
                      ? "text-rose-600 dark:text-rose-400"
                      : strength.level === "fair"
                        ? "text-amber-600 dark:text-amber-300"
                        : strength.level === "strong" || strength.level === "excellent"
                          ? "text-emerald-600 dark:text-emerald-300"
                          : "text-[#6d6678] dark:text-white/45"
                  }`}
                >
                  {strength.label}
                </span>
              </div>

              {/* Elastic Field Stage */}
              <div ref={trackRef} className="relative">
                {/* Animated Password Capsule */}
                <motion.div
                  animate={
                    phase === "ejecting" && !prefersReducedMotion
                      ? { x: 260, y: -36, rotate: 16, opacity: 0 }
                      : phase === "firing" && !prefersReducedMotion
                        ? { x: 42, scale: 0.96, opacity: 0.72 }
                        : {
                            x: isDragging ? -pullPx * 0.45 : 0,
                            y: 0,
                            rotate: isDragging ? -pullPx * 0.03 : 0,
                            scale: 1,
                            opacity: 1,
                          }
                  }
                  transition={
                    isDragging
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 360, damping: 22 }
                  }
                  className="relative"
                >
                  <input
                    id="slingshot-password"
                    data-testid="slingshot-password-input"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    disabled={isBusy}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (ejectMessage) setEjectMessage(null);
                      if (statusError) setStatusError(null);
                    }}
                    placeholder="Create a strong password"
                    aria-describedby="slingshot-strength-hint"
                    className={`h-11 w-full rounded-xl border bg-white/85 pl-3.5 pr-11 text-[14px] text-[#141413] placeholder:text-[#7c7587] backdrop-blur-md transition-colors focus:outline-none focus:ring-2 disabled:opacity-60 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-white/40 ${
                      strength.level === "weak"
                        ? "border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20"
                        : strength.isAcceptable
                          ? "border-emerald-500/55 focus:border-purple-500 focus:ring-purple-500/20 dark:border-emerald-400/50"
                          : "border-[#141413]/14 focus:border-purple-500 focus:ring-purple-500/20 dark:border-white/14 dark:focus:border-purple-400 dark:focus:ring-purple-400/20"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    data-testid="slingshot-toggle-password"
                    className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#625b6e] transition-colors hover:bg-[#141413]/8 hover:text-[#141413] dark:text-white/55 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </motion.div>

                {/* Strength progress track */}
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#141413]/8 dark:bg-white/10">
                  <motion.div
                    initial={false}
                    animate={{ width: `${strength.score}%` }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: "easeOut" }}
                    className={`h-full rounded-full ${STRENGTH_COLOR[strength.level]}`}
                  />
                </div>

                {/* Rule indicators */}
                <div
                  id="slingshot-strength-hint"
                  className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]"
                >
                  {strength.rules.map((rule) => (
                    <span
                      key={rule.id}
                      className={`inline-flex items-center gap-1 transition-colors ${
                        rule.met
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-[#736b80] dark:text-white/45"
                      }`}
                    >
                      <Check
                        className={`h-3 w-3 ${rule.met ? "opacity-100" : "opacity-30"}`}
                        aria-hidden="true"
                      />
                      <span>{rule.label}</span>
                    </span>
                  ))}
                </div>

                {/* Interactive Rubber-Band Pull Track */}
                <div className="relative mt-3 flex h-11 items-center justify-center rounded-xl border border-[#141413]/10 bg-[#f1ecf7]/80 px-2 overflow-hidden dark:border-white/10 dark:bg-white/[0.03]">
                  <svg
                    aria-hidden="true"
                    viewBox={`0 0 ${trackWidth} 44`}
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <path
                      d={bandPath}
                      fill="none"
                      stroke={bandStroke}
                      strokeWidth={isDragging ? 3 : 2}
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Threshold marker */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 z-[1] rounded bg-[#f1ecf7] px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#6d6678] dark:bg-[#14101f] dark:text-white/55"
                  >
                    {isReadyToFire ? "Release!" : "Launch"}
                  </span>

                  <motion.button
                    type="button"
                    data-testid="slingshot-pull-handle"
                    aria-label="Pull left and release to launch account creation"
                    disabled={isBusy}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    animate={{
                      x: isDragging ? -Math.min(pullPx, SLINGSHOT_FIRE_THRESHOLD_PX + 28) : 0,
                      scale: isDragging ? 1.04 : 1,
                    }}
                    transition={
                      isDragging
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 24 }
                    }
                    className={`relative z-10 inline-flex h-8 touch-none select-none items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-semibold shadow-sm transition-colors cursor-grab active:cursor-grabbing disabled:opacity-50 ${
                      isReadyToFire
                        ? "border-purple-400 bg-purple-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.55)]"
                        : "border-[#141413]/15 bg-white text-[#141413] dark:border-white/20 dark:bg-[#1b1526] dark:text-white/90"
                    }`}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isDragging ? (isReadyToFire ? "Release to join" : "Keep pulling") : "Pull to launch"}</span>
                  </motion.button>
                </div>
              </div>

              {ejectMessage && (
                <p
                  role="alert"
                  data-testid="slingshot-eject-message"
                  className="mt-2 flex items-start gap-1.5 text-[12px] font-medium text-rose-600 dark:text-rose-400"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{ejectMessage}</span>
                </p>
              )}
            </div>

            {statusError && (
              <div
                role="alert"
                data-testid="slingshot-server-error"
                className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700 dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{statusError}</span>
              </div>
            )}

            {/* Primary accessible submit button mirroring the slingshot fire action */}
            <button
              type="submit"
              disabled={isBusy}
              data-testid="slingshot-submit-button"
              className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#141413] px-6 text-[13.5px] font-semibold text-white shadow-md transition-all hover:bg-purple-700 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-75 dark:bg-white dark:text-[#09070e] dark:hover:bg-purple-100 cursor-pointer"
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Creating your account...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Create Account</span>
                </>
              )}
            </button>

            {onSwitchToLogin && (
              <p className="pt-1 text-center text-[13px] text-[#585164] dark:text-white/60">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  data-testid="slingshot-switch-to-login"
                  className="ml-1 font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300 cursor-pointer"
                >
                  Log in
                </button>
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
