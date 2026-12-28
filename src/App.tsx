/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from "react";
import { RengivCrimsonHero } from "./components/RengivCrimsonHero";
import { StickyNav } from "./components/StickyNav";
import { ContainerScroll } from "./components/ui/container-scroll-animation";
import { MarketplaceScrollPreview } from "./components/MarketplaceScrollPreview";
import { EcosystemSection } from "./components/EcosystemSection";
import { RentBuySection } from "./components/RentBuySection";
import { SellSection } from "./components/SellSection";
import { TransportSection } from "./components/TransportSection";
import { PropertiesSection } from "./components/PropertiesSection";
import { AuctionsSection } from "./components/AuctionsSection";
import { FinalCtaSection } from "./components/FinalCtaSection";
import { CartDrawer, SearchModal, WishlistDrawer } from "./components/DrawersAndModals";
import { Footer } from "./components/Footer";
import { EliteClubPage } from "./components/EliteClubPage";
import {
  ContactPage,
  CookiePolicyPage,
  PrivacyPolicyPage,
  TermsPage,
} from "./components/LegalPages";
import { RegisterPage } from "./components/RegisterPage";
import { CookieConsent, CookieConsentProvider } from "./components/ui/cookie-consent";
import { GlassFilter } from "./components/ui/liquid-glass-button";
import { AuthProvider } from "./components/auth/auth-provider";
import { AuthGatewayProvider, useAuthGateway } from "./components/auth/auth-gateway";
import { AuthDialog } from "./components/auth/auth-dialog";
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
import { COOKIE_CONSENT_STORAGE_KEY } from "./utils/cookieConsentLogic";
import {
  PRIVACY_PATH,
  getRoutePath,
  resolveAppRoute,
  type AppPageRoute,
} from "./utils/legalLogic";

