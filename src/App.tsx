/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from "react";
import {
  PendulumWipeHero,
  RENGIV_DEFAULT_ANSWERS,
  RENGIV_DEFAULT_LINKS,
  RENGIV_DEFAULT_QUESTIONS,
  RENGIV_DEFAULT_TAGLINES,
} from "./components/ui/pendulum-wipe-hero";
import { StickyNav } from "./components/StickyNav";
import { HeroMarketplaceTransition } from "./components/HeroMarketplaceTransition";
import { MarketplaceShowcase } from "./components/MarketplaceShowcase";
import { RentBuySection } from "./components/RentBuySection";
import { SellSection } from "./components/SellSection";
import { TransportSection } from "./components/TransportSection";
import { PropertiesSection } from "./components/PropertiesSection";
import { AuctionsSection } from "./components/AuctionsSection";
import { CartDrawer, SearchModal, WishlistDrawer } from "./components/DrawersAndModals";
import { Footer } from "./components/Footer";
import {
  INITIAL_PRODUCTS,
  INITIAL_PROPERTIES,
  INITIAL_TRANSPORT_PROVIDERS,
  calculateCartCount,
  type CartItem,
  type GlobalSearchResult,
  type ProductListing,
  type PropertyInquiry,
  type TransportBooking,
  type TransportProvider,
} from "./utils/marketplaceLogic";
import {
  INITIAL_AUCTION_LOTS,
  type AuctionLot,
  type ShowcasePanelSpec,
} from "./utils/showcaseLogic";
import {
  THEME_STORAGE_KEY,
  resolveInitialTheme,
  toggleThemeMode,
  type ThemeMode,
} from "./utils/themeLogic";
import {
  WISHLIST_STORAGE_KEY,
  parseStoredWishlist,
  pruneWishlistEntries,
  removeWishlistEntry,
  resolveWishlistItems,
  serializeWishlist,
  toggleWishlistEntry,
  type WishlistEntry,
  type WishlistItemKind,
} from "./utils/wishlistLogic";

