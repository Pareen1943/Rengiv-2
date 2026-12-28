export type ListingMode = "rent" | "buy" | "both";
export type ProductCategory = "Photography" | "Tools" | "Mobility" | "Outdoor" | "Audio" | "Home";

export interface ProductListing {
  id: string;
  title: string;
  category: ProductCategory;
  mode: ListingMode;
  rentPricePerDay?: number;
  buyPrice?: number;
  condition: "Like New" | "Excellent" | "Well Maintained";
  neighborhood: string;
  distanceKm: number;
  ownerName: string;
  description: string;
  image?: string;
  availableToday: boolean;
  isUserCreated?: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  title: string;
  mode: "rent" | "buy";
  unitPrice: number;
  quantity: number; // days for rent, units for buy
  ownerName: string;
  neighborhood: string;
}

export interface TransportProvider {
  id: string;
  name: string;
  vehicle: string;
  capacity: "Small" | "Medium" | "Full Move";
  baseRate: number;
  perKmRate: number;
  neighborhood: string;
  completedMoves: number;
  availableWindow: string;
}

export interface TransportBooking {
  id: string;
  providerId: string;
  providerName: string;
  pickup: string;
  dropoff: string;
  distanceKm: number;
  loadSize: "Small" | "Medium" | "Full Move";
  estimatedTotal: number;
  status: "Confirmed";
}

export type PropertyKind = "house" | "room" | "land";
export type PropertyOffer = "rent" | "buy";

export interface PropertyListing {
  id: string;
  title: string;
  kind: PropertyKind;
  offer: PropertyOffer;
  price: number;
  priceUnit: "/mo" | "total";
  neighborhood: string;
  areaLabel: string;
  specs: string;
  availability: string;
  hostName: string;
  description: string;
  image?: string;
}

export interface PropertyInquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  name: string;
  email: string;
  preferredDate: string;
  message: string;
}

export const INITIAL_PRODUCTS: ProductListing[] = [
  {
    id: "prod-camera",
    title: "Fujifilm X-T4 Mirrorless Kit + 35mm Prime",
    category: "Photography",
    mode: "both",
    rentPricePerDay: 38,
    buyPrice: 1240,
    condition: "Like New",
    neighborhood: "Cedar Heights",
    distanceKm: 1.2,
    ownerName: "Maya Lin",
    description:
      "Includes weather-sealed camera body, 35mm f/1.4 lens, waxed canvas strap, two charged batteries, and dual charger. Ready for weekend shoots or long-term ownership.",
    image: "/src/assets/images/rengiv_rent_camera_1796301640181.jpg",
    availableToday: true,
  },
  {
    id: "prod-tools",
    title: "20V Brushless Drill & Fine Carpentry Set",
    category: "Tools",
    mode: "rent",
    rentPricePerDay: 19,
    condition: "Well Maintained",
    neighborhood: "Northside Workshop",
    distanceKm: 0.8,
    ownerName: "David Okafor",
    description:
      "Complete weekend renovation kit with brushless hammer drill, Japanese pull saw, bench plane, chisels, and brass measuring tape in a carry tote.",
    image: "/src/assets/images/rengiv_rent_tools_1796301639868.jpg",
    availableToday: true,
  },
  {
    id: "prod-ebike",
    title: "Olive Belt-Drive Commuter E-Bike (65 km Range)",
    category: "Mobility",
    mode: "both",
    rentPricePerDay: 26,
    buyPrice: 1480,
    condition: "Excellent",
    neighborhood: "Riverside Quarter",
    distanceKm: 1.9,
    ownerName: "Soren Lindqvist",
    description:
      "Quiet mid-drive urban e-bike with integrated lights, rear rack, tan leather saddle, and U-lock. Ideal for daily commuting without buying new.",
    image: "/src/assets/images/rengiv_rent_ebike_1796301641093.jpg",
    availableToday: true,
  },
  {
    id: "prod-audio",
    title: "Portable PA Speaker Pair + Wireless Mic",
    category: "Audio",
    mode: "rent",
    rentPricePerDay: 34,
    condition: "Excellent",
    neighborhood: "Elmwood",
    distanceKm: 2.4,
    ownerName: "Priya Nair",
    description:
      "Two 10-inch battery-powered speakers with tripod stands and handheld dynamic microphone for community talks, garden dinners, and rehearsals.",
    availableToday: true,
  },
  {
    id: "prod-tent",
    title: "4-Season Canvas Dome Tent & Camp Kitchen",
    category: "Outdoor",
    mode: "both",
    rentPricePerDay: 24,
    buyPrice: 410,
    condition: "Well Maintained",
    neighborhood: "Westbrook",
    distanceKm: 3.1,
    ownerName: "Tomás Herrera",
    description:
      "Spacious 3-person breathable canvas tent with titanium stove and nesting cookware. Cleaned and aired out after every local trip.",
    availableToday: true,
  },
  {
    id: "prod-espresso",
    title: "Manual Lever Espresso Machine & Grinder",
    category: "Home",
    mode: "buy",
    buyPrice: 540,
    condition: "Like New",
    neighborhood: "Oak Park",
    distanceKm: 1.5,
    ownerName: "Hannah Cho",
    description:
      "Refurbished stainless steel lever machine with precision burr hand grinder and tamper. Giving a cared-for kitchen piece a second home.",
    availableToday: true,
  },
];