function AppContent({
  activeRoute,
  setActiveRoute,
  navigateTo,
}: {
  activeRoute: AppPageRoute;
  setActiveRoute: React.Dispatch<React.SetStateAction<AppPageRoute>>;
  navigateTo: (href: string) => void;
}) {
  const { requireAuth } = useAuthGateway();

  React.useEffect(() => {
    const syncRoute = () => {
      setActiveRoute(resolveAppRoute(window.location.pathname, window.location.hash));
    };
    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);

  const handleReturnFromEliteClub = React.useCallback(() => {
    if (window.location.pathname !== "/" || window.location.hash) {
      window.history.pushState({}, "", "/");
    }
    setActiveRoute("home");
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);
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
    if (typeof window === "undefined") return "dark";
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      stored = null;
    }
    return resolveInitialTheme(stored, true);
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

  const handleToggleWishlist = React.useCallback(
    (kind: WishlistItemKind, id: string) => {
      requireAuth(
        {
          action: "save_wishlist",
          label: kind === "property" ? "Save Property" : "Save Listing",
          destination: kind === "property" ? "#properties" : "#rent-or-buy",
          resourceId: id,
        },
        () => {
          setWishlistEntries((prev) => toggleWishlistEntry(prev, kind, id));
        }
      );
    },
    [requireAuth]
  );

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

  // Show slim sticky navigation once scrolled past the Hero and Container Scroll marketplace card.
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

      const ids = ["#ecosystem", "#rent-or-buy", "#sell", "#transport", "#properties", "#auctions"];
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

  const handleAddToCart = React.useCallback(
    (product: ProductListing, mode: "rent" | "buy"): boolean => {
      return requireAuth(
        {
          action: mode === "rent" ? "rent_item" : "buy_item",
          label: `${mode === "rent" ? "Rent" : "Buy"} · ${product.title}`,
          destination: "#rent-or-buy",
          resourceId: product.id,
        },
        () => {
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
        }
      );
    },
    [requireAuth]
  );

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
    requireAuth(
      {
        action: "checkout_order",
        label: "Confirm Local Request",
        destination: "#rent-or-buy",
      },
      () => {
        const orderNum = String(Math.floor(1000 + Math.random() * 9000));
        setLastOrderNumber(orderNum);
        setCart([]);
      }
    );
  }, [requireAuth]);

  const handlePublishListing = React.useCallback(
    (listing: ProductListing): boolean => {
      return requireAuth(
        {
          action: "publish_listing",
          label: `Publish · ${listing.title}`,
          destination: "#sell",
          resourceId: listing.id,
        },
        () => {
          setProducts((prev) => [listing, ...prev]);
        }
      );
    },
    [requireAuth]
  );

  const handleDeleteListing = React.useCallback(
    (id: string) => {
      requireAuth(
        {
          action: "delete_listing",
          label: "Remove Listing",
          destination: "#sell",
          resourceId: id,
        },
        () => {
          setProducts((prev) => prev.filter((p) => p.id !== id));
        }
      );
    },
    [requireAuth]
  );

  const handleBookTransport = React.useCallback(
    (booking: TransportBooking): boolean => {
      return requireAuth(
        {
          action: "book_transport",
          label: `Book Move · ${booking.providerName}`,
          destination: "#transport",
          resourceId: booking.providerId,
        },
        () => {
          setTransportBookings((prev) => [booking, ...prev]);
        }
      );
    },
    [requireAuth]
  );

  const handleAddProvider = React.useCallback(
    (provider: TransportProvider): boolean => {
      return requireAuth(
        {
          action: "register_transporter",
          label: "Offer Transport Services",
          destination: "#transport",
          resourceId: provider.id,
        },
        () => {
          setProviders((prev) => [provider, ...prev]);
        }
      );
    },
    [requireAuth]
  );

  const handleSubmitInquiry = React.useCallback(
    (inquiry: PropertyInquiry): boolean => {
      return requireAuth(
        {
          action: "submit_property_inquiry",
          label: `Tour · ${inquiry.propertyTitle}`,
          destination: "#properties",
          resourceId: inquiry.propertyId,
        },
        () => {
          setPropertyInquiries((prev) => [inquiry, ...prev]);
        }
      );
    },
    [requireAuth]
  );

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

  const handlePlaceBid = React.useCallback(
    (lotId: string, updatedLot: AuctionLot): boolean => {
      return requireAuth(
        {
          action: "place_bid",
          label: `Place Bid · ${updatedLot.title}`,
          destination: "#auctions",
          resourceId: lotId,
        },
        () => {
          setAuctionLots((prev) => prev.map((lot) => (lot.id === lotId ? updatedLot : lot)));
        }
      );
    },
    [requireAuth]
  );

  const renderActiveView = () => {
    if (activeRoute === "elite-club") {
      return <EliteClubPage onBack={handleReturnFromEliteClub} onNavigate={navigateTo} />;
    }
    if (activeRoute === "privacy") {
      return (
        <PrivacyPolicyPage
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onNavigate={navigateTo}
        />
      );
    }
    if (activeRoute === "terms") {
      return (
        <TermsPage theme={theme} onToggleTheme={handleToggleTheme} onNavigate={navigateTo} />
      );
    }
    if (activeRoute === "cookies") {
      return (
        <CookiePolicyPage
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onNavigate={navigateTo}
        />
      );
    }
    if (activeRoute === "contact") {
      return (
        <ContactPage theme={theme} onToggleTheme={handleToggleTheme} onNavigate={navigateTo} />
      );
    }
    if (activeRoute === "register") {
      return (
        <RegisterPage theme={theme} onToggleTheme={handleToggleTheme} onNavigate={navigateTo} />
      );
    }

    return (
      <div
        data-theme={theme}
        className="min-h-screen bg-[#f6f4ef] text-[#141413] transition-colors duration-300 dark:bg-[#070709] dark:text-[#f3f0e8]"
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

      {/* Cinematic organic 3D crimson hero flowing directly into the existing marketplace */}
      <RengivCrimsonHero
        brand="RENGIV"
        onNavigate={navigateTo}
        onOpenSearchModal={() => setSearchOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Scroll-driven 3D perspective reveal of the live Rengiv marketplace interface */}
      <div className="relative overflow-x-clip bg-[#f6f4f9] transition-colors duration-300 dark:bg-[#07060A]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_62%_60%_at_50%_0%,rgba(147,51,234,0.12),transparent_72%)] dark:bg-[radial-gradient(ellipse_62%_60%_at_50%_0%,rgba(147,51,234,0.22),transparent_72%)]"
        />
        <ContainerScroll
          id="marketplace-showcase"
          titleComponent={
            <div className="px-2 pb-6 sm:pb-10">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-purple-700 dark:text-purple-300/90">
                Inside Rengiv
              </p>
              <h2 className="mt-3 text-3xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[#141413] sm:text-5xl md:text-[3.5rem] dark:text-white">
                One connected marketplace.
                <span className="mt-1 block bg-gradient-to-r from-[#2e1065] via-purple-600 to-fuchsia-500 bg-clip-text font-light text-transparent dark:from-white dark:via-purple-200 dark:to-purple-400">
                  Ready the moment you scroll.
                </span>
              </h2>
            </div>
          }
        >
          <MarketplaceScrollPreview
            products={products}
            properties={INITIAL_PROPERTIES}
            providers={providers}
            cartCount={cartCount}
            wishlistCount={resolvedWishlist.length}
            wishlistedProductIds={wishlistedProductIds}
            wishlistedPropertyIds={wishlistedPropertyIds}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            onOpenCart={handleOpenCart}
            onOpenSearch={() => setSearchOpen(true)}
            onJumpToItem={handleJumpToItem}
            onSelectCatalogMode={setCatalogMode}
            onNavigate={navigateTo}
          />
        </ContainerScroll>
      </div>

      {/* Core Rengiv marketplace sections */}
      <main>
        <EcosystemSection
          onOpenSearch={() => setSearchOpen(true)}
          onNavigate={navigateTo}
        />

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
          onBookTransport={handleBookTransport}
          onAddProvider={handleAddProvider}
        />

        <PropertiesSection
          properties={INITIAL_PROPERTIES}
          inquiries={propertyInquiries}
          onSubmitInquiry={handleSubmitInquiry}
          wishlistedIds={wishlistedPropertyIds}
          onToggleWishlist={(id) => handleToggleWishlist("property", id)}
          highlightedId={highlightedId}
        />

        <AuctionsSection
          lots={auctionLots}
          onPlaceBid={handlePlaceBid}
          onNavigate={navigateTo}
        />

        <FinalCtaSection onNavigate={navigateTo} />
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
  };

  return (
    <CookieConsentProvider storageKey={COOKIE_CONSENT_STORAGE_KEY}>
      <GlassFilter />
      {renderActiveView()}
      <CookieConsent
        position="fixed"
        privacyHref={PRIVACY_PATH}
        onPrivacyClick={() => navigateTo(PRIVACY_PATH)}
      />
      <AuthDialog />
    </CookieConsentProvider>
  );
}

