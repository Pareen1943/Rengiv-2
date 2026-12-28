import * as React from "react";
import { ArrowUpRight, Bookmark, Search, X } from "lucide-react";
import {
  filterProducts,
  type ProductCategory,
  type ProductListing,
} from "../utils/marketplaceLogic";
import { RevealBlock, SectionAmbient, SectionEyebrow, SpotlightCard } from "./RaycastPrimitives";

import cameraImg from "../assets/images/rengiv_product_camera_1798121508494.jpg";
import toolsImg from "../assets/images/rengiv_product_tools_1798121037116.jpg";
import ebikeImg from "../assets/images/rengiv_product_ebike_1798121507772.jpg";
import audioImg from "../assets/images/rengiv_product_audio_1798120998661.jpg";
import tentImg from "../assets/images/rengiv_product_tent_1798120999294.jpg";
import espressoImg from "../assets/images/rengiv_product_espresso_1798120998308.jpg";

const PRODUCT_MEDIA: Record<string, string> = {
  "prod-camera": cameraImg,
  "prod-tools": toolsImg,
  "prod-ebike": ebikeImg,
  "prod-audio": audioImg,
  "prod-tent": tentImg,
  "prod-espresso": espressoImg,
};

interface RentBuySectionProps {
  products: ProductListing[];
  onAddToCart: (product: ProductListing, mode: "rent" | "buy") => boolean | void;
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
      className="flex h-full w-full flex-col items-center justify-center bg-[#eae6dc] p-6 text-[#141413] dark:bg-[#121216] dark:text-[#ece7dd]"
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
              className="fill-[#f6f4ef] stroke-[#141413] dark:fill-[#191920] dark:stroke-[#ece7dd]"
            />
            <circle cx="71" cy="52" r="14" strokeWidth="2" className="stroke-[#141413] dark:stroke-[#ece7dd]" />
            <circle cx="71" cy="52" r="4" className="fill-[#1f5c45] dark:fill-[#f2be72]" />
            <circle cx="71" cy="88" r="18" strokeWidth="2" className="stroke-[#141413] dark:stroke-[#ece7dd]" />
            <circle cx="71" cy="88" r="6" strokeWidth="1.5" className="stroke-[#141413] dark:stroke-[#ece7dd]" />
            <rect
              x="122"
              y="22"
              width="54"
              height="92"
              rx="6"
              strokeWidth="2.2"
              className="fill-[#f6f4ef] stroke-[#141413] dark:fill-[#191920] dark:stroke-[#ece7dd]"
            />
            <circle cx="149" cy="52" r="14" strokeWidth="2" className="stroke-[#141413] dark:stroke-[#ece7dd]" />
            <circle cx="149" cy="52" r="4" className="fill-[#1f5c45] dark:fill-[#f2be72]" />
            <circle cx="149" cy="88" r="18" strokeWidth="2" className="stroke-[#141413] dark:stroke-[#ece7dd]" />
            <circle cx="149" cy="88" r="6" strokeWidth="1.5" className="stroke-[#141413] dark:stroke-[#ece7dd]" />
          </>
        )}
        {category === "Outdoor" && (
          <>
            <path
              d="M26 112 L110 28 L194 112 Z"
              strokeWidth="2.2"
              className="fill-[#f6f4ef] stroke-[#141413] dark:fill-[#191920] dark:stroke-[#ece7dd]"
            />
            <path d="M110 28 L110 112" strokeWidth="1.8" className="stroke-[#141413] dark:stroke-[#ece7dd]" />
            <path
              d="M84 112 L110 64 L136 112"
              strokeWidth="2.2"
              className="fill-[#eae6dc] stroke-[#1f5c45] dark:fill-[#22222a] dark:stroke-[#f2be72]"
            />
            <line x1="14" y1="112" x2="206" y2="112" strokeWidth="1.8" className="stroke-[#141413] dark:stroke-[#ece7dd]" />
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
              className="fill-[#f6f4ef] stroke-[#141413] dark:fill-[#191920] dark:stroke-[#ece7dd]"
            />
            <path
              d="M84 52 H136 V74 C136 86 125 94 110 94 C95 94 84 86 84 74 V52 Z"
              strokeWidth="2"
              className="fill-[#eae6dc] stroke-[#141413] dark:fill-[#22222a] dark:stroke-[#ece7dd]"
            />
            <path
              d="M136 58 H148 C153 58 156 62 156 67 C156 72 153 76 148 76 H136"
              strokeWidth="2"
              className="stroke-[#141413] dark:stroke-[#ece7dd]"
            />
            <path
              d="M110 24 V42 M96 34 H124"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="stroke-[#1f5c45] dark:stroke-[#f2be72]"
            />
            <line x1="74" y1="104" x2="146" y2="104" strokeWidth="1.8" className="stroke-[#141413] dark:stroke-[#ece7dd]" />
          </>
        )}
      </svg>
      <span className="mt-2 text-xs font-medium text-[#5a564e] dark:text-[#9c968b]">{category} · Local Reuse</span>
    </div>
  );
}

