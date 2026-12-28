import * as React from "react";
import { Gavel, ArrowRight, ArrowUpRight, CheckCircle2, History, X, Clock } from "lucide-react";
import {
  AUCTION_CATEGORIES,
  filterAuctionLots,
  placeBidOnLot,
  sortBidHistory,
  type AuctionCategoryFilter,
  type AuctionLot,
  type BidHistorySortOrder,
} from "../utils/showcaseLogic";
import { RevealBlock, SectionAmbient, SectionEyebrow, SpotlightCard } from "./RaycastPrimitives";

import auctionCameraImg from "../assets/images/showcase_auction_editorial_1796659469547.jpg";
import auctionWatchImg from "../assets/images/preview_auction_watch_1796659494829.jpg";
import auctionTurntableImg from "../assets/images/preview_sell_turntable_1796659496041.jpg";

const LOT_IMAGES: Record<string, string> = {
  "auc-1": auctionCameraImg,
  "auc-2": auctionWatchImg,
  "auc-3": auctionTurntableImg,
};

interface AuctionsSectionProps {
  lots: AuctionLot[];
  onPlaceBid: (lotId: string, updatedLot: AuctionLot) => boolean | void;
  onNavigate?: (href: string) => void;
}

export function AuctionsSection({ lots, onPlaceBid, onNavigate }: AuctionsSectionProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<AuctionCategoryFilter>("All");
  const [bidInputs, setBidInputs] = React.useState<Record<string, string>>({});
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [confirmedId, setConfirmedId] = React.useState<string | null>(null);
  const [historyLotId, setHistoryLotId] = React.useState<string | null>(null);
  const [historyOrder, setHistoryOrder] = React.useState<BidHistorySortOrder>("chronological");
  const ledgerListRef = React.useRef<HTMLOListElement | null>(null);

  const visibleLots = React.useMemo(
    () => filterAuctionLots(lots, selectedCategory),
    [lots, selectedCategory]
  );

  const activeHistoryLot = React.useMemo(
    () => (historyLotId ? lots.find((lot) => lot.id === historyLotId) ?? null : null),
    [lots, historyLotId]
  );

  const orderedHistory = React.useMemo(
    () => (activeHistoryLot ? sortBidHistory(activeHistoryLot.bidHistory, historyOrder) : []),
    [activeHistoryLot, historyOrder]
  );

  React.useEffect(() => {
    if (!activeHistoryLot) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHistoryLotId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeHistoryLot]);

  const isGloballyEmpty = lots.length === 0;
  const isFilteredEmpty = lots.length > 0 && visibleLots.length === 0;

  const handleNavigate = (href: string) => {
    if (onNavigate) {
      onNavigate(href);
      return;
    }
    const target = document.querySelector(href);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmitBid = (e: React.FormEvent, lot: AuctionLot) => {
    e.preventDefault();
    const minAllowed = lot.currentBid + lot.minIncrement;
    const raw = bidInputs[lot.id];
    const parsed = raw !== undefined && raw.trim() !== "" ? Number(raw) : minAllowed;
    const result = placeBidOnLot(lot, parsed, "You");

    if (!result.ok || !result.updatedLot) {
      setErrors((prev) => ({ ...prev, [lot.id]: result.error ?? "Invalid bid amount." }));
      return;
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next[lot.id];
      return next;
    });
    const executed = onPlaceBid(lot.id, result.updatedLot);
    if (executed === false) {
      return;
    }
    setBidInputs((prev) => ({
      ...prev,
      [lot.id]: String(result.updatedLot!.currentBid + result.updatedLot!.minIncrement),
    }));
    setConfirmedId(lot.id);
    window.setTimeout(() => {
      setConfirmedId((curr) => (curr === lot.id ? null : curr));
    }, 2400);

    if (historyLotId === lot.id && ledgerListRef.current) {
      window.requestAnimationFrame(() => {
        if (!ledgerListRef.current) return;
        ledgerListRef.current.scrollTop =
          historyOrder === "chronological" ? ledgerListRef.current.scrollHeight : 0;
      });
    }
  };

  return (
    <section
      id="auctions"
      data-testid="auctions-section"
      className="relative scroll-mt-16 overflow-hidden border-b border-[#e2ddd2] bg-[#f1eee7] py-22 text-[#141413] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#0a0a0e] dark:text-[#f3f0e8] lg:py-28"
    >
      <SectionAmbient tone="crimson" align="right" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <SectionEyebrow index="05" label="Auctions · Preview" accent="crimson" />
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#141413] dark:text-[#faf7f0] sm:text-5xl sm:leading-[1.06]">
              Transparent community auctions for distinctive pieces.
            </h2>
            <p className="mt-3.5 text-base leading-relaxed text-[#5a564e] dark:text-[#b2ada2]">
              Place competitive offers on curated local lots with clear bid increments, full chronological bid history,
              and closing windows.
            </p>
          </div>

          <div className="max-w-sm border-t border-[#141413]/14 pt-3 text-xs leading-relaxed text-[#5a564e] dark:border-white/[0.12] dark:text-[#a8a296] lg:border-t-0 lg:pt-0 lg:text-right">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#141413] dark:text-[#ece7dd]">
              Local Bid Simulation · Preview
            </p>
            <p className="mt-1">
              Test bids update lot history immediately; live escrow settlement is scheduled for full release.
            </p>
          </div>
        </RevealBlock>

        {/* Clean editorial category filter row */}
        {lots.length > 0 && (
          <div
            role="group"
            aria-label="Filter auction lots by category"
            className="mt-9 flex flex-wrap items-center gap-2 border-b border-[#e2ddd2] pb-5 dark:border-white/[0.08]"
          >
            {AUCTION_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const label = category === "All" ? "All Lots" : category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  data-testid={`auction-filter-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  onClick={() => setSelectedCategory(category)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium ${
                    active
                      ? "rg-liquid-glass-solid bg-[#141413] text-[#f6f4ef] dark:bg-[#f5efe4] dark:text-[#0d0d10]"
                      : "rg-liquid-glass border border-[#141413]/14 bg-white/75 text-[#4a463f] hover:border-[#141413]/35 hover:text-[#141413] dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-[#b2ada2] dark:hover:border-white/30 dark:hover:text-[#faf7f0]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {visibleLots.length === 0 ? (
          <div
            role="status"
            aria-live="polite"
            data-testid="auctions-empty-state"
            data-empty-reason={isGloballyEmpty ? "no-lots" : "no-matches"}
            className="relative mt-10 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#070709] text-[#ece7dd] shadow-[0_28px_72px_rgba(0,0,0,0.45)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(244,63,94,0.08),transparent_62%)]"
            />
            <div className="relative z-10 flex items-center justify-between border-b border-white/[0.08] px-6 py-4 sm:px-10">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#9b958a]">
                05 · Auction Floor
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#837d72]">
                0 Active Lots
              </span>
            </div>

            <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 py-14 text-center sm:px-10 sm:py-20">
              <div
                aria-hidden="true"
                className="flex h-14 w-14 items-center justify-center rounded-full border border-white/[0.16] bg-[#121216] text-[#f5efe4] shadow-[0_12px_32px_rgba(0,0,0,0.5)]"
              >
                <Gavel className="h-5 w-5 stroke-[1.6]" />
              </div>

              <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-[#9b958a]">
                {isFilteredEmpty ? `Category · ${selectedCategory}` : "Between Auction Rounds"}
              </p>

              <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#faf7f0] sm:text-3xl">
                {isFilteredEmpty
                  ? `No active auction lots in ${selectedCategory}.`
                  : "No active auction lots right now."}
              </h3>

              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#beb8ac] sm:text-base">
                {isFilteredEmpty
                  ? "No curated community pieces are open for bidding in this category at the moment. Return to all active lots, or submit an item of your own for an upcoming auction window."
                  : "Curated community pieces are verified and scheduled in transparent bidding rounds. Submit an item for the next auction drop, or explore items available to rent and buy now."}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {isFilteredEmpty ? (
                  <button
                    type="button"
                    data-testid="auctions-empty-reset"
                    onClick={() => setSelectedCategory("All")}
                    className="rg-liquid-glass-dark group inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-white/40 bg-[#f5efe4] px-6 text-sm font-semibold text-[#0d0d10] hover:bg-white"
                  >
                    <span>View All Active Lots</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="auctions-empty-submit"
                    onClick={() => handleNavigate("#sell")}
                    className="rg-liquid-glass-dark group inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-white/40 bg-[#f5efe4] px-6 text-sm font-semibold text-[#0d0d10] hover:bg-white"
                  >
                    <span>Submit an Item</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  data-testid="auctions-empty-browse"
                  onClick={() => handleNavigate("#rent-or-buy")}
                  className="rg-liquid-glass-dark inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.16] bg-white/[0.04] px-6 text-sm font-medium text-[#ece7dd] hover:border-white/40 hover:bg-white/[0.1]"
                >
                  <span>Explore Rent &amp; Buy</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {visibleLots.map((lot, index) => {
              const minNext = lot.currentBid + lot.minIncrement;
              const inputVal = bidInputs[lot.id] ?? String(minNext);
              const errorMsg = errors[lot.id];
              const isConfirmed = confirmedId === lot.id;

              return (
                <RevealBlock key={lot.id} delay={index * 0.06}>
                  <SpotlightCard accent="crimson" className="group flex h-full flex-col hover:-translate-y-0.5">
                    <article
                      data-testid={`auction-lot-${lot.id}`}
                      className="flex h-full flex-col"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#101014]">
                        <img
                          src={LOT_IMAGES[lot.id]}
                          alt={lot.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                        />
                        <div className="absolute left-3.5 top-3.5 flex items-center gap-2 rounded-full border border-white/15 bg-[#09090c]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#f5efe4] backdrop-blur-md">
                          <Gavel className="h-3 w-3 text-[#f29aa7]" aria-hidden="true" />
                          <span>{lot.lotCode}</span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#6b665d] dark:text-[#969084]">
                          <span>
                            {lot.category} · {lot.neighborhood}
                          </span>
                          <span className="font-mono text-[11px] text-[#5a564e] dark:text-[#a8a296]">
                            {lot.closesLabel}
                          </span>
                        </div>

                        <h3 className="mt-2.5 text-lg font-semibold leading-snug text-[#141413] dark:text-[#faf7f0]">
                          {lot.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#5a564e] dark:text-[#a8a296]">
                          {lot.description}
                        </p>

                        <div className="mt-auto pt-5">
                          <div className="flex items-start justify-between gap-3 border-t border-[#141413]/10 pt-4 dark:border-white/[0.08]">
                            <div>
                              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6b665d] dark:text-[#969084]">
                                Current Bid
                              </p>
                              <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-[#141413] dark:text-[#f5c77e]">
                                ${lot.currentBid.toLocaleString()}
                              </p>
                            </div>
                            <div className="flex flex-col items-end text-right">
                              <button
                                type="button"
                                data-testid={`bid-history-trigger-${lot.id}`}
                                aria-label={`View bid history for ${lot.title} (${lot.bidCount} bids)`}
                                onClick={() => setHistoryLotId(lot.id)}
                                className="rg-liquid-glass inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#141413]/14 bg-[#eae6dc]/75 px-3 py-1 font-mono text-[11px] font-medium text-[#141413] hover:border-[#141413] hover:bg-[#141413] hover:text-[#f6f4ef] dark:border-white/[0.14] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:border-[#f29aa7]/60 dark:hover:bg-[#f43f5e]/15 dark:hover:text-[#ffd2d9]"
                              >
                                <History className="h-3 w-3" aria-hidden="true" />
                                <span className="tabular-nums">{lot.bidCount} bids</span>
                                <span className="opacity-50">·</span>
                                <span>History</span>
                              </button>
                              <p className="mt-1.5 text-[11px] text-[#6b665d] dark:text-[#969084]">
                                {lot.highestBidder
                                  ? `High bidder: ${lot.highestBidder}`
                                  : `+$${lot.minIncrement} min step`}
                              </p>
                            </div>
                          </div>

                          <form onSubmit={(e) => handleSubmitBid(e, lot)} className="mt-4 flex items-center gap-2">
                            <label htmlFor={`bid-input-${lot.id}`} className="sr-only">
                              Bid amount in USD for {lot.title}
                            </label>
                            <input
                              id={`bid-input-${lot.id}`}
                              type="number"
                              min={minNext}
                              step={lot.minIncrement}
                              value={inputVal}
                              onChange={(e) =>
                                setBidInputs((prev) => ({ ...prev, [lot.id]: e.target.value }))
                              }
                              className="rg-input h-10 w-28 rounded-full px-3.5 font-mono text-sm tabular-nums"
                            />
                            <button
                              type="submit"
                              className="rg-liquid-glass-solid inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#141413] px-4 text-xs font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white whitespace-nowrap"
                            >
                              {isConfirmed ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Bid Recorded</span>
                                </>
                              ) : (
                                <>
                                  <span>Place Bid</span>
                                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </>
                              )}
                            </button>
                          </form>

                          {errorMsg && (
                            <p role="alert" className="mt-2 text-xs text-[#9b2c2c] dark:text-[#f29c9c]">
                              {errorMsg}
                            </p>
                          )}
                        </div>
                      </div>
                    </article>
                  </SpotlightCard>
                </RevealBlock>
              );
            })}
          </div>
        )}
      </div>

      {/* Frosted Obsidian Chronological Bid History Modal */}
      {activeHistoryLot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setHistoryLotId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bid-history-modal-title"
            data-testid="bid-history-modal"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/[0.12] bg-gradient-to-b from-[#16161b]/96 to-[#0b0b0f]/98 text-[#f3f0e8] shadow-[0_36px_96px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#a8a296]">
                <Gavel className="h-3.5 w-3.5 text-[#f29aa7]" aria-hidden="true" />
                <span>{activeHistoryLot.lotCode}</span>
                <span aria-hidden="true">·</span>
                <span>Bid History</span>
              </div>
              <button
                type="button"
                aria-label="Close bid history"
                data-testid="bid-history-close"
                onClick={() => setHistoryLotId(null)}
                className="rg-liquid-glass-dark flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/[0.16] bg-white/[0.05] text-[#beb8ac] hover:border-white/40 hover:bg-white/[0.12] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-start gap-4 border-b border-white/[0.08] bg-white/[0.02] px-5 py-4 sm:px-6">
              <img
                src={LOT_IMAGES[activeHistoryLot.id]}
                alt={activeHistoryLot.title}
                className="h-14 w-14 shrink-0 rounded-xl border border-white/[0.12] object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b958a]">
                  {activeHistoryLot.category} · {activeHistoryLot.neighborhood}
                </p>
                <h3
                  id="bid-history-modal-title"
                  className="mt-0.5 truncate font-display text-base font-bold text-[#faf7f0] sm:text-lg"
                >
                  {activeHistoryLot.title}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#beb8ac]">
                  <span>
                    Current:{" "}
                    <strong className="font-mono tabular-nums text-[#f5c77e]">
                      ${activeHistoryLot.currentBid.toLocaleString()}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#9b958a]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {activeHistoryLot.closesLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0b0b0f]/60 px-5 py-2.5 sm:px-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9b958a]">
                {activeHistoryLot.bidHistory.length} Recorded Bids
              </span>
              <div
                role="group"
                aria-label="Sort bid history order"
                className="inline-flex rounded-full border border-white/[0.12] bg-[#070709] p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={historyOrder === "chronological"}
                  data-testid="bid-history-sort-chronological"
                  onClick={() => setHistoryOrder("chronological")}
                  className={`rg-liquid-glass-dark cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                    historyOrder === "chronological"
                      ? "border border-white/40 bg-[#f5efe4] font-semibold text-[#0d0d10]"
                      : "border border-white/[0.08] bg-white/[0.02] text-[#9b958a] hover:text-white"
                  }`}
                >
                  Chronological
                </button>
                <button
                  type="button"
                  aria-pressed={historyOrder === "newest"}
                  data-testid="bid-history-sort-newest"
                  onClick={() => setHistoryOrder("newest")}
                  className={`rg-liquid-glass-dark cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                    historyOrder === "newest"
                      ? "border border-white/40 bg-[#f5efe4] font-semibold text-[#0d0d10]"
                      : "border border-white/[0.08] bg-white/[0.02] text-[#9b958a] hover:text-white"
                  }`}
                >
                  Newest First
                </button>
              </div>
            </div>

            <ol
              ref={ledgerListRef}
              aria-label={`Bid history for ${activeHistoryLot.title}`}
              className="flex-1 divide-y divide-white/[0.07] overflow-y-auto px-5 sm:px-6"
            >
              {orderedHistory.map((entry) => {
                const isLeading = entry.bidNumber === activeHistoryLot.bidCount;
                const isUserBid = entry.bidder === "You";
                return (
                  <li
                    key={entry.id}
                    data-testid={`bid-history-row-${entry.bidNumber}`}
                    className={`flex items-center justify-between gap-3 py-3 text-sm ${
                      isLeading ? "-mx-5 bg-white/[0.035] px-5 sm:-mx-6 sm:px-6" : ""
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-7 shrink-0 font-mono text-xs tabular-nums text-[#837d72]">
                        #{String(entry.bidNumber).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`truncate font-medium ${
                              isUserBid ? "text-[#8ec4ad]" : "text-[#faf7f0]"
                            }`}
                          >
                            {entry.bidder}
                          </span>
                          {isLeading && (
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#f2be72]">
                              · Leading
                            </span>
                          )}
                          {entry.isOpeningBid && (
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#837d72]">
                              · Opening
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-[#8f897e]">
                          {entry.timestampLabel}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="font-mono text-sm font-semibold tabular-nums text-[#faf7f0]">
                        ${entry.amount.toLocaleString()}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] tabular-nums text-[#837d72]">
                        {entry.increment !== null ? `+$${entry.increment.toLocaleString()}` : "Base"}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="border-t border-white/[0.08] bg-[#0b0b0f]/80 px-5 py-4 sm:px-6">
              <form
                onSubmit={(e) => handleSubmitBid(e, activeHistoryLot)}
                className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap"
              >
                <label htmlFor={`modal-bid-input-${activeHistoryLot.id}`} className="sr-only">
                  Place a new bid in USD for {activeHistoryLot.title}
                </label>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9b958a] whitespace-nowrap">
                    Min ${(activeHistoryLot.currentBid + activeHistoryLot.minIncrement).toLocaleString()}
                  </span>
                  <input
                    id={`modal-bid-input-${activeHistoryLot.id}`}
                    data-testid="bid-history-modal-input"
                    type="number"
                    min={activeHistoryLot.currentBid + activeHistoryLot.minIncrement}
                    step={activeHistoryLot.minIncrement}
                    value={
                      bidInputs[activeHistoryLot.id] ??
                      String(activeHistoryLot.currentBid + activeHistoryLot.minIncrement)
                    }
                    onChange={(e) =>
                      setBidInputs((prev) => ({
                        ...prev,
                        [activeHistoryLot.id]: e.target.value,
                      }))
                    }
                    className="h-10 w-28 rounded-full border border-white/[0.16] bg-[#070709] px-3.5 font-mono text-sm tabular-nums text-[#faf7f0] focus:border-[#f2be72] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  data-testid="bid-history-modal-submit"
                  className="rg-liquid-glass-dark inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/40 bg-[#f5efe4] px-5 text-xs font-semibold text-[#0d0d10] hover:bg-white whitespace-nowrap"
                >
                  {confirmedId === activeHistoryLot.id ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Bid Recorded</span>
                    </>
                  ) : (
                    <>
                      <span>Place Bid</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
              {errors[activeHistoryLot.id] && (
                <p role="alert" className="mt-2 text-xs text-[#f89d9d]">
                  {errors[activeHistoryLot.id]}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
