import * as React from "react";
import { ArrowUpRight, Bookmark, Search, X } from "lucide-react";
import {
  filterProducts,
  type ProductCategory,
  type ProductListing,
} from "../utils/marketplaceLogic";

interface RentBuySectionProps {
  products: ProductListing[];
  onAddToCart: (product: ProductListing, mode: "rent" | "buy") => void;
  wishlistedIds: Set<string>;
  onToggleWishlist: (productId: string) => void;
  highlightedId?: string | null;
  mode?: "all" | "rent" | "buy";
  onModeChange?: (mode: "all" | "rent" | "buy") => void;
}

const CATEGORIES: Array<"All" | ProductCategory> = [
  "All",
  "Photography",
  "Tools",
  "Mobility",
  "Audio",
  "Outdoor",
  "Home",
];

function ProductIllustration({ category, title }: { category: ProductCategory; title: string }) {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center bg-[#ece7dd] p-6 text-[#141414] dark:bg-[#1d1c19] dark:text-[#ece7dd]"
      aria-label={title}
    >
      <svg viewBox="0 0 220 140" fill="none" className="h-28 w-44" aria-hidden="true">
        {category === "Audio" && (
          <>
            <rect
              x="44"
              y="22"
              width="54"
              height="92"
              rx="6"
              strokeWidth="2.2"
              className="fill-[#f7f5f0] stroke-[#141414] dark:fill-[#141311] dark:stroke-[#ece7dd]"
            />
            <circle cx="71" cy="52" r="14" strokeWidth="2" className="stroke-[#141414] dark:stroke-[#ece7dd]" />
            <circle cx="71" cy="52" r="4" className="fill-[#1f5c45] dark:fill-[#8ec4ad]" />
            <circle cx="71" cy="88" r="18" strokeWidth="2" className="stroke-[#141414] dark:stroke-[#ece7dd]" />
            <circle cx="71" cy="88" r="6" strokeWidth="1.5" className="stroke-[#141414] dark:stroke-[#ece7dd]" />
            <rect
              x="122"
              y="22"
              width="54"
              height="92"
              rx="6"
              strokeWidth="2.2"
              className="fill-[#f7f5f0] stroke-[#141414] dark:fill-[#141311] dark:stroke-[#ece7dd]"
            />
            <circle cx="149" cy="52" r="14" strokeWidth="2" className="stroke-[#141414] dark:stroke-[#ece7dd]" />
            <circle cx="149" cy="52" r="4" className="fill-[#1f5c45] dark:fill-[#8ec4ad]" />
            <circle cx="149" cy="88" r="18" strokeWidth="2" className="stroke-[#141414] dark:stroke-[#ece7dd]" />
            <circle cx="149" cy="88" r="6" strokeWidth="1.5" className="stroke-[#141414] dark:stroke-[#ece7dd]" />
          </>
        )}
        {category === "Outdoor" && (
          <>
            <path
              d="M26 112 L110 28 L194 112 Z"
              strokeWidth="2.2"
              className="fill-[#f7f5f0] stroke-[#141414] dark:fill-[#141311] dark:stroke-[#ece7dd]"
            />
            <path d="M110 28 L110 112" strokeWidth="1.8" className="stroke-[#141414] dark:stroke-[#ece7dd]" />
            <path
              d="M84 112 L110 64 L136 112"
              strokeWidth="2.2"
              className="fill-[#ece7dd] stroke-[#1f5c45] dark:fill-[#24221e] dark:stroke-[#8ec4ad]"
            />
            <line x1="14" y1="112" x2="206" y2="112" strokeWidth="1.8" className="stroke-[#141414] dark:stroke-[#ece7dd]" />
          </>
        )}
        {(category === "Home" || category === "Photography" || category === "Tools" || category === "Mobility") && (
          <>
            <rect
              x="64"
              y="24"
              width="92"
              height="90"
              rx="8"
              strokeWidth="2.2"
              className="fill-[#f7f5f0] stroke-[#141414] dark:fill-[#141311] dark:stroke-[#ece7dd]"
            />
            <path
              d="M84 52 H136 V74 C136 86 125 94 110 94 C95 94 84 86 84 74 V52 Z"
              strokeWidth="2"
              className="fill-[#ece7dd] stroke-[#141414] dark:fill-[#24221e] dark:stroke-[#ece7dd]"
            />
            <path
              d="M136 58 H148 C153 58 156 62 156 67 C156 72 153 76 148 76 H136"
              strokeWidth="2"
              className="stroke-[#141414] dark:stroke-[#ece7dd]"
            />
            <path
              d="M110 24 V42 M96 34 H124"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="stroke-[#1f5c45] dark:stroke-[#8ec4ad]"
            />
            <line x1="74" y1="104" x2="146" y2="104" strokeWidth="1.8" className="stroke-[#141414] dark:stroke-[#ece7dd]" />
          </>
        )}
      </svg>
      <span className="mt-2 text-xs font-medium text-[#57534a] dark:text-[#a7a195]">{category} · Local Reuse</span>
    </div>
  );
}

