/**
 * Pure domain definitions and state transitions for Rengiv's 4-panel
 * Interactive Marketplace Showcase (SELL | RENT | BUY | AUCTION)
 * and transparent community auction bidding preview.
 */

export type ShowcasePanelId = "sell" | "rent" | "buy" | "auction";

export interface ShowcasePanelSpec {
  id: ShowcasePanelId;
  indexLabel: string;
  categoryLabel: string;
  mainHeading: string;
  supportingHeading: string;
  description: string;
  ctaLabel: string;
  destinationHref: string;
  catalogMode?: "rent" | "buy";
  previewAlt: string;
  previewCaption: string;
  subtleMeta?: string;
}

export const SHOWCASE_PANELS: ShowcasePanelSpec[] = [
  {
    id: "sell",
    indexLabel: "01",
    categoryLabel: "SELL",
    mainHeading: "Have something to offer?",
    supportingHeading: "Give it a new purpose.",
    description:
      "List products you no longer need, reach potential buyers and renters, and turn unused assets into opportunities.",
    ctaLabel: "Start Selling",
    destinationHref: "#sell",
    previewAlt: "Minimalist brushed-aluminum and walnut turntable ready to list on Rengiv",
    previewCaption: "Ready to list",
  },
  {
    id: "rent",
    indexLabel: "02",
    categoryLabel: "RENT",
    mainHeading: "Need it temporarily?",
    supportingHeading: "Rent what you need.",
    description:
      "Discover useful products available for rent from people around you. Access what you need without the commitment of owning it.",
    ctaLabel: "Explore Rentals",
    destinationHref: "#rent-or-buy",
    catalogMode: "rent",
    previewAlt: "Matte-black mirrorless camera with 35mm prime lens available to rent locally",
    previewCaption: "Available to rent",
  },
  {
    id: "buy",
    indexLabel: "03",
    categoryLabel: "BUY",
    mainHeading: "Looking for something?",
    supportingHeading: "Find it on Rengiv.",
    description:
      "Discover products listed by people in your community. Browse available items, compare options, and find something that fits your needs.",
    ctaLabel: "Explore Products",
    destinationHref: "#rent-or-buy",
    catalogMode: "buy",
    previewAlt: "Matte-black pour-over kettle and stoneware cup listed for purchase on Rengiv",
    previewCaption: "Community listing",
  },
  {
    id: "auction",
    indexLabel: "04",
    categoryLabel: "AUCTION",
    mainHeading: "Want to make an offer?",
    supportingHeading: "Let the bidding begin.",
    description:
      "Discover items listed for auction, place competitive bids, and participate in a transparent marketplace where buyers compete for products.",
    ctaLabel: "Explore Auctions",
    destinationHref: "#auctions",
    previewAlt: "Vintage brushed-steel mechanical field watch currently open for bids",
    previewCaption: "Open for bids",
    subtleMeta: "Transparent bids · Verified community lots",
  },
];

export const PANEL_ORDER: ShowcasePanelId[] = ["sell", "rent", "buy", "auction"];

/**
 * Keyboard navigation across the four horizontal showcase panels.
 */
export function getAdjacentPanel(
  current: ShowcasePanelId | null,
  direction: "prev" | "next"
): ShowcasePanelId {
  if (!current) {
    return direction === "next" ? PANEL_ORDER[0] : PANEL_ORDER[PANEL_ORDER.length - 1];
  }
  const idx = PANEL_ORDER.indexOf(current);
  const delta = direction === "next" ? 1 : -1;
  const nextIdx = (idx + delta + PANEL_ORDER.length) % PANEL_ORDER.length;
  return PANEL_ORDER[nextIdx];
}

/**
 * Computes responsive desktop flex weights so initial state is equal 25% x 4
 * and active panel expands dominantly while keeping sibling panels clearly visible.
 */
export function getPanelFlexWeight(
  panelId: ShowcasePanelId,
  activePanel: ShowcasePanelId | null
): number {
  if (!activePanel) return 1;
  return panelId === activePanel ? 3.5 : 1;
}

