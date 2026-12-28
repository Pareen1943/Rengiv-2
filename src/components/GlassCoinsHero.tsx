"use client";

import * as React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Home,
  Menu,
  Moon,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sun,
  Tag,
  X,
} from "lucide-react";
import { GlassCoins, type GlassCoinsHandle } from "./GlassCoins";
import { LiquidButton } from "./ui/liquid-glass-button";
import {
  searchPlatform,
  type GlobalSearchResult,
  type ProductListing,
  type PropertyListing,
  type TransportProvider,
} from "../utils/marketplaceLogic";

export interface HeroNavLink {
  label: string;
  href: string;
}

export const RENGIV_HERO_LINKS: HeroNavLink[] = [
  { label: "Rent or Buy", href: "#rent-or-buy" },
  { label: "Sell", href: "#sell" },
  { label: "Transport", href: "#transport" },
  { label: "Properties", href: "#properties" },
  { label: "Elite Club", href: "/elite-club" },
];

export interface GlassCoinsHeroProps {
  height?: number | string;
  brand?: string;
  links?: HeroNavLink[];
  products: ProductListing[];
  providers: TransportProvider[];
  properties: PropertyListing[];
  bagCount?: number;
  onBag?: () => void;
  wishlistCount?: number;
  onWishlist?: () => void;
  onOpenSearchModal?: () => void;
  onSelectSearchResult?: (result: GlobalSearchResult) => void;
  onNavigate?: (href: string) => void;
  onSelectCatalogMode?: (mode: "all" | "rent" | "buy") => void;
  theme?: "light" | "dark";
  onToggleTheme?: () => void;
  className?: string;
}

interface ShortcutItem {
  id: "rent" | "buy" | "sell" | "properties";
  label: string;
  href: string;
  catalogMode?: "rent" | "buy";
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

const CATEGORY_SHORTCUTS: ShortcutItem[] = [
  { id: "rent", label: "Rent", href: "#rent-or-buy", catalogMode: "rent", Icon: ShoppingBag },
  { id: "buy", label: "Buy", href: "#rent-or-buy", catalogMode: "buy", Icon: ShoppingCart },
  { id: "sell", label: "Sell", href: "#sell", Icon: Tag },
  { id: "properties", label: "Properties", href: "#properties", Icon: Home },
];

export function GlassCoinsHero({
  height = "100svh",
  brand = "Rengiv",
  links = RENGIV_HERO_LINKS,
  products,
  providers,
  properties,
  bagCount = 0,
  onBag,
  wishlistCount = 0,
  onWishlist,
  onOpenSearchModal,
  onSelectSearchResult,
  onNavigate,
  onSelectCatalogMode,
  theme = "dark",
  onToggleTheme,
  className,
}: GlassCoinsHeroProps) {
  const coinsRef = React.useRef<GlassCoinsHandle>(null);
  const searchContainerRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const menuBtnRef = React.useRef<HTMLButtonElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);

  const [query, setQuery] = React.useState("");
  const [searchFocused, setSearchFocused] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [isDark, setIsDark] = React.useState(theme === "dark");

  React.useEffect(() => {
    setIsDark(theme === "dark");
  }, [theme]);

  const liveResults = React.useMemo(() => {
    if (!query.trim()) return [];
    return searchPlatform(query, products, providers, properties).slice(0, 6);
  }, [query, products, providers, properties]);

  const showDropdown = searchFocused && query.trim().length > 0;