function ProductImageFrame({ product }: { product: ProductListing }) {
  const [failed, setFailed] = React.useState(false);
  const src = PRODUCT_MEDIA[product.id] ?? product.image;

  if (!src || failed) {
    return <ProductIllustration category={product.category} title={product.title} />;
  }

  return (
    <img
      src={src}
      alt={product.title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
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

  const showFeaturedLayout = mode === "all" && category === "All" && !query.trim() && filtered.length >= 4;

  const triggerAdd = (product: ProductListing, actionMode: "rent" | "buy") => {
    const executed = onAddToCart(product, actionMode);
    if (executed === false) return;
    const key = `${product.id}-${actionMode}`;
    setJustAdded(key);
    window.setTimeout(() => {
      setJustAdded((curr) => (curr === key ? null : curr));
    }, 1500);
  };

  React.useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <section
      id="rent-or-buy"
      className="relative scroll-mt-16 overflow-hidden border-b border-[#e2ddd2] bg-[#f6f4ef] py-22 text-[#141413] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#070709] dark:text-[#f3f0e8] lg:py-28"
    >
      <SectionAmbient tone="sage" align="left" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <SectionEyebrow index="01" label="Rent or Buy" accent="sage" />
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#141413] dark:text-[#faf7f0] sm:text-5xl sm:leading-[1.06]">
              Find the things you need, without owning everything.
            </h2>
            <p className="mt-3.5 text-base leading-relaxed text-[#5a564e] dark:text-[#b2ada2]">
              Borrow tools, cameras, bikes, and gear from neighbors for a day, or buy cared-for items outright.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter by rent or buy"
              className="inline-flex items-center gap-1 rounded-full border border-[#141413]/12 bg-[#eae6dc] p-1 dark:border-white/[0.1] dark:bg-white/[0.04]"
            >
              {(["all", "rent", "buy"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  aria-pressed={mode === m}
                  className={`h-9 rounded-full px-4 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === m
                      ? "rg-liquid-glass-solid bg-[#141413] text-[#f6f4ef] dark:bg-[#f5efe4] dark:text-[#0d0d10]"
                      : "rg-liquid-glass bg-white/40 text-[#5a564e] hover:text-[#141413] dark:bg-white/[0.03] dark:text-[#b2ada2] dark:hover:text-[#faf7f0]"
                  }`}
                >
                  {m === "all" ? "All Items" : m === "rent" ? "Rent" : "Buy"}
                </button>
              ))}
            </div>
          </div>
        </RevealBlock>

        {/* Category filter bar & search */}
        <div className="mt-9 flex flex-col gap-4 border-y border-[#e2ddd2] py-4 dark:border-white/[0.08] md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
                className={`h-9 rounded-full px-3.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? "rg-liquid-glass-solid bg-[#1f5c45] text-[#f6f4ef] dark:bg-[#8ec4ad] dark:text-[#0b0d0c]"
                    : "rg-liquid-glass bg-white/45 text-[#5a564e] hover:bg-white/80 hover:text-[#141413] dark:bg-white/[0.04] dark:text-[#b2ada2] dark:hover:bg-white/[0.1] dark:hover:text-[#faf7f0]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-76">
            <label htmlFor="rent-buy-search" className="sr-only">
              Search local products
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b665d] dark:text-[#8f897e]"
              aria-hidden="true"
            />
            <input
              id="rent-buy-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cameras, drills, bikes..."
              className="rg-input h-10 w-full rounded-full pl-10 pr-4 text-sm placeholder:text-[#7c776d] dark:placeholder:text-[#7f7a70]"
            />
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="rg-card-elevated mt-10 rounded-2xl px-6 py-16 text-center">
            <p className="text-base font-semibold text-[#141413] dark:text-[#faf7f0]">
              No local listings match those filters.
            </p>
            <p className="mt-1.5 text-sm text-[#5a564e] dark:text-[#a8a296]">
              Try resetting your filters or list the item yourself in the Sell section below.
            </p>
            <button
              type="button"
              onClick={() => {
                setMode("all");
                setCategory("All");
                setQuery("");
              }}
              className="rg-liquid-glass-solid mt-6 inline-flex h-10 items-center rounded-full bg-[#141413] px-5 text-xs font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            data-testid="product-grid"
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((product, index) => {
              const isHighlighted = highlightedId === product.id;
              const isSaved = wishlistedIds.has(product.id);
              const isFeatured = showFeaturedLayout && index === 0;

              return (
                <RevealBlock
                  key={product.id}
                  delay={Math.min(index * 0.045, 0.22)}
                  className={isFeatured ? "sm:col-span-2 lg:col-span-2" : ""}
                >
                  <SpotlightCard
                    accent={isFeatured ? "amber" : "sage"}
                    className={`group flex h-full flex-col hover:-translate-y-0.5 ${
                      isHighlighted
                        ? "ring-2 ring-[#1f5c45]/60 dark:ring-[#f2be72]/70"
                        : ""
                    }`}
                  >
                    <article className={`flex h-full flex-col ${isFeatured ? "md:flex-row" : ""}`}>
                      <div
                        className={`relative overflow-hidden bg-[#eae6dc] dark:bg-[#121216] ${
                          isFeatured
                            ? "aspect-[4/3] md:aspect-auto md:min-h-[280px] md:w-[54%] md:shrink-0"
                            : "aspect-[4/3] w-full"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelected(product)}
                          aria-label={`Inspect ${product.title}`}
                          className="h-full w-full text-left cursor-pointer"
                        >
                          <ProductImageFrame product={product} />
                        </button>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent"
                        />
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          aria-pressed={isSaved}
                          aria-label={
                            isSaved
                              ? `Remove ${product.title} from wishlist`
                              : `Bookmark ${product.title}`
                          }
                          data-testid={`bookmark-product-${product.id}`}
                          className={`absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer ${
                            isSaved
                              ? "rg-liquid-glass-solid border-[#1f5c45] bg-[#1f5c45] text-[#f6f4ef] hover:bg-[#184836] dark:border-[#f2be72] dark:bg-[#f2be72] dark:text-[#0d0d10] dark:hover:bg-[#f8cf92]"
                              : "rg-liquid-glass border-[#141413]/15 bg-[#f6f4ef]/82 text-[#141413] hover:bg-[#f6f4ef] dark:border-white/22 dark:bg-[#0d0d10]/68 dark:text-[#f5f1e8] dark:hover:border-white/40 dark:hover:bg-[#0d0d10]/90"
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} aria-hidden="true" />
                        </button>
                      </div>

                      <div className={`flex flex-1 flex-col ${isFeatured ? "p-6 sm:p-7" : "p-5"}`}>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6b665d] dark:text-[#969084]">
                          <span>{product.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{product.neighborhood}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{product.distanceKm.toFixed(1)} km</span>
                        </div>

                        <h3
                          className={`mt-2.5 font-semibold leading-snug text-[#141413] dark:text-[#faf7f0] ${
                            isFeatured ? "text-xl sm:text-2xl tracking-tight" : "text-lg"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelected(product)}
                            className="text-left transition-colors hover:text-[#1f5c45] dark:hover:text-[#f2be72] cursor-pointer"
                          >
                            {product.title}
                          </button>
                        </h3>

                        <p
                          className={`mt-2.5 text-sm leading-relaxed text-[#5a564e] dark:text-[#a8a296] ${
                            isFeatured ? "line-clamp-4" : "line-clamp-2"
                          }`}
                        >
                          {product.description}
                        </p>

                        <div className="mt-auto pt-5">
                          <div className="flex items-baseline justify-between gap-2 border-t border-[#141413]/10 pt-4 text-sm dark:border-white/[0.08]">
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono tabular-nums">
                              {product.rentPricePerDay !== undefined && (
                                <span className="font-semibold text-[#141413] dark:text-[#f5c77e]">
                                  ${product.rentPricePerDay}
                                  <span className="font-sans text-xs font-normal text-[#6b665d] dark:text-[#969084]">
                                    {" "}
                                    / day
                                  </span>
                                </span>
                              )}
                              {product.buyPrice !== undefined && (
                                <span className="text-xs font-medium text-[#5a564e] dark:text-[#b4aea2]">
                                  ${product.buyPrice.toLocaleString()} buy
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-[#6b665d] dark:text-[#969084]">
                              {product.condition}
                            </span>
                          </div>

                          <div className="mt-4 flex items-center gap-2">
                            {product.rentPricePerDay !== undefined && (
                              <button
                                type="button"
                                onClick={() => triggerAdd(product, "rent")}
                                aria-label={`Rent ${product.title}`}
                                className="rg-liquid-glass-solid inline-flex h-10 flex-1 items-center justify-center rounded-full bg-[#141413] px-4 text-xs font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white whitespace-nowrap cursor-pointer"
                              >
                                {justAdded === `${product.id}-rent` ? "Added to Cart" : "Rent Item"}
                              </button>
                            )}
                            {product.buyPrice !== undefined && (
                              <button
                                type="button"
                                onClick={() => triggerAdd(product, "buy")}
                                aria-label={`Buy ${product.title}`}
                                className={`inline-flex h-10 flex-1 items-center justify-center rounded-full px-4 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                                  product.rentPricePerDay !== undefined
                                    ? "rg-liquid-glass border border-[#141413]/16 bg-white/60 text-[#141413] hover:bg-white dark:border-white/[0.14] dark:bg-white/[0.05] dark:text-[#f3f0e8] dark:hover:border-white/35 dark:hover:bg-white/[0.12]"
                                    : "rg-liquid-glass-solid bg-[#141413] text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white"
                                }`}
                              >
                                {justAdded === `${product.id}-buy` ? "Added to Cart" : "Buy Outright"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  </SpotlightCard>
                </RevealBlock>
              );
            })}
          </div>
        )}
      </div>

      {/* Frosted-glass Product Detail Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          onClick={() => setSelected(null)}
        >
          <div
            className="rg-surface-glass w-full max-w-2xl overflow-hidden rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-[#eae6dc] dark:bg-[#111115]">
              <ProductImageFrame product={selected} />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close product details"
                className="rg-liquid-glass-dark absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/55 text-[#f5f1e8] hover:bg-black/80 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5a564e] dark:text-[#a8a296]">
                <span>{selected.category}</span>
                <span aria-hidden="true">·</span>
                <span>{selected.condition}</span>
                <span aria-hidden="true">·</span>
                <span>Hosted by {selected.ownerName}</span>
                <span aria-hidden="true">·</span>
                <span>{selected.neighborhood}</span>
              </div>
              <h3 className="mt-2 text-2xl font-bold text-[#141413] dark:text-[#faf7f0]">
                {selected.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#454139] dark:text-[#b4aea2]">
                {selected.description}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#141413]/10 pt-5 dark:border-white/[0.08]">
                <div className="flex items-baseline gap-4 font-mono tabular-nums">
                  {selected.rentPricePerDay !== undefined && (
                    <span className="text-lg font-semibold text-[#141413] dark:text-[#f5c77e]">
                      ${selected.rentPricePerDay}
                      <span className="font-sans text-xs font-normal text-[#5a564e] dark:text-[#969084]">
                        {" "}
                        / day
                      </span>
                    </span>
                  )}
                  {selected.buyPrice !== undefined && (
                    <span className="text-sm font-medium text-[#5a564e] dark:text-[#b4aea2]">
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
                    className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold cursor-pointer ${
                      wishlistedIds.has(selected.id)
                        ? "rg-liquid-glass-solid border-[#1f5c45] bg-[#1f5c45] text-[#f6f4ef] hover:bg-[#184836] dark:border-[#f2be72] dark:bg-[#f2be72] dark:text-[#0d0d10]"
                        : "rg-liquid-glass border-[#141413]/16 bg-white/70 text-[#141413] hover:bg-white dark:border-white/14 dark:bg-white/[0.05] dark:text-[#f3f0e8] dark:hover:border-white/35"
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
                      className="rg-liquid-glass-solid inline-flex h-10 items-center gap-1.5 rounded-full bg-[#141413] px-5 text-xs font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white cursor-pointer"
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
                      className="rg-liquid-glass inline-flex h-10 items-center gap-1.5 rounded-full border border-[#141413]/22 bg-white/60 px-5 text-xs font-semibold text-[#141413] hover:bg-[#141413] hover:text-[#f6f4ef] dark:border-white/22 dark:bg-white/[0.06] dark:text-[#f3f0e8] dark:hover:bg-[#f5efe4] dark:hover:text-[#0d0d10] cursor-pointer"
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
