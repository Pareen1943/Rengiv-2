import * as React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Home,
  MapPin,
  Search,
  ShoppingBag,
  Tag,
  Truck,
} from "lucide-react";
import type {
  ProductListing,
  PropertyListing,
  TransportProvider,
} from "../utils/marketplaceLogic";
import type { WishlistItemKind } from "../utils/wishlistLogic";

import cameraImg from "../assets/images/rengiv_product_camera_1798121508494.jpg";
import toolsImg from "../assets/images/rengiv_product_tools_1798121037116.jpg";
import ebikeImg from "../assets/images/rengiv_product_ebike_1798121507772.jpg";
import audioImg from "../assets/images/rengiv_product_audio_1798120998661.jpg";
import tentImg from "../assets/images/rengiv_product_tent_1798120999294.jpg";
import espressoImg from "../assets/images/rengiv_product_espresso_1798120998308.jpg";
import houseImg from "../assets/images/rengiv_property_house_1798120997510.jpg";
import roomImg from "../assets/images/rengiv_property_room_1798120996136.jpg";
import townhouseImg from "../assets/images/rengiv_property_townhouse_1798121044393.jpg";
import vanImg from "../assets/images/rengiv_transport_van_1798120996885.jpg";
import sellPreviewImg from "../assets/images/preview_sell_turntable_1796659496041.jpg";

type PreviewTab = "rent" | "buy" | "properties" | "sell";

const PRODUCT_MEDIA: Record<string, string> = {
  "prod-camera": cameraImg,
  "prod-tools": toolsImg,
  "prod-ebike": ebikeImg,
  "prod-audio": audioImg,
  "prod-tent": tentImg,
  "prod-espresso": espressoImg,
};

const PROPERTY_MEDIA: Record<string, string> = {
  "prop-house-1": houseImg,
  "prop-room-1": roomImg,
  "prop-house-2": townhouseImg,
};

const PREVIEW_TABS: Array<{
  id: PreviewTab;
  label: string;
  href: string;
  ctaLabel: string;
}> = [
  { id: "rent", label: "Rent", href: "#rent-or-buy", ctaLabel: "Browse all rentals" },
  { id: "buy", label: "Buy", href: "#rent-or-buy", ctaLabel: "Explore items to buy" },
  { id: "properties", label: "Properties", href: "#properties", ctaLabel: "See all properties" },
  { id: "sell", label: "Sell", href: "#sell", ctaLabel: "List an item" },
];

export interface MarketplaceScrollPreviewProps {
  products: ProductListing[];
  properties: PropertyListing[];
  providers: TransportProvider[];
  cartCount: number;
  wishlistCount: number;
  wishlistedProductIds: Set<string>;
  wishlistedPropertyIds: Set<string>;
  onAddToCart: (product: ProductListing, mode: "rent" | "buy") => boolean | void;
  onToggleWishlist: (kind: WishlistItemKind, id: string) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onJumpToItem: (id: string, sectionHref: string) => void;
  onSelectCatalogMode: (mode: "all" | "rent" | "buy") => void;
  onNavigate: (href: string) => void;
}