export default function App() {
  const [products, setProducts] = React.useState<ProductListing[]>(INITIAL_PRODUCTS);
  const [providers, setProviders] = React.useState<TransportProvider[]>(INITIAL_TRANSPORT_PROVIDERS);
  const [transportBookings, setTransportBookings] = React.useState<TransportBooking[]>([]);
  const [propertyInquiries, setPropertyInquiries] = React.useState<PropertyInquiry[]>([]);
  const [auctionLots, setAuctionLots] = React.useState<AuctionLot[]>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("auctions") === "empty") {
        return [];
      }
    }
    return INITIAL_AUCTION_LOTS;
  });
  const [catalogMode, setCatalogMode] = React.useState<"all" | "rent" | "buy">("all");
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [wishlistEntries, setWishlistEntries] = React.useState<WishlistEntry[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return parseStoredWishlist(window.localStorage.getItem(WISHLIST_STORAGE_KEY));
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = React.useState(false);
  const [wishlistOpen, setWishlistOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [lastOrderNumber, setLastOrderNumber] = React.useState<string | null>(null);
  const [highlightedId, setHighlightedId] = React.useState<string | null>(null);
  const [showStickyNav, setShowStickyNav] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState("#rent-or-buy");
  const [theme, setTheme] = React.useState<ThemeMode>(() => {
    if (typeof window === "undefined") return "light";
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      stored = null;
    }
    const prefersDark =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    return resolveInitialTheme(stored, prefersDark);
  });

  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  React.useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, serializeWishlist(wishlistEntries));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [wishlistEntries]);

  React.useEffect(() => {
    const validProductIds = new Set(products.map((p) => p.id));
    const validPropertyIds = new Set(INITIAL_PROPERTIES.map((p) => p.id));
    setWishlistEntries((prev) => {
      const pruned = pruneWishlistEntries(prev, validProductIds, validPropertyIds);
      return pruned.length === prev.length ? prev : pruned;
    });
  }, [products]);

  const handleToggleTheme = React.useCallback(() => {
    setTheme((prev) => toggleThemeMode(prev));
  }, []);

  const handleToggleWishlist = React.useCallback((kind: WishlistItemKind, id: string) => {
    setWishlistEntries((prev) => toggleWishlistEntry(prev, kind, id));
  }, []);

  const handleRemoveWishlistItem = React.useCallback((kind: WishlistItemKind, id: string) => {
    setWishlistEntries((prev) => removeWishlistEntry(prev, kind, id));
  }, []);

  const handleClearWishlist = React.useCallback(() => {
    setWishlistEntries([]);
  }, []);

  const handleOpenCart = React.useCallback(() => {
    setWishlistOpen(false);
    setCartOpen(true);
  }, []);

  const handleOpenWishlist = React.useCallback(() => {
    setCartOpen(false);
    setWishlistOpen(true);
  }, []);

  const cartCount = React.useMemo(() => calculateCartCount(cart), [cart]);
  const resolvedWishlist = React.useMemo(
    () => resolveWishlistItems(wishlistEntries, products, INITIAL_PROPERTIES),
    [wishlistEntries, products]
  );
  const wishlistedProductIds = React.useMemo(
    () => new Set(resolvedWishlist.filter((i) => i.kind === "product").map((i) => i.id)),
    [resolvedWishlist]
  );
  const wishlistedPropertyIds = React.useMemo(
    () => new Set(resolvedWishlist.filter((i) => i.kind === "property").map((i) => i.id)),
    [resolvedWishlist]
  );
  const userListings = React.useMemo(() => products.filter((p) => p.isUserCreated), [products]);

  // Show slim sticky navigation once scrolled past both the full-screen Hero and full-screen MarketplaceShowcase.
  React.useEffect(() => {
    const onScroll = () => {
      const showcaseEl = document.getElementById("marketplace-showcase");
      const heroEl = document.getElementById("top");
      const threshold = showcaseEl
        ? showcaseEl.getBoundingClientRect().bottom + window.scrollY - 80
        : heroEl
          ? heroEl.offsetHeight - 80
          : 620;
      setShowStickyNav(window.scrollY > threshold);

      const ids = ["#rent-or-buy", "#sell", "#transport", "#properties", "#auctions"];
      for (let i = ids.length - 1; i >= 0; i--) {
        const sec = document.querySelector(ids[i]);
        if (sec && sec.getBoundingClientRect().top <= 160) {
          setActiveSection(ids[i]);
          break;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navigateTo = React.useCallback((href: string) => {
    if (href === "#top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSection(href);
    }
  }, []);

  const handleAddToCart = React.useCallback((product: ProductListing, mode: "rent" | "buy") => {
    const unitPrice = mode === "rent" ? product.rentPricePerDay ?? 0 : product.buyPrice ?? 0;
    const key = `${product.id}-${mode}`;
    setLastOrderNumber(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === key);
      if (existing) {
        return prev.map((item) =>
          item.id === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: key,
          productId: product.id,
          title: product.title,
          mode,
          unitPrice,
          quantity: 1,
          ownerName: product.ownerName,
          neighborhood: product.neighborhood,
        },
      ];
    });
  }, []);

  const handleUpdateQty = React.useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveCartItem = React.useCallback((id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleCompleteOrder = React.useCallback(() => {
    const orderNum = String(Math.floor(1000 + Math.random() * 9000));
    setLastOrderNumber(orderNum);
    setCart([]);
  }, []);

  const handlePublishListing = React.useCallback((listing: ProductListing) => {
    setProducts((prev) => [listing, ...prev]);
  }, []);

  const handleDeleteListing = React.useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleJumpToItem = React.useCallback(
    (id: string, href: string) => {
      setHighlightedId(id);
      navigateTo(href);
      window.setTimeout(() => {
        setHighlightedId((curr) => (curr === id ? null : curr));
      }, 2800);
    },
    [navigateTo]
  );

  const handleSelectSearchResult = React.useCallback(
    (result: GlobalSearchResult) => {
      handleJumpToItem(result.id, result.sectionHref);
    },
    [handleJumpToItem]
  );

  const handleShowcaseDestination = React.useCallback(
    (panel: ShowcasePanelSpec) => {
      if (panel.catalogMode) {
        setCatalogMode(panel.catalogMode);
      }
      navigateTo(panel.destinationHref);
    },
    [navigateTo]
  );

  const handlePlaceBid = React.useCallback((lotId: string, updatedLot: AuctionLot) => {
    setAuctionLots((prev) => prev.map((lot) => (lot.id === lotId ? updatedLot : lot)));
  }, []);

  return (
    <div
      data-theme={theme}
      className="min-h-screen bg-[#f7f5f0] text-[#141414] transition-colors duration-200 dark:bg-[#0f0f0e] dark:text-[#ece7dd]"
    >
      <StickyNav
        visible={showStickyNav}
        cartCount={cartCount}
        wishlistCount={resolvedWishlist.length}
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenWishlist={handleOpenWishlist}
        onOpenCart={handleOpenCart}
        onNavigate={navigateTo}
      />

      {/* Seamless scroll-driven editorial transition from Hero into the 4-panel Marketplace Showcase */}
      <HeroMarketplaceTransition
        hero={
          <PendulumWipeHero
            height="100svh"
            brand="Rengiv"
            links={RENGIV_DEFAULT_LINKS}
            questions={RENGIV_DEFAULT_QUESTIONS}
            answers={RENGIV_DEFAULT_ANSWERS}
            taglines={RENGIV_DEFAULT_TAGLINES}
            ctaLabel="Explore Rengiv"
            ctaHref="#marketplace-showcase"
            bagCount={cartCount}
            onBag={handleOpenCart}
            wishlistCount={resolvedWishlist.length}
            onWishlist={handleOpenWishlist}
            onSearch={() => setSearchOpen(true)}
            onNavigate={navigateTo}
            theme={theme}
            onToggleTheme={handleToggleTheme}
          />
        }
        renderMarketplace={({ headerOpacity, headerY }) => (
          <MarketplaceShowcase
            onSelectDestination={handleShowcaseDestination}
            headerOpacity={headerOpacity}
            headerY={headerY}
          />
        )}
      />

      {/* Core Rengiv marketplace sections */}
      <main>
        <RentBuySection
          products={products}
          onAddToCart={handleAddToCart}
          wishlistedIds={wishlistedProductIds}
          onToggleWishlist={(id) => handleToggleWishlist("product", id)}
          highlightedId={highlightedId}
          mode={catalogMode}
          onModeChange={setCatalogMode}
        />

        <SellSection
          userListings={userListings}
          onPublishListing={handlePublishListing}
          onDeleteListing={handleDeleteListing}
          onJumpToCatalog={(id) => handleJumpToItem(id, "#rent-or-buy")}
        />

        <TransportSection
          providers={providers}
          bookings={transportBookings}
          onBookTransport={(booking) => setTransportBookings((prev) => [booking, ...prev])}
          onAddProvider={(provider) => setProviders((prev) => [provider, ...prev])}
        />

        <PropertiesSection
          properties={INITIAL_PROPERTIES}
          inquiries={propertyInquiries}
          onSubmitInquiry={(inquiry) => setPropertyInquiries((prev) => [inquiry, ...prev])}
          wishlistedIds={wishlistedPropertyIds}
          onToggleWishlist={(id) => handleToggleWishlist("property", id)}
          highlightedId={highlightedId}
        />

        <AuctionsSection
          lots={auctionLots}
          onPlaceBid={handlePlaceBid}
          onNavigate={navigateTo}
        />
      </main>

      <Footer theme={theme} onToggleTheme={handleToggleTheme} onNavigate={navigateTo} />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onCompleteOrder={handleCompleteOrder}
        lastOrderNumber={lastOrderNumber}
      />

      <WishlistDrawer
        open={wishlistOpen}
        items={resolvedWishlist}
        onClose={() => setWishlistOpen(false)}
        onRemoveItem={handleRemoveWishlistItem}
        onClearAll={handleClearWishlist}
        onAddToCart={handleAddToCart}
        onJumpToItem={handleJumpToItem}
        onNavigate={navigateTo}
      />

      <SearchModal
        open={searchOpen}
        products={products}
        providers={providers}
        properties={INITIAL_PROPERTIES}
        onClose={() => setSearchOpen(false)}
        onSelectResult={handleSelectSearchResult}
      />
    </div>
  );
}
