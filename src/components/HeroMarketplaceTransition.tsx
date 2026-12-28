import * as React from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { computeHeroTransitionState } from "../utils/showcaseLogic";

export interface MarketplaceScrollMotion {
  headerOpacity: MotionValue<number>;
  headerY: MotionValue<number>;
}

export interface HeroMarketplaceTransitionProps {
  hero: React.ReactNode;
  renderMarketplace: (scrollMotion: MarketplaceScrollMotion) => React.ReactNode;
}

/**
 * Coordinates a seamless, scroll-driven editorial transition between Rengiv's
 * PendulumWipeHero and the 4-panel dark MarketplaceShowcase.
 *
 * As the user scrolls down (or clicks "Explore Rengiv"), the hero gently
 * recedes in scale and dims behind an atmospheric charcoal veil while the
 * dark marketplace sheet rises smoothly into viewport lock without layout shift
 * or scroll hijacking.
 */
export function HeroMarketplaceTransition({
  hero,
  renderMarketplace,
}: HeroMarketplaceTransitionProps) {
  const marketplaceTriggerRef = React.useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: marketplaceTriggerRef,
    offset: ["start end", "start start"],
  });

  const heroScale = useTransform(scrollYProgress, (p) =>
    computeHeroTransitionState(p, prefersReducedMotion).heroScale
  );
  const heroY = useTransform(scrollYProgress, (p) =>
    computeHeroTransitionState(p, prefersReducedMotion).heroY
  );
  const heroVeilOpacity = useTransform(scrollYProgress, (p) =>
    computeHeroTransitionState(p, prefersReducedMotion).heroVeilOpacity
  );
  const showcaseCornerRadius = useTransform(scrollYProgress, (p) =>
    computeHeroTransitionState(p, prefersReducedMotion).showcaseCornerRadius
  );
  const headerOpacity = useTransform(scrollYProgress, (p) =>
    computeHeroTransitionState(p, prefersReducedMotion).headerOpacity
  );
  const headerY = useTransform(scrollYProgress, (p) =>
    computeHeroTransitionState(p, prefersReducedMotion).headerY
  );

  return (
    <div
      data-testid="hero-marketplace-stage"
      className="relative w-full bg-[#070709]"
    >
      {/* Sticky hero canvas that yields gracefully as the marketplace ascends */}
      <div
        className={
          prefersReducedMotion
            ? "relative z-0 w-full"
            : "sticky top-0 z-0 h-[100svh] w-full overflow-hidden bg-[#070709]"
        }
      >
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  scale: heroScale,
                  y: heroY,
                  transformOrigin: "50% 42%",
                }
          }
          className="h-full w-full will-change-transform"
        >
          {hero}
        </motion.div>

        {/* Atmospheric obsidian veil bridging the hero into the marketplace */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: heroVeilOpacity }}
            className="pointer-events-none absolute inset-0 z-30 bg-gradient-to-b from-[#070709]/76 via-[#070709]/90 to-[#070709]"
          />
        )}
      </div>

      {/* Rising dark editorial marketplace layer */}
      <motion.div
        ref={marketplaceTriggerRef}
        data-testid="marketplace-transition-layer"
        style={
          prefersReducedMotion
            ? undefined
            : {
                borderTopLeftRadius: showcaseCornerRadius,
                borderTopRightRadius: showcaseCornerRadius,
              }
        }
        className="relative z-10 overflow-hidden bg-[#070709] shadow-[0_-32px_84px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.12)]"
      >
        {renderMarketplace({ headerOpacity, headerY })}
      </motion.div>
    </div>
  );
}
