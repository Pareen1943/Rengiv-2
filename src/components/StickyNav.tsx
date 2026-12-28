import * as React from "react";
import { Bookmark, Moon, ShoppingBag, Sun } from "lucide-react";
import { RENGIV_DEFAULT_LINKS } from "./ui/pendulum-wipe-hero";
import { getThemeToggleMeta, type ThemeMode } from "../utils/themeLogic";
import { AccountButton } from "./auth/account-button";

interface StickyNavProps {
  visible: boolean;
  cartCount: number;
  wishlistCount: number;
  activeSection: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onNavigate: (href: string) => void;
}

/**
 * Floating Raycast-inspired frosted-glass navigation dock that emerges after
 * scrolling past the hero and showcase. Preserves a single-line 3-zone layout
 * across desktop and mobile without overcrowding.
 */
export function StickyNav({
  visible,
  cartCount,
  wishlistCount,
  activeSection,
  theme,
  onToggleTheme,
  onOpenWishlist,
  onOpenCart,
  onNavigate,
}: StickyNavProps) {
  const toggleMeta = getThemeToggleMeta(theme);

  return (
    <header
      aria-label="Site navigation"
      aria-hidden={!visible}
      className={`pointer-events-none fixed inset-x-0 top-3 z-40 px-3 sm:top-4 sm:px-6 transition-[transform,opacity,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? "visible translate-y-0 opacity-100" : "invisible -translate-y-6 opacity-0"
      }`}
    >
      <div
        className={`rg-surface-glass mx-auto flex h-13 max-w-6xl items-center justify-between gap-3 rounded-full px-3.5 sm:gap-6 sm:px-5 ${
          visible ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {/* Zone 1: Clean wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("#top");
          }}
          className="text-[13px] font-bold uppercase tracking-[0.26em] text-[#141413] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 dark:text-[#f5f1e8]"
        >
          Rengiv
        </a>

        {/* Zone 2: Single-line section links including Elite Club */}
        <nav aria-label="Platform sections" className="hidden lg:flex items-center gap-1">
          {RENGIV_DEFAULT_LINKS.map((link) => {
            const isActive = activeSection === link.href;
            const isElite = link.label === "Elite Club";
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.href);
                }}
                className={`relative rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? "bg-[#141413]/8 text-[#141413] dark:bg-white/10 dark:text-[#faf7f0]"
                    : isElite
                      ? "text-[#9f2b3a] hover:bg-[#9f2b3a]/8 dark:text-[#f29aa7] dark:hover:bg-[#f43f5e]/12"
                      : "text-[#5a564e] hover:bg-[#141413]/5 hover:text-[#141413] dark:text-[#b2ada2] dark:hover:bg-white/7 dark:hover:text-[#faf7f0]"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme, Wishlist, Cart */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={theme === "dark"}
            aria-label={toggleMeta.ariaLabel}
            data-testid="sticky-theme-toggle"
            className="rg-liquid-glass inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#141413]/12 bg-white/55 text-[#141413] hover:bg-white/80 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/[0.12] cursor-pointer shrink-0"
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Open wishlist, ${wishlistCount} ${wishlistCount === 1 ? "saved item" : "saved items"}`}
            data-testid="sticky-wishlist-button"
            className="rg-liquid-glass inline-flex h-9 items-center gap-1.5 rounded-full border border-[#141413]/12 bg-white/55 px-3 text-xs font-medium text-[#141413] hover:bg-white/80 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/[0.12] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${
                wishlistCount > 0
                  ? "fill-[#1f5c45] text-[#1f5c45] dark:fill-[#f2be72] dark:text-[#f2be72]"
                  : ""
              }`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Wishlist</span>
            <span className="font-mono text-[11px] tabular-nums opacity-85">{wishlistCount}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
            data-testid="sticky-cart-button"
            className="rg-liquid-glass-solid inline-flex h-9 items-center gap-1.5 rounded-full bg-[#141413] px-3.5 text-xs font-semibold text-[#f5f1e8] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cart</span>
            <span className="font-mono text-[11px] tabular-nums opacity-80">{cartCount}</span>
          </button>

          <AccountButton variant="sticky" />
        </div>
      </div>
    </header>
  );
}
