import * as React from "react";
import { AnimatePresence, motion, useInView, useReducedMotion, type MotionValue } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  SHOWCASE_PANELS,
  getAdjacentPanel,
  getPanelEntranceDelay,
  getPanelFlexWeight,
  type ShowcasePanelId,
  type ShowcasePanelSpec,
} from "../utils/showcaseLogic";

import sellBgImg from "../assets/images/marketplace_sell_photo_1796662292210.jpg";
import rentBgImg from "../assets/images/marketplace_rent_photo_1796662289706.jpg";
import buyBgImg from "../assets/images/marketplace_buy_photo_1796662295096.jpg";
import auctionBgImg from "../assets/images/marketplace_auction_photo_1796662295172.jpg";

import sellPreviewImg from "../assets/images/preview_sell_turntable_1796659496041.jpg";
import rentPreviewImg from "../assets/images/preview_rent_camera_1796659496892.jpg";
import buyPreviewImg from "../assets/images/preview_buy_bike_1796659499701.jpg";
import auctionPreviewImg from "../assets/images/preview_auction_watch_1796659494829.jpg";

const PANEL_MEDIA: Record<ShowcasePanelId, { bg: string; preview: string; objectPosition: string }> = {
  sell: { bg: sellBgImg, preview: sellPreviewImg, objectPosition: "object-[52%_58%]" },
  rent: { bg: rentBgImg, preview: rentPreviewImg, objectPosition: "object-[55%_55%]" },
  buy: { bg: buyBgImg, preview: buyPreviewImg, objectPosition: "object-[54%_52%]" },
  auction: { bg: auctionBgImg, preview: auctionPreviewImg, objectPosition: "object-[50%_58%]" },
};

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const contentContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.06,
    },
  },
  exit: {
    opacity: 0,
    y: 6,
    transition: {
      duration: 0.18,
      ease: EDITORIAL_EASE,
    },
  },
};

const contentItemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      ease: EDITORIAL_EASE,
    },
  },
};

export interface MarketplaceShowcaseProps {
  onSelectDestination: (panel: ShowcasePanelSpec) => void;
  headerOpacity?: MotionValue<number>;
  headerY?: MotionValue<number>;
}

