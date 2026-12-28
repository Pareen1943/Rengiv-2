import * as React from "react";
import { ArrowUpRight, Bookmark, Minus, Plus, Search, Trash2, X } from "lucide-react";
import {
  calculateCartSubtotal,
  searchPlatform,
  type CartItem,
  type GlobalSearchResult,
  type ProductListing,
  type PropertyListing,
  type TransportProvider,
} from "../utils/marketplaceLogic";
import {
  filterWishlistItems,
  type ResolvedWishlistItem,
  type WishlistItemKind,
} from "../utils/wishlistLogic";

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onCompleteOrder: () => void;
  lastOrderNumber: string | null;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCompleteOrder,
  lastOrderNumber,
}: CartDrawerProps) {
  const subtotal = calculateCartSubtotal(items);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rengiv Cart and Reservations"
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="rg-surface-glass flex h-full w-full max-w-md flex-col rounded-none border-y-0 border-r-0 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#141413]/10 px-6 py-4 dark:border-white/[0.08]">
          <h2 className="text-lg font-bold text-[#141413] dark:text-[#faf7f0]">Your Rengiv Cart</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="rg-liquid-glass inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#141413]/12 bg-white/60 text-[#141413] hover:bg-white/90 dark:border-white/[0.14] dark:bg-white/[0.06] dark:text-[#ece7dd] dark:hover:bg-white/12 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {lastOrderNumber && items.length === 0 ? (
            <div
              className="rg-card-elevated rounded-2xl border-[#1f5c45]/30 p-6 dark:border-[#8ec4ad]/30"
              role="status"
            >
              <p className="text-xs font-semibold text-[#1f5c45] dark:text-[#8ec4ad]">Reservation Confirmed</p>
              <h3 className="mt-1 text-lg font-bold text-[#141413] dark:text-[#faf7f0]">
                Order #{lastOrderNumber}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5a564e] dark:text-[#b2ada2]">
                Your local neighbors have been notified for pickup coordination. You can also book a Rengiv Transport
                carrier below if you need help moving large items.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-semibold text-[#141413] dark:text-[#faf7f0]">Your cart is empty.</p>
              <p className="mt-1.5 text-sm text-[#5a564e] dark:text-[#a8a296]">
                Add items from Rent or Buy to schedule a rental or local purchase.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#141413]/10 dark:divide-white/[0.08]">
              {items.map((item) => (
                <li key={item.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#1f5c45] dark:text-[#f2be72]">
                        {item.mode === "rent" ? "Daily Rental" : "Purchase"} · {item.neighborhood}
                      </p>
                      <h3 className="mt-0.5 text-sm font-semibold text-[#141413] dark:text-[#faf7f0]">
                        {item.title}
                      </h3>
                      <p className="mt-1 font-mono text-xs tabular-nums text-[#5a564e] dark:text-[#a8a296]">
                        ${item.unitPrice.toLocaleString()}
                        {item.mode === "rent" ? " / day" : " each"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.title} from cart`}
                      className="rg-liquid-glass inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#141413]/12 bg-white/55 text-[#6b665d] hover:text-[#141413] dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#969084] dark:hover:bg-white/12 dark:hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#141413]/12 bg-white p-1 dark:border-white/[0.12] dark:bg-[#0b0b0f]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        aria-label={`Decrease ${item.mode === "rent" ? "days" : "quantity"} for ${item.title}`}
                        className="rg-liquid-glass inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#141413]/12 bg-white/75 text-[#141413] hover:bg-[#eae6dc] dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-[#ece7dd] dark:hover:bg-white/14 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="min-w-[4.5rem] text-center font-mono text-xs tabular-nums text-[#141413] dark:text-[#faf7f0]">
                        {item.quantity} {item.mode === "rent" ? (item.quantity === 1 ? "day" : "days") : "qty"}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        aria-label={`Increase ${item.mode === "rent" ? "days" : "quantity"} for ${item.title}`}
                        className="rg-liquid-glass inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#141413]/12 bg-white/75 text-[#141413] hover:bg-[#eae6dc] dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-[#ece7dd] dark:hover:bg-white/14 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#141413] dark:text-[#f5c77e]">
                      ${(item.unitPrice * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#141413]/10 bg-[#eae6dc]/70 px-6 py-5 dark:border-white/[0.08] dark:bg-[#09090d]/85">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#4b473f] dark:text-[#b2ada2]">Estimated subtotal</span>
              <span
                className="font-mono text-xl font-bold tabular-nums text-[#141413] dark:text-[#faf7f0]"
                data-testid="cart-subtotal"
              >
                ${subtotal.toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5a564e] dark:text-[#969084]">
              Local handoff — pay upon pickup or delivery inspection.
            </p>
            <button
              type="button"
              onClick={onCompleteOrder}
              className="rg-liquid-glass-solid mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#141413] px-5 text-sm font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white cursor-pointer"
            >
              Confirm Local Request
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface WishlistDrawerProps {
  open: boolean;
  items: ResolvedWishlistItem[];
  onClose: () => void;
  onRemoveItem: (kind: WishlistItemKind, id: string) => void;
  onClearAll: () => void;
  onAddToCart: (product: ProductListing, mode: "rent" | "buy") => boolean | void;
  onJumpToItem: (id: string, href: string) => void;
  onNavigate: (href: string) => void;
}

export function WishlistDrawer({
  open,
  items,
  onClose,
  onRemoveItem,
  onClearAll,
  onAddToCart,
  onJumpToItem,
  onNavigate,
}: WishlistDrawerProps) {
  const [filter, setFilter] = React.useState<"all" | WishlistItemKind>("all");
  const [justAddedKey, setJustAddedKey] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const productCount = React.useMemo(
    () => items.filter((item) => item.kind === "product").length,
    [items]
  );
  const propertyCount = React.useMemo(
    () => items.filter((item) => item.kind === "property").length,
    [items]
  );
  const visibleItems = React.useMemo(
    () => filterWishlistItems(items, filter),
    [items, filter]
  );

  const handleQuickAdd = (product: ProductListing, mode: "rent" | "buy") => {
    const executed = onAddToCart(product, mode);
    if (executed === false) return;
    const key = `${product.id}-${mode}`;
    setJustAddedKey(key);
    window.setTimeout(() => {
      setJustAddedKey((curr) => (curr === key ? null : curr));
    }, 1400);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rengiv Wishlist"
      data-testid="wishlist-drawer"
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="rg-surface-glass flex h-full w-full max-w-md flex-col rounded-none border-y-0 border-r-0 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#141413]/10 px-6 py-4 dark:border-white/[0.08]">
          <div>
            <h2 className="text-lg font-bold text-[#141413] dark:text-[#faf7f0]">Your Wishlist</h2>
            <p className="text-xs text-[#5a564e] dark:text-[#a8a296]">
              <span className="font-mono tabular-nums">{items.length}</span>{" "}
              {items.length === 1 ? "saved listing" : "saved listings"}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                data-testid="wishlist-clear-all"
                className="rg-liquid-glass inline-flex h-8 items-center rounded-full border border-[#141413]/12 bg-white/55 px-3 text-xs font-medium text-[#5a564e] hover:text-[#141413] dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#a8a296] dark:hover:bg-white/12 dark:hover:text-white cursor-pointer"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close wishlist"
              className="rg-liquid-glass inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#141413]/12 bg-white/60 text-[#141413] hover:bg-white/90 dark:border-white/[0.14] dark:bg-white/[0.06] dark:text-[#ece7dd] dark:hover:bg-white/12 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {items.length > 0 && (
          <div className="border-b border-[#141413]/10 px-6 py-3 dark:border-white/[0.08]">
            <div
              role="group"
              aria-label="Filter saved items"
              className="inline-flex w-full items-center gap-1 rounded-full border border-[#141413]/12 bg-[#eae6dc] p-1 dark:border-white/[0.1] dark:bg-white/[0.04]"
            >
              {(
                [
                  { id: "all", label: "All", count: items.length },
                  { id: "product", label: "Products", count: productCount },
                  { id: "property", label: "Properties", count: propertyCount },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  aria-pressed={filter === tab.id}
                  data-testid={`wishlist-filter-${tab.id}`}
                  className={`flex-1 h-8 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    filter === tab.id
                      ? "rg-liquid-glass-solid bg-[#141413] text-[#f6f4ef] dark:bg-[#f5efe4] dark:text-[#0d0d10]"
                      : "rg-liquid-glass bg-white/40 text-[#5a564e] hover:text-[#141413] dark:bg-white/[0.03] dark:text-[#a8a296] dark:hover:text-white"
                  }`}
                >
                  {tab.label} <span className="font-mono tabular-nums opacity-80">({tab.count})</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="py-14 text-center" data-testid="wishlist-empty-state">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#141413]/12 bg-[#eae6dc] text-[#5a564e] dark:border-white/[0.14] dark:bg-white/[0.05] dark:text-[#f2be72]">
                <Bookmark className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 text-base font-semibold text-[#141413] dark:text-[#faf7f0]">
                Your wishlist is empty.
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5a564e] dark:text-[#a8a296]">
                Bookmark tools, gear, houses, rooms, or land parcels as you browse to keep track of them here.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate("#rent-or-buy");
                  }}
                  className="rg-liquid-glass-solid inline-flex h-10 items-center justify-center rounded-full bg-[#141413] px-5 text-xs font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white cursor-pointer"
                >
                  Browse Products
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate("#properties");
                  }}
                  className="rg-liquid-glass inline-flex h-10 items-center justify-center rounded-full border border-[#141413]/16 bg-white/80 px-5 text-xs font-semibold text-[#141413] hover:border-[#141413] dark:border-white/[0.14] dark:bg-white/[0.05] dark:text-[#f3f0e8] dark:hover:border-white/35 cursor-pointer"
                >
                  Explore Properties
                </button>
              </div>
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-[#141413] dark:text-[#faf7f0]">
                No saved {filter === "product" ? "products" : "properties"} yet.
              </p>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="rg-liquid-glass mt-4 inline-flex h-9 items-center justify-center rounded-full border border-[#141413]/16 bg-white/80 px-4 text-xs font-semibold text-[#141413] hover:border-[#141413] dark:border-white/[0.14] dark:bg-white/[0.05] dark:text-[#f3f0e8] dark:hover:border-white/35 cursor-pointer"
              >
                Show All Saved
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#141413]/10 dark:divide-white/[0.08]" data-testid="wishlist-items-list">
              {visibleItems.map((item) => (
                <li key={item.key} className="py-4" data-testid={`wishlist-row-${item.id}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#1f5c45] dark:text-[#f2be72]">{item.metaLabel}</p>
                      <h3 className="mt-0.5 text-sm font-semibold text-[#141413] dark:text-[#faf7f0]">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onJumpToItem(item.id, item.sectionHref);
                          }}
                          className="text-left transition-colors hover:text-[#1f5c45] dark:hover:text-[#f2be72] cursor-pointer"
                        >
                          {item.title}
                        </button>
                      </h3>
                      <p className="mt-1 font-mono text-xs tabular-nums text-[#5a564e] dark:text-[#a8a296]">
                        {item.priceLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.kind, item.id)}
                      aria-label={`Remove ${item.title} from wishlist`}
                      data-testid={`wishlist-remove-${item.id}`}
                      className="rg-liquid-glass inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#141413]/12 bg-white/55 text-[#6b665d] hover:text-[#141413] dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#969084] dark:hover:bg-white/12 dark:hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {item.kind === "product" ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {item.product.rentPricePerDay !== undefined && (
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(item.product, "rent")}
                          data-testid={`wishlist-rent-${item.id}`}
                          className="rg-liquid-glass-solid inline-flex h-8 items-center justify-center rounded-full bg-[#141413] px-3.5 text-xs font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white cursor-pointer"
                        >
                          {justAddedKey === `${item.id}-rent` ? "Added to Cart" : "Rent"}
                        </button>
                      )}
                      {item.product.buyPrice !== undefined && (
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(item.product, "buy")}
                          data-testid={`wishlist-buy-${item.id}`}
                          className={`inline-flex h-8 items-center justify-center rounded-full px-3.5 text-xs font-semibold cursor-pointer ${
                            item.product.rentPricePerDay !== undefined
                              ? "rg-liquid-glass border border-[#141413]/16 bg-white/80 text-[#141413] hover:border-[#141413] dark:border-white/[0.14] dark:bg-white/[0.05] dark:text-[#f3f0e8] dark:hover:border-white/35"
                              : "rg-liquid-glass-solid bg-[#141413] text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white"
                          }`}
                        >
                          {justAddedKey === `${item.id}-buy` ? "Added to Cart" : "Buy"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToItem(item.id, item.sectionHref);
                        }}
                        className="rg-liquid-glass ml-auto inline-flex h-8 items-center gap-1 rounded-full border border-[#141413]/12 bg-white/55 px-3 text-xs font-medium text-[#5a564e] hover:text-[#141413] dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#a8a296] dark:hover:text-white cursor-pointer"
                      >
                        <span>View</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-[#5a564e] dark:text-[#a8a296]">
                        {item.property.areaLabel} · {item.property.availability}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToItem(item.id, item.sectionHref);
                        }}
                        data-testid={`wishlist-inspect-${item.id}`}
                        className="rg-liquid-glass inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-[#141413]/16 bg-white/80 px-3.5 text-xs font-semibold text-[#141413] hover:border-[#141413] dark:border-white/[0.14] dark:bg-white/[0.05] dark:text-[#f3f0e8] dark:hover:border-white/35 cursor-pointer"
                      >
                        <span>Inspect Space</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