export function MarketplaceScrollPreview({
  products,
  properties,
  providers,
  cartCount,
  wishlistCount,
  wishlistedProductIds,
  wishlistedPropertyIds,
  onAddToCart,
  onToggleWishlist,
  onOpenCart,
  onOpenSearch,
  onJumpToItem,
  onSelectCatalogMode,
  onNavigate,
}: MarketplaceScrollPreviewProps) {
  const [activeTab, setActiveTab] = React.useState<PreviewTab>("rent");

  const visibleProducts = React.useMemo(() => {
    if (activeTab === "rent") {
      return products
        .filter((p) => p.mode === "rent" || p.mode === "both")
        .slice(0, 3);
    }
    if (activeTab === "buy") {
      return products
        .filter((p) => p.mode === "buy" || p.mode === "both")
        .slice(0, 3);
    }
    return [];
  }, [activeTab, products]);

  const visibleProperties = React.useMemo(
    () => properties.filter((p) => PROPERTY_MEDIA[p.id]).slice(0, 3),
    [properties]
  );

  const activeTabMeta = PREVIEW_TABS.find((t) => t.id === activeTab) ?? PREVIEW_TABS[0];

  const handleOpenSection = () => {
    if (activeTab === "rent") onSelectCatalogMode("rent");
    if (activeTab === "buy") onSelectCatalogMode("buy");
    onNavigate(activeTabMeta.href);
  };

  return (
    <div
      data-testid="marketplace-scroll-preview"
      className="flex h-full w-full flex-col bg-[#f8f6fb] text-[#141413] dark:bg-[#0b0911] dark:text-[#f5f3f9]"
    >
      {/* Slim App Chrome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141413]/10 bg-white/80 px-4 py-3 backdrop-blur-md sm:px-6 dark:border-white/[0.08] dark:bg-[#100d17]/92">
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#141413]/15 dark:bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#141413]/15 dark:bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#141413]/15 dark:bg-white/15" />
          </div>
          <span className="text-[13px] font-extrabold tracking-[0.2em] text-[#141413] uppercase dark:text-white">
            RENGIV<span className="text-purple-600 dark:text-purple-400">.</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenSearch}
          data-testid="preview-search-trigger"
          className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-[#141413]/12 bg-[#f3f0f7] px-3.5 text-left text-[12.5px] text-[#5e5868] transition-colors hover:border-purple-500/45 sm:max-w-sm dark:border-white/12 dark:bg-white/[0.05] dark:text-white/55 dark:hover:border-purple-400/50 dark:hover:text-white/80 cursor-pointer"
        >
          <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Search gear, vans, or spaces…</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate("#transport")}
            className="hidden h-9 items-center gap-1.5 rounded-full border border-[#141413]/10 px-3 text-[12px] font-medium text-[#3e3846] transition-colors hover:border-purple-500/40 hover:text-purple-700 md:inline-flex dark:border-white/10 dark:text-white/75 dark:hover:border-purple-400/40 dark:hover:text-purple-200 cursor-pointer"
          >
            <Truck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Transport</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            data-testid="preview-cart-button"
            aria-label={`Open bag (${cartCount} items)`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#141413] px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-purple-700 dark:bg-white dark:text-[#0b0911] dark:hover:bg-purple-100 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bag</span>
            <span className="tabular-nums opacity-80">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Category Tab Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141413]/8 px-4 py-2.5 sm:px-6 dark:border-white/[0.06]">
        <div
          role="tablist"
          aria-label="Marketplace preview categories"
          className="flex items-center gap-1"
        >
          {PREVIEW_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`preview-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? "bg-purple-600 text-white dark:bg-purple-500/25 dark:text-purple-100 dark:ring-1 dark:ring-purple-400/50"
                    : "text-[#585164] hover:bg-[#141413]/[0.06] hover:text-[#141413] dark:text-white/60 dark:hover:bg-white/[0.06] dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-[#6d6678] sm:block dark:text-white/45">
          {products.length} listings · {properties.length} properties · {providers.length} drivers
          {wishlistCount > 0 ? ` · ${wishlistCount} saved` : ""}
        </p>
      </div>

      {/* Live Marketplace Content Area */}
      <div className="flex-1 p-4 sm:p-6">
        {(activeTab === "rent" || activeTab === "buy") && (
          <div
            data-testid={`preview-panel-${activeTab}`}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visibleProducts.map((item) => {
              const imgSrc = PRODUCT_MEDIA[item.id];
              const isSaved = wishlistedProductIds.has(item.id);
              const priceLabel =
                activeTab === "rent"
                  ? `$${item.rentPricePerDay ?? 0}`
                  : `$${(item.buyPrice ?? 0).toLocaleString()}`;
              const unitLabel = activeTab === "rent" ? "/day" : "total";

              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#141413]/10 bg-white transition-all hover:border-purple-500/40 dark:border-white/[0.08] dark:bg-[#13101b] dark:hover:border-purple-400/40"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#eae5f2] dark:bg-[#1a1524]">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onToggleWishlist("product", item.id)}
                      aria-label={
                        isSaved
                          ? `Remove ${item.title} from saved items`
                          : `Save ${item.title}`
                      }
                      aria-pressed={isSaved}
                      className={`absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
                        isSaved
                          ? "border-purple-400/60 bg-purple-600 text-white"
                          : "border-white/25 bg-[#0b0911]/55 text-white/90 hover:bg-[#0b0911]/80"
                      }`}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={isSaved ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#6d6678] dark:text-white/50">
                      <span className="truncate font-medium uppercase tracking-[0.08em]">
                        {item.category}
                      </span>
                      <span className="shrink-0 tabular-nums">{item.distanceKm.toFixed(1)} km</span>
                    </div>

                    <button
                      type="button"
                      title={item.title}
                      onClick={() => {
                        onSelectCatalogMode(activeTab);
                        onJumpToItem(item.id, "#rent-or-buy");
                      }}
                      className="mt-1.5 line-clamp-1 text-left text-[15px] font-semibold tracking-[-0.01em] text-[#141413] transition-colors hover:text-purple-700 dark:text-white dark:hover:text-purple-300 cursor-pointer"
                    >
                      {item.title}
                    </button>

                    <div className="mt-1 flex items-center gap-1.5 text-[12px] text-[#625b6e] dark:text-white/55">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {item.neighborhood} · {item.condition}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#141413]/8 pt-3 dark:border-white/[0.08]">
                      <div className="flex items-baseline gap-1">
                        <span className="text-[17px] font-bold tabular-nums text-[#141413] dark:text-white">
                          {priceLabel}
                        </span>
                        <span className="text-[11.5px] text-[#6d6678] dark:text-white/50">
                          {unitLabel}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddToCart(item, activeTab)}
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#141413] px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-purple-700 dark:bg-white dark:text-[#0b0911] dark:hover:bg-purple-200 cursor-pointer"
                      >
                        <span>{activeTab === "rent" ? "Rent" : "Add"}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {activeTab === "properties" && (
          <div
            data-testid="preview-panel-properties"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visibleProperties.map((prop) => {
              const imgSrc = PROPERTY_MEDIA[prop.id];
              const isSaved = wishlistedPropertyIds.has(prop.id);

              return (
                <article
                  key={prop.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#141413]/10 bg-white transition-all hover:border-purple-500/40 dark:border-white/[0.08] dark:bg-[#13101b] dark:hover:border-purple-400/40"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#eae5f2] dark:bg-[#1a1524]">
                    <img
                      src={imgSrc}
                      alt={prop.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <button
                      type="button"
                      onClick={() => onToggleWishlist("property", prop.id)}
                      aria-label={
                        isSaved
                          ? `Remove ${prop.title} from saved properties`
                          : `Save ${prop.title}`
                      }
                      aria-pressed={isSaved}
                      className={`absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
                        isSaved
                          ? "border-purple-400/60 bg-purple-600 text-white"
                          : "border-white/25 bg-[#0b0911]/55 text-white/90 hover:bg-[#0b0911]/80"
                      }`}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={isSaved ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#6d6678] dark:text-white/50">
                      <span className="inline-flex items-center gap-1 font-medium uppercase tracking-[0.08em]">
                        <Home className="h-3 w-3" aria-hidden="true" />
                        {prop.offer === "rent" ? "For Rent" : "For Sale"} · {prop.kind}
                      </span>
                      <span className="tabular-nums">{prop.areaLabel}</span>
                    </div>

                    <h3
                      title={prop.title}
                      className="mt-1.5 line-clamp-1 text-[15px] font-semibold tracking-[-0.01em] text-[#141413] dark:text-white"
                    >
                      {prop.title}
                    </h3>

                    <p className="mt-1 truncate text-[12px] text-[#625b6e] dark:text-white/55">
                      {prop.neighborhood} · {prop.specs}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-[#141413]/8 pt-3 dark:border-white/[0.08]">
                      <div className="flex items-baseline gap-1">
                        <span className="text-[17px] font-bold tabular-nums text-[#141413] dark:text-white">
                          ${prop.price.toLocaleString()}
                        </span>
                        <span className="text-[11.5px] text-[#6d6678] dark:text-white/50">
                          {prop.priceUnit}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onJumpToItem(prop.id, "#properties")}
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#141413] px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-purple-700 dark:bg-white dark:text-[#0b0911] dark:hover:bg-purple-200 cursor-pointer"
                      >
                        <span>Tour</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {activeTab === "sell" && (
          <div
            data-testid="preview-panel-sell"
            className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-[#141413]/10 bg-white p-4 sm:p-6 md:grid-cols-12 dark:border-white/[0.08] dark:bg-[#13101b]"
          >
            <div className="overflow-hidden rounded-xl bg-[#eae5f2] md:col-span-5 dark:bg-[#1a1524]">
              <img
                src={sellPreviewImg}
                alt="Direct-drive turntable prepared for listing on Rengiv"
                className="aspect-[16/10] h-full w-full object-cover md:aspect-[4/3]"
              />
            </div>

            <div className="flex flex-col items-start md:col-span-7">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-purple-700 dark:text-purple-300">
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                Seller Studio
              </span>

              <h3 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#141413] sm:text-[26px] dark:text-white">
                Turn idle gear into steady local income.
              </h3>

              <p className="mt-2 max-w-[52ch] text-[14px] leading-relaxed text-[#5c5666] dark:text-white/65">
                List cameras, tools, bikes, audio kits, or furniture once—let neighbors choose
                between daily rentals and direct purchase.
              </p>

              <ul className="mt-4 space-y-2 text-[13.5px] text-[#3a3442] dark:text-white/80">
                {[
                  "Set your daily rent rate, sale price, or both",
                  "Keep pickup neighborhood-local or pair with a Rengiv van",
                  "Publish directly to the live catalog in under a minute",
                ].map((line) => (
                  <li key={line} className="flex items-center gap-2">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-purple-600 dark:text-purple-400"
                      aria-hidden="true"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate("#sell")}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#141413] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-purple-700 dark:bg-white dark:text-[#0b0911] dark:hover:bg-purple-100 cursor-pointer"
                >
                  <span>Start a listing</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("#transport")}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-[#141413]/14 px-4 text-[13px] font-medium text-[#2d2835] transition-colors hover:border-purple-500/45 dark:border-white/14 dark:text-white/80 dark:hover:border-purple-400/45 cursor-pointer"
                >
                  <span>Pair with delivery</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Integrated Bottom Action Strip with Transport Teaser */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#141413]/8 bg-white/60 px-4 py-3 sm:px-6 dark:border-white/[0.06] dark:bg-[#100d17]/75">
        <button
          type="button"
          onClick={() => onNavigate("#transport")}
          className="group flex min-w-0 items-center gap-3 text-left cursor-pointer"
        >
          <img
            src={vanImg}
            alt="Rengiv local cargo van delivery"
            className="h-8 w-12 shrink-0 rounded-md object-cover"
          />
          <span className="truncate text-[12.5px] text-[#564f61] transition-colors group-hover:text-[#141413] dark:text-white/60 dark:group-hover:text-white">
            Need a hand moving it?{" "}
            <strong className="font-semibold text-[#141413] dark:text-white/90">
              {providers[0]?.name.split("—")[0].trim()}
            </strong>{" "}
            is available today.
          </span>
        </button>

        <button
          type="button"
          onClick={handleOpenSection}
          data-testid="preview-open-full-marketplace"
          className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-purple-700 transition-colors hover:text-purple-900 dark:text-purple-300 dark:hover:text-purple-100 cursor-pointer"
        >
          <span>{activeTabMeta.ctaLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