export const INITIAL_TRANSPORT_PROVIDERS: TransportProvider[] = [
  {
    id: "tr-1",
    name: "Elena & Marcus — Local Moves",
    vehicle: "High-Roof Cargo Van (11 m³)",
    capacity: "Full Move",
    baseRate: 45,
    perKmRate: 2.4,
    neighborhood: "Central District",
    completedMoves: 142,
    availableWindow: "Today, 2:00 PM – 8:00 PM",
  },
  {
    id: "tr-2",
    name: "Kieran Patel",
    vehicle: "Electric Pickup Truck + Tie-Downs",
    capacity: "Medium",
    baseRate: 28,
    perKmRate: 1.8,
    neighborhood: "Northside",
    completedMoves: 89,
    availableWindow: "Today, 1:00 PM – 6:30 PM",
  },
  {
    id: "tr-3",
    name: "Bina Flores",
    vehicle: "Long-Tail E-Cargo Bike (Up to 80 kg)",
    capacity: "Small",
    baseRate: 14,
    perKmRate: 1.1,
    neighborhood: "Riverside Quarter",
    completedMoves: 204,
    availableWindow: "Within 45 mins",
  },
];

export const INITIAL_PROPERTIES: PropertyListing[] = [
  {
    id: "prop-house-1",
    title: "Courtyard Cedar & Stucco Family House",
    kind: "house",
    offer: "rent",
    price: 2650,
    priceUnit: "/mo",
    neighborhood: "Olive Grove",
    areaLabel: "168 m²",
    specs: "3 Beds · 2.5 Baths · Private Garden",
    availability: "Available Jan 1",
    hostName: "Claire & Ben Walsh",
    description:
      "Sunlit two-story residence with south-facing courtyard, cedar balcony, solar roof array, and walkability to neighborhood markets.",
    image: "/src/assets/images/rengiv_property_house_1796301643512.jpg",
  },
  {
    id: "prop-room-1",
    title: "Sunlit Furnished Studio Room with Workspace",
    kind: "room",
    offer: "rent",
    price: 820,
    priceUnit: "/mo",
    neighborhood: "Cedar Heights",
    areaLabel: "24 m²",
    specs: "Private Room · Shared Kitchen · Fiber Wi-Fi",
    availability: "Move-in Ready",
    hostName: "Nadia Al-Mansoor",
    description:
      "Quiet upstairs room with tall steel-framed casement windows, solid oak desk, linen bedding, and direct access to a landscaped patio.",
    image: "/src/assets/images/rengiv_property_room_1796301646783.jpg",
  },
  {
    id: "prop-land-1",
    title: "South-Slope Residential & Garden Parcel (Lot 14B)",
    kind: "land",
    offer: "buy",
    price: 118000,
    priceUnit: "total",
    neighborhood: "Meadow Ridge",
    areaLabel: "1,450 m²",
    specs: "Zoned Residential · Utilities at Road · Surveyed",
    availability: "Clear Title",
    hostName: "K. Subramanian",
    description:
      "Surveyed corner parcel with gentle southern grade, mature oak border, municipal water hookup, and architectural setback clearance ready for build.",
  },
  {
    id: "prop-house-2",
    title: "Renovated Brick Townhouse near Transit Line",
    kind: "house",
    offer: "buy",
    price: 485000,
    priceUnit: "total",
    neighborhood: "Elmwood",
    areaLabel: "142 m²",
    specs: "3 Beds · 2 Baths · Workshop Garage",
    availability: "Open for Tours",
    hostName: "Martin & Eva Kolar",
    description:
      "Energy-retrofitted townhouse with heat-pump climate control, sunlit eat-in kitchen, and ground-level studio workshop.",
    image: "/src/assets/images/rengiv_property_house_1796301643512.jpg",
  },
  {
    id: "prop-land-2",
    title: "Allotment & Timber Cabin Plot (Seasonal Lease)",
    kind: "land",
    offer: "rent",
    price: 490,
    priceUnit: "/mo",
    neighborhood: "Westbrook Valley",
    areaLabel: "620 m²",
    specs: "Fenced Plot · Rainwater Cistern · Tool Shed",
    availability: "Available Now",
    hostName: "Greenbelt Commons",
    description:
      "Fertile community-edge parcel suitable for small-scale growing, beekeeping, or seasonal outdoor studio workshops.",
  },
];

