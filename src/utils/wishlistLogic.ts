import type { ProductListing, PropertyListing } from "./marketplaceLogic";

export type WishlistItemKind = "product" | "property";

export interface WishlistEntry {
  id: string;
  kind: WishlistItemKind;
  savedAt: number;
}

export type ResolvedWishlistItem =
  | {
      key: string;
      id: string;
      kind: "product";
      savedAt: number;
      title: string;
      metaLabel: string;
      priceLabel: string;
      sectionHref: "#rent-or-buy";
      product: ProductListing;
    }
  | {
      key: string;
      id: string;
      kind: "property";
      savedAt: number;
      title: string;
      metaLabel: string;
      priceLabel: string;
      sectionHref: "#properties";
      property: PropertyListing;
    };

export const WISHLIST_STORAGE_KEY = "rengiv-wishlist";

export function makeWishlistKey(kind: WishlistItemKind, id: string): string {
  return `${kind}:${id}`;
}

export function isWishlisted(
  entries: WishlistEntry[],
  kind: WishlistItemKind,
  id: string
): boolean {
  return entries.some((entry) => entry.kind === kind && entry.id === id);
}

export function toggleWishlistEntry(
  entries: WishlistEntry[],
  kind: WishlistItemKind,
  id: string,
  now: number = Date.now()
): WishlistEntry[] {
  if (isWishlisted(entries, kind, id)) {
    return entries.filter((entry) => !(entry.kind === kind && entry.id === id));
  }
  return [{ id, kind, savedAt: now }, ...entries];
}

export function removeWishlistEntry(
  entries: WishlistEntry[],
  kind: WishlistItemKind,
  id: string
): WishlistEntry[] {
  return entries.filter((entry) => !(entry.kind === kind && entry.id === id));
}

export function pruneWishlistEntries(
  entries: WishlistEntry[],
  validProductIds: Set<string>,
  validPropertyIds: Set<string>
): WishlistEntry[] {
  return entries.filter((entry) =>
    entry.kind === "product"
      ? validProductIds.has(entry.id)
      : validPropertyIds.has(entry.id)
  );
}

export function resolveWishlistItems(
  entries: WishlistEntry[],
  products: ProductListing[],
  properties: PropertyListing[]
): ResolvedWishlistItem[] {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const propertyMap = new Map(properties.map((p) => [p.id, p]));
  const resolved: ResolvedWishlistItem[] = [];

  for (const entry of entries) {
    if (entry.kind === "product") {
      const product = productMap.get(entry.id);
      if (!product) continue;
      const parts: string[] = [];
      if (product.rentPricePerDay !== undefined) {
        parts.push(`$${product.rentPricePerDay} / day`);
      }
      if (product.buyPrice !== undefined) {
        parts.push(`$${product.buyPrice.toLocaleString()} buy`);
      }
      resolved.push({
        key: makeWishlistKey("product", product.id),
        id: product.id,
        kind: "product",
        savedAt: entry.savedAt,
        title: product.title,
        metaLabel: `Product · ${product.category} · ${product.neighborhood}`,
        priceLabel: parts.join(" · "),
        sectionHref: "#rent-or-buy",
        product,
      });
    } else {
      const property = propertyMap.get(entry.id);
      if (!property) continue;
      const kindTitle = property.kind.charAt(0).toUpperCase() + property.kind.slice(1);
      const offerTitle = property.offer === "rent" ? "For Rent" : "For Sale";
      const priceLabel = `$${property.price.toLocaleString()}${property.priceUnit === "/mo" ? " / mo" : ""}`;
      resolved.push({
        key: makeWishlistKey("property", property.id),
        id: property.id,
        kind: "property",
        savedAt: entry.savedAt,
        title: property.title,
        metaLabel: `Property · ${kindTitle} · ${offerTitle} · ${property.neighborhood}`,
        priceLabel,
        sectionHref: "#properties",
        property,
      });
    }
  }

  return resolved;
}

export function filterWishlistItems(
  items: ResolvedWishlistItem[],
  filter: "all" | WishlistItemKind
): ResolvedWishlistItem[] {
  if (filter === "all") return items;
  return items.filter((item) => item.kind === filter);
}

export function parseStoredWishlist(raw: string | null): WishlistEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const result: WishlistEntry[] = [];
    for (const item of parsed) {
      if (
        typeof item === "object" &&
        item !== null &&
        typeof (item as { id?: unknown }).id === "string" &&
        ((item as { kind?: unknown }).kind === "product" ||
          (item as { kind?: unknown }).kind === "property")
      ) {
        const id = (item as { id: string }).id;
        const kind = (item as { kind: WishlistItemKind }).kind;
        const key = makeWishlistKey(kind, id);
        if (seen.has(key)) continue;
        seen.add(key);
        const savedAt =
          typeof (item as { savedAt?: unknown }).savedAt === "number" &&
          Number.isFinite((item as { savedAt: number }).savedAt)
            ? (item as { savedAt: number }).savedAt
            : 0;
        result.push({ id, kind, savedAt });
      }
    }
    return result;
  } catch {
    return [];
  }
}

export function serializeWishlist(entries: WishlistEntry[]): string {
  return JSON.stringify(entries);
}