export function MarketplaceShowcase({
  onSelectDestination,
  headerOpacity,
  headerY,
}: MarketplaceShowcaseProps) {
  // Starts with null so all 4 vertical panels appear equally at 25% width initially.
  const [activePanel, setActivePanel] = React.useState<ShowcasePanelId | null>(null);
  const [hasInteracted, setHasInteracted] = React.useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = React.useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.03 });
  const isRevealed = prefersReducedMotion || isInView || hasInteracted;

  const panelRefs = React.useRef<Record<ShowcasePanelId, HTMLDivElement | null>>({
    sell: null,
    rent: null,
    buy: null,
    auction: null,
  });
  const lastPointerRef = React.useRef<{ x: number; y: number } | null>(null);

  const activeSpec = React.useMemo(
    () => SHOWCASE_PANELS.find((p) => p.id === activePanel) ?? null,
    [activePanel]
  );

  React.useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
      }
    };
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  const selectPanel = React.useCallback((id: ShowcasePanelId) => {
    setHasInteracted(true);
    setActivePanel(id);
  }, []);

  const handleMouseMove = (e: React.PointerEvent<HTMLDivElement>, id: ShowcasePanelId) => {
    if (e.pointerType !== "mouse") return;
    const prev = lastPointerRef.current;
    if (prev && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 2) return;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    if (activePanel !== id) {
      selectPanel(id);
    }
  };

  const handlePanelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, id: ShowcasePanelId) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = getAdjacentPanel(id, "next");
      selectPanel(next);
      panelRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = getAdjacentPanel(id, "prev");
      selectPanel(prev);
      panelRefs.current[prev]?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      if (e.target === e.currentTarget) {
        e.preventDefault();
        selectPanel(id);
      }
    }
  };

  return (
    <section
      ref={sectionRef}
      id="marketplace-showcase"
      data-testid="marketplace-showcase"
      data-active-panel={activePanel ?? "none"}
      aria-label="Rengiv interactive marketplace showcase"
      className="relative flex min-h-[100svh] w-full flex-col overflow-hidden border-t border-white/[0.12] border-b border-b-white/10 bg-[#0d0d0d] text-[#ece7dd] md:h-[100svh] md:min-h-[680px] md:max-h-[1040px]"
    >
      {/* Integrated editorial header bar (emerges smoothly with scroll and stays unified across viewports) */}
      <motion.div
        data-testid="marketplace-header"
        style={
          prefersReducedMotion || !headerOpacity || !headerY
            ? undefined
            : { opacity: headerOpacity, y: headerY }
        }
        className="relative z-20 flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#0d0d0d]/95 px-5 py-4 backdrop-blur-xs sm:px-8 md:py-4.5"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.22em] text-[#a59f93] sm:hidden">
            Rengiv Marketplace
          </span>
          <span className="hidden whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.22em] text-[#a59f93] sm:inline">
            Rengiv Marketplace · Four Ways to Participate
          </span>
        </div>

        <div
          data-testid="marketplace-selected-indicator"
          aria-live="polite"
          className="relative flex h-5 shrink-0 items-center justify-end overflow-hidden text-right"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeSpec ? activeSpec.id : "idle"}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em] sm:text-[11px]"
            >
              {activeSpec ? (
                <span className="inline-flex items-center gap-2 text-[#ece7dd]">
                  <span className="text-[#8e887d]">{activeSpec.indexLabel}</span>
                  <span aria-hidden="true" className="text-white/25">
                    /
                  </span>
                  <span>{activeSpec.categoryLabel}</span>
                </span>
              ) : (
                <span className="text-[#837d72]">Hover or select a category</span>
              )}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Desktop & Tablet: 4 full-height horizontal editorial panels; Mobile: touch-friendly vertical stack */}
      <div className="flex flex-1 flex-col md:min-h-0 md:flex-row">
        {SHOWCASE_PANELS.map((panel, index) => {
          const isActive = activePanel === panel.id;
          const isCollapsed = activePanel !== null && !isActive;
          const media = PANEL_MEDIA[panel.id];
          const flexWeight = getPanelFlexWeight(panel.id, activePanel);
          const entranceDelay = getPanelEntranceDelay(index, prefersReducedMotion);

          return (
            <div
              key={panel.id}
              ref={(node) => {
                panelRefs.current[panel.id] = node;
              }}
              role="region"
              tabIndex={0}
              aria-label={`${panel.categoryLabel} — ${panel.mainHeading}`}
              data-testid={`showcase-panel-${panel.id}`}
              data-active={isActive ? "true" : "false"}
              style={{ flexGrow: flexWeight, flexBasis: 0 }}
              onPointerMove={(e) => handleMouseMove(e, panel.id)}
              onClick={() => selectPanel(panel.id)}
              onKeyDown={(e) => handlePanelKeyDown(e, panel.id)}
              className={`group relative flex cursor-pointer flex-col justify-end overflow-hidden border-white/10 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ece7dd] transition-[flex-grow,min-height,background-color] duration-[720ms] ease-[cubic-bezier(0.25,0.9,0.3,1)] motion-reduce:transition-none ${
                index < SHOWCASE_PANELS.length - 1 ? "border-b md:border-b-0 md:border-r" : ""
              } ${
                isActive
                  ? "min-h-[480px] bg-[#131211] md:min-h-0"
                  : "min-h-[118px] bg-[#0e0e0d] hover:bg-[#131311] md:min-h-0"
              }`}
            >
              {/* Progressive staggered reveal wrapper (never blocks panel geometry or clicks) */}
              <motion.div
                initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0.18, y: 14 }}
                animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0.18, y: 14 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.54,
                  delay: entranceDelay,
                  ease: EDITORIAL_EASE,
                }}
                className="relative flex h-full w-full flex-1 flex-col justify-end"
              >
                {/* Full-bleed authentic documentary background photography (permanently mounted for zero-flash transitions) */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#171614] to-[#0b0b0a]">
                  <img
                    src={media.bg}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover ${media.objectPosition} transition-[opacity,transform,filter] duration-[760ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isActive
                        ? "scale-100 opacity-[0.82] brightness-[0.84] contrast-[1.04] saturate-[0.92]"
                        : isCollapsed
                          ? "scale-[1.06] opacity-[0.17] brightness-[0.60] contrast-[1.04] saturate-[0.55]"
                          : "scale-[1.04] opacity-[0.34] brightness-[0.72] contrast-[1.05] saturate-[0.76] group-hover:opacity-[0.44] group-hover:brightness-[0.78]"
                    }`}
                  />
                  {/* Calibrated dark editorial gradient scrims preserving contrast over daylight photography */}
                  <div
                    className={`absolute inset-0 transition-opacity duration-[720ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isActive
                        ? "bg-gradient-to-t from-[#090909]/95 via-[#0b0b0b]/60 to-[#0b0b0b]/38 opacity-100"
                        : "bg-gradient-to-t from-[#0a0a0a]/94 via-[#0d0d0d]/72 to-[#0d0d0d]/58 opacity-100"
                    }`}
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-r from-[#090909]/84 via-[#0a0a0a]/42 to-transparent transition-opacity duration-[720ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </div>

                {/* Minimal top-left numbered indicator */}
                <div className="pointer-events-none relative z-10 mb-auto flex items-center justify-between px-6 pt-5 md:px-7 md:pt-7">
                  <span
                    className={`font-mono text-xs tabular-nums tracking-[0.22em] transition-colors duration-500 ${
                      isActive
                        ? "text-[#ece7dd]"
                        : "text-[#7a756b] group-hover:text-[#b4aea2]"
                    }`}
                  >
                    {panel.indexLabel}
                  </span>

                  {/* Compact tap affordance on mobile inactive rows */}
                  {!isActive && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8a8479] md:hidden">
                      Tap to explore
                    </span>
                  )}
                </div>

                {/* Interactive circular product preview (calm architectural reveal, zero continuous bounce) */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      key={`floating-${panel.id}`}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 8 }}
                      transition={{ duration: 0.44, delay: prefersReducedMotion ? 0 : 0.08, ease: EDITORIAL_EASE }}
                      className="absolute right-5 top-12 z-20 sm:right-8 sm:top-14 md:right-8 md:top-[16%] lg:right-12 lg:top-[18%]"
                    >
                      <button
                        type="button"
                        data-testid={`showcase-preview-${panel.id}`}
                        aria-label={`${panel.previewCaption}: ${panel.previewAlt} — ${panel.ctaLabel}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectDestination(panel);
                        }}
                        className="group/circle relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border border-[#ece7dd]/35 bg-[#141414]/90 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.03] hover:border-[#ece7dd]/65 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ece7dd] sm:h-28 sm:w-28 lg:h-36 lg:w-36"
                      >
                        <span className="relative h-full w-full overflow-hidden rounded-full bg-[#ece7dd]">
                          <img
                            src={media.preview}
                            alt={panel.previewAlt}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/circle:scale-105"
                          />
                        </span>

                        {/* Circular directional arrow badge */}
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-[#141414] bg-[#ece7dd] text-[#141414] shadow-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/circle:scale-105 group-hover/circle:bg-[#f7f5f0] lg:h-9 lg:w-9"
                        >
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/circle:-translate-y-0.5 group-hover/circle:translate-x-0.5" />
                        </span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Bottom editorial content container */}
                <div className="relative z-10 px-6 pb-7 pt-6 sm:px-8 md:px-7 md:pb-9 lg:px-10 lg:pb-11">
                  {/* Staggered editorial copy & primary CTA for the active panel */}
                  <AnimatePresence mode="wait">
                    {isActive && (
                      <motion.div
                        key={`content-${panel.id}`}
                        variants={prefersReducedMotion ? undefined : contentContainerVariants}
                        initial={prefersReducedMotion ? { opacity: 1 } : "hidden"}
                        animate={prefersReducedMotion ? { opacity: 1 } : "visible"}
                        exit={prefersReducedMotion ? { opacity: 0 } : "exit"}
                        className="mb-6 max-w-lg pr-24 sm:pr-32 md:mb-8 md:pr-28 lg:pr-40"
                      >
                        <motion.p
                          variants={prefersReducedMotion ? undefined : contentItemVariants}
                          className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#b9b3a7]"
                        >
                          {panel.indexLabel} · {panel.categoryLabel}
                        </motion.p>

                        <motion.h2
                          variants={prefersReducedMotion ? undefined : contentItemVariants}
                          className="mt-3 font-display text-3xl font-bold leading-[1.05] tracking-tight text-[#f7f5f0] sm:text-4xl lg:text-5xl"
                        >
                          {panel.mainHeading}
                        </motion.h2>

                        <motion.p
                          variants={prefersReducedMotion ? undefined : contentItemVariants}
                          className="mt-2 font-display text-xl font-medium leading-snug text-[#dcd6ca] sm:text-2xl"
                        >
                          {panel.supportingHeading}
                        </motion.p>

                        <motion.p
                          variants={prefersReducedMotion ? undefined : contentItemVariants}
                          className="mt-4 text-sm leading-relaxed text-[#cac4b8] sm:text-base"
                        >
                          {panel.description}
                        </motion.p>

                        {panel.subtleMeta && (
                          <motion.p
                            variants={prefersReducedMotion ? undefined : contentItemVariants}
                            className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#a7a196] sm:whitespace-nowrap"
                          >
                            {panel.subtleMeta}
                          </motion.p>
                        )}

                        <motion.div
                          variants={prefersReducedMotion ? undefined : contentItemVariants}
                          className="mt-6"
                        >
                          <button
                            type="button"
                            data-testid={`showcase-cta-${panel.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectDestination(panel);
                            }}
                            className="group/cta inline-flex h-12 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full bg-[#ece7dd] px-6 text-sm font-semibold text-[#141414] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#f7f5f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ece7dd]"
                          >
                            <span>{panel.ctaLabel}</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-1"
                              aria-hidden="true"
                            />
                          </button>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Persistent bottom category label + interactive circular arrow button */}
                  <div className="flex items-end justify-between border-t border-white/12 pt-4">
                    <span
                      className={`font-display uppercase tracking-[0.06em] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive
                          ? "text-base font-semibold text-[#c5bfb3]"
                          : isCollapsed
                            ? "text-lg font-bold text-[#9c968b] md:text-xl"
                            : "text-2xl font-bold text-[#ece7dd] md:text-3xl lg:text-4xl"
                      }`}
                    >
                      {panel.categoryLabel}
                    </span>

                    <button
                      type="button"
                      aria-label={
                        isActive
                          ? `${panel.ctaLabel} (${panel.categoryLabel})`
                          : `Select ${panel.categoryLabel}`
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isActive) {
                          onSelectDestination(panel);
                        } else {
                          selectPanel(panel.id);
                        }
                      }}
                      className={`group/arrow inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ece7dd] ${
                        isActive
                          ? "border-[#ece7dd]/45 bg-[#ece7dd]/10 text-[#ece7dd] hover:scale-105 hover:border-[#ece7dd] hover:bg-[#ece7dd] hover:text-[#141414]"
                          : "border-white/18 bg-transparent text-[#8a8479] group-hover:scale-105 group-hover:border-[#ece7dd]/50 group-hover:text-[#ece7dd]"
                      }`}
                    >
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px] group-hover/arrow:translate-x-[1.5px] group-hover/arrow:-translate-y-[1.5px]" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
