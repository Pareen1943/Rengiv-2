import * as React from "react";
import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
import BorderGlow from "./BorderGlow";
import {
  formatTierPriceDisplay,
  resolveDisplayedFeatureSlots,
  type EliteTierId,
  type EliteTierSpec,
} from "../utils/eliteClubLogic";

interface EliteClubCardProps {
  tier: EliteTierSpec;
  isSelected: boolean;
  isFocused: boolean;
  isExpanded: boolean;
  onSelect: (tierId: EliteTierId) => void;
  onToggleExpand: (tierId: EliteTierId) => void;
}

function getTierCode(id: EliteTierId): string {
  if (id === "elite") return "01";
  if (id === "elite-supreme") return "02";
  return "03";
}

function TierSignalMark({ id, flagship }: { id: EliteTierId; flagship: boolean }) {
  return (
    <div
      className={`flex h-9 w-9 items-center justify-center rounded-[11px] border ${
        flagship
          ? "border-[#ff526f]/55 bg-[#ff1744]/20 text-[#ff8aa0] shadow-[0_0_24px_-6px_rgba(255,23,68,0.72)]"
          : "border-white/16 bg-white/[0.05] text-white/80"
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
        {id === "elite" && (
          <>
            <path d="M5 17L12 5L19 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="17.5" r="1.6" fill="currentColor" />
          </>
        )}
        {id === "elite-supreme" && (
          <>
            <polygon points="12,3 21,9.5 17.5,20 6.5,20 3,9.5" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
            <circle cx="12" cy="12" r="2.6" fill="#ff2d55" />
          </>
        )}
        {id === "elite-plus" && (
          <>
            <rect x="4.5" y="4.5" width="15" height="15" rx="4" stroke="currentColor" strokeWidth="1.7" />
            <path d="M12 8.5V15.5M8.5 12H15.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}

export function EliteClubCard({
  tier,
  isSelected,
  isFocused,
  isExpanded,
  onSelect,
  onToggleExpand,
}: EliteClubCardProps) {
  const isFlagship = tier.variant === "flagship";
  const price = formatTierPriceDisplay(tier);
  const slots = resolveDisplayedFeatureSlots(tier);
  const code = getTierCode(tier.id);

  const orderClass =
    tier.id === "elite-supreme"
      ? "order-1 lg:order-2"
      : tier.id === "elite"
        ? "order-2 lg:order-1"
        : "order-3 lg:order-3";

  const wrapperClass = [
    "ec-tier-shell group relative flex flex-col",
    orderClass,
    isFlagship ? "ec-tier-shell-flagship lg:z-10" : "lg:mt-5",
  ].join(" ");

  const borderGlowClass = [
    "ec-bg-card w-full",
    isFlagship ? "ec-bg-card-flagship" : "ec-bg-card-standard",
    isSelected ? "ec-bg-card-selected" : isFocused ? "ec-bg-card-focused" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const detailsRegionId = `elite-tier-details-${tier.id}`;

  return (
    <article
      id={`tier-${tier.id}`}
      data-testid={`elite-card-${tier.id}`}
      data-variant={tier.variant}
      data-selected={isSelected ? "true" : "false"}
      className={wrapperClass}
    >
      {/* Subtle diffused ambient crimson aura behind Elite Supreme (does not clip BorderGlow) */}
      {isFlagship && <div className="ec-supreme-aura" aria-hidden="true" />}

      <BorderGlow
        className={borderGlowClass}
        edgeSensitivity={isFlagship ? 26 : 30}
        glowColor={isFlagship ? "352 100 62" : "0 95 65"}
        backgroundColor={isFlagship ? "rgba(18, 6, 12, 0.56)" : "rgba(12, 5, 9, 0.58)"}
        borderRadius={24}
        glowRadius={isFlagship ? 38 : 32}
        glowIntensity={isFlagship ? 1.7 : 1.4}
        coneSpread={isFlagship ? 28 : 25}
        animated={true}
        colors={["#ff1744", "#ff003c", "#ff526f"]}
        fillOpacity={isFlagship ? 0.14 : 0.12}
      >
        {/* Internal frosted glass washes & specular sheen inside BorderGlow */}
        <div
          className={`relative flex h-full flex-col rounded-[24px] ${
            isFlagship ? "px-7 py-6 sm:px-7 sm:py-7" : "px-6 py-5 sm:px-6 sm:py-5"
          }`}
        >
          <div
            className={`pointer-events-none absolute inset-0 rounded-[24px] ${
              isFlagship ? "ec-glass-wash-flagship" : "ec-glass-wash-standard"
            }`}
            aria-hidden="true"
          />

          <div
            className={`pointer-events-none absolute inset-x-7 top-0 h-px ${
              isFlagship ? "ec-rim-highlight-flagship" : "ec-rim-highlight-standard"
            }`}
            aria-hidden="true"
          />

          {/* Top Bar: Geometric Signal Mark + Monospace Index */}
          <div className="relative z-10 flex items-center justify-between gap-4">
            <TierSignalMark id={tier.id} flagship={isFlagship} />
            <div className="flex items-center gap-2 text-right">
              <span
                className={`ec-mono text-[11px] font-medium tracking-[0.14em] tabular-nums ${
                  isFlagship ? "text-[#ff6f88]" : "text-white/45"
                }`}
              >
                {code}
              </span>
              <span className="h-3 w-px bg-white/15" aria-hidden="true" />
              <span
                className={`ec-sans text-[11px] font-medium tracking-[0.04em] ${
                  isFlagship ? "text-[#ffb0be]" : "text-white/55"
                }`}
              >
                {isFlagship ? "Flagship" : "Access"}
              </span>
            </div>
          </div>

          {/* Tier Title & Designation — bold avant-garde Syne sans */}
          <div className="relative z-10 mt-5">
            <h2
              className={`ec-display font-bold uppercase ${
                isFlagship
                  ? "ec-title-supreme text-[1.85rem] leading-[1.02] tracking-[-0.025em] sm:text-[2.1rem]"
                  : "text-white text-[1.5rem] leading-[1.06] tracking-[-0.02em] sm:text-[1.65rem]"
              }`}
            >
              {tier.name}
            </h2>
            <p
              className={`ec-sans mt-1.5 text-[12px] font-medium tracking-[0.01em] ${
                isFlagship ? "text-[#ff9fb0]" : "text-[#b6a6ac]"
              }`}
            >
              {tier.designation}
            </p>
          </div>

          {/* Membership Fee Area (Reserved — zero invented pricing) */}
          <div
            className={`relative z-10 mt-5 border-t pt-4 ${
              isFlagship ? "border-[#ff526f]/28" : "border-white/12"
            }`}
          >
            <p className="ec-sans text-[11px] font-medium tracking-[0.08em] uppercase text-[#a8959c]">
              Membership Fee
            </p>
            <p
              className={`mt-1 ${
                price.isAnnounced
                  ? `ec-mono font-semibold tabular-nums ${
                      isFlagship ? "text-[1.9rem] text-white" : "text-[1.55rem] text-white"
                    }`
                  : `ec-display font-semibold tracking-[-0.01em] ${
                      isFlagship ? "text-[1.16rem] text-[#fff0f3]" : "text-[1.06rem] text-[#f3ecee]"
                    }`
              }`}
            >
              {price.primary}
            </p>
            <p className="ec-sans mt-0.5 text-[11.5px] text-[#928087]">{price.secondary}</p>
          </div>

          {/* Reserved Information Architecture */}
          <div className="relative z-10 mt-4 flex-1 border-t border-white/10 pt-3.5">
            <div className="space-y-2.5">
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="ec-sans text-[11.5px] font-semibold tracking-[0.03em] text-white/90">
                    Membership Overview
                  </h3>
                  <span className="ec-mono text-[10px] tracking-[0.08em] uppercase text-white/40">
                    {tier.description ? "Live" : "Reserved"}
                  </span>
                </div>
                <p className="ec-sans mt-0.5 text-[12.5px] leading-[1.45] text-[#bbaab0]">
                  {tier.description ??
                    (isFlagship
                      ? "Flagship tier overview prepared for official release."
                      : `Tier ${code} overview prepared for official release.`)}
                </p>
              </div>

              <div className="flex items-baseline justify-between gap-3 border-t border-white/[0.08] pt-2.5">
                <span className="ec-sans text-[11.5px] font-medium text-white/85">
                  Included Privileges
                </span>
                <span className="ec-mono text-[10px] tracking-[0.08em] uppercase text-white/40">
                  {tier.features.length > 0 ? `${tier.features.length} Listed` : "Reserved"}
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-3 border-t border-white/[0.08] pt-2.5">
                <span className="ec-sans text-[11.5px] font-medium text-white/85">
                  Scheduled Details
                </span>
                <span className="ec-mono text-[10px] tracking-[0.08em] uppercase text-[#ff7d93]/75">
                  Pending
                </span>
              </div>
            </div>

            {/* Expand Tier Structure Disclosure */}
            <button
              type="button"
              onClick={() => onToggleExpand(tier.id)}
              aria-expanded={isExpanded}
              aria-controls={detailsRegionId}
              data-testid={`elite-expand-${tier.id}`}
              className={`rg-liquid-glass-dark ec-sans mt-3.5 inline-flex h-9 w-full items-center justify-between gap-2 rounded-[12px] border border-white/[0.12] bg-white/[0.04] px-3.5 text-left text-[12px] font-medium cursor-pointer whitespace-nowrap ${
                isFlagship ? "text-[#ff92a6] hover:text-white" : "text-white/75 hover:text-white"
              }`}
            >
              <span>{isExpanded ? "Collapse Tier Structure" : "Expand Tier Structure"}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 transition-transform duration-300 ${
                  isExpanded ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <div
              id={detailsRegionId}
              className={`ec-disclosure ${isExpanded ? "ec-disclosure-open" : ""}`}
              aria-hidden={!isExpanded}
            >
              <div className="overflow-hidden">
                <ul className="space-y-2 pt-2.5 pb-1">
                  {slots.map((slot) => (
                    <li
                      key={`${slot.id}-detail`}
                      className="rounded-[12px] border border-white/10 bg-black/30 px-3.5 py-2.5 backdrop-blur-xs"
                    >
                      <p className="ec-sans text-[11.5px] font-semibold text-white/95">{slot.heading}</p>
                      <p className="ec-sans mt-0.5 text-[11.5px] leading-[1.45] text-[#b2a1a8]">
                        {slot.body || "Confirmed upon official release."}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Distinct Selection CTA Button */}
          <div className="relative z-10 mt-5">
            <button
              type="button"
              onClick={() => onSelect(tier.id)}
              aria-pressed={isSelected}
              data-testid={`elite-select-${tier.id}`}
              className={`rg-liquid-glass-dark ec-sans inline-flex min-h-[46px] w-full items-center justify-between gap-2 rounded-[14px] px-5 text-[12.5px] font-bold tracking-[0.06em] uppercase cursor-pointer whitespace-nowrap ${
                isFlagship
                  ? isSelected
                    ? "border border-white/70 bg-white text-[#120408] shadow-[0_12px_36px_-10px_rgba(255,23,68,0.75)] transition-all duration-200"
                    : "ec-cta-supreme text-white"
                  : isSelected
                    ? "border border-[#ff526f]/80 bg-[#ff1744]/26 text-white shadow-[0_10px_28px_-10px_rgba(255,23,68,0.58)] transition-all duration-200"
                    : "ec-cta-glass text-white/92 hover:text-white"
              }`}
            >
              <span>{isSelected ? tier.selectedLabel : tier.ctaLabel}</span>
              {isSelected ? (
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
        </div>
      </BorderGlow>
    </article>
  );
}