  React.useEffect(() => {
    if (!showDropdown) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [showDropdown]);

  React.useEffect(() => {
    if (!menuOpen) return;
    const first = sheetRef.current?.querySelector("a");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(href);
    }
    setMenuOpen(false);
  };

  const handleShortcut = (item: ShortcutItem) => {
    if (item.catalogMode && onSelectCatalogMode) {
      onSelectCatalogMode(item.catalogMode);
    }
    coinsRef.current?.pulse(0.5, 0.52);
    onNavigate?.(item.href);
  };

  const handleExploreMarketplace = () => {
    onSelectCatalogMode?.("all");
    onNavigate?.("#rent-or-buy");
  };

  const handleListAnItem = () => {
    onNavigate?.("#sell");
  };

  const handleSelectResult = (res: GlobalSearchResult) => {
    setSearchFocused(false);
    setQuery("");
    onSelectSearchResult?.(res);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (liveResults.length > 0) {
      handleSelectResult(liveResults[0]);
      return;
    }
    onOpenSearchModal?.();
  };

  return (
    <section
      id="top"
      data-testid="glass-coins-hero"
      aria-label="Rengiv circular marketplace hero"
      style={{ height, minHeight: 680 }}
      className={`relative w-full overflow-hidden bg-[#f6f4f8] text-[#141413] transition-colors duration-300 dark:bg-[#050408] dark:text-[#f3f0e8] ${className ?? ""}`}
    >
      {/* Pure obsidian stage matching the glowing Glass Coins reference, with subtle amethyst bounce */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isDark
            ? "radial-gradient(58% 48% at 50% 48%, rgba(128, 52, 212, 0.08), transparent 72%), linear-gradient(180deg, rgba(5, 4, 8, 1) 0%, rgba(5, 4, 8, 0.98) 82%, rgba(7, 7, 9, 1) 100%)"
            : "radial-gradient(58% 48% at 50% 48%, rgba(140, 82, 224, 0.065), transparent 72%)",
        }}
      />

      {/* Primary Visual Signature: Seamless diagonal flowing cascade of glowing violet Glass Coins */}
      <GlassCoins
        ref={coinsRef}
        density={isDark ? 0.6 : 0.48}
        frost={0.4}
        glow={isDark ? 0.74 : 0.34}
        intensity={isDark ? 1.24 : 1.08}
        lightAngle={1}
        interactive={true}
        flick={1}
        pulse={1}
        parallax={0.5}
        quality={1}
        theme={theme}
        className="absolute inset-0 h-full w-full"
      >
        {/* Subtle feathered scrim keeping centered typography & header crisp over passing glass coins */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15]"
          style={{
            background: isDark
              ? "radial-gradient(ellipse 56% 48% at 50% 49%, rgba(5, 4, 8, 0.8) 0%, rgba(5, 4, 8, 0.44) 56%, transparent 100%), linear-gradient(180deg, rgba(5, 4, 8, 0.56) 0%, transparent 14%)"
              : "radial-gradient(ellipse 54% 46% at 50% 49%, rgba(246, 244, 248, 0.82) 0%, rgba(246, 244, 248, 0.4) 56%, transparent 100%), linear-gradient(180deg, rgba(246, 244, 248, 0.65) 0%, transparent 14%)",
          }}
        />
        <div className="relative flex h-full w-full flex-col">
          {/* Top Navigation Bar */}
          <header className="relative z-30 mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
            <a
              href="#top"
              onClick={(e) => handleLinkClick(e, "#top")}
              className="shrink-0 whitespace-nowrap text-[14px] font-bold tracking-[0.28em] text-[#141413] uppercase transition-opacity hover:opacity-75 dark:text-[#f5f0e6]"
            >
              {brand}.
            </a>

            <nav
              aria-label="Primary"
              className="hidden lg:flex items-center gap-1 rounded-full border border-[#141413]/10 bg-white/75 px-2 py-1.5 backdrop-blur-xl shadow-[0_8px_24px_-16px_rgba(20,20,19,0.2)] dark:border-white/[0.09] dark:bg-[#0d0d11]/72 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
            >
              {links.map((link) => {
                const isElite = link.label === "Elite Club";
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium tracking-[0.01em] transition-colors ${
                      isElite
                        ? "text-[#be123c] hover:bg-[#be123c]/10 dark:text-[#f7a8b4] dark:hover:bg-[#f43f5e]/15 dark:hover:text-[#ffd2d9]"
                        : "text-[#3f3c36] hover:bg-[#141413]/[0.06] hover:text-[#141413] dark:text-[#ded7ca] dark:hover:bg-white/[0.08] dark:hover:text-white"
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  data-testid="hero-theme-toggle"
                  aria-pressed={theme === "dark"}
                  aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                  className="rg-liquid-glass inline-flex h-9 items-center gap-1.5 rounded-full border border-[#141413]/12 bg-white/60 px-3 text-[12.5px] font-medium text-[#2c2a26] hover:bg-white/85 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#e7e0d4] dark:hover:bg-white/[0.12] cursor-pointer whitespace-nowrap"
                >
                  {theme === "dark" ? (
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span className="hidden xl:inline">{theme === "dark" ? "Light" : "Dark"}</span>
                </button>
              )}

              {onOpenSearchModal && (
                <button
                  type="button"
                  onClick={onOpenSearchModal}
                  aria-label="Search Rengiv"
                  className="rg-liquid-glass inline-flex h-9 items-center gap-1.5 rounded-full border border-[#141413]/12 bg-white/60 px-3 text-[12.5px] font-medium text-[#2c2a26] hover:bg-white/85 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#e7e0d4] dark:hover:bg-white/[0.12] cursor-pointer whitespace-nowrap"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden xl:inline">Search</span>
                </button>
              )}

              {onWishlist && (
                <button
                  type="button"
                  onClick={onWishlist}
                  data-testid="hero-wishlist-button"
                  aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? "saved item" : "saved items"}`}
                  className="rg-liquid-glass inline-flex h-9 items-center gap-1.5 rounded-full border border-[#141413]/12 bg-white/60 px-3 text-[12.5px] font-medium text-[#2c2a26] hover:bg-white/85 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#e7e0d4] dark:hover:bg-white/[0.12] cursor-pointer whitespace-nowrap"
                >
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  <span className="font-mono text-[11.5px] tabular-nums opacity-85">
                    {wishlistCount}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={onBag}
                data-testid="hero-cart-button"
                aria-label={`Cart, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
                className="rg-liquid-glass inline-flex h-9 items-center gap-1.5 rounded-full border border-[#141413]/12 bg-white/60 px-3 text-[12.5px] font-medium text-[#2c2a26] hover:bg-white/85 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#e7e0d4] dark:hover:bg-white/[0.12] cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span className="font-mono text-[11.5px] tabular-nums opacity-85">
                  {bagCount}
                </span>
              </button>

              <button
                ref={menuBtnRef}
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-expanded={menuOpen}
                aria-label="Open menu"
                className="rg-liquid-glass inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-full border border-[#141413]/12 bg-white/60 text-[#141413] hover:bg-white/85 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#e7e0d4] dark:hover:bg-white/[0.12] cursor-pointer"
              >
                <Menu className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Typography-first Centered Hero Core (Protected Safe Zone) */}
          <div className="relative z-20 mx-auto flex w-full max-w-[780px] flex-1 flex-col items-center justify-center px-5 pb-12 pt-4 text-center sm:px-8">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#6d28d9] uppercase dark:text-[#d8a6ff]">
              Rengiv · Circular Marketplace
            </p>

            <h1
              data-testid="hero-headline"
              className="mt-4 text-[clamp(2.5rem,6vw,5.15rem)] font-bold leading-[0.98] tracking-[-0.035em] text-[#141413] dark:text-[#faf7f0]"
            >
              Own Less.
              <br />
              Experience More.
            </h1>

            <p className="mt-5 max-w-[54ch] text-[15px] leading-[1.6] text-[#3a3630] dark:text-[#d6d0de] sm:text-[17px]">
              Discover a smarter way to rent, buy, sell and reuse. Everything you need, in one connected marketplace.
            </p>

            {/* Prominent Live Marketplace Search Bar */}
            <div ref={searchContainerRef} className="relative mt-8 w-full max-w-[580px]">
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                aria-label="Search Rengiv marketplace"
                className="relative flex items-center"
              >
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4.5 h-4.5 w-4.5 text-[#68635a] dark:text-[#969084]"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  onFocus={() => setSearchFocused(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setSearchFocused(false);
                      searchInputRef.current?.blur();
                    }
                  }}
                  placeholder="Search items, vans, homes..."
                  aria-label="Search cameras, tools, cargo vans, houses, or land"
                  data-testid="hero-search-input"
                  className="h-13.5 w-full rounded-full border border-[#141413]/14 bg-white/90 pl-12 pr-28 text-[14.5px] text-[#141413] shadow-[0_18px_48px_-22px_rgba(20,20,19,0.22),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all placeholder:text-[#7c776d] focus:border-[#6d28d9] focus:outline-none focus:ring-3 focus:ring-[#6d28d9]/18 dark:border-white/[0.14] dark:bg-[#0c0a12]/88 dark:text-[#faf7f0] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.1)] dark:placeholder:text-[#8b8496] dark:focus:border-[#d8a6ff]/65 dark:focus:ring-[#b86bff]/20 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search query"
                    className="absolute right-[88px] inline-flex h-7 w-7 items-center justify-center rounded-full text-[#68635a] transition-colors hover:bg-[#141413]/8 hover:text-[#141413] dark:text-[#969084] dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="submit"
                  className="rg-liquid-glass-solid absolute right-1.5 inline-flex h-10.5 items-center justify-center rounded-full bg-[#141413] px-5 text-[13px] font-semibold text-[#f5f3ee] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0b0b0e] dark:hover:bg-white cursor-pointer whitespace-nowrap"
                >
                  Search
                </button>
              </form>

              {/* Live Search Suggestions Dropdown */}
              {showDropdown && (
                <div
                  role="listbox"
                  aria-label="Matching marketplace listings"
                  data-testid="hero-search-results"
                  className="absolute inset-x-0 top-[calc(100%+10px)] z-40 overflow-hidden rounded-2xl border border-[#141413]/12 bg-white/95 text-left shadow-[0_24px_64px_-18px_rgba(20,20,19,0.28)] backdrop-blur-2xl dark:border-white/[0.12] dark:bg-[#111116]/96 dark:shadow-[0_28px_72px_-16px_rgba(0,0,0,0.92)]"
                >
                  {liveResults.length === 0 ? (
                    <div className="px-4 py-5 text-center text-[13px] text-[#5a564e] dark:text-[#9d978b]">
                      No local listings match “{query.trim()}”. Try searching for camera, drill, van, or house.
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#141413]/[0.07] dark:divide-white/[0.07]">
                      {liveResults.map((res) => (
                        <li key={`${res.sectionHref}-${res.id}`}>
                          <button
                            type="button"
                            onClick={() => handleSelectResult(res)}
                            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#141413]/[0.04] dark:hover:bg-white/[0.06] cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-semibold text-[#141413] dark:text-[#faf7f0]">
                                {res.title}
                              </p>
                              <p className="mt-0.5 truncate text-[12px] text-[#5a564e] dark:text-[#9c968a]">
                                {res.subtitle}
                              </p>
                            </div>
                            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#6d28d9] dark:text-[#d8a6ff]">
                              {res.sectionLabel}
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Category Shortcuts: Rent, Buy, Sell, Properties */}
            <div
              role="group"
              aria-label="Marketplace category shortcuts"
              className="mt-5 flex flex-wrap items-center justify-center gap-2.5"
            >
              {CATEGORY_SHORTCUTS.map(({ id, label, Icon, ...rest }) => (
                <LiquidButton
                  key={id}
                  size="sm"
                  variant="default"
                  onClick={() => handleShortcut({ id, label, Icon, ...rest })}
                  data-testid={`hero-shortcut-${id}`}
                  className="h-9.5 px-4 text-[13px] font-medium"
                >
                  <Icon className="h-3.5 w-3.5 text-[#6d28d9] dark:text-[#d8a6ff]" aria-hidden={true} />
                  <span>{label}</span>
                </LiquidButton>
              ))}
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <LiquidButton
                size="xl"
                variant="solid"
                onClick={handleExploreMarketplace}
                data-testid="hero-explore-marketplace"
                className="px-7 text-[14px]"
              >
                <span>Explore Marketplace</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LiquidButton>

              <LiquidButton
                size="xl"
                variant="default"
                onClick={handleListAnItem}
                data-testid="hero-list-item"
                className="px-6 text-[14px]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>List an Item</span>
              </LiquidButton>
            </div>
          </div>

          {/* Subtle scroll-hint anchor at bottom */}
          <div className="pointer-events-none relative z-20 mx-auto hidden w-full max-w-[1440px] items-center justify-center pb-6 sm:flex">
            <span className="text-[11px] font-medium tracking-[0.16em] text-[#5e5950] uppercase dark:text-white/50">
              Move pointer to interact · Scroll to explore
            </span>
          </div>
        </div>
      </GlassCoins>

      {/* Mobile Drawer Menu Sheet */}
      <div
        ref={sheetRef}
        data-open={menuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={`fixed inset-0 z-50 flex flex-col bg-[#f5f3ee]/98 p-6 text-[#141413] backdrop-blur-xl transition-transform duration-300 dark:bg-[#070709]/98 dark:text-[#f3f0e8] ${
          menuOpen ? "visible translate-y-0" : "invisible -translate-y-full"
        }`}
      >
        <div className="flex h-12 items-center justify-between">
          <span className="text-[15px] font-bold tracking-[0.26em] uppercase">{brand}</span>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              menuBtnRef.current?.focus();
            }}
            aria-label="Close menu"
            className="rg-liquid-glass inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#141413]/15 dark:border-white/15 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <ul className="my-auto flex flex-col gap-4">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                tabIndex={menuOpen ? undefined : -1}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`text-[30px] font-bold tracking-[-0.02em] transition-colors ${
                  link.label === "Elite Club"
                    ? "text-[#be123c] dark:text-[#f7a8b4]"
                    : "text-[#141413] hover:text-[#1f5c45] dark:text-[#f5efe4] dark:hover:text-[#8ec4ad]"
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <LiquidButton
          size="xl"
          variant="solid"
          onClick={() => {
            setMenuOpen(false);
            handleExploreMarketplace();
          }}
          className="w-full"
        >
          <span>Explore Marketplace</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </LiquidButton>
      </div>
    </section>
  );
}

export default GlassCoinsHero;