export default function App() {
  const [activeRoute, setActiveRoute] = React.useState<AppPageRoute>(() => {
    if (typeof window === "undefined") return "home";
    return resolveAppRoute(window.location.pathname, window.location.hash);
  });

  const navigateTo = React.useCallback(
    (href: string) => {
      if (href === "#top") {
        if (activeRoute !== "home") {
          window.history.pushState({}, "", "/");
          setActiveRoute("home");
          window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "auto" }));
          return;
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (href.startsWith("/")) {
        const nextRoute = resolveAppRoute(href, "");
        const targetPath = getRoutePath(nextRoute);
        if (window.location.pathname !== targetPath) {
          window.history.pushState({}, "", targetPath);
        }
        setActiveRoute(nextRoute);
        window.scrollTo({ top: 0, behavior: "auto" });
        return;
      }

      if (href.startsWith("#")) {
        if (activeRoute !== "home") {
          window.history.pushState({}, "", "/");
          setActiveRoute("home");
          window.setTimeout(() => {
            const el = document.querySelector(href);
            if (el) {
              el.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }, 80);
          return;
        }
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    },
    [activeRoute]
  );

  return (
    <AuthProvider>
      <AuthGatewayProvider onNavigate={navigateTo}>
        <AppContent
          activeRoute={activeRoute}
          setActiveRoute={setActiveRoute}
          navigateTo={navigateTo}
        />
      </AuthGatewayProvider>
    </AuthProvider>
  );
}
