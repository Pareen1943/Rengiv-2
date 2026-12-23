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
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-transparent bg-[#f7f5f0] shadow-2xl dark:border-white/10 dark:bg-[#141311]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e2ddd2] px-6 py-4 dark:border-white/10">
          <h2 className="text-lg font-bold text-[#141414] dark:text-[#f7f5f0]">Your Rengiv Cart</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#141414] hover:bg-[#ece7dd] dark:text-[#ece7dd] dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {lastOrderNumber && items.length === 0 ? (
            <div
              className="rounded-xl border border-[#1f5c45]/30 bg-white p-6 dark:border-[#8ec4ad]/30 dark:bg-[#1a1917]"
              role="status"
            >
              <p className="text-xs font-semibold text-[#1f5c45] dark:text-[#8ec4ad]">Reservation Confirmed</p>
              <h3 className="mt-1 text-lg font-bold text-[#141414] dark:text-[#f7f5f0]">
                Order #{lastOrderNumber}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#57534a] dark:text-[#b4aea2]">
                Your local neighbors have been notified for pickup coordination. You can also book a Rengiv Transport
                carrier below if you need help moving large items.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-base font-semibold text-[#141414] dark:text-[#f7f5f0]">Your cart is empty.</p>
              <p className="mt-1 text-sm text-[#57534a] dark:text-[#b4aea2]">
                Add items from Rent or Buy to schedule a rental or local purchase.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#e2ddd2] dark:divide-white/10">
              {items.map((item) => (
                <li key={item.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#1f5c45] dark:text-[#8ec4ad]">
                        {item.mode === "rent" ? "Daily Rental" : "Purchase"} · {item.neighborhood}
                      </p>
                      <h3 className="mt-0.5 text-sm font-semibold text-[#141414] dark:text-[#f7f5f0]">
                        {item.title}
                      </h3>
                      <p className="mt-1 font-mono text-xs tabular-nums text-[#57534a] dark:text-[#a7a195]">
                        ${item.unitPrice.toLocaleString()}
                        {item.mode === "rent" ? " / day" : " each"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.title} from cart`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6e6a61] hover:bg-[#ece7dd] hover:text-[#141414] dark:text-[#969084] dark:hover:bg-white/10 dark:hover:text-[#f7f5f0] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 rounded-lg border border-[#d6cfc0] bg-white p-1 dark:border-white/15 dark:bg-[#1a1917]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        aria-label={`Decrease ${item.mode === "rent" ? "days" : "quantity"} for ${item.title}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-[#141414] hover:bg-[#ece7dd] dark:text-[#ece7dd] dark:hover:bg-white/10 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="min-w-[4.5rem] text-center font-mono text-xs tabular-nums text-[#141414] dark:text-[#f7f5f0]">
                        {item.quantity} {item.mode === "rent" ? (item.quantity === 1 ? "day" : "days") : "qty"}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        aria-label={`Increase ${item.mode === "rent" ? "days" : "quantity"} for ${item.title}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-[#141414] hover:bg-[#ece7dd] dark:text-[#ece7dd] dark:hover:bg-white/10 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#141414] dark:text-[#f7f5f0]">
                      ${(item.unitPrice * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#e2ddd2] bg-[#ece7dd] px-6 py-5 dark:border-white/10 dark:bg-[#1a1917]">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#4b473f] dark:text-[#b4aea2]">Estimated subtotal</span>
              <span
                className="font-mono text-xl font-bold tabular-nums text-[#141414] dark:text-[#f7f5f0]"
                data-testid="cart-subtotal"
              >
                ${subtotal.toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#57534a] dark:text-[#969084]">
              Local handoff — pay upon pickup or delivery inspection.
            </p>
            <button
              type="button"
              onClick={onCompleteOrder}
              className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#141414] px-5 text-sm font-semibold text-[#ece7dd] transition-colors hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad] cursor-pointer"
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
  onAddToCart: (product: ProductListing, mode: "rent" | "buy") => void;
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
    onAddToCart(product, mode);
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
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-transparent bg-[#f7f5f0] shadow-2xl dark:border-white/10 dark:bg-[#141311]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e2ddd2] px-6 py-4 dark:border-white/10">
          <div>
            <h2 className="text-lg font-bold text-[#141414] dark:text-[#f7f5f0]">Your Wishlist</h2>
            <p className="text-xs text-[#57534a] dark:text-[#a7a195]">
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
                className="inline-flex h-9 items-center rounded-lg px-2.5 text-xs font-medium text-[#57534a] transition-colors hover:bg-[#ece7dd] hover:text-[#141414] dark:text-[#a7a195] dark:hover:bg-white/10 dark:hover:text-[#f7f5f0] cursor-pointer"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close wishlist"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#141414] hover:bg-[#ece7dd] dark:text-[#ece7dd] dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {items.length > 0 && (
          <div className="border-b border-[#e2ddd2] px-6 py-3 dark:border-white/10">
            <div
              role="group"
              aria-label="Filter saved items"
              className="inline-flex w-full items-center gap-1 rounded-lg border border-[#ded8cc] bg-[#ece7dd] p-1 dark:border-white/12 dark:bg-[#1a1917]"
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
                  className={`flex-1 h-8 rounded-md px-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    filter === tab.id
                      ? "bg-[#141414] text-[#ece7dd] dark:bg-[#ece7dd] dark:text-[#141414]"
                      : "text-[#57534a] hover:text-[#141414] dark:text-[#a7a195] dark:hover:text-[#f7f5f0]"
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
            <div className="py-12 text-center" data-testid="wishlist-empty-state">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#d6cfc0] bg-[#ece7dd] text-[#57534a] dark:border-white/15 dark:bg-[#1a1917] dark:text-[#a7a195]">
                <Bookmark className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 text-base font-semibold text-[#141414] dark:text-[#f7f5f0]">
                Your wishlist is empty.
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#57534a] dark:text-[#b4aea2]">
                Bookmark tools, gear, houses, rooms, or land parcels as you browse to keep track of them here.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate("#rent-or-buy");
                  }}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-[#141414] px-4 text-xs font-semibold text-[#ece7dd] transition-colors hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad] cursor-pointer"
                >
                  Browse Products
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate("#properties");
                  }}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-[#d6cfc0] bg-white px-4 text-xs font-semibold text-[#141414] transition-colors hover:border-[#141414] dark:border-white/15 dark:bg-[#1a1917] dark:text-[#ece7dd] dark:hover:border-white/40 cursor-pointer"
                >
                  Explore Properties
                </button>
              </div>
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-[#141414] dark:text-[#f7f5f0]">
                No saved {filter === "product" ? "products" : "properties"} yet.
              </p>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-[#d6cfc0] bg-white px-4 text-xs font-semibold text-[#141414] hover:border-[#141414] dark:border-white/15 dark:bg-[#1a1917] dark:text-[#ece7dd] dark:hover:border-white/40 cursor-pointer"
              >
                Show All Saved
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#e2ddd2] dark:divide-white/10" data-testid="wishlist-items-list">
              {visibleItems.map((item) => (
                <li key={item.key} className="py-4" data-testid={`wishlist-row-${item.id}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#1f5c45] dark:text-[#8ec4ad]">{item.metaLabel}</p>
                      <h3 className="mt-0.5 text-sm font-semibold text-[#141414] dark:text-[#f7f5f0]">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onJumpToItem(item.id, item.sectionHref);
                          }}
                          className="text-left transition-colors hover:text-[#1f5c45] dark:hover:text-[#8ec4ad] cursor-pointer"
                        >
                          {item.title}
                        </button>
                      </h3>
                      <p className="mt-1 font-mono text-xs tabular-nums text-[#57534a] dark:text-[#a7a195]">
                        {item.priceLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.kind, item.id)}
                      aria-label={`Remove ${item.title} from wishlist`}
                      data-testid={`wishlist-remove-${item.id}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#6e6a61] hover:bg-[#ece7dd] hover:text-[#141414] dark:text-[#969084] dark:hover:bg-white/10 dark:hover:text-[#f7f5f0] cursor-pointer"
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
                          className="inline-flex h-8 items-center justify-center rounded-lg bg-[#141414] px-3 text-xs font-semibold text-[#ece7dd] transition-colors hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad] cursor-pointer"
                        >
                          {justAddedKey === `${item.id}-rent` ? "Added to Cart" : "Rent"}
                        </button>
                      )}
                      {item.product.buyPrice !== undefined && (
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(item.product, "buy")}
                          data-testid={`wishlist-buy-${item.id}`}
                          className={`inline-flex h-8 items-center justify-center rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                            item.product.rentPricePerDay !== undefined
                              ? "border border-[#d6cfc0] bg-white text-[#141414] hover:border-[#141414] dark:border-white/15 dark:bg-[#1a1917] dark:text-[#ece7dd] dark:hover:border-white/40"
                              : "bg-[#141414] text-[#ece7dd] hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad]"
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
                        className="ml-auto inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#57534a] transition-colors hover:text-[#141414] dark:text-[#a7a195] dark:hover:text-[#f7f5f0] cursor-pointer"
                      >
                        <span>View</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-[#57534a] dark:text-[#a7a195]">
                        {item.property.areaLabel} · {item.property.availability}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToItem(item.id, item.sectionHref);
                        }}
                        data-testid={`wishlist-inspect-${item.id}`}
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#d6cfc0] bg-white px-3 text-xs font-semibold text-[#141414] transition-colors hover:border-[#141414] dark:border-white/15 dark:bg-[#1a1917] dark:text-[#ece7dd] dark:hover:border-white/40 cursor-pointer"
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
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-16 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#e2ddd2] bg-[#f7f5f0] shadow-2xl dark:border-white/15 dark:bg-[#151412]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#e2ddd2] bg-white px-4 py-3.5 dark:border-white/10 dark:bg-[#1b1a17]">
          <Search className="h-5 w-5 text-[#57534a] dark:text-[#a7a195]" aria-hidden="true" />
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
            className="h-10 flex-1 bg-transparent text-sm text-[#141414] placeholder:text-[#7c776d] focus:outline-none dark:text-[#f7f5f0] dark:placeholder:text-[#7f7a70]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#57534a] hover:bg-[#ece7dd] hover:text-[#141414] dark:text-[#a7a195] dark:hover:bg-white/10 dark:hover:text-[#f7f5f0] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {!query.trim() ? (
            <div className="px-2 py-4">
              <p className="text-xs font-medium text-[#57534a] dark:text-[#969084]">Quick searches</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Camera", "Drill", "Van", "House", "Room", "Land"].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="h-9 rounded-lg border border-[#d6cfc0] bg-white px-3.5 text-xs font-medium text-[#141414] hover:border-[#141414] dark:border-white/15 dark:bg-[#1b1a17] dark:text-[#ece7dd] dark:hover:border-[#ece7dd] cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#57534a] dark:text-[#b4aea2]">
              No matches found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <ul className="divide-y divide-[#e2ddd2] dark:divide-white/10">
              {results.map((res) => (
                <li key={`${res.sectionHref}-${res.id}`}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectResult(res);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-4 rounded-lg px-3 py-3 text-left transition-colors hover:bg-[#ece7dd] dark:hover:bg-white/10 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#1f5c45] dark:text-[#8ec4ad]">{res.sectionLabel}</p>
                      <p className="truncate text-sm font-semibold text-[#141414] dark:text-[#f7f5f0]">{res.title}</p>
                      <p className="truncate text-xs text-[#57534a] dark:text-[#a7a195]">{res.subtitle}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#57534a] dark:text-[#969084]" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
