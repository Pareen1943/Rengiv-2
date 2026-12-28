import { SWING, type Swing } from "./pendulumPhysics";

export type SpatialCategoryId = "rent" | "buy" | "transport" | "properties";

export interface SpatialHeroCardItem {
  id: string;
  category: SpatialCategoryId;
  title: string;
  priceLabel: string;
  priceUnit?: string;
  neighborhood: string;
  distanceLabel: string;
  meta: string;
  ownerOrHost: string;
  description: string;
  image: string;
  actionLabel: string;
  destinationHref: string;
  catalogMode?: "rent" | "buy";
  linkedItemId?: string;
}

export interface SpatialCategorySpec {
  id: SpatialCategoryId;
  index: "01" | "02" | "03" | "04";
  label: string;
  /** Physical resting angle of the pendulum in radians (negative = left, positive = right). */
  stopAngle: number;
  headline: string;
  tagline: string;
  ctaHref: string;
  catalogMode?: "rent" | "buy";
  dioramaImage: string;
  dioramaAlt: string;
  accentLabel: string;
  /** Focal focal-point offset [x%, y%] applied subtly during diorama crossfade. */
  focalOrigin: string;
  cards: SpatialHeroCardItem[];
}

export const SPATIAL_CATEGORIES: SpatialCategorySpec[] = [
  {
    id: "rent",
    index: "01",
    label: "RENT",
    stopAngle: -0.52,
    headline: "Borrow what\nyou need.",
    tagline: "Cameras, carpentry tools, bikes, and weekend gear sitting a few blocks away.",
    ctaHref: "#rent-or-buy",
    catalogMode: "rent",
    dioramaImage: "/src/assets/images/hero_diorama_rent_1798119835429.jpg",
    dioramaAlt:
      "Glass-enclosed miniature neighbourhood spotlighting a modern loft, mirrorless camera, toolbox, and commuter bicycle for local rental",
    accentLabel: "Active Rental Zone",
    focalOrigin: "36% 58%",
    cards: [
      {
        id: "hero-rent-camera",
        category: "rent",
        title: "Fujifilm X-T4 + 35mm Prime",
        priceLabel: "$38",
        priceUnit: "/ day",
        neighborhood: "Cedar Heights",
        distanceLabel: "1.2 km",
        meta: "Like New · Available Today",
        ownerOrHost: "Maya Lin",
        description:
          "Weather-sealed body with 35mm f/1.4 lens, waxed canvas strap, dual charger, and two charged batteries ready for weekend shoots.",
        image: "/src/assets/images/preview_rent_camera_1796659496892.jpg",
        actionLabel: "Inspect in Rent or Buy",
        destinationHref: "#rent-or-buy",
        catalogMode: "rent",
        linkedItemId: "prod-camera",
      },
      {
        id: "hero-rent-tools",
        category: "rent",
        title: "20V Brushless Carpentry Set",
        priceLabel: "$19",
        priceUnit: "/ day",
        neighborhood: "Northside Workshop",
        distanceLabel: "0.8 km",
        meta: "Well Maintained · Pickup Today",
        ownerOrHost: "David Okafor",
        description:
          "Weekend renovation tote with brushless hammer drill, Japanese pull saw, bench plane, chisels, and brass measuring tape.",
        image: "/src/assets/images/marketplace_rent_photo_1796662289706.jpg",
        actionLabel: "Inspect in Rent or Buy",
        destinationHref: "#rent-or-buy",
        catalogMode: "rent",
        linkedItemId: "prod-tools",
      },
    ],
  },
  {
    id: "buy",
    index: "02",
    label: "BUY",
    stopAngle: -0.175,
    headline: "Own pieces\nbuilt to stay.",
    tagline: "Cared-for cameras, commuter bikes, espresso gear, and furniture from local owners.",
    ctaHref: "#rent-or-buy",
    catalogMode: "buy",
    dioramaImage: "/src/assets/images/hero_diorama_buy_1798119835712.jpg",
    dioramaAlt:
      "Glass-enclosed miniature neighbourhood displaying a stainless espresso machine, commuter e-bike, mechanical camera, and lounge chair on plinths",
    accentLabel: "Curated Ownership Zone",
    focalOrigin: "48% 58%",
    cards: [
      {
        id: "hero-buy-ebike",
        category: "buy",
        title: "Belt-Drive Commuter E-Bike",
        priceLabel: "$1,480",
        neighborhood: "Riverside Quarter",
        distanceLabel: "1.9 km",
        meta: "Excellent · 65 km Range",
        ownerOrHost: "Soren Lindqvist",
        description:
          "Quiet mid-drive urban e-bike with integrated lights, rear rack, tan leather saddle, and U-lock ready for direct neighborhood handoff.",
        image: "/src/assets/images/preview_buy_bike_1796659499701.jpg",
        actionLabel: "View Purchase Listing",
        destinationHref: "#rent-or-buy",
        catalogMode: "buy",
        linkedItemId: "prod-ebike",
      },
      {
        id: "hero-buy-espresso",
        category: "buy",
        title: "Lever Espresso & Grinder",
        priceLabel: "$540",
        neighborhood: "Oak Park",
        distanceLabel: "1.5 km",
        meta: "Like New · Refurbished",
        ownerOrHost: "Hannah Cho",
        description:
          "Refurbished stainless steel lever espresso machine paired with a precision burr hand grinder and calibrated tamper.",
        image: "/src/assets/images/marketplace_buy_photo_1796662295096.jpg",
        actionLabel: "View Purchase Listing",
        destinationHref: "#rent-or-buy",
        catalogMode: "buy",
        linkedItemId: "prod-espresso",
      },
    ],
  },
  {
    id: "transport",
    index: "03",
    label: "TRANSPORT",
    stopAngle: 0.175,
    headline: "Move things\nacross town.",
    tagline: "Book neighbors with high-roof cargo vans, electric pickups, or cargo bikes.",
    ctaHref: "#transport",
    dioramaImage: "/src/assets/images/hero_diorama_transport_1798119835258.jpg",
    dioramaAlt:
      "Glass-enclosed miniature neighbourhood showing a matte charcoal electric moving van parked on a damp street beside wooden crates and a cargo e-bike",
    accentLabel: "Active Dispatch Lane",
    focalOrigin: "54% 64%",
    cards: [
      {
        id: "hero-tr-van",
        category: "transport",
        title: "High-Roof Cargo Van (11 m³)",
        priceLabel: "$45",
        priceUnit: "base + /km",
        neighborhood: "Central District",
        distanceLabel: "142 moves",
        meta: "Today, 2:00 PM – 8:00 PM",
        ownerOrHost: "Elena & Marcus — Local Moves",
        description:
          "Full-size apartment and furniture moves with padded blankets, ramp loading, and transparent per-kilometer route estimates.",
        image: "/src/assets/images/hero_diorama_transport_1798119835258.jpg",
        actionLabel: "Book Local Transport",
        destinationHref: "#transport",
        linkedItemId: "tr-1",
      },
      {
        id: "hero-tr-cargo",
        category: "transport",
        title: "Long-Tail E-Cargo Bike",
        priceLabel: "$14",
        priceUnit: "base + /km",
        neighborhood: "Riverside Quarter",
        distanceLabel: "Within 45 min",
        meta: "Up to 80 kg · Zero Emissions",
        ownerOrHost: "Bina Flores",
        description:
          "Fast neighborhood pickup and dropoff for boxes, cameras, tools, and small home pieces without city parking delays.",
        image: "/src/assets/images/marketplace_sell_photo_1796662292210.jpg",
        actionLabel: "Estimate a Move",
        destinationHref: "#transport",
        linkedItemId: "tr-3",
      },
    ],
  },
  {
    id: "properties",
    index: "04",
    label: "PROPERTIES",
    stopAngle: 0.52,
    headline: "Spaces built\nfor living.",
    tagline: "Browse houses, sunlit studio rooms, and surveyed land directly from local owners.",
    ctaHref: "#properties",
    dioramaImage: "/src/assets/images/hero_diorama_properties_1798119837211.jpg",
    dioramaAlt:
      "Glass-enclosed miniature neighbourhood showcasing an illuminated cedar-and-stucco courtyard apartment house, brick townhouse, and garden parcel",
    accentLabel: "Residential Courtyard Zone",
    focalOrigin: "50% 56%",
    cards: [
      {
        id: "hero-prop-house",
        category: "properties",
        title: "Courtyard Cedar Family House",
        priceLabel: "$2,650",
        priceUnit: "/ mo",
        neighborhood: "Olive Grove",
        distanceLabel: "168 m²",
        meta: "3 Beds · 2.5 Baths · For Rent",
        ownerOrHost: "Claire & Ben Walsh",
        description:
          "Sunlit two-story home with south-facing courtyard garden, cedar balcony, solar array, and easy walk to local markets.",
        image: "/src/assets/images/hero_diorama_properties_1798119837211.jpg",
        actionLabel: "Request a Tour",
        destinationHref: "#properties",
        linkedItemId: "prop-house-1",
      },
      {
        id: "hero-prop-room",
        category: "properties",
        title: "Sunlit Studio Room & Desk",
        priceLabel: "$820",
        priceUnit: "/ mo",
        neighborhood: "Cedar Heights",
        distanceLabel: "24 m²",
        meta: "Move-in Ready · Fiber Wi-Fi",
        ownerOrHost: "Nadia Al-Mansoor",
        description:
          "Quiet upstairs room with steel-framed casement windows, solid oak desk, linen bedding, and direct patio access.",
        image: "/src/assets/images/hero_diorama_rent_1798119835429.jpg",
        actionLabel: "View Property Details",
        destinationHref: "#properties",
        linkedItemId: "prop-room-1",
      },
    ],
  },
];

