import * as React from "react";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { Footer } from "./Footer";
import { SlingshotField } from "./ui/slingshot-field";
import { useAuth } from "./auth/auth-provider";
import { useAuthGateway } from "./auth/auth-gateway";
import { type ThemeMode } from "../utils/themeLogic";
import {
  PRIVACY_PATH,
  PRIVACY_POLICY_VERSION,
  TERMS_PATH,
  TERMS_VERSION,
} from "../utils/legalLogic";

interface RegisterPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (href: string) => void;
}

/**
 * Unifies the /register route directly with Rengiv's Universal Slingshot
 * Authentication System and real backend auth endpoints.
 */
export function RegisterPage({ theme, onToggleTheme, onNavigate }: RegisterPageProps) {
  const { user, isAuthenticated, signup, logout } = useAuth();
  const { openAuthDialog } = useAuthGateway();
  const [acceptedTermsAndPrivacy, setAcceptedTermsAndPrivacy] = React.useState(false);
  const [marketingOptIn, setMarketingOptIn] = React.useState(false);
  const [termsError, setTermsError] = React.useState<string | null>(null);

  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  return (
    <div
      data-theme={theme}
      className="flex min-h-screen flex-col bg-[#f6f4ef] text-[#141413] transition-colors duration-300 dark:bg-[#07060A] dark:text-[#f3f0e8]"
    >
      <header className="border-b border-[#141413]/10 bg-[#f6f4ef]/88 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#07060A]/88">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
            className="text-[14px] font-extrabold uppercase tracking-[0.24em] text-[#141413] hover:opacity-80 dark:text-white"
          >
            Rengiv<span className="text-purple-600 dark:text-purple-400">.</span>
          </a>
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="rg-liquid-glass inline-flex h-9 items-center gap-1.5 rounded-full border border-[#141413]/12 bg-white/60 px-3.5 text-[12.5px] font-medium text-[#141413] hover:bg-white/90 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/[0.11] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Rengiv</span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        <div className="rounded-[28px] border border-[#141413]/12 bg-white/92 p-6 shadow-[0_28px_72px_-20px_rgba(0,0,0,0.2)] backdrop-blur-2xl sm:p-8 dark:border-white/12 dark:bg-[#0e0b16]/92 dark:shadow-[0_36px_96px_-20px_rgba(0,0,0,0.85)]">
          <div className="mb-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-purple-700 dark:text-purple-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Universal Account</span>
          </div>

          {isAuthenticated && user ? (
            <div data-testid="register-confirmation" role="status" className="space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
                <div>
                  <p className="text-[15px] font-semibold text-[#141413] dark:text-white">
                    You&apos;re signed in as {user.displayName}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-[#585164] dark:text-white/65">
                    {user.email}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate("/")}
                  className="inline-flex h-10 items-center rounded-full bg-[#141413] px-5 text-[13px] font-semibold text-white hover:bg-purple-700 dark:bg-white dark:text-[#09070e] dark:hover:bg-purple-100 cursor-pointer"
                >
                  Return to Marketplace
                </button>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex h-10 items-center rounded-full border border-[#141413]/14 px-5 text-[13px] font-medium text-[#4b4554] hover:bg-[#141413]/5 dark:border-white/14 dark:text-white/80 dark:hover:bg-white/10 cursor-pointer"
                >
                  Log out
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <SlingshotField
                title="Join Rengiv"
                subtitle="One account. Endless possibilities."
                onCreate={async ({ email, password }) => {
                  if (!acceptedTermsAndPrivacy) {
                    const msg =
                      "Please accept the Terms & Conditions and Privacy Policy below before creating your account.";
                    setTermsError(msg);
                    return { ok: false, error: msg };
                  }
                  setTermsError(null);
                  return signup({ email, password, marketingOptIn });
                }}
                onSuccess={() => onNavigate("/")}
                onSwitchToLogin={() => openAuthDialog("login")}
              />

              <div className="space-y-2.5 rounded-xl border border-[#141413]/10 bg-[#f6f4f9]/70 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
                <label className="flex items-start gap-2.5 text-[12px] leading-[1.45] text-[#2c2a26] dark:text-white/80 cursor-pointer">
                  <input
                    id="reg-legal-accept"
                    data-testid="register-terms-checkbox"
                    type="checkbox"
                    checked={acceptedTermsAndPrivacy}
                    onChange={(e) => {
                      setAcceptedTermsAndPrivacy(e.target.checked);
                      if (e.target.checked) setTermsError(null);
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded accent-purple-600"
                  />
                  <span>
                    I agree to Rengiv&apos;s{" "}
                    <a
                      href={TERMS_PATH}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(TERMS_PATH);
                      }}
                      className="font-medium text-purple-700 underline underline-offset-3 dark:text-purple-300"
                    >
                      Terms &amp; Conditions
                    </a>{" "}
                    <span className="whitespace-nowrap">(v{TERMS_VERSION})</span> and{" "}
                    <a
                      href={PRIVACY_PATH}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(PRIVACY_PATH);
                      }}
                      className="font-medium text-purple-700 underline underline-offset-3 dark:text-purple-300"
                    >
                      Privacy Policy
                    </a>{" "}
                    <span className="whitespace-nowrap">(v{PRIVACY_POLICY_VERSION}).</span>
                  </span>
                </label>

                {termsError && (
                  <p role="alert" data-testid="register-terms-error" className="pl-6.5 text-[11.5px] font-medium text-rose-600 dark:text-rose-400">
                    {termsError}
                  </p>
                )}

                <label className="flex items-start gap-2.5 border-t border-[#141413]/8 pt-2.5 text-[12px] leading-[1.45] text-[#585164] dark:border-white/[0.07] dark:text-white/60 cursor-pointer">
                  <input
                    id="reg-marketing-optin"
                    data-testid="register-marketing-checkbox"
                    type="checkbox"
                    checked={marketingOptIn}
                    onChange={(e) => setMarketingOptIn(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded accent-purple-600"
                  />
                  <span>Send me optional product updates and offers.</span>
                </label>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer theme={theme} onToggleTheme={onToggleTheme} onNavigate={onNavigate} />
    </div>
  );
}
