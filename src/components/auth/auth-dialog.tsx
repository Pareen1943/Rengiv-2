import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, Eye, EyeOff, Loader2, LogIn, Sparkles, X } from "lucide-react";
import { SlingshotField } from "../ui/slingshot-field";
import { getIntentContextCopy } from "../../utils/auth-intent";
import { isValidEmail } from "../../utils/password-strength";
import { useAuth } from "./auth-provider";
import { useAuthGateway } from "./auth-gateway";

export function AuthDialog() {
  const prefersReducedMotion = useReducedMotion();
  const { signup, login } = useAuth();
  const {
    dialogOpen,
    dialogMode,
    pendingIntent,
    switchDialogMode,
    closeAuthDialog,
    completeAuth,
  } = useAuthGateway();

  const dialogRef = React.useRef<HTMLDivElement>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = React.useState("");
  const [loginPassword, setLoginPassword] = React.useState("");
  const [showLoginPassword, setShowLoginPassword] = React.useState(false);
  const [loginError, setLoginError] = React.useState<string | null>(null);
  const [loginLoading, setLoginLoading] = React.useState(false);
  const [loginSuccess, setLoginSuccess] = React.useState(false);

  const resetLoginState = React.useCallback(() => {
    setLoginPassword("");
    setLoginError(null);
    setLoginLoading(false);
    setLoginSuccess(false);
    setShowLoginPassword(false);
  }, []);

  React.useEffect(() => {
    if (!dialogOpen) {
      resetLoginState();
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const firstInput = dialogRef.current?.querySelector<HTMLElement>(
        "input, button:not([data-close-btn])"
      );
      firstInput?.focus();
    }, 50);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeAuthDialog();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [closeAuthDialog, dialogOpen, resetLoginState]);

  const contextSubtitle = getIntentContextCopy(pendingIntent);
  const contextBadge = pendingIntent ? pendingIntent.label : null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = loginEmail.trim();
    if (!isValidEmail(trimmed)) {
      setLoginError("Please enter a valid email address.");
      return;
    }
    if (!loginPassword) {
      setLoginError("Please enter your password.");
      return;
    }

    setLoginError(null);
    setLoginLoading(true);
    const result = await login({ email: trimmed, password: loginPassword });
    setLoginLoading(false);

    if (!result.ok) {
      setLoginError(result.error || "Incorrect email or password.");
      return;
    }

    setLoginSuccess(true);
    setLoginPassword("");
    window.setTimeout(
      () => {
        completeAuth();
      },
      prefersReducedMotion ? 260 : 780
    );
  };

  return (
    <AnimatePresence>
      {dialogOpen && (
        <motion.div
          key="rengiv-auth-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
          onClick={closeAuthDialog}
          data-testid="auth-dialog-backdrop"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#050408]/75 p-4 backdrop-blur-md"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={dialogMode === "signup" ? "Join Rengiv" : "Log in to Rengiv"}
            data-testid="auth-dialog"
            data-mode={dialogMode}
            onClick={(e) => e.stopPropagation()}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 18, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.97 }
            }
            transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[92vh] w-full max-w-[440px] overflow-y-auto rounded-[28px] border border-[#141413]/12 bg-[#fbf9fd]/95 p-6 text-[#141413] shadow-[0_36px_96px_-18px_rgba(0,0,0,0.42)] backdrop-blur-2xl sm:p-8 dark:border-white/14 dark:bg-[#0e0b16]/95 dark:text-white dark:shadow-[0_40px_110px_-16px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.12)]"
          >
            {/* Ambient purple halo inside the dialog */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 left-1/2 h-44 w-72 -translate-x-1/2 rounded-full bg-purple-600/18 blur-[64px] dark:bg-purple-500/24"
            />

            {/* Top bar: Brand + Close */}
            <div className="relative z-10 mb-5 flex items-center justify-between gap-3">
              <span className="text-[13px] font-extrabold uppercase tracking-[0.24em] text-[#141413] dark:text-white">
                RENGIV<span className="text-purple-600 dark:text-purple-400">.</span>
              </span>
              <button
                type="button"
                data-close-btn="true"
                data-testid="auth-dialog-close"
                onClick={closeAuthDialog}
                aria-label="Close authentication dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#141413]/12 bg-white/70 text-[#4b4554] transition-colors hover:bg-white hover:text-[#141413] dark:border-white/14 dark:bg-white/[0.06] dark:text-white/75 dark:hover:bg-white/14 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative z-10">
              {dialogMode === "signup" ? (
                <SlingshotField
                  title="Join Rengiv"
                  subtitle={contextSubtitle}
                  contextBadge={contextBadge}
                  onCreate={({ email, password }) => signup({ email, password })}
                  onSuccess={() => completeAuth()}
                  onSwitchToLogin={() => {
                    setLoginError(null);
                    switchDialogMode("login");
                  }}
                />
              ) : (
                <div data-testid="login-auth-card">
                  <div className="mb-6">
                    {contextBadge && (
                      <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-purple-500/25 bg-purple-500/10 px-3 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-purple-700 dark:border-purple-400/25 dark:bg-purple-500/15 dark:text-purple-200">
                        <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{contextBadge}</span>
                      </div>
                    )}
                    <h2 className="text-[1.75rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#141413] dark:text-white">
                      Welcome back
                      <span className="text-purple-600 dark:text-purple-400">.</span>
                    </h2>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#585164] dark:text-white/65">
                      {pendingIntent
                        ? "Log in to continue right where you left off."
                        : "Access your rentals, listings, bids, and spaces."}
                    </p>
                  </div>

                  {loginSuccess ? (
                    <motion.div
                      data-testid="login-success-state"
                      role="status"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-purple-500/30 bg-purple-500/[0.06] px-6 py-10 text-center dark:border-purple-400/30 dark:bg-purple-500/[0.1]"
                    >
                      {!prefersReducedMotion && (
                        <motion.span
                          aria-hidden="true"
                          initial={{ scale: 0.4, opacity: 0.85 }}
                          animate={{ scale: 2.9, opacity: 0 }}
                          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                          className="pointer-events-none absolute h-20 w-20 rounded-full border-2 border-purple-400"
                        />
                      )}
                      <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-500 text-white shadow-[0_0_28px_rgba(168,85,247,0.5)]">
                        <Check className="h-7 w-7 stroke-[2.5]" aria-hidden="true" />
                      </div>
                      <h3 className="relative z-10 mt-4 text-xl font-bold text-[#141413] dark:text-white">
                        Signed in!
                      </h3>
                      <p className="relative z-10 mt-1 text-sm text-[#585164] dark:text-white/65">
                        Resuming your Rengiv session.
                      </p>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                      <div>
                        <label
                          htmlFor="login-email"
                          className="mb-1.5 block text-[12.5px] font-semibold text-[#1e1a26] dark:text-white/85"
                        >
                          Email address
                        </label>
                        <input
                          id="login-email"
                          data-testid="login-email-input"
                          type="email"
                          autoComplete="email"
                          required
                          disabled={loginLoading}
                          value={loginEmail}
                          onChange={(e) => {
                            setLoginEmail(e.target.value);
                            if (loginError) setLoginError(null);
                          }}
                          placeholder="you@example.com"
                          className="h-11 w-full rounded-xl border border-[#141413]/14 bg-white/85 px-3.5 text-[14px] text-[#141413] placeholder:text-[#7c7587] backdrop-blur-md transition-all focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 disabled:opacity-60 dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-white/40 dark:focus:border-purple-400 dark:focus:ring-purple-400/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="login-password"
                          className="mb-1.5 block text-[12.5px] font-semibold text-[#1e1a26] dark:text-white/85"
                        >
                          Password
                        </label>
                        <div className="relative">
                          <input
                            id="login-password"
                            data-testid="login-password-input"
                            type={showLoginPassword ? "text" : "password"}
                            autoComplete="current-password"
                            required
                            disabled={loginLoading}
                            value={loginPassword}
                            onChange={(e) => {
                              setLoginPassword(e.target.value);
                              if (loginError) setLoginError(null);
                            }}
                            placeholder="Enter your password"
                            className="h-11 w-full rounded-xl border border-[#141413]/14 bg-white/85 pl-3.5 pr-11 text-[14px] text-[#141413] placeholder:text-[#7c7587] backdrop-blur-md transition-all focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 disabled:opacity-60 dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-white/40 dark:focus:border-purple-400 dark:focus:ring-purple-400/20"
                          />
                          <button
                            type="button"
                            onClick={() => setShowLoginPassword((v) => !v)}
                            aria-label={showLoginPassword ? "Hide password" : "Show password"}
                            className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#625b6e] transition-colors hover:bg-[#141413]/8 hover:text-[#141413] dark:text-white/55 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                          >
                            {showLoginPassword ? (
                              <EyeOff className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      {loginError && (
                        <div
                          role="alert"
                          data-testid="login-server-error"
                          className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700 dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-200"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{loginError}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loginLoading}
                        data-testid="login-submit-button"
                        className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#141413] px-6 text-[13.5px] font-semibold text-white shadow-md transition-all hover:bg-purple-700 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-75 dark:bg-white dark:text-[#09070e] dark:hover:bg-purple-100 cursor-pointer"
                      >
                        {loginLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>Signing in...</span>
                          </>
                        ) : (
                          <>
                            <LogIn className="h-4 w-4" aria-hidden="true" />
                            <span>Log in</span>
                          </>
                        )}
                      </button>

                      <p className="pt-1 text-center text-[13px] text-[#585164] dark:text-white/60">
                        New to Rengiv?{" "}
                        <button
                          type="button"
                          onClick={() => {
                            resetLoginState();
                            switchDialogMode("signup");
                          }}
                          data-testid="login-switch-to-signup"
                          className="ml-1 font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300 cursor-pointer"
                        >
                          Create an account
                        </button>
                      </p>
                    </form>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