export const STOP_ANGLES: number[] = SPATIAL_CATEGORIES.map((c) => c.stopAngle);

/**
 * Maps a continuous pendulum angle (radians) to the nearest of the 4 stops,
 * applying optional hysteresis so dragging near a midpoint never flickers.
 */
export function angleToCategoryIndex(
  angle: number,
  currentIndex: number,
  hysteresis = 0.045
): number {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < STOP_ANGLES.length; i++) {
    const dist = Math.abs(angle - STOP_ANGLES[i]);
    const adjusted = i === currentIndex ? dist - hysteresis : dist;
    if (adjusted < bestDist) {
      bestDist = adjusted;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/**
 * Computes a smooth, physically weighted magnetic detent torque pulling the
 * pendulum rod toward the active category stop while keeping genuine charm inertia.
 */
export function getMagneticPendulumTorque(
  s: Swing,
  targetAngle: number,
  stiffness = 11.5,
  damping = 4.6
): number {
  // Compensate gently for gravity (-g*sin(a1)/l1) so the charm can rest calmly at angled stops.
  const gravityComp = (SWING.g / SWING.l1) * Math.sin(s.a1) * 1.15;
  const err = targetAngle - s.a1;
  const torque = gravityComp + stiffness * err - damping * s.w1;
  return Math.max(-18, Math.min(18, torque));
}

export interface ParallaxResult {
  x: number;
  y: number;
  rotateX: number;
  rotateY: number;
}

/**
 * Computes bounded pointer-driven 3D parallax transforms for spatial layers.
 * Input coordinates nx, ny are normalized in [-1, 1].
 */
export function computeParallaxOffset(
  nx: number,
  ny: number,
  depth = 1,
  reducedMotion = false
): ParallaxResult {
  if (reducedMotion) {
    return { x: 0, y: 0, rotateX: 0, rotateY: 0 };
  }
  const cx = Math.max(-1, Math.min(1, nx));
  const cy = Math.max(-1, Math.min(1, ny));
  return {
    x: Number((-cx * 12 * depth).toFixed(2)),
    y: Number((-cy * 8 * depth).toFixed(2)),
    rotateX: Number((-cy * 2.2 * depth).toFixed(2)),
    rotateY: Number((cx * 2.6 * depth).toFixed(2)),
  };
}
