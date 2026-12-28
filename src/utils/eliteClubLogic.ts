export type EliteTierId = "elite" | "elite-supreme" | "elite-plus";

export interface EliteFeatureItem {
  id: string;
  label: string;
  detail?: string;
}

export interface EliteReservedSlot {
  id: string;
  heading: string;
  placeholder: string;
}

export interface EliteTierSpec {
  id: EliteTierId;
  romanIndex: "I" | "II" | "III";
  name: string;
  designation: string;
  variant: "standard" | "flagship";
  /**
   * Leave null until official pricing is confirmed.
   * When populated later, formatTierPriceDisplay renders it automatically.
   */
  price: number | null;
  currency: string;
  billingPeriod: string | null;
  /**
   * Leave empty until official tier overview copy is provided.
   */
  description: string | null;
  /**
   * Populate with real confirmed benefits later.
   * While empty, the card renders clean reservedSlots placeholders.
   */
  features: EliteFeatureItem[];
  reservedSlots: EliteReservedSlot[];
  ctaLabel: string;
  selectedLabel: string;
}

export const ELITE_CLUB_PATH = "/elite-club";
export const ELITE_CLUB_HASH = "#/elite-club";

/**
 * Exact display order required for desktop:
 * Left: Elite | Centre: Elite Supreme | Right: Elite Plus
 */
export const ELITE_CLUB_TIERS: EliteTierSpec[] = [
  {
    id: "elite",
    romanIndex: "I",
    name: "Elite",
    designation: "First Membership Tier",
    variant: "standard",
    price: null,
    currency: "USD",
    billingPeriod: null,
    description: null,
    features: [],
    reservedSlots: [
      {
        id: "elite-slot-overview",
        heading: "Membership Overview",
        placeholder: "Description reserved for official release.",
      },
      {
        id: "elite-slot-privileges",
        heading: "Included Privileges",
        placeholder: "Feature schedule pending confirmation.",
      },
      {
        id: "elite-slot-terms",
        heading: "Access & Terms",
        placeholder: "Billing terms and renewal details to be published.",
      },
    ],
    ctaLabel: "Select Elite",
    selectedLabel: "Elite Selected",
  },
  {
    id: "elite-supreme",
    romanIndex: "II",
    name: "Elite Supreme",
    designation: "Flagship Membership Tier",
    variant: "flagship",
    price: null,
    currency: "USD",
    billingPeriod: null,
    description: null,
    features: [],
    reservedSlots: [
      {
        id: "supreme-slot-overview",
        heading: "Membership Overview",
        placeholder: "Flagship description reserved for official release.",
      },
      {
        id: "supreme-slot-privileges",
        heading: "Included Privileges",
        placeholder: "Flagship feature schedule pending confirmation.",
      },
      {
        id: "supreme-slot-terms",
        heading: "Access & Terms",
        placeholder: "Flagship billing terms and eligibility to be published.",
      },
    ],
    ctaLabel: "Select Elite Supreme",
    selectedLabel: "Elite Supreme Selected",
  },
  {
    id: "elite-plus",
    romanIndex: "III",
    name: "Elite Plus",
    designation: "Third Membership Tier",
    variant: "standard",
    price: null,
    currency: "USD",
    billingPeriod: null,
    description: null,
    features: [],
    reservedSlots: [
      {
        id: "plus-slot-overview",
        heading: "Membership Overview",
        placeholder: "Description reserved for official release.",
      },
      {
        id: "plus-slot-privileges",
        heading: "Included Privileges",
        placeholder: "Feature schedule pending confirmation.",
      },
      {
        id: "plus-slot-terms",
        heading: "Access & Terms",
        placeholder: "Billing terms and renewal details to be published.",
      },
    ],
    ctaLabel: "Select Elite Plus",
    selectedLabel: "Elite Plus Selected",
  },
];

export function isEliteClubRoute(pathname: string, hash: string): boolean {
  const normalizedPath = pathname.replace(/\/+$/, "").toLowerCase();
  const normalizedHash = hash.replace(/\/+$/, "").toLowerCase();
  return (
    normalizedPath === ELITE_CLUB_PATH ||
    normalizedHash === ELITE_CLUB_HASH ||
    normalizedHash === "#elite-club"
  );
}

export function getEliteTierById(id: EliteTierId): EliteTierSpec | undefined {
  return ELITE_CLUB_TIERS.find((tier) => tier.id === id);
}

export interface PriceDisplayResult {
  isAnnounced: boolean;
  primary: string;
  secondary: string;
}

export function formatTierPriceDisplay(tier: EliteTierSpec): PriceDisplayResult {
  if (tier.price === null || !Number.isFinite(tier.price)) {
    return {
      isAnnounced: false,
      primary: "To be announced",
      secondary: "Pricing and billing cadence forthcoming",
    };
  }

  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: tier.currency || "USD",
    maximumFractionDigits: tier.price % 1 === 0 ? 0 : 2,
  }).format(tier.price);

  return {
    isAnnounced: true,
    primary: formatted,
    secondary: tier.billingPeriod ? `per ${tier.billingPeriod}` : "Billing schedule forthcoming",
  };
}

export interface DisplayedSlot {
  id: string;
  heading: string;
  body: string;
  isPlaceholder: boolean;
}

export function resolveDisplayedFeatureSlots(tier: EliteTierSpec): DisplayedSlot[] {
  if (tier.features.length > 0) {
    return tier.features.map((feat) => ({
      id: feat.id,
      heading: feat.label,
      body: feat.detail ?? "",
      isPlaceholder: false,
    }));
  }

  return tier.reservedSlots.map((slot) => ({
    id: slot.id,
    heading: slot.heading,
    body: slot.placeholder,
    isPlaceholder: true,
  }));
}

export function validateInterestEmail(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "Please enter an email address.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return "Please enter a valid email address.";
  }
  return null;
}
