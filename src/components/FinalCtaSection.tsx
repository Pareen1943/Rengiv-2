import * as React from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { RevealBlock, SectionAmbient, SectionEyebrow } from "./RaycastPrimitives";
import { ELITE_CLUB_PATH } from "../utils/eliteClubLogic";
import { LiquidButton } from "./ui/liquid-glass-button";

interface FinalCtaSectionProps {
  onNavigate: (href: string) => void;
}

/**
 * Atmospheric closing spotlight band inspired by Raycast's minimal final CTA,
 * inviting visitors to browse listings, post an unused item, or visit Elite Club.
 */
export function FinalCtaSection({ onNavigate }: FinalCtaSectionProps) {
  return (
    <section
      aria-label="Get started with Rengiv"
      className="relative overflow-hidden border-b border-[#e2ddd2] bg-[#f6f4ef] py-24 text-[#141413] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#070709] dark:text-[#f3f0e8] lg:py-32"
    >
      <SectionAmbient tone="amber" align="center" />

      {/* Subtle radially masked architectural grid texture */}
      <div
        aria-hidden="true"
        className="rg-subtle-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_62%_60%_at_50%_50%,#000_22%,transparent_100%)]"
      />

      {/* Restrained ambient halo behind the closing typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-[110px] dark:opacity-100"
        style={{
          background:
            "radial-gradient(circle, rgba(242, 190, 114, 0.14) 0%, rgba(244, 63, 94, 0.08) 55%, transparent 78%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <RevealBlock>
          <SectionEyebrow index="06" label="Start Local" accent="amber" />
          <h2 className="mt-4 text-4xl font-bold tracking-[-0.03em] text-[#141413] dark:text-[#faf7f0] sm:text-5xl lg:text-6xl lg:leading-[1.02]">
            Own less. Access everything around you.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#5a564e] dark:text-[#b2ada2] sm:text-lg">
            Borrow what you need for the weekend, earn from items gathering dust, move with neighbors, or explore
            verified spaces across town.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <LiquidButton
              size="xl"
              variant="solid"
              onClick={() => onNavigate("#rent-or-buy")}
              className="group px-7"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </LiquidButton>

            <LiquidButton
              size="xl"
              variant="default"
              onClick={() => onNavigate("#sell")}
              className="px-6"
            >
              <span>List an Item</span>
            </LiquidButton>
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => onNavigate(ELITE_CLUB_PATH)}
              className="rg-liquid-glass group inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-white/40 px-5 text-sm font-medium text-[#9f2b3a] hover:bg-white/65 hover:text-[#7c1d2a] dark:bg-white/[0.04] dark:text-[#f29aa7] dark:hover:bg-[#f43f5e]/15 dark:hover:text-[#ffd2d9]"
            >
              <span>Looking for priority access? Explore Elite Club</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </button>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
