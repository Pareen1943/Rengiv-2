"use client";

import * as React from "react";
import {
  ArrowUpRight,
  Compass,
  Home,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sun,
  Tag,
  X,
} from "lucide-react";
import { GlassCoins } from "./GlassCoins";
import { RengivGlobe } from "./RengivGlobe";
import { AccountButton } from "./auth/account-button";
import {
  GLOBE_ACTIVITY_PILLS,
  HERO_FILTER_OPTIONS,
  getHeroFilterById,
  getHeroSearchPlaceholder,
  type HeroFilterId,
} from "../utils/globeHeroLogic";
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

export interface RengivGlobeHeroProps {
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

const FILTER_ICONS: Record<
  HeroFilterId,
  React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
> = {
  rent: ShoppingBag,
  buy: ShoppingCart,
  sell: Tag,
  properties: Home,
};

export function RengivGlobeHero({
  height = "100svh",
  brand = "RENGIV",
  links = RENGIV_HERO_LINKS,
  products,
  providers,
  properties,
  onOpenSearchModal,
  onSelectSearchResult,
  onNavigate,
  onSelectCatalogMode,
  theme = "dark",
  onToggleTheme,
  className,
}: RengivGlobeHeroProps) {
  const searchContainerRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const menuBtnRef = React.useRef<HTMLButtonElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);

  const [query, setQuery] = React.useState("");
  const [searchFocused, setSearchFocused] = React.useState(false);
  const [activeFilter, setActiveFilter] = React.useState<HeroFilterId | null>("rent");
  const [menuOpen, setMenuOpen] = React.useState(false);

  const liveResults = React.useMemo(() => {
    if (!query.trim()) return [];
    return searchPlatform(query, products, providers, properties).slice(0, 6);
  }, [query, products, providers, properties]);

  const showDropdown = searchFocused && query.trim().length > 0;
  const placeholder = getHeroSearchPlaceholder(activeFilter);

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

  const handleSelectFilter = (id: HeroFilterId) => {
    setActiveFilter(id);
    const opt = getHeroFilterById(id);
    if (opt?.catalogMode && onSelectCatalogMode) {
      onSelectCatalogMode(opt.catalogMode);
    }
    searchInputRef.current?.focus();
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
    const activeOpt = getHeroFilterById(activeFilter);
    if (!query.trim() && activeOpt) {
      if (activeOpt.catalogMode) onSelectCatalogMode?.(activeOpt.catalogMode);
      onNavigate?.(activeOpt.destinationHref);
      return;
    }
    onOpenSearchModal?.();
  };

  const displayBrand = brand.toUpperCase().replace(/\.+$/, "");

