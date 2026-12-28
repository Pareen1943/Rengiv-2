import type { Arc, Marker } from "cobe";

export type HeroFilterId = "rent" | "buy" | "sell" | "properties";

export interface HeroFilterOption {
  id: HeroFilterId;
  label: string;
  placeholder: string;
  destinationHref: string;
  catalogMode?: "rent" | "buy";
}

export const DEFAULT_HERO_PLACEHOLDER = "Search gear, cameras, cargo vans, homes...";

export const HERO_FILTER_OPTIONS: readonly HeroFilterOption[] = [
  {
    id: "rent",
    label: "Rent",
    placeholder: "Rent cameras, power tools, e-bikes, camping gear...",
    destinationHref: "#rent-or-buy",
    catalogMode: "rent",
  },
  {
    id: "buy",
    label: "Buy",
    placeholder: "Buy cared-for gear, audio equipment, furniture...",
    destinationHref: "#rent-or-buy",
    catalogMode: "buy",
  },
  {
    id: "sell",
    label: "Sell",
    placeholder: "List unused tools, cameras, or furniture locally...",
    destinationHref: "#sell",
  },
  {
    id: "properties",
    label: "Properties",
    placeholder: "Search houses, sunlit rooms, or surveyed land...",
    destinationHref: "#properties",
  },
] as const;

export function getHeroSearchPlaceholder(activeFilter: HeroFilterId | null): string {
  if (!activeFilter) return DEFAULT_HERO_PLACEHOLDER;
  return (
    HERO_FILTER_OPTIONS.find((opt) => opt.id === activeFilter)?.placeholder ??
    DEFAULT_HERO_PLACEHOLDER
  );
}

export function getHeroFilterById(id: HeroFilterId | null): HeroFilterOption | null {
  if (!id) return null;
  return HERO_FILTER_OPTIONS.find((opt) => opt.id === id) ?? null;
}

export interface ActivityPillItem {
  id: string;
  dotColor: "emerald" | "purple" | "fuchsia";
  text: string;
  subtext?: string;
}

export const GLOBE_ACTIVITY_PILLS: readonly ActivityPillItem[] = [
  {
    id: "camper-van",
    dotColor: "emerald",
    text: "Camper van • Listed 2m ago",
  },
  {
    id: "sony-a7iv",
    dotColor: "purple",
    text: "Sony A7 IV • Rented in London",
  },
  {
    id: "studio-loft",
    dotColor: "fuchsia",
    text: "Studio Loft • Booked in Berlin",
  },
] as const;

export const RENGIV_GLOBE_MARKERS: Marker[] = [
  // London (primary purple hub)
  { location: [51.5072, -0.1276], size: 0.08, color: [0.76, 0.52, 1.0], id: "london" },
  // Berlin
  { location: [52.52, 13.405], size: 0.065, color: [0.91, 0.48, 0.96], id: "berlin" },
  // Lisbon
  { location: [38.7223, -9.1393], size: 0.055, color: [0.29, 0.87, 0.56], id: "lisbon" },
  // New York
  { location: [40.7128, -74.006], size: 0.075, color: [0.76, 0.52, 1.0], id: "nyc" },
  // San Francisco
  { location: [37.7749, -122.4194], size: 0.065, color: [0.29, 0.87, 0.56], id: "sf" },
  // Singapore
  { location: [1.3521, 103.8198], size: 0.06, color: [0.91, 0.48, 0.96], id: "singapore" },
  // Tokyo
  { location: [35.6762, 139.6503], size: 0.065, color: [0.76, 0.52, 1.0], id: "tokyo" },
  // Sao Paulo
  { location: [-23.5505, -46.6333], size: 0.05, color: [0.29, 0.87, 0.56], id: "sp" },
  // Dubai
  { location: [25.2048, 55.2708], size: 0.055, color: [0.91, 0.48, 0.96], id: "dubai" },
];

export const RENGIV_GLOBE_ARCS: Arc[] = [
  { from: [51.5072, -0.1276], to: [40.7128, -74.006], color: [0.76, 0.48, 1.0], id: "lon-nyc" },
  { from: [51.5072, -0.1276], to: [52.52, 13.405], color: [0.91, 0.48, 0.96], id: "lon-ber" },
  { from: [52.52, 13.405], to: [25.2048, 55.2708], color: [0.68, 0.42, 0.98], id: "ber-dxb" },
  { from: [38.7223, -9.1393], to: [-23.5505, -46.6333], color: [0.35, 0.86, 0.62], id: "lis-sp" },
  { from: [40.7128, -74.006], to: [37.7749, -122.4194], color: [0.76, 0.48, 1.0], id: "nyc-sf" },
];

export const GLOBE_THETA_MIN = -0.35;
export const GLOBE_THETA_MAX = 0.72;

export function clampGlobeTheta(theta: number): number {
  return Math.max(GLOBE_THETA_MIN, Math.min(GLOBE_THETA_MAX, theta));
}

export function applyGlobeDrag(
  state: { phi: number; theta: number },
  deltaX: number,
  deltaY: number,
  sensitivity: number = 0.0055
): { phi: number; theta: number } {
  return {
    phi: state.phi + deltaX * sensitivity,
    theta: clampGlobeTheta(state.theta + deltaY * sensitivity * 0.68),
  };
}

export function stepGlobeVelocity(
  velocity: { vx: number; vy: number },
  damping: number = 0.93
): { vx: number; vy: number } {
  const vx = Math.abs(velocity.vx) < 0.00005 ? 0 : velocity.vx * damping;
  const vy = Math.abs(velocity.vy) < 0.00005 ? 0 : velocity.vy * damping;
  return { vx, vy };
}
