import * as React from "react";
import { ArrowLeft, Check, X } from "lucide-react";
import { EliteClubCard } from "./EliteClubCard";
import ParticleRays from "./ParticleRays";
import {
  ELITE_CLUB_TIERS,
  getEliteTierById,
  validateInterestEmail,
  type EliteTierId,
} from "../utils/eliteClubLogic";

import { useCookieConsent } from "./ui/cookie-consent";
import { useAuthGateway } from "./auth/auth-gateway";
import {
  CONTACT_PATH,
  COOKIE_POLICY_PATH,
  PRIVACY_PATH,
  TERMS_PATH,
} from "../utils/legalLogic";

interface EliteClubPageProps {
  onBack: () => void;
  onNavigate?: (href: string) => void;
}

/* Avant-garde experimental pairing: Syne (display) + Manrope (UI) + JetBrains Mono (indices) */
const ELITE_CLUB_FONT_URL =
  "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700&family=Syne:wght@600;700;800&display=swap";

const eliteScopedStyles = `
.ec-root {
  --ec-bg: #040204;
  --ec-crimson: #ff1744;
  --ec-scarlet: #ff003c;
  --ec-rose: #ff526f;
  --ec-display: "Syne", "Manrope", ui-sans-serif, system-ui, sans-serif;
  --ec-sans: "Manrope", ui-sans-serif, system-ui, sans-serif;
  --ec-mono: "JetBrains Mono", ui-monospace, monospace;
  background-color: var(--ec-bg);
  color: #f7f4f5;
  font-family: var(--ec-sans);
  min-height: 100svh;
  position: relative;
  overflow-x: clip;
  isolation: isolate;
}

.ec-display {
  font-family: var(--ec-display);
}

.ec-sans {
  font-family: var(--ec-sans);
}

.ec-mono {
  font-family: var(--ec-mono);
}

/* Deep underground crimson-black atmosphere behind ParticleRays */
.ec-stage-ambient {
  background:
    radial-gradient(68% 54% at 50% -4%, rgba(255, 0, 60, 0.28), rgba(145, 6, 36, 0.1) 46%, transparent 78%),
    radial-gradient(46% 40% at 50% 60%, rgba(255, 23, 68, 0.14), transparent 72%),
    radial-gradient(60% 55% at 10% 42%, rgba(160, 8, 38, 0.08), transparent 64%),
    radial-gradient(60% 55% at 90% 42%, rgba(160, 8, 38, 0.08), transparent 64%);
}

/* Measured contrast scrim lets red ParticleRays stay vivid behind and through cards */
.ec-rays-scrim {
  background:
    linear-gradient(180deg, rgba(4, 2, 4, 0.06) 0%, rgba(4, 2, 4, 0.14) 45%, rgba(4, 2, 4, 0.72) 100%);
}

.ec-grain {
  background-image: radial-gradient(rgba(255, 224, 232, 0.04) 0.5px, transparent 0.5px);
  background-size: 3px 3px;
  opacity: 0.24;
}

/* Bold experimental headline treatment — pure white with crisp scarlet punch */
.ec-hero-headline {
  color: #ffffff;
  text-shadow: 0 0 64px rgba(255, 0, 60, 0.34);
}

.ec-title-supreme {
  background: linear-gradient(135deg, #ffffff 0%, #ffd6de 45%, #ff2a55 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

/* =====================================================================
 * BORDERGLOW + GLASSMORPHISM INTEGRATION
 * Keeps BorderGlow.css pointer tracking, mesh-gradient border, and
 * unclipped external .edge-light intact while layering frosted glass.
 * ===================================================================== */
.ec-tier-shell {
  transition: transform 360ms cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}

.ec-tier-shell:hover {
  transform: translateY(-6px);
}

@media (min-width: 1024px) {
  .ec-tier-shell-flagship {
    transform: scale(1.045);
  }
  .ec-tier-shell-flagship:hover {
    transform: translateY(-8px) scale(1.055);
  }
}

.ec-supreme-aura {
  position: absolute;
  inset: -20px;
  border-radius: 38px;
  background: radial-gradient(56% 52% at 50% 42%, rgba(255, 0, 60, 0.22), rgba(255, 23, 68, 0.06) 56%, transparent 78%);
  z-index: 0;
  pointer-events: none;
  transition: opacity 320ms ease, transform 360ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ec-tier-shell-flagship:hover .ec-supreme-aura {
  transform: scale(1.04);
}

.ec-root .ec-bg-card {
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow:
    0 24px 64px -22px rgba(0, 0, 0, 0.86),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  transition:
    box-shadow 360ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 280ms ease;
}

.ec-root .ec-bg-card-flagship {
  backdrop-filter: blur(26px) saturate(175%);
  -webkit-backdrop-filter: blur(26px) saturate(175%);
  border-color: rgba(255, 82, 111, 0.44);
  box-shadow:
    0 32px 86px -20px rgba(0, 0, 0, 0.92),
    0 0 56px -18px rgba(255, 23, 68, 0.46),
    inset 0 1px 0 rgba(255, 214, 224, 0.38);
}

.ec-root .ec-bg-card-focused {
  border-color: rgba(255, 82, 111, 0.6);
}

.ec-root .ec-bg-card-selected {
  border-color: rgba(255, 110, 136, 0.82);
  box-shadow:
    0 34px 86px -20px rgba(0, 0, 0, 0.95),
    0 0 68px -14px rgba(255, 0, 60, 0.56),
    inset 0 1px 0 rgba(255, 232, 238, 0.46);
}

/* Prevent scrollbars inside BorderGlow content while preserving overflow:visible on the outer card for glow */
.ec-root .ec-bg-card > .border-glow-inner {
  overflow: hidden;
  border-radius: inherit;
  height: 100%;
}

/* Touch device fallback: gently illuminate red edges without requiring hover */
@media (hover: none), (pointer: coarse) {
  .ec-root .ec-bg-card-standard {
    border-color: rgba(255, 82, 111, 0.3);
    box-shadow:
      0 22px 58px -22px rgba(0, 0, 0, 0.88),
      0 0 36px -16px rgba(255, 23, 68, 0.36),
      inset 0 1px 0 rgba(255, 255, 255, 0.22);
  }
  .ec-root .ec-bg-card-flagship {
    border-color: rgba(255, 82, 111, 0.62);
    box-shadow:
      0 30px 76px -20px rgba(0, 0, 0, 0.92),
      0 0 58px -12px rgba(255, 0, 60, 0.52),
      inset 0 1px 0 rgba(255, 224, 232, 0.42);
  }
}

/* Soft internal frosted reflections */
.ec-glass-wash-standard {
  background:
    radial-gradient(90% 42% at 50% -10%, rgba(255, 255, 255, 0.08), transparent 66%),
    radial-gradient(66% 48% at 100% 102%, rgba(255, 23, 68, 0.12), transparent 72%);
}

.ec-glass-wash-flagship {
  background:
    radial-gradient(92% 48% at 50% -10%, rgba(255, 82, 111, 0.22), transparent 66%),
    radial-gradient(72% 52% at 50% 104%, rgba(255, 0, 60, 0.2), transparent 72%);
}

.ec-rim-highlight-standard {
  background: linear-gradient(90deg, transparent 8%, rgba(255, 255, 255, 0.36) 50%, transparent 92%);
}

.ec-rim-highlight-flagship {
  background: linear-gradient(90deg, transparent 6%, rgba(255, 198, 210, 0.85) 50%, transparent 94%);
}

/* Fluid Slush UI + Liquid Glass buttons */
.ec-cta-supreme {
  background: linear-gradient(128deg, #ff1744 0%, #d40031 50%, #ff3b5c 100%);
  background-size: 190% 100%;
  background-position: 0% 50%;
  border: 1px solid rgba(255, 184, 198, 0.5);
  box-shadow:
    0 12px 34px -10px rgba(255, 0, 60, 0.72),
    inset 3px 3px 0.5px -3px rgba(255, 255, 255, 0.72),
    inset -3px -3px 0.5px -3px rgba(255, 224, 232, 0.56),
    inset 1px 1px 1px -0.5px rgba(255, 255, 255, 0.58),
    inset 0 0 8px 3px rgba(255, 255, 255, 0.14);
  transition:
    background-position 340ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 240ms ease,
    transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ec-cta-supreme:hover {
  background-position: 100% 50%;
  box-shadow:
    0 16px 42px -8px rgba(255, 0, 60, 0.86),
    inset 3px 3px 0.5px -3px rgba(255, 255, 255, 0.9),
    inset -3px -3px 0.5px -3px rgba(255, 240, 245, 0.72),
    inset 1px 1px 1px -0.5px rgba(255, 255, 255, 0.78),
    inset 0 0 10px 4px rgba(255, 255, 255, 0.22);
  transform: translateY(-1px) scale(1.015);
}

.ec-cta-supreme:active {
  transform: translateY(0px) scale(0.98);
}

.ec-cta-glass {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow:
    0 6px 20px -8px rgba(0, 0, 0, 0.65),
    inset 3px 3px 0.5px -3px rgba(255, 255, 255, 0.5),
    inset -3px -3px 0.5px -3px rgba(255, 255, 255, 0.78),
    inset 1px 1px 1px -0.5px rgba(255, 255, 255, 0.62),
    inset -1px -1px 1px -0.5px rgba(255, 255, 255, 0.45),
    inset 0 0 6px 3px rgba(255, 255, 255, 0.09);
  backdrop-filter: blur(14px) saturate(145%);
  -webkit-backdrop-filter: blur(14px) saturate(145%);
  transition:
    background-color 220ms ease,
    border-color 220ms ease,
    box-shadow 220ms ease,
    transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ec-cta-glass:hover {
  background: rgba(255, 23, 68, 0.22);
  border-color: rgba(255, 82, 111, 0.62);
  box-shadow:
    0 10px 28px -10px rgba(255, 0, 60, 0.52),
    inset 3px 3px 0.5px -3px rgba(255, 255, 255, 0.72),
    inset -3px -3px 0.5px -3px rgba(255, 224, 232, 0.88),
    inset 1px 1px 1px -0.5px rgba(255, 255, 255, 0.78),
    inset 0 0 8px 4px rgba(255, 255, 255, 0.16);
  transform: translateY(-1px) scale(1.015);
}

.ec-cta-glass:active {
  transform: translateY(0px) scale(0.98);
}

/* Selection preview glass sheet */
.ec-glass-sheet {
  border-radius: 22px;
  background: linear-gradient(
    158deg,
    rgba(255, 23, 68, 0.11) 0%,
    rgba(16, 6, 11, 0.62) 45%,
    rgba(9, 4, 7, 0.76) 100%
  );
  backdrop-filter: blur(24px) saturate(160%);
  -webkit-backdrop-filter: blur(24px) saturate(160%);
  border: 1px solid rgba(255, 82, 111, 0.35);
  box-shadow:
    0 28px 72px -24px rgba(0, 0, 0, 0.9),
    0 0 58px -22px rgba(255, 0, 60, 0.36),
    inset 0 1px 0 rgba(255, 224, 232, 0.26);
}

.ec-disclosure {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 300ms cubic-bezier(0.16, 1, 0.3, 1), opacity 240ms ease;
}

.ec-disclosure-open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.ec-root a:focus-visible,
.ec-root button:focus-visible,
.ec-root input:focus-visible {
  outline: 2px solid #ff526f;
  outline-offset: 2px;
}

@keyframes ec-rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ec-reveal {
  animation: ec-rise 520ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

@media (prefers-reduced-motion: reduce) {
  .ec-tier-shell,
  .ec-tier-shell-flagship,
  .ec-supreme-aura,
  .ec-disclosure,
  .ec-cta-supreme,
  .ec-cta-glass,
  .ec-reveal {
    animation: none;
    transition: none;
  }
  .ec-tier-shell:hover,
  .ec-tier-shell-flagship:hover {
    transform: none;
  }
}
`;