  return (
    <section
      id="top"
      data-testid="rengiv-globe-hero"
      aria-label="Rengiv circular marketplace hero"
      style={{ minHeight: typeof height === "number" ? height : "100svh" }}
      className={`relative flex w-full flex-col overflow-hidden overflow-x-clip bg-[#f6f4f9] text-[#141413] transition-colors duration-300 dark:bg-[#07060A] dark:text-white lg:h-[100svh] lg:min-h-[680px] ${className ?? ""}`}
    >
      {/* =====================================================================
          Deep Ambient Layer: Radial Glows + 3 Translucent Purple Glass Rings
         ===================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Top-left purple ambient glow */}
        <div className="absolute -left-[12%] -top-[18%] h-[58vw] max-h-[720px] w-[58vw] max-w-[720px] rounded-full bg-purple-600/14 blur-[120px] dark:bg-purple-600/20" />
        {/* Bottom-right fuchsia ambient glow */}
        <div className="absolute -bottom-[20%] -right-[10%] h-[56vw] max-h-[700px] w-[56vw] max-w-[700px] rounded-full bg-fuchsia-600/10 blur-[130px] dark:bg-fuchsia-600/15" />

        {/* Subtle radial grid veil */}
        <div className="rg-subtle-grid absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,black,transparent)] dark:opacity-35" />

        {/* Iconic diagonal flowing interactive 3D glass coins cascade (matches video reference) */}
        <GlassCoins
          theme={theme}
          globalPointer
          interactive
          density={0.62}
          frost={0.44}
          glow={0.58}
          intensity={1.06}
          flick={1.2}
          pulse={1}
          parallax={0.65}
          quality={0.85}
          layerOpacity={theme === "dark" ? 0.76 : 0.6}
          className="!absolute inset-0 h-full w-full"
        />

        {/* Feather-soft reading veil directly behind the headline & search bar so coins remain luminous while copy stays crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_52%_52%_at_22%_44%,rgba(246,244,249,0.72)_0%,rgba(246,244,249,0.34)_52%,transparent_100%)] dark:bg-[radial-gradient(ellipse_52%_52%_at_22%_44%,rgba(7,6,10,0.68)_0%,rgba(7,6,10,0.28)_55%,transparent_100%)]"
        />
      </div>

      {/* =====================================================================
          Top Navigation Bar
         ===================================================================== */}
      <header className="relative z-30 mx-auto flex h-18 w-full max-w-[1440px] shrink-0 items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        {/* Left: Bold RENGIV. wordmark with purple accent dot */}
        <a
          href="#top"
          onClick={(e) => handleLinkClick(e, "#top")}
          data-testid="hero-brand-wordmark"
          className="shrink-0 whitespace-nowrap text-[16px] font-extrabold tracking-[0.2em] text-[#141413] uppercase transition-opacity hover:opacity-80 dark:text-white"
        >
          {displayBrand}
          <span className="text-purple-600 dark:text-purple-400">.</span>
        </a>

        {/* Center: Floating Glassmorphic Pill Navbar */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-[#141413]/10 bg-white/65 px-2 py-1.5 shadow-[0_8px_28px_-16px_rgba(20,20,19,0.2)] backdrop-blur-md lg:flex dark:border-white/10 dark:bg-white/5 dark:shadow-[0_12px_36px_-16px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]"
        >
          {links.map((link) => {
            const isElite = link.label === "Elite Club";
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                  isElite
                    ? "text-purple-700 hover:bg-purple-500/12 dark:text-purple-300 dark:hover:bg-purple-500/15 dark:hover:text-purple-200"
                    : "text-[#3f3c36] hover:bg-[#141413]/[0.06] hover:text-[#141413] dark:text-white/75 dark:hover:bg-white/[0.08] dark:hover:text-white"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right: Circular Theme Toggle + Quick Search Icon Buttons */}
        <div className="flex shrink-0 items-center gap-2">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              data-testid="hero-theme-toggle"
              aria-pressed={theme === "dark"}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="rg-liquid-glass inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#141413]/12 bg-white/65 text-[#141413] hover:bg-white dark:border-white/12 dark:bg-white/5 dark:text-white/85 dark:hover:bg-white/12 cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}

          {onOpenSearchModal && (
            <button
              type="button"
              onClick={onOpenSearchModal}
              data-testid="hero-quick-search"
              aria-label="Quick search Rengiv"
              className="rg-liquid-glass inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#141413]/12 bg-white/65 text-[#141413] hover:bg-white dark:border-white/12 dark:bg-white/5 dark:text-white/85 dark:hover:bg-white/12 cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <AccountButton variant="hero" />

          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label="Open menu"
            className="rg-liquid-glass inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#141413]/12 bg-white/65 text-[#141413] hover:bg-white lg:hidden dark:border-white/12 dark:bg-white/5 dark:text-white cursor-pointer"
          >
            <Menu className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* =====================================================================
          Asymmetric 12-Column Split Layout
         ===================================================================== */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-5 px-5 pb-8 pt-3 sm:gap-8 sm:px-8 sm:pt-6 lg:grid-cols-12 lg:gap-4 lg:px-12 lg:pb-0 lg:pt-2">
        {/* Left Column (6 cols): Eyebrow, Headline, Subtext, Search, Quick Filters */}
        <div className="relative z-20 flex flex-col items-start text-left lg:col-span-6 lg:pb-16">
          {/* Eyebrow Glass Pill Badge */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-purple-500/20 bg-white/70 px-3.5 py-1.5 shadow-sm backdrop-blur-md dark:border-white/12 dark:bg-white/[0.05]">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-purple-500 dark:bg-purple-400" />
            </span>
            <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.2em] text-purple-800 dark:text-purple-200/90">
              RENGIV • CIRCULAR MARKETPLACE
            </span>
          </div>

          {/* Two-line Asymmetric Display Headline */}
          <h1
            data-testid="hero-headline"
            className="mt-5 text-[clamp(2.35rem,10.2vw,3.4rem)] leading-[1.0] tracking-[-0.04em] sm:mt-6 sm:text-[clamp(3.2rem,5.9vw,5.4rem)] sm:leading-[0.98]"
          >
            <span className="block font-extrabold text-[#141413] dark:text-white">
              Own Less.
            </span>
            <span className="mt-1 block whitespace-nowrap bg-gradient-to-r from-[#2e1065] via-purple-600 to-fuchsia-500 bg-clip-text font-light text-transparent dark:from-white dark:via-purple-200 dark:to-purple-400">
              Experience More.
            </span>
          </h1>

          {/* Subtext */}
          <p className="mt-5 max-w-[46ch] text-[15.5px] leading-[1.62] text-[#4b473f] sm:text-[17px] dark:text-white/65">
            Rent, buy, or sell anything, anywhere. One connected marketplace for everyday gear,
            vans, and spaces.
          </p>

          {/* Unified Dark Glass Search Module */}
          <div ref={searchContainerRef} className="relative mt-8 w-full max-w-[540px]">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Search Rengiv marketplace"
              className="relative flex items-center"
            >
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4.5 h-4.5 w-4.5 text-[#68635a] dark:text-white/50"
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
                placeholder={placeholder}
                aria-label={placeholder}
                data-testid="hero-search-input"
                className="h-14 w-full rounded-full border border-[#141413]/14 bg-white/90 pl-12 pr-28 text-[14px] text-[#141413] shadow-[0_18px_46px_-22px_rgba(20,20,19,0.22)] backdrop-blur-xl transition-all placeholder:text-[#7c776d] focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] dark:placeholder:text-white/45 dark:focus:border-purple-400/70 dark:focus:ring-purple-400/25 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="absolute right-[98px] inline-flex h-7 w-7 items-center justify-center rounded-full text-[#68635a] transition-colors hover:bg-[#141413]/10 dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="submit"
                data-testid="hero-search-submit"
                className="absolute right-1.5 inline-flex h-11 items-center justify-center rounded-full bg-[#141413] px-6 text-[13px] font-semibold text-white shadow-md transition-all hover:bg-purple-700 active:scale-[0.98] dark:bg-white dark:text-[#09070e] dark:hover:bg-purple-100 cursor-pointer whitespace-nowrap"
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
                className="absolute inset-x-0 top-[calc(100%+10px)] z-40 overflow-hidden rounded-2xl border border-[#141413]/12 bg-white/95 text-left shadow-[0_24px_64px_-18px_rgba(20,20,19,0.28)] backdrop-blur-2xl dark:border-white/12 dark:bg-[#110e19]/96 dark:shadow-[0_28px_72px_-16px_rgba(0,0,0,0.92)]"
              >
                {liveResults.length === 0 ? (
                  <div className="px-4 py-5 text-center text-[13px] text-[#5a564e] dark:text-white/60">
                    No local listings match “{query.trim()}”. Try searching for camera, drill, van,
                    or house.
                  </div>
                ) : (
                  <ul className="divide-y divide-[#141413]/[0.07] dark:divide-white/[0.08]">
                    {liveResults.map((res) => (
                      <li key={`${res.sectionHref}-${res.id}`}>
                        <button
                          type="button"
                          onClick={() => handleSelectResult(res)}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#141413]/[0.04] dark:hover:bg-white/[0.06] cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-semibold text-[#141413] dark:text-white">
                              {res.title}
                            </p>
                            <p className="mt-0.5 truncate text-[12px] text-[#5a564e] dark:text-white/55">
                              {res.subtitle}
                            </p>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-purple-700 dark:text-purple-300">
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

          {/* Category Quick-Filter Pills directly below Search */}
          <div
            role="group"
            aria-label="Quick filter categories"
            className="mt-5 flex flex-wrap items-center gap-2.5"
          >
            {HERO_FILTER_OPTIONS.map((opt) => {
              const Icon = FILTER_ICONS[opt.id];
              const isActive = activeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectFilter(opt.id)}
                  aria-pressed={isActive}
                  data-testid={`hero-filter-${opt.id}`}
                  className={`inline-flex h-9.5 items-center gap-2 rounded-full border px-4 text-[13px] font-medium backdrop-blur-md transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "border-purple-500/60 bg-purple-600/12 text-purple-900 shadow-[0_0_24px_-6px_rgba(147,51,234,0.35)] dark:border-purple-400/60 dark:bg-purple-500/20 dark:text-white dark:shadow-[0_0_26px_-6px_rgba(168,85,247,0.62),inset_0_1px_0_rgba(255,255,255,0.2)]"
                      : "border-[#141413]/12 bg-white/60 text-[#3f3c36] hover:border-purple-400/40 hover:bg-white/90 dark:border-white/12 dark:bg-white/[0.04] dark:text-white/75 dark:hover:border-purple-400/40 dark:hover:bg-white/[0.09] dark:hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive
                        ? "text-purple-700 dark:text-purple-300"
                        : "text-[#68635a] dark:text-white/55"
                    }`}
                    aria-hidden={true}
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column (6 cols): Interactive Bleeding 3D Globe + Orbiting Pills + Drag Hint */}
        <div className="relative flex min-h-[360px] w-full items-center justify-center sm:min-h-[460px] lg:col-span-6 lg:h-full lg:min-h-0">
          {/* Interactive Hint with Curved Arc Arrow (anchored near upper-right shoulder of globe) */}
          <div className="pointer-events-none absolute right-2 top-2 z-20 hidden flex-col items-end gap-1 sm:flex lg:right-[2%] lg:top-[22%] xl:right-[1%] xl:top-[17%]">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#141413]/10 bg-white/75 px-3 py-1 text-[11.5px] font-medium text-[#3f3c36] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.05] dark:text-white/75">
              <Compass className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" aria-hidden="true" />
              <span>Drag to explore anywhere</span>
            </div>
            <svg
              aria-hidden="true"
              width="86"
              height="68"
              viewBox="0 0 86 68"
              fill="none"
              className="mr-10 text-purple-600/65 dark:text-white/50"
            >
              <path
                d="M14 6C42 12 62 30 68 58"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              <path
                d="M60.5 52.5L68.2 59.2L71.5 49.5"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Globe Container — centered on mobile, dramatically bleeding bottom-right on desktop */}
          <div className="relative mx-auto w-full max-w-[330px] sm:max-w-[460px] lg:absolute lg:-bottom-[28%] lg:-right-[26%] lg:mx-0 lg:w-[760px] lg:max-w-none xl:-bottom-[30%] xl:-right-[20%] xl:w-[860px]">
            <RengivGlobe theme={theme} />

            {/* Floating Activity Pill 1 (Emerald dot — upper-left rim of globe) */}
            <div
              data-testid="globe-activity-pill-1"
              className="rg-float-slow pointer-events-none absolute -left-2 top-[16%] z-20 hidden items-center gap-2 rounded-full border border-[#141413]/12 bg-white/88 px-3.5 py-2 text-[12px] font-medium text-[#141413] shadow-[0_14px_34px_-12px_rgba(20,20,19,0.22)] backdrop-blur-xl sm:inline-flex lg:left-[6%] lg:top-[18%] dark:border-white/14 dark:bg-[#120e1c]/80 dark:text-white/90 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
              <span className="whitespace-nowrap">{GLOBE_ACTIVITY_PILLS[0].text}</span>
            </div>

            {/* Floating Activity Pill 2 (Purple dot — middle-left rim of globe on desktop, centered bottom rim on mobile) */}
            <div
              data-testid="globe-activity-pill-2"
              style={{ animationDelay: "-2.8s" }}
              className="rg-float-alt pointer-events-none absolute bottom-[14%] left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#141413]/12 bg-white/88 px-3.5 py-2 text-[11.5px] font-medium text-[#141413] shadow-[0_14px_34px_-12px_rgba(20,20,19,0.22)] backdrop-blur-xl sm:bottom-auto sm:-left-4 sm:top-[54%] sm:translate-x-0 sm:text-[12px] lg:-left-[6%] lg:top-[44%] dark:border-white/14 dark:bg-[#120e1c]/80 dark:text-white/90 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-purple-400 shadow-[0_0_10px_rgba(192,132,252,0.95)]" />
              <span className="whitespace-nowrap">{GLOBE_ACTIVITY_PILLS[1].text}</span>
            </div>

            {/* Floating Activity Pill 3 (Fuchsia dot — upper-right rim of globe) */}
            <div
              data-testid="globe-activity-pill-3"
              style={{ animationDelay: "-5s" }}
              className="rg-float-slow pointer-events-none absolute right-0 top-[2%] z-20 hidden items-center gap-2 rounded-full border border-[#141413]/12 bg-white/88 px-3.5 py-2 text-[12px] font-medium text-[#141413] shadow-[0_14px_34px_-12px_rgba(20,20,19,0.22)] backdrop-blur-xl md:inline-flex lg:left-[44%] lg:right-auto lg:top-[8%] dark:border-white/14 dark:bg-[#120e1c]/80 dark:text-white/90 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-fuchsia-400 shadow-[0_0_10px_rgba(232,121,249,0.95)]" />
              <span className="whitespace-nowrap">{GLOBE_ACTIVITY_PILLS[2].text}</span>
            </div>
          </div>

          {/* Mobile drag hint directly beneath globe */}
          <div className="pointer-events-none absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5 text-[11px] font-medium text-[#5a564e] sm:hidden dark:text-white/55">
            <Compass className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" aria-hidden="true" />
            <span>Drag to explore anywhere</span>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu Sheet */}
      <div
        ref={sheetRef}
        data-open={menuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={`fixed inset-0 z-50 flex flex-col bg-[#f6f4f9]/98 p-6 text-[#141413] backdrop-blur-xl transition-transform duration-300 dark:bg-[#07060A]/98 dark:text-white ${
          menuOpen ? "visible translate-y-0" : "invisible -translate-y-full"
        }`}
      >
        <div className="flex h-12 items-center justify-between">
          <span className="text-[16px] font-extrabold tracking-[0.2em] uppercase">
            {displayBrand}
            <span className="text-purple-600 dark:text-purple-400">.</span>
          </span>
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

        <ul className="my-auto flex flex-col gap-5">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                tabIndex={menuOpen ? undefined : -1}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`text-[30px] font-bold tracking-[-0.02em] transition-colors ${
                  link.label === "Elite Club"
                    ? "text-purple-700 dark:text-purple-300"
                    : "text-[#141413] hover:text-purple-600 dark:text-white dark:hover:text-purple-300"
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default RengivGlobeHero;