interface SearchModalProps {
  open: boolean;
  products: ProductListing[];
  providers: TransportProvider[];
  properties: PropertyListing[];
  onClose: () => void;
  onSelectResult: (result: GlobalSearchResult) => void;
}

/**
 * Raycast-inspired Command Palette search modal across products, transport, and properties.
 */
export function SearchModal({
  open,
  products,
  providers,
  properties,
  onClose,
  onSelectResult,
}: SearchModalProps) {
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = React.useMemo(
    () => searchPlatform(query, products, providers, properties),
    [query, products, providers, properties]
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Rengiv platform"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-4 pt-16 sm:pt-24 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#141413]/14 bg-[#f7f5f0]/95 shadow-[0_36px_96px_rgba(0,0,0,0.45)] backdrop-blur-2xl dark:border-white/[0.14] dark:bg-[#111116]/94 dark:shadow-[0_40px_100px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#141413]/10 px-5 py-4 dark:border-white/[0.08]">
          <Search className="h-5 w-5 text-[#5a564e] dark:text-[#f2be72]" aria-hidden="true" />
          <label htmlFor="global-rengiv-search" className="sr-only">
            Search items, transport, or properties
          </label>
          <input
            ref={inputRef}
            id="global-rengiv-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, local carriers, houses, rooms, or land..."
            className="h-10 flex-1 bg-transparent text-[15px] text-[#141413] placeholder:text-[#7c776d] focus:outline-none dark:text-[#faf7f0] dark:placeholder:text-[#7e786e]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rg-liquid-glass inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#141413]/12 bg-white/60 text-[#5a564e] hover:text-[#141413] dark:border-white/[0.14] dark:bg-white/[0.06] dark:text-[#a8a296] dark:hover:bg-white/12 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 sm:p-4">
          {!query.trim() ? (
            <div className="px-2 py-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5a564e] dark:text-[#969084]">
                Quick searches
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Camera", "Drill", "Van", "House", "Room", "Land"].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="rg-liquid-glass h-9 rounded-full border border-[#141413]/14 bg-white/75 px-4 text-xs font-medium text-[#141413] hover:border-[#141413] dark:border-white/[0.14] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:border-[#f2be72]/50 dark:hover:bg-white/[0.1] cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#5a564e] dark:text-[#a8a296]">
              No matches found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <ul className="space-y-1">
              {results.map((res) => (
                <li key={`${res.sectionHref}-${res.id}`}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectResult(res);
                      onClose();
                    }}
                    className="group flex w-full items-center justify-between gap-4 rounded-2xl px-3.5 py-3 text-left transition-colors hover:bg-[#141413]/6 dark:hover:bg-white/[0.07] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#1f5c45] dark:text-[#f2be72]">
                        {res.sectionLabel}
                      </p>
                      <p className="truncate text-sm font-semibold text-[#141413] dark:text-[#faf7f0]">
                        {res.title}
                      </p>
                      <p className="truncate text-xs text-[#5a564e] dark:text-[#a8a296]">
                        {res.subtitle}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#5a564e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-[#969084] dark:group-hover:text-[#f2be72]"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#141413]/10 bg-[#eae6dc]/60 px-5 py-2.5 text-[11px] text-[#5a564e] dark:border-white/[0.07] dark:bg-[#09090c]/80 dark:text-[#8f897e]">
          <span>Search across products, carriers &amp; spaces</span>
          <span className="font-mono">Esc to close</span>
        </div>
      </div>
    </div>
  );
}