export function EliteClubPage({ onBack, onNavigate }: EliteClubPageProps) {
  const { openSettings } = useCookieConsent();
  const { requireAuth } = useAuthGateway();
  const [selectedTierId, setSelectedTierId] = React.useState<EliteTierId | null>(null);
  const [focusedTierId, setFocusedTierId] = React.useState<EliteTierId | null>(null);
  const [expandedTierId, setExpandedTierId] = React.useState<EliteTierId | null>(null);
  const [email, setEmail] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | null>(null);
  const [submittedByTier, setSubmittedByTier] = React.useState<Record<string, string>>({});

  // Load avant-garde Syne + Manrope + JetBrains Mono strictly on the Elite Club route.
  React.useEffect(() => {
    const existingLink = document.querySelector(`link[data-elite-fonts="true"]`);
    let createdLink: HTMLLinkElement | null = null;
    if (!existingLink) {
      createdLink = document.createElement("link");
      createdLink.rel = "stylesheet";
      createdLink.href = ELITE_CLUB_FONT_URL;
      createdLink.setAttribute("data-elite-fonts", "true");
      document.head.appendChild(createdLink);
    }

    const prevTitle = document.title;
    document.title = "ELITE CLUB — Rengiv";
    window.scrollTo({ top: 0, behavior: "auto" });

    return () => {
      document.title = prevTitle;
      if (createdLink && createdLink.parentNode) {
        createdLink.parentNode.removeChild(createdLink);
      }
    };
  }, []);

  const selectedTier = selectedTierId ? getEliteTierById(selectedTierId) ?? null : null;
  const submittedEmail = selectedTierId ? submittedByTier[selectedTierId] ?? null : null;

  const handleSelectTier = React.useCallback((tierId: EliteTierId) => {
    setSelectedTierId(tierId);
    setFocusedTierId(tierId);
    setEmailError(null);
  }, []);

  const handleToggleExpand = React.useCallback((tierId: EliteTierId) => {
    setExpandedTierId((prev) => (prev === tierId ? null : tierId));
  }, []);

  const handleNavToTier = React.useCallback((tierId: EliteTierId) => {
    setFocusedTierId(tierId);
    const el = document.getElementById(`tier-${tierId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  const handleRegisterInterest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTier) return;
    const error = validateInterestEmail(email);
    if (error) {
      setEmailError(error);
      return;
    }
    setEmailError(null);
    const cleanEmail = email.trim();
    requireAuth(
      {
        action: "select_elite_tier",
        label: `Elite Club · ${selectedTier.name}`,
        destination: "/elite-club",
        resourceId: selectedTier.id,
      },
      () => {
        setSubmittedByTier((prev) => ({ ...prev, [selectedTier.id]: cleanEmail }));
        setEmail("");
      }
    );
  };

  return (
    <div className="ec-root flex flex-col" data-testid="elite-club-page">
      <style>{eliteScopedStyles}</style>

      {/* Atmospheric obsidian & vivid crimson backdrop */}
      <div className="ec-stage-ambient pointer-events-none absolute inset-0 -z-30" aria-hidden="true" />

      {/* Official React Bits ParticleRays radiating vivid red light behind & through glass cards */}
      <div
        className="pointer-events-none absolute inset-0 min-h-[100svh] -z-20 opacity-95"
        aria-hidden="true"
        data-testid="elite-particle-rays"
      >
        <ParticleRays
          color="#ff173d"
          particleColor="#ff94a8"
          intensity={0.82}
          spread={1.26}
          length={1.22}
          originX={0.5}
          angle={0}
          rayCount={11}
          particleCount={4800}
          particleSize={0.95}
          speed={0.46}
          sparkle={0.7}
          hoverRadius={0.16}
          rippleStrength={0.58}
          rippleSpeed={0.95}
          intro={true}
          introDuration={1.7}
        />
      </div>

      {/* Measured contrast scrim & grain above rays, behind UI */}
      <div className="ec-rays-scrim pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div className="ec-grain pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

      {/* Crisp scarlet hairline across top edge */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-px bg-gradient-to-r from-transparent via-[#ff1744]/75 to-transparent"
        aria-hidden="true"
      />

      {/* Minimal 3-Zone Header */}
      <header className="relative z-20 mx-auto flex h-14 w-full max-w-[1220px] items-center justify-between gap-8 px-5 sm:px-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBack();
          }}
          className="ec-display text-[15px] font-bold tracking-[0.14em] text-white uppercase whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
        >
          Rengiv
        </a>

        <nav aria-label="Elite Club tiers" className="hidden md:flex items-center gap-8">
          <a
            href="#elite-tiers"
            onClick={(e) => {
              e.preventDefault();
              handleNavToTier("elite");
            }}
            className="ec-sans text-[13px] font-medium text-white/70 transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            Elite
          </a>
          <a
            href="#elite-tiers"
            onClick={(e) => {
              e.preventDefault();
              handleNavToTier("elite-supreme");
            }}
            className="ec-sans text-[13px] font-semibold text-[#ff708a] transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            Elite Supreme
          </a>
          <a
            href="#elite-tiers"
            onClick={(e) => {
              e.preventDefault();
              handleNavToTier("elite-plus");
            }}
            className="ec-sans text-[13px] font-medium text-white/70 transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            Elite Plus
          </a>
        </nav>

        <button
          type="button"
          onClick={onBack}
          data-testid="elite-back-button"
          className="rg-liquid-glass-dark ec-sans inline-flex h-9 items-center gap-2 rounded-[12px] border border-white/16 bg-white/[0.06] px-4 text-[12px] font-semibold text-white/92 hover:border-[#ff526f]/60 hover:bg-[#ff1744]/20 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Return to Rengiv</span>
        </button>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[1220px] flex-1 flex-col justify-center px-5 pt-4 pb-8 sm:px-8 sm:pt-5 lg:pt-3 lg:pb-6">
        {/* Bold Experimental Hero Header */}
        <section className="ec-reveal mx-auto max-w-3xl text-center">
          <p className="ec-mono text-[11px] font-medium tracking-[0.2em] text-[#ff6f88] uppercase">
            Rengiv · Private Access
          </p>

          <h1 className="ec-display ec-hero-headline mt-2 text-[clamp(2.65rem,5.8vw,4.6rem)] font-extrabold leading-[0.96] tracking-[-0.03em] uppercase">
            Elite Club
          </h1>

          <p className="ec-sans mx-auto mt-3 max-w-[56ch] text-balance text-[14px] leading-[1.55] font-normal text-[#d4c6cb] sm:text-[15px]">
            Three access tiers inside Rengiv. Confirmed descriptions, privileges, and pricing will be
            published ahead of release.
          </p>
        </section>

        {/* Three-Card Interactive BorderGlow Stage: Left Elite | Centre Elite Supreme | Right Elite Plus */}
        <section
          id="elite-tiers"
          aria-label="Elite Club membership tiers"
          className="ec-reveal mt-8 sm:mt-9 lg:mt-10"
        >
          <div className="mx-auto grid max-w-lg grid-cols-1 items-stretch gap-8 lg:max-w-none lg:grid-cols-[1fr_1.12fr_1fr] lg:items-start lg:gap-7 xl:gap-9">
            {ELITE_CLUB_TIERS.map((tier) => (
              <EliteClubCard
                key={tier.id}
                tier={tier}
                isSelected={selectedTierId === tier.id}
                isFocused={focusedTierId === tier.id}
                isExpanded={expandedTierId === tier.id}
                onSelect={handleSelectTier}
                onToggleExpand={handleToggleExpand}
              />
            ))}
          </div>
        </section>

        {/* Interactive Selection & Preview Interest Glass Sheet */}
        {selectedTier && (
          <section
            aria-label="Selected membership tier"
            data-testid="elite-selection-panel"
            className="ec-glass-sheet ec-reveal mx-auto mt-10 w-full max-w-3xl p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="ec-mono text-[11px] font-medium tracking-[0.12em] uppercase text-[#ff708a]">
                  Selected Preview
                </p>
                <h2 className="ec-display mt-1 text-[1.5rem] font-bold tracking-[-0.02em] text-white uppercase sm:text-[1.75rem]">
                  {selectedTier.name}
                </h2>
                <p className="ec-sans mt-1 text-[13px] leading-[1.55] text-[#c7b7bd]">
                  {selectedTier.price === null
                    ? "Pricing, billing terms, and full benefits are not yet published. Leave your email if you would like to note interest for this preview."
                    : "Review the confirmed tier details above before proceeding."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedTierId(null);
                  setEmailError(null);
                }}
                aria-label="Clear tier selection"
                className="rg-liquid-glass-dark inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-white/16 bg-white/[0.05] text-white/80 hover:border-[#ff526f]/65 hover:bg-[#ff1744]/20 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {submittedEmail ? (
              <div
                role="status"
                data-testid="elite-interest-confirmation"
                className="mt-4 flex items-start gap-3 rounded-[14px] border border-[#ff526f]/45 bg-[#ff1744]/16 px-4 py-3.5 backdrop-blur-md"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8aa0]" aria-hidden="true" />
                <div>
                  <p className="ec-sans text-[13px] font-semibold text-white">
                    Interest recorded for {selectedTier.name}.
                  </p>
                  <p className="ec-sans mt-0.5 text-[12px] text-[#d6c5cb]">
                    Saved locally for <span className="text-white font-medium">{submittedEmail}</span> in this preview session. No charge or subscription has been created.
                  </p>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleRegisterInterest}
                noValidate
                className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
              >
                <div className="flex-1">
                  <label
                    htmlFor="elite-interest-email"
                    className="ec-sans block text-[12px] font-semibold text-[#ede4e7]"
                  >
                    Email for launch notification (optional)
                  </label>
                  <input
                    id="elite-interest-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    placeholder="name@example.com"
                    className="ec-sans mt-1.5 h-11 w-full rounded-[12px] border border-white/16 bg-black/40 px-4 text-[14px] text-white placeholder:text-[#907f86] backdrop-blur-md focus:border-[#ff1744] focus:outline-none"
                  />
                  {emailError && (
                    <p
                      role="alert"
                      data-testid="elite-email-error"
                      className="ec-sans mt-1.5 text-[12px] font-medium text-[#ff7d93]"
                    >
                      {emailError}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  data-testid="elite-interest-submit"
                  className="ec-cta-supreme rg-liquid-glass-dark ec-sans inline-flex h-11 shrink-0 items-center justify-center rounded-[12px] px-6 text-[12.5px] font-bold tracking-[0.06em] uppercase text-white cursor-pointer whitespace-nowrap"
                >
                  Note Interest
                </button>
              </form>
            )}
          </section>
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 border-t border-white/[0.08] py-4">
        <div className="mx-auto flex max-w-[1220px] flex-col items-center justify-between gap-3 px-5 text-[11.5px] text-[#a39499] sm:flex-row sm:px-8">
          <p className="ec-display font-semibold tracking-[0.14em] text-white/85 uppercase">
            Rengiv · Elite Club
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
            <a
              href={TERMS_PATH}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(TERMS_PATH);
                }
              }}
              className="hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </a>
            <a
              href={PRIVACY_PATH}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(PRIVACY_PATH);
                }
              }}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href={COOKIE_POLICY_PATH}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(COOKIE_POLICY_PATH);
                }
              }}
              className="hover:text-white transition-colors"
            >
              Cookie Policy
            </a>
            <button
              type="button"
              onClick={openSettings}
              data-testid="elite-cookie-settings"
              className="hover:text-white transition-colors cursor-pointer"
            >
              Cookie Settings
            </button>
            <a
              href={CONTACT_PATH}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(CONTACT_PATH);
                }
              }}
              className="hover:text-white transition-colors"
            >
              Contact Us
            </a>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="rg-liquid-glass-dark ec-sans inline-flex h-9 items-center rounded-full border border-white/14 bg-white/[0.05] px-4 font-medium text-[#ff8aa0] hover:border-[#ff526f]/60 hover:bg-[#ff1744]/18 hover:text-white cursor-pointer whitespace-nowrap"
          >
            Back to Marketplace
          </button>
        </div>
      </footer>
    </div>
  );
}