export interface HeroTransitionMetrics {
  progress: number;
  heroScale: number;
  heroY: number;
  heroVeilOpacity: number;
  showcaseCornerRadius: number;
  headerOpacity: number;
  headerY: number;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function smoothstepRange(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Pure scroll-driven choreography values connecting the PendulumWipeHero
 * into Rengiv's dark editorial MarketplaceShowcase.
 * Progress 0 = hero fully at rest; progress 1 = marketplace flush at viewport top.
 */
export function computeHeroTransitionState(
  rawProgress: number,
  reducedMotion = false
): HeroTransitionMetrics {
  const p = clamp01(rawProgress);
  if (reducedMotion) {
    return {
      progress: p,
      heroScale: 1,
      heroY: 0,
      heroVeilOpacity: 0,
      showcaseCornerRadius: 0,
      headerOpacity: 1,
      headerY: 0,
    };
  }

  const eased = p * p * (3 - 2 * p);
  const cornerRelease = smoothstepRange(0.58, 0.98, p);
  const headerReveal = smoothstepRange(0.14, 0.68, p);

  return {
    progress: p,
    heroScale: Number((1 - 0.042 * eased).toFixed(4)),
    heroY: Number((-26 * eased).toFixed(2)),
    heroVeilOpacity: Number((0.62 * eased).toFixed(4)),
    showcaseCornerRadius: Number((22 * (1 - cornerRelease)).toFixed(2)),
    headerOpacity: Number(headerReveal.toFixed(4)),
    headerY: Number((14 * (1 - headerReveal)).toFixed(2)),
  };
}

/**
 * Progressive staggered reveal delay (in seconds) for each marketplace panel
 * as the section enters the viewport.
 */
export function getPanelEntranceDelay(index: number, reducedMotion = false): number {
  if (reducedMotion) return 0;
  const safeIndex = Math.max(0, Math.floor(index));
  return Number((0.06 + safeIndex * 0.08).toFixed(2));
}

export interface BidHistoryEntry {
  id: string;
  bidNumber: number;
  bidder: string;
  amount: number;
  increment: number | null;
  timestampLabel: string;
  isOpeningBid?: boolean;
}

export interface AuctionLot {
  id: string;
  lotCode: string;
  title: string;
  category: string;
  neighborhood: string;
  condition: string;
  currentBid: number;
  minIncrement: number;
  bidCount: number;
  closesLabel: string;
  description: string;
  highestBidder?: string;
  bidHistory: BidHistoryEntry[];
}

export const INITIAL_AUCTION_LOTS: AuctionLot[] = [
  {
    id: "auc-1",
    lotCode: "LOT 014",
    title: "Medium-Format 6×6 Film Camera + 80mm Planar Lens",
    category: "Photography",
    neighborhood: "Cedar Heights",
    condition: "Collector Grade",
    currentBid: 1180,
    minIncrement: 25,
    bidCount: 11,
    closesLabel: "Closes Thu · 8:00 PM",
    description:
      "Serviced mechanical waist-level medium-format body with clean optics, film back, and original leather strap from a local studio archive.",
    highestBidder: "Nadia K.",
    bidHistory: [
      { id: "auc-1-b1", bidNumber: 1, bidder: "Samir R.", amount: 850, increment: null, timestampLabel: "Mon · 9:15 AM", isOpeningBid: true },
      { id: "auc-1-b2", bidNumber: 2, bidder: "Clara M.", amount: 880, increment: 30, timestampLabel: "Mon · 11:42 AM" },
      { id: "auc-1-b3", bidNumber: 3, bidder: "Nadia K.", amount: 910, increment: 30, timestampLabel: "Mon · 3:08 PM" },
      { id: "auc-1-b4", bidNumber: 4, bidder: "Devon T.", amount: 940, increment: 30, timestampLabel: "Mon · 6:51 PM" },
      { id: "auc-1-b5", bidNumber: 5, bidder: "Clara M.", amount: 975, increment: 35, timestampLabel: "Tue · 8:20 AM" },
      { id: "auc-1-b6", bidNumber: 6, bidder: "Nadia K.", amount: 1005, increment: 30, timestampLabel: "Tue · 12:14 PM" },
      { id: "auc-1-b7", bidNumber: 7, bidder: "Henrik L.", amount: 1040, increment: 35, timestampLabel: "Tue · 5:39 PM" },
      { id: "auc-1-b8", bidNumber: 8, bidder: "Devon T.", amount: 1075, increment: 35, timestampLabel: "Wed · 9:05 AM" },
      { id: "auc-1-b9", bidNumber: 9, bidder: "Nadia K.", amount: 1110, increment: 35, timestampLabel: "Wed · 1:47 PM" },
      { id: "auc-1-b10", bidNumber: 10, bidder: "Henrik L.", amount: 1150, increment: 40, timestampLabel: "Wed · 7:12 PM" },
      { id: "auc-1-b11", bidNumber: 11, bidder: "Nadia K.", amount: 1180, increment: 30, timestampLabel: "Today · 10:24 AM" },
    ],
  },
  {
    id: "auc-2",
    lotCode: "LOT 019",
    title: "Vintage Brushed-Steel 17-Jewel Mechanical Field Watch",
    category: "Timepieces",
    neighborhood: "Elmwood",
    condition: "Well Maintained",
    currentBid: 420,
    minIncrement: 15,
    bidCount: 8,
    closesLabel: "Closes Fri · 6:30 PM",
    description:
      "Hand-wound 38mm stainless field timepiece with domed crystal, steel bracelet, and recent timing regulation record.",
    highestBidder: "Tomas V.",
    bidHistory: [
      { id: "auc-2-b1", bidNumber: 1, bidder: "Owen P.", amount: 280, increment: null, timestampLabel: "Mon · 10:05 AM", isOpeningBid: true },
      { id: "auc-2-b2", bidNumber: 2, bidder: "Tomas V.", amount: 300, increment: 20, timestampLabel: "Mon · 2:18 PM" },
      { id: "auc-2-b3", bidNumber: 3, bidder: "Mei L.", amount: 320, increment: 20, timestampLabel: "Tue · 9:44 AM" },
      { id: "auc-2-b4", bidNumber: 4, bidder: "Owen P.", amount: 340, increment: 20, timestampLabel: "Tue · 4:10 PM" },
      { id: "auc-2-b5", bidNumber: 5, bidder: "Tomas V.", amount: 360, increment: 20, timestampLabel: "Wed · 8:52 AM" },
      { id: "auc-2-b6", bidNumber: 6, bidder: "Mei L.", amount: 380, increment: 20, timestampLabel: "Wed · 1:30 PM" },
      { id: "auc-2-b7", bidNumber: 7, bidder: "Owen P.", amount: 400, increment: 20, timestampLabel: "Wed · 8:15 PM" },
      { id: "auc-2-b8", bidNumber: 8, bidder: "Tomas V.", amount: 420, increment: 20, timestampLabel: "Today · 9:12 AM" },
    ],
  },
  {
    id: "auc-3",
    lotCode: "LOT 023",
    title: "Direct-Drive Brushed Aluminum & Walnut Turntable",
    category: "Audio",
    neighborhood: "Riverside Quarter",
    condition: "Like New",
    currentBid: 340,
    minIncrement: 15,
    bidCount: 6,
    closesLabel: "Closes Sat · 5:00 PM",
    description:
      "Solid walnut plinth with machined aluminum deck, balanced tonearm, fresh cartridge stylus, and heavy rubber damping mat.",
    highestBidder: "Priya S.",
    bidHistory: [
      { id: "auc-3-b1", bidNumber: 1, bidder: "Julian C.", amount: 240, increment: null, timestampLabel: "Tue · 10:30 AM", isOpeningBid: true },
      { id: "auc-3-b2", bidNumber: 2, bidder: "Priya S.", amount: 260, increment: 20, timestampLabel: "Tue · 3:15 PM" },
      { id: "auc-3-b3", bidNumber: 3, bidder: "Lucas B.", amount: 280, increment: 20, timestampLabel: "Wed · 11:02 AM" },
      { id: "auc-3-b4", bidNumber: 4, bidder: "Priya S.", amount: 300, increment: 20, timestampLabel: "Wed · 4:48 PM" },
      { id: "auc-3-b5", bidNumber: 5, bidder: "Julian C.", amount: 320, increment: 20, timestampLabel: "Today · 8:05 AM" },
      { id: "auc-3-b6", bidNumber: 6, bidder: "Priya S.", amount: 340, increment: 20, timestampLabel: "Today · 11:19 AM" },
    ],
  },
];

export interface BidValidationResult {
  ok: boolean;
  error?: string;
  updatedLot?: AuctionLot;
}

/**
 * Validates and applies a transparent bid increment on a community auction lot,
 * appending the new bid to the lot's chronological bid history.
 */
export function placeBidOnLot(
  lot: AuctionLot,
  bidAmount: number,
  bidderName: string,
  timestampLabel = "Just now"
): BidValidationResult {
  const cleanName = bidderName.trim() || "You";
  const minAllowed = lot.currentBid + lot.minIncrement;
  if (!Number.isFinite(bidAmount) || bidAmount < minAllowed) {
    return {
      ok: false,
      error: `Bid must be at least $${minAllowed.toLocaleString()} (minimum +$${lot.minIncrement} increment).`,
    };
  }
  const roundedAmount = Math.round(bidAmount);
  const nextBidNumber = lot.bidCount + 1;
  const newEntry: BidHistoryEntry = {
    id: `${lot.id}-b${nextBidNumber}-${Date.now()}`,
    bidNumber: nextBidNumber,
    bidder: cleanName,
    amount: roundedAmount,
    increment: roundedAmount - lot.currentBid,
    timestampLabel,
  };

  return {
    ok: true,
    updatedLot: {
      ...lot,
      currentBid: roundedAmount,
      bidCount: nextBidNumber,
      highestBidder: cleanName,
      bidHistory: [...lot.bidHistory, newEntry],
    },
  };
}

export type BidHistorySortOrder = "chronological" | "newest";

/**
 * Returns a non-mutated copy of a lot's bid history sorted oldest-to-newest (chronological)
 * or newest-to-oldest.
 */
export function sortBidHistory(
  history: BidHistoryEntry[],
  order: BidHistorySortOrder
): BidHistoryEntry[] {
  const copy = [...history];
  return copy.sort((a, b) =>
    order === "chronological" ? a.bidNumber - b.bidNumber : b.bidNumber - a.bidNumber
  );
}

export const AUCTION_CATEGORIES = [
  "All",
  "Photography",
  "Timepieces",
  "Audio",
  "Design & Objects",
] as const;

export type AuctionCategoryFilter = (typeof AUCTION_CATEGORIES)[number];

/**
 * Filters active auction lots by category. Returns an empty list when no lots match.
 */
export function filterAuctionLots(
  lots: AuctionLot[],
  category: AuctionCategoryFilter
): AuctionLot[] {
  if (category === "All") return lots;
  return lots.filter((lot) => lot.category === category);
}