export function filterProducts(
  products: ProductListing[],
  options: {
    mode: "all" | "rent" | "buy";
    category: "All" | ProductCategory;
    query: string;
  }
): ProductListing[] {
  const q = options.query.trim().toLowerCase();
  return products.filter((item) => {
    if (options.mode === "rent" && item.mode === "buy") return false;
    if (options.mode === "buy" && item.mode === "rent") return false;
    if (options.category !== "All" && item.category !== options.category) return false;
    if (q) {
      const hay = `${item.title} ${item.category} ${item.neighborhood} ${item.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterProperties(
  properties: PropertyListing[],
  options: {
    kind: "all" | PropertyKind;
    offer: "all" | PropertyOffer;
  }
): PropertyListing[] {
  return properties.filter((p) => {
    if (options.kind !== "all" && p.kind !== options.kind) return false;
    if (options.offer !== "all" && p.offer !== options.offer) return false;
    return true;
  });
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

export function calculateCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function estimateTransportQuote(
  provider: Pick<TransportProvider, "baseRate" | "perKmRate">,
  distanceKm: number,
  loadSize: "Small" | "Medium" | "Full Move"
): number {
  const safeDist = Math.max(1, Math.min(250, distanceKm));
  const multiplier = loadSize === "Full Move" ? 1.35 : loadSize === "Medium" ? 1.15 : 1;
  return Math.round((provider.baseRate + provider.perKmRate * safeDist) * multiplier);
}

export interface NewListingInput {
  title: string;
  category: ProductCategory;
  mode: ListingMode;
  rentPrice: string;
  buyPrice: string;
  neighborhood: string;
  description: string;
}

export function validateNewListing(input: NewListingInput): string | null {
  if (input.title.trim().length < 3) {
    return "Enter an item name of at least 3 characters.";
  }
  if (input.neighborhood.trim().length < 2) {
    return "Enter your neighborhood or pickup area.";
  }
  const needsRent = input.mode === "rent" || input.mode === "both";
  const needsBuy = input.mode === "buy" || input.mode === "both";
  if (needsRent) {
    const r = Number(input.rentPrice);
    if (!Number.isFinite(r) || r <= 0) {
      return "Enter a valid daily rental rate greater than 0.";
    }
  }
  if (needsBuy) {
    const b = Number(input.buyPrice);
    if (!Number.isFinite(b) || b <= 0) {
      return "Enter a valid purchase price greater than 0.";
    }
  }
  if (input.description.trim().length < 10) {
    return "Add a short description (at least 10 characters) so neighbors know what is included.";
  }
  return null;
}

export interface GlobalSearchResult {
  id: string;
  title: string;
  subtitle: string;
  sectionHref: "#rent-or-buy" | "#transport" | "#properties";
  sectionLabel: "Rent or Buy" | "Transport" | "Properties";
}

export function searchPlatform(
  query: string,
  products: ProductListing[],
  providers: TransportProvider[],
  properties: PropertyListing[]
): GlobalSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results: GlobalSearchResult[] = [];

  for (const p of products) {
    if (`${p.title} ${p.category} ${p.neighborhood} ${p.description}`.toLowerCase().includes(q)) {
      const priceStr =
        p.mode === "both"
          ? `$${p.rentPricePerDay}/day · $${p.buyPrice} buy`
          : p.mode === "rent"
            ? `$${p.rentPricePerDay}/day`
            : `$${p.buyPrice} buy`;
      results.push({
        id: p.id,
        title: p.title,
        subtitle: `${p.category} · ${p.neighborhood} · ${priceStr}`,
        sectionHref: "#rent-or-buy",
        sectionLabel: "Rent or Buy",
      });
    }
  }

  for (const t of providers) {
    if (`${t.name} ${t.vehicle} ${t.capacity} ${t.neighborhood}`.toLowerCase().includes(q)) {
      results.push({
        id: t.id,
        title: t.name,
        subtitle: `${t.vehicle} · From $${t.baseRate} · ${t.neighborhood}`,
        sectionHref: "#transport",
        sectionLabel: "Transport",
      });
    }
  }

  for (const pr of properties) {
    if (`${pr.title} ${pr.kind} ${pr.offer} ${pr.neighborhood} ${pr.specs}`.toLowerCase().includes(q)) {
      results.push({
        id: pr.id,
        title: pr.title,
        subtitle: `${pr.kind.charAt(0).toUpperCase() + pr.kind.slice(1)} · ${pr.neighborhood} · $${pr.price.toLocaleString()}${pr.priceUnit === "/mo" ? "/mo" : ""}`,
        sectionHref: "#properties",
        sectionLabel: "Properties",
      });
    }
  }

  return results;
}
