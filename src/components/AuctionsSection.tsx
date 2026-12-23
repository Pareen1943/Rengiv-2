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
  onPlaceBid: (lotId: string, updatedLot: AuctionLot) => void;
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

  // Close bid history modal on Escape and lock background scrolling while open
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
    onPlaceBid(lot.id, result.updatedLot);
    setBidInputs((prev) => ({
      ...prev,
      [lot.id]: String(result.updatedLot!.currentBid + result.updatedLot!.minIncrement),
    }));
    setConfirmedId(lot.id);
    window.setTimeout(() => {
      setConfirmedId((curr) => (curr === lot.id ? null : curr));
    }, 2400);

    // If modal is open for this lot in chronological order, scroll to reveal the newest bid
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
      className="border-b border-[#e2ddd2] bg-[#f2eee6] py-20 transition-colors duration-300 dark:border-white/10 dark:bg-[#151412] lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#1f5c45] dark:text-[#8ec4ad]">05. Auctions — Preview</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#141414] dark:text-[#f7f5f0] sm:text-4xl">
              Transparent community auctions for distinctive pieces.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#57534a] dark:text-[#b4aea2]">
              Place competitive offers on curated local lots with clear bid increments and closing windows.
            </p>
          </div>

          <div className="max-w-sm border-l-2 border-[#141414]/20 pl-4 text-xs leading-relaxed text-[#57534a] dark:border-white/20 dark:text-[#a7a195]">
            <p className="font-mono uppercase tracking-[0.14em] text-[#141414] dark:text-[#ece7dd]">
              Auction Workspace · Beta Preview
            </p>
            <p className="mt-1">
              Local bid simulation is active below; live escrow settlement and automated outbid alerts are scheduled for full release.
            </p>
          </div>
        </div>

        {/* Clean editorial category filter row */}
        {lots.length > 0 && (
          <div
            role="group"
            aria-label="Filter auction lots by category"
            className="mt-9 flex flex-wrap items-center gap-2 border-b border-[#e2ddd2] pb-5 dark:border-white/10"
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
                  className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#141414] text-[#ece7dd] dark:bg-[#ece7dd] dark:text-[#141414]"
                      : "border border-[#d8d2c6] bg-[#f7f5f0] text-[#4a463f] hover:border-[#141414]/40 hover:text-[#141414] dark:border-white/15 dark:bg-[#1a1917] dark:text-[#b4aea2] dark:hover:border-white/40 dark:hover:text-[#f7f5f0]"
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
            className="relative mt-10 overflow-hidden rounded-xl border border-white/10 bg-[#0d0d0d] text-[#ece7dd] shadow-[0_24px_60px_rgba(0,0,0,0.22)]"
          >
            {/* Subtle top-center gallery spotlight matching the dark editorial showcase */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(236,231,221,0.09),transparent_62%)]"
            />

            {/* Top architectural hairline bar */}
            <div className="relative z-10 flex items-center justify-between border-b border-white/10 px-6 py-4 sm:px-10">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#9b958a]">
                05 · Auction Floor
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#837d72]">
                0 Active Lots
              </span>
            </div>

            {/* Centered editorial empty-state message */}
            <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 py-12 text-center sm:px-10 sm:py-20">
              <div
                aria-hidden="true"
                className="flex h-14 w-14 items-center justify-center rounded-full border border-[#ece7dd]/25 bg-[#141414] text-[#ece7dd] shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
              >
                <Gavel className="h-5 w-5 stroke-[1.6]" />
              </div>

              <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-[#9b958a]">
                {isFilteredEmpty ? `Category · ${selectedCategory}` : "Between Auction Rounds"}
              </p>

              <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#f7f5f0] sm:text-3xl">
                {isFilteredEmpty
                  ? `No active auction lots in ${selectedCategory}.`
                  : "No active auction lots right now."}
              </h3>

              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#beb8ac] sm:text-base">
                {isFilteredEmpty
                  ? "No curated community pieces are open for bidding in this category at the moment. Return to all active lots, or submit an item of your own for an upcoming auction window."
                  : "Curated community pieces are verified and scheduled in transparent bidding rounds. Submit an item for the next auction drop, or explore items available to rent and buy now."}
              </p>

              <p className="mt-5 border-l border-[#ece7dd]/30 pl-3 text-left font-mono text-[11px] uppercase tracking-[0.14em] text-[#969085]">
                Transparent bids · Verified community lots
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {isFilteredEmpty ? (
                  <button
                    type="button"
                    data-testid="auctions-empty-reset"
                    onClick={() => setSelectedCategory("All")}
                    className="group inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#ece7dd] px-6 text-sm font-semibold text-[#141414] transition-colors hover:bg-[#f7f5f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ece7dd]"
                  >
                    <span>View All Active Lots</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="auctions-empty-submit"
                    onClick={() => handleNavigate("#sell")}
                    className="group inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#ece7dd] px-6 text-sm font-semibold text-[#141414] transition-colors hover:bg-[#f7f5f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ece7dd]"
                  >
                    <span>Submit an Item</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                )}

                <button
                  type="button"
                  data-testid="auctions-empty-browse"
                  onClick={() => handleNavigate("#rent-or-buy")}
                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-6 text-sm font-medium text-[#ece7dd] transition-colors hover:border-[#ece7dd]/50 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ece7dd]"
                >
                  <span>Explore Rent &amp; Buy</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Bottom editorial hairline bar */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-6 py-4 sm:px-10">
              <span className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-[#b9b3a7]">
                Auction
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7a756b]">
                Next curated drop · Scheduled weekly
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-3">
            {visibleLots.map((lot) => {
              const minNext = lot.currentBid + lot.minIncrement;
              const inputVal = bidInputs[lot.id] ?? String(minNext);
              const errorMsg = errors[lot.id];
              const isConfirmed = confirmedId === lot.id;

              return (
                <article
                  key={lot.id}
                  data-testid={`auction-lot-${lot.id}`}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#ded8cc] bg-[#f7f5f0] dark:border-white/12 dark:bg-[#1a1917]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141414]">
                    <img
                      src={LOT_IMAGES[lot.id]}
                      alt={lot.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute left-3.5 top-3.5 flex items-center gap-2 rounded-md bg-[#141414]/88 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#ece7dd]">
                      <Gavel className="h-3 w-3" aria-hidden="true" />
                      <span>{lot.lotCode}</span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6e6a61] dark:text-[#969084]">
                      <span>
                        {lot.category} · {lot.neighborhood}
                      </span>
                      <span className="font-mono text-[11px] text-[#57534a] dark:text-[#a7a195]">
                        {lot.closesLabel}
                      </span>
                    </div>

                    <h3 className="mt-2 text-lg font-semibold leading-snug text-[#141414] dark:text-[#f7f5f0]">
                      {lot.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#57534a] dark:text-[#b4aea2]">
                      {lot.description}
                    </p>

                    <div className="mt-auto pt-5">
                      <div className="flex items-start justify-between gap-3 border-t border-[#e2ddd2] pt-4 dark:border-white/10">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6e6a61] dark:text-[#969084]">
                            Current Bid
                          </p>
                          <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-[#141414] dark:text-[#f7f5f0]">
                            ${lot.currentBid.toLocaleString()}
                          </p>
                        </div>
                        <div className="flex flex-col items-end text-right">
                          <button
                            type="button"
                            data-testid={`bid-history-trigger-${lot.id}`}
                            aria-label={`View bid history for ${lot.title} (${lot.bidCount} bids)`}
                            onClick={() => setHistoryLotId(lot.id)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#d8d2c6] bg-[#f2eee6] px-2.5 py-1 font-mono text-[11px] font-medium text-[#141414] transition-colors hover:border-[#141414] hover:bg-[#141414] hover:text-[#ece7dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] dark:border-white/15 dark:bg-[#121110] dark:text-[#ece7dd] dark:hover:border-[#ece7dd] dark:hover:bg-[#ece7dd] dark:hover:text-[#141414] dark:focus-visible:outline-[#8ec4ad]"
                          >
                            <History className="h-3 w-3" aria-hidden="true" />
                            <span className="tabular-nums">{lot.bidCount} bids</span>
                            <span className="opacity-60">·</span>
                            <span>History</span>
                          </button>
                          <p className="mt-1.5 text-[11px] text-[#6e6a61] dark:text-[#969084]">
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
                          className="h-10 w-28 rounded-lg border border-[#d5cfc2] bg-white px-3 font-mono text-sm tabular-nums text-[#141414] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#111110] dark:text-[#f7f5f0] dark:focus:border-[#8ec4ad]"
                        />
                        <button
                          type="submit"
                          className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#141414] px-4 text-xs font-semibold text-[#ece7dd] transition-colors hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad] whitespace-nowrap"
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
              );
            })}
          </div>
        )}
      </div>

      {/* Chronological Bid History Modal (dark editorial styling consistent with Rengiv's auction theme) */}
      {activeHistoryLot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
          onClick={() => setHistoryLotId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bid-history-modal-title"
            data-testid="bid-history-modal"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0d0d0d] text-[#ece7dd] shadow-[0_32px_80px_rgba(0,0,0,0.65)]"
          >
            {/* Modal top bar */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#9b958a]">
                <Gavel className="h-3.5 w-3.5 text-[#ece7dd]" aria-hidden="true" />
                <span>{activeHistoryLot.lotCode}</span>
                <span aria-hidden="true">·</span>
                <span>Bid History</span>
              </div>
              <button
                type="button"
                aria-label="Close bid history"
                data-testid="bid-history-close"
                onClick={() => setHistoryLotId(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#beb8ac] transition-colors hover:border-[#ece7dd]/50 hover:text-[#f7f5f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ece7dd]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Lot summary header */}
            <div className="flex items-start gap-4 border-b border-white/10 bg-[#121212] px-5 py-4 sm:px-6">
              <img
                src={LOT_IMAGES[activeHistoryLot.id]}
                alt={activeHistoryLot.title}
                className="h-14 w-14 shrink-0 rounded-lg border border-white/15 object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b958a]">
                  {activeHistoryLot.category} · {activeHistoryLot.neighborhood}
                </p>
                <h3
                  id="bid-history-modal-title"
                  className="mt-0.5 truncate font-display text-base font-bold text-[#f7f5f0] sm:text-lg"
                >
                  {activeHistoryLot.title}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#beb8ac]">
                  <span>
                    Current:{" "}
                    <strong className="font-mono tabular-nums text-[#f7f5f0]">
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

            {/* Ledger sort controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#141414] px-5 py-2.5 sm:px-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9b958a]">
                {activeHistoryLot.bidHistory.length} Recorded Bids
              </span>
              <div
                role="group"
                aria-label="Sort bid history order"
                className="inline-flex rounded-full border border-white/15 bg-[#0d0d0d] p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={historyOrder === "chronological"}
                  data-testid="bid-history-sort-chronological"
                  onClick={() => setHistoryOrder("chronological")}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                    historyOrder === "chronological"
                      ? "bg-[#ece7dd] font-semibold text-[#141414]"
                      : "text-[#9b958a] hover:text-[#ece7dd]"
                  }`}
                >
                  Chronological
                </button>
                <button
                  type="button"
                  aria-pressed={historyOrder === "newest"}
                  data-testid="bid-history-sort-newest"
                  onClick={() => setHistoryOrder("newest")}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                    historyOrder === "newest"
                      ? "bg-[#ece7dd] font-semibold text-[#141414]"
                      : "text-[#9b958a] hover:text-[#ece7dd]"
                  }`}
                >
                  Newest First
                </button>
              </div>
            </div>

            {/* Chronological bid list */}
            <ol
              ref={ledgerListRef}
              aria-label={`Bid history for ${activeHistoryLot.title}`}
              className="flex-1 divide-y divide-white/8 overflow-y-auto px-5 sm:px-6"
            >
              {orderedHistory.map((entry) => {
                const isLeading = entry.bidNumber === activeHistoryLot.bidCount;
                const isUserBid = entry.bidder === "You";
                return (
                  <li
                    key={entry.id}
                    data-testid={`bid-history-row-${entry.bidNumber}`}
                    className={`flex items-center justify-between gap-3 py-3 text-sm ${
                      isLeading ? "bg-white/[0.03] -mx-5 px-5 sm:-mx-6 sm:px-6" : ""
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
                              isUserBid ? "text-[#7bd8b1]" : "text-[#f7f5f0]"
                            }`}
                          >
                            {entry.bidder}
                          </span>
                          {isLeading && (
                            <span className="rounded border border-[#ece7dd]/30 bg-[#ece7dd]/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#ece7dd]">
                              Leading
                            </span>
                          )}
                          {entry.isOpeningBid && (
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#837d72]">
                              Opening
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-[#8f897e]">
                          {entry.timestampLabel}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="font-mono text-sm font-semibold tabular-nums text-[#f7f5f0]">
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

            {/* Quick bid submission bar inside modal */}
            <div className="border-t border-white/10 bg-[#121212] px-5 py-4 sm:px-6">
              <form
                onSubmit={(e) => handleSubmitBid(e, activeHistoryLot)}
                className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap"
              >
                <label htmlFor={`modal-bid-input-${activeHistoryLot.id}`} className="sr-only">
                  Place a new bid in USD for {activeHistoryLot.title}
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b958a]">
                    Next min: ${(activeHistoryLot.currentBid + activeHistoryLot.minIncrement).toLocaleString()}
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
                    className="h-10 w-28 rounded-lg border border-white/20 bg-[#0d0d0d] px-3 font-mono text-sm tabular-nums text-[#f7f5f0] focus:border-[#ece7dd] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  data-testid="bid-history-modal-submit"
                  className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#ece7dd] px-5 text-xs font-semibold text-[#141414] transition-colors hover:bg-[#f7f5f0] whitespace-nowrap"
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
