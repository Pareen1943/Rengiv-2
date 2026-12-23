import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  AUCTION_CATEGORIES,
  INITIAL_AUCTION_LOTS,
  SHOWCASE_PANELS,
  computeHeroTransitionState,
  filterAuctionLots,
  getAdjacentPanel,
  getPanelEntranceDelay,
  getPanelFlexWeight,
  placeBidOnLot,
  sortBidHistory,
} from "./showcaseLogic";

describe("showcaseLogic panel definitions and interactions", () => {
  it("defines the exact 4 Rengiv panels in order: SELL, RENT, BUY, AUCTION", () => {
    assert.deepEqual(
      SHOWCASE_PANELS.map((p) => p.categoryLabel),
      ["SELL", "RENT", "BUY", "AUCTION"]
    );
    assert.deepEqual(
      SHOWCASE_PANELS.map((p) => p.ctaLabel),
      ["Start Selling", "Explore Rentals", "Explore Products", "Explore Auctions"]
    );
  });

  it("starts all 4 panels at equal 25% flex weight and expands only the active panel", () => {
    for (const panel of SHOWCASE_PANELS) {
      assert.equal(getPanelFlexWeight(panel.id, null), 1);
    }
    assert.equal(getPanelFlexWeight("rent", "rent"), 3.5);
    assert.equal(getPanelFlexWeight("sell", "rent"), 1);
    assert.equal(getPanelFlexWeight("buy", "rent"), 1);
    assert.equal(getPanelFlexWeight("auction", "rent"), 1);
  });

  it("cycles panels cleanly with keyboard prev/next navigation", () => {
    assert.equal(getAdjacentPanel(null, "next"), "sell");
    assert.equal(getAdjacentPanel(null, "prev"), "auction");
    assert.equal(getAdjacentPanel("sell", "next"), "rent");
    assert.equal(getAdjacentPanel("auction", "next"), "sell");
    assert.equal(getAdjacentPanel("sell", "prev"), "auction");
  });

  it("computes smooth bounded hero-to-marketplace scroll transition metrics and respects reduced motion", () => {
    const start = computeHeroTransitionState(0, false);
    assert.equal(start.heroScale, 1);
    assert.equal(start.heroY, 0);
    assert.equal(start.heroVeilOpacity, 0);
    assert.equal(start.showcaseCornerRadius, 22);
    assert.equal(start.headerOpacity, 0);

    const mid = computeHeroTransitionState(0.5, false);
    assert.ok(mid.heroScale < 1 && mid.heroScale > 0.958);
    assert.ok(mid.heroY < 0 && mid.heroY > -26);
    assert.ok(mid.heroVeilOpacity > 0.25 && mid.heroVeilOpacity < 0.4);
    assert.ok(mid.headerOpacity > 0.5 && mid.headerOpacity < 1);

    const end = computeHeroTransitionState(1.4, false);
    assert.equal(end.progress, 1);
    assert.equal(end.heroScale, 0.958);
    assert.equal(end.heroY, -26);
    assert.equal(end.heroVeilOpacity, 0.62);
    assert.equal(end.showcaseCornerRadius, 0);
    assert.equal(end.headerOpacity, 1);
    assert.equal(end.headerY, 0);

    const reduced = computeHeroTransitionState(0.5, true);
    assert.equal(reduced.heroScale, 1);
    assert.equal(reduced.heroY, 0);
    assert.equal(reduced.heroVeilOpacity, 0);
    assert.equal(reduced.showcaseCornerRadius, 0);
    assert.equal(reduced.headerOpacity, 1);
    assert.equal(reduced.headerY, 0);
  });

  it("produces monotonically increasing panel stagger delays and zeroes them for reduced motion", () => {
    const delays = [0, 1, 2, 3].map((i) => getPanelEntranceDelay(i, false));
    assert.deepEqual(delays, [0.06, 0.14, 0.22, 0.3]);
    assert.deepEqual(
      [0, 1, 2, 3].map((i) => getPanelEntranceDelay(i, true)),
      [0, 0, 0, 0]
    );
  });
});

describe("showcaseLogic transparent auction bidding", () => {
  it("rejects bids below currentBid + minIncrement and accepts valid higher bids", () => {
    const lot = INITIAL_AUCTION_LOTS[0];
    const tooLow = placeBidOnLot(lot, lot.currentBid + lot.minIncrement - 1, "Alex");
    assert.equal(tooLow.ok, false);
    assert.ok(tooLow.error);

    const valid = placeBidOnLot(lot, lot.currentBid + lot.minIncrement, "Maya", "Today · 12:00 PM");
    assert.equal(valid.ok, true);
    assert.equal(valid.updatedLot?.currentBid, lot.currentBid + lot.minIncrement);
    assert.equal(valid.updatedLot?.bidCount, lot.bidCount + 1);
    assert.equal(valid.updatedLot?.highestBidder, "Maya");
    assert.equal(valid.updatedLot?.bidHistory.length, lot.bidHistory.length + 1);
    const newest = valid.updatedLot?.bidHistory[valid.updatedLot.bidHistory.length - 1];
    assert.equal(newest?.bidder, "Maya");
    assert.equal(newest?.amount, lot.currentBid + lot.minIncrement);
    assert.equal(newest?.increment, lot.minIncrement);
    assert.equal(newest?.timestampLabel, "Today · 12:00 PM");
  });

  it("provides consistent chronological bid histories and non-mutating sorting", () => {
    for (const lot of INITIAL_AUCTION_LOTS) {
      assert.equal(lot.bidHistory.length, lot.bidCount);
      assert.equal(lot.bidHistory[lot.bidHistory.length - 1].amount, lot.currentBid);
      for (let i = 1; i < lot.bidHistory.length; i++) {
        assert.ok(lot.bidHistory[i].amount > lot.bidHistory[i - 1].amount);
        assert.equal(lot.bidHistory[i].bidNumber, lot.bidHistory[i - 1].bidNumber + 1);
      }
    }

    const chronological = sortBidHistory(INITIAL_AUCTION_LOTS[0].bidHistory, "chronological");
    const newestFirst = sortBidHistory(INITIAL_AUCTION_LOTS[0].bidHistory, "newest");
    assert.equal(chronological[0].bidNumber, 1);
    assert.equal(newestFirst[0].bidNumber, INITIAL_AUCTION_LOTS[0].bidCount);
  });

  it("filters auction lots by category and returns empty arrays cleanly when none are active", () => {
    assert.ok(AUCTION_CATEGORIES.includes("Design & Objects"));
    assert.equal(filterAuctionLots(INITIAL_AUCTION_LOTS, "All").length, 3);
    assert.equal(filterAuctionLots(INITIAL_AUCTION_LOTS, "Photography").length, 1);
    assert.equal(filterAuctionLots(INITIAL_AUCTION_LOTS, "Design & Objects").length, 0);
    assert.equal(filterAuctionLots([], "All").length, 0);
  });
});