function ProductImageFrame({ product }: { product: ProductListing }) {
  const [failed, setFailed] = React.useState(false);

  if (!product.image || failed) {
    return <ProductIllustration category={product.category} title={product.title} />;
  }

  return (
    <img
      src={product.image}
      alt={product.title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export function RentBuySection({
  products,
  onAddToCart,
  wishlistedIds,
  onToggleWishlist,
  highlightedId,
  mode: controlledMode,
  onModeChange,
}: RentBuySectionProps) {
  const [internalMode, setInternalMode] = React.useState<"all" | "rent" | "buy">("all");
  const mode = controlledMode ?? internalMode;
  const setMode = React.useCallback(
    (next: "all" | "rent" | "buy") => {
      setInternalMode(next);
      onModeChange?.(next);
    },
    [onModeChange]
  );
  const [category, setCategory] = React.useState<"All" | ProductCategory>("All");
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<ProductListing | null>(null);
  const [justAdded, setJustAdded] = React.useState<string | null>(null);

  const filtered = React.useMemo(
    () => filterProducts(products, { mode, category, query }),
    [products, mode, category, query]
  );

  const triggerAdd = (product: ProductListing, actionMode: "rent" | "buy") => {
    onAddToCart(product, actionMode);
    const key = `${product.id}-${actionMode}`;
    setJustAdded(key);
    window.setTimeout(() => {
      setJustAdded((curr) => (curr === key ? null : curr));
    }, 1500);
  };

  return (
    <section
      id="rent-or-buy"
      className="border-b border-[#e2ddd2] bg-[#f7f5f0] py-20 transition-colors duration-300 dark:border-white/10 dark:bg-[#111110] lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#1f5c45] dark:text-[#8ec4ad]">01. Rent or Buy</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#141414] dark:text-[#f7f5f0] sm:text-4xl">
              Find the things you need, without having to own everything.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#57534a] dark:text-[#b4aea2]">
              Borrow tools, cameras, bikes, and gear from neighbors for a day, or buy cared-for items outright.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter by rent or buy"
              className="inline-flex items-center gap-1 rounded-lg border border-[#ded8cc] bg-[#ece7dd] p-1 dark:border-white/12 dark:bg-[#1a1917]"
            >
              {(["all", "rent", "buy"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  aria-pressed={mode === m}
                  className={`h-9 rounded-md px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === m
                      ? "bg-[#141414] text-[#ece7dd] dark:bg-[#ece7dd] dark:text-[#141414]"
                      : "text-[#57534a] hover:text-[#141414] dark:text-[#a7a195] dark:hover:text-[#f7f5f0]"
                  }`}
                >
                  {m === "all" ? "All Items" : m === "rent" ? "Rent" : "Buy"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category filter bar & search */}
        <div className="mt-8 flex flex-col gap-4 border-y border-[#e2ddd2] py-4 dark:border-white/10 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
                className={`h-9 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? "bg-[#1f5c45] text-[#f7f5f0] dark:bg-[#8ec4ad] dark:text-[#111110]"
                    : "text-[#57534a] hover:bg-[#ece7dd] hover:text-[#141414] dark:text-[#a7a195] dark:hover:bg-white/10 dark:hover:text-[#f7f5f0]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <label htmlFor="rent-buy-search" className="sr-only">
              Search local products
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6a61] dark:text-[#8f897e]"
              aria-hidden="true"
            />
            <input
              id="rent-buy-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cameras, drills, bikes..."
              className="h-10 w-full rounded-lg border border-[#d9d3c6] bg-white pl-9 pr-3 text-sm text-[#141414] placeholder:text-[#7c776d] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#181715] dark:text-[#f7f5f0] dark:placeholder:text-[#7f7a70] dark:focus:border-[#8ec4ad]"
            />
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[#e2ddd2] bg-white px-6 py-14 text-center dark:border-white/10 dark:bg-[#181715]">
            <p className="text-base font-semibold text-[#141414] dark:text-[#f7f5f0]">
              No local listings match those filters.
            </p>
            <p className="mt-1 text-sm text-[#57534a] dark:text-[#b4aea2]">
              Try resetting your filters or list the item yourself in the Sell section below.
            </p>
            <button
              type="button"
              onClick={() => {
                setMode("all");
                setCategory("All");
                setQuery("");
              }}
              className="mt-5 inline-flex h-10 items-center rounded-full bg-[#141414] px-5 text-xs font-semibold text-[#ece7dd] hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            data-testid="product-grid"
            className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((product) => {
              const isHighlighted = highlightedId === product.id;
              const isSaved = wishlistedIds.has(product.id);
              return (
                <article
                  key={product.id}
                  className={`group flex flex-col overflow-hidden rounded-xl border bg-white transition-all duration-200 hover:-translate-y-0.5 dark:bg-[#181715] ${
                    isHighlighted
                      ? "border-[#1f5c45] ring-2 ring-[#1f5c45]/25 dark:border-[#8ec4ad] dark:ring-[#8ec4ad]/25"
                      : "border-[#e2ddd2] dark:border-white/10"
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ece7dd] dark:bg-[#1d1c19]">
                    <button
                      type="button"
                      onClick={() => setSelected(product)}
                      aria-label={`Inspect ${product.title}`}
                      className="h-full w-full text-left cursor-pointer"
                    >
                      <ProductImageFrame product={product} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? `Remove ${product.title} from wishlist` : `Bookmark ${product.title}`}
                      data-testid={`bookmark-product-${product.id}`}
                      className={`absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-xs transition-colors cursor-pointer ${
                        isSaved
                          ? "border-[#1f5c45] bg-[#1f5c45] text-[#f7f5f0] hover:bg-[#184836] dark:border-[#8ec4ad] dark:bg-[#8ec4ad] dark:text-[#111110] dark:hover:bg-[#a6d4c0]"
                          : "border-[#141414]/15 bg-[#f7f5f0]/90 text-[#141414] hover:border-[#141414] hover:bg-[#f7f5f0] dark:border-white/20 dark:bg-[#141311]/85 dark:text-[#f7f5f0] dark:hover:border-white/45 dark:hover:bg-[#141311]"
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs text-[#6e6a61] dark:text-[#969084]">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.neighborhood}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{product.distanceKm.toFixed(1)} km</span>
                    </div>

                    <h3 className="mt-2 text-lg font-semibold leading-snug text-[#141414] dark:text-[#f7f5f0]">
                      <button
                        type="button"
                        onClick={() => setSelected(product)}
                        className="text-left hover:text-[#1f5c45] dark:hover:text-[#8ec4ad] transition-colors cursor-pointer"
                      >
                        {product.title}
                      </button>
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#57534a] dark:text-[#b4aea2]">
                      {product.description}
                    </p>

                    <div className="mt-auto pt-5">
                      <div className="flex items-baseline justify-between border-t border-[#ece7dd] pt-4 text-sm dark:border-white/10">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono tabular-nums">
                          {product.rentPricePerDay !== undefined && (
                            <span className="font-semibold text-[#141414] dark:text-[#f7f5f0]">
                              ${product.rentPricePerDay}
                              <span className="font-sans text-xs font-normal text-[#6e6a61] dark:text-[#969084]">
                                {" "}
                                / day
                              </span>
                            </span>
                          )}
                          {product.buyPrice !== undefined && (
                            <span className="text-xs font-medium text-[#57534a] dark:text-[#b4aea2]">
                              ${product.buyPrice.toLocaleString()} buy
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-[#6e6a61] dark:text-[#969084]">{product.condition}</span>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        {product.rentPricePerDay !== undefined && (
                          <button
                            type="button"
                            onClick={() => triggerAdd(product, "rent")}
                            aria-label={`Rent ${product.title}`}
                            className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-[#141414] px-4 text-xs font-semibold text-[#ece7dd] transition-colors hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad] whitespace-nowrap cursor-pointer"
                          >
                            {justAdded === `${product.id}-rent` ? "Added to Cart" : "Rent Item"}
                          </button>
                        )}
                        {product.buyPrice !== undefined && (
                          <button
                            type="button"
                            onClick={() => triggerAdd(product, "buy")}
                            aria-label={`Buy ${product.title}`}
                            className={`inline-flex h-10 flex-1 items-center justify-center rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              product.rentPricePerDay !== undefined
                                ? "border border-[#d9d3c6] bg-[#f7f5f0] text-[#141414] hover:border-[#141414] dark:border-white/15 dark:bg-[#121110] dark:text-[#ece7dd] dark:hover:border-[#ece7dd]"
                                : "bg-[#141414] text-[#ece7dd] hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad]"
                            }`}
                          >
                            {justAdded === `${product.id}-buy` ? "Added to Cart" : "Buy Outright"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#e2ddd2] bg-[#f7f5f0] dark:border-white/15 dark:bg-[#181715]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-[#ece7dd] dark:bg-[#1d1c19]">
              <ProductImageFrame product={selected} />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close product details"
                className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#141414]/85 text-[#ece7dd] hover:bg-[#141414] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534a] dark:text-[#969084]">
                <span>{selected.category}</span>
                <span aria-hidden="true">·</span>
                <span>{selected.condition}</span>
                <span aria-hidden="true">·</span>
                <span>Hosted by {selected.ownerName}</span>
                <span aria-hidden="true">·</span>
                <span>{selected.neighborhood}</span>
              </div>
              <h3 className="mt-2 text-2xl font-bold text-[#141414] dark:text-[#f7f5f0]">{selected.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#454139] dark:text-[#b4aea2]">{selected.description}</p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#e2ddd2] pt-5 dark:border-white/10">
                <div className="flex items-baseline gap-4 font-mono tabular-nums">
                  {selected.rentPricePerDay !== undefined && (
                    <span className="text-lg font-semibold text-[#141414] dark:text-[#f7f5f0]">
                      ${selected.rentPricePerDay}
                      <span className="font-sans text-xs font-normal text-[#57534a] dark:text-[#969084]"> / day</span>
                    </span>
                  )}
                  {selected.buyPrice !== undefined && (
                    <span className="text-sm font-medium text-[#57534a] dark:text-[#b4aea2]">
                      ${selected.buyPrice.toLocaleString()} to buy
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(selected.id)}
                    aria-pressed={wishlistedIds.has(selected.id)}
                    aria-label={
                      wishlistedIds.has(selected.id)
                        ? `Remove ${selected.title} from wishlist`
                        : `Bookmark ${selected.title}`
                    }
                    data-testid={`modal-bookmark-product-${selected.id}`}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-4 text-xs font-semibold transition-colors cursor-pointer ${
                      wishlistedIds.has(selected.id)
                        ? "border-[#1f5c45] bg-[#1f5c45] text-[#f7f5f0] hover:bg-[#184836] dark:border-[#8ec4ad] dark:bg-[#8ec4ad] dark:text-[#111110] dark:hover:bg-[#a6d4c0]"
                        : "border-[#d6cfc0] bg-white text-[#141414] hover:border-[#141414] dark:border-white/15 dark:bg-[#121110] dark:text-[#ece7dd] dark:hover:border-white/40"
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${wishlistedIds.has(selected.id) ? "fill-current" : ""}`}
                      aria-hidden="true"
                    />
                    <span>{wishlistedIds.has(selected.id) ? "Saved" : "Save"}</span>
                  </button>
                  {selected.rentPricePerDay !== undefined && (
                    <button
                      type="button"
                      onClick={() => {
                        triggerAdd(selected, "rent");
                        setSelected(null);
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#141414] px-5 text-xs font-semibold text-[#ece7dd] hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad] cursor-pointer"
                    >
                      <span>Rent Now</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  {selected.buyPrice !== undefined && (
                    <button
                      type="button"
                      onClick={() => {
                        triggerAdd(selected, "buy");
                        setSelected(null);
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#141414] px-5 text-xs font-semibold text-[#141414] hover:bg-[#141414] hover:text-[#ece7dd] dark:border-white/25 dark:text-[#ece7dd] dark:hover:bg-[#ece7dd] dark:hover:text-[#141414] cursor-pointer"
                    >
                      <span>Buy Now</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
