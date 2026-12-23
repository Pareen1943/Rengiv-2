import * as React from "react";
import { Bookmark, Moon, ShoppingBag, Sun } from "lucide-react";
import { RENGIV_DEFAULT_LINKS } from "./ui/pendulum-wipe-hero";
import { getThemeToggleMeta, type ThemeMode } from "../utils/themeLogic";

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
      className={`fixed top-0 left-0 right-0 z-40 border-b border-[#e2ddd2] bg-[#f7f5f0]/95 backdrop-blur-md transition-[transform,background-color,border-color] duration-200 dark:border-white/10 dark:bg-[#111110]/95 ${
        visible ? "translate-y-0" : "-translate-y-full pointer-events-none"
      }`}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single clean text wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("#top");
          }}
          className="text-base font-bold uppercase tracking-[0.22em] text-[#141414] whitespace-nowrap shrink-0 dark:text-[#ece7dd]"
        >
          Rengiv
        </a>

        {/* Zone 2: 4 single-line feature navigation links */}
        <nav aria-label="Platform sections" className="hidden md:flex items-center gap-7">
          {RENGIV_DEFAULT_LINKS.map((link) => {
            const isActive = activeSection === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.href);
                }}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 py-1 ${
                  isActive
                    ? "border-[#1f5c45] text-[#141414] dark:border-[#8ec4ad] dark:text-[#f7f5f0]"
                    : "border-transparent text-[#57534a] hover:text-[#141414] dark:text-[#a6a095] dark:hover:text-[#f7f5f0]"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme switch, Wishlist counter & Cart action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={theme === "dark"}
            aria-label={toggleMeta.ariaLabel}
            data-testid="sticky-theme-toggle"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6cfc0] bg-[#ece7dd]/70 text-[#141414] transition-colors hover:border-[#141414] hover:bg-[#ece7dd] dark:border-white/15 dark:bg-white/5 dark:text-[#ece7dd] dark:hover:border-white/35 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Open wishlist, ${wishlistCount} ${wishlistCount === 1 ? "saved item" : "saved items"}`}
            data-testid="sticky-wishlist-button"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#d6cfc0] bg-[#ece7dd]/70 px-3 sm:px-3.5 text-xs font-semibold text-[#141414] transition-colors hover:border-[#141414] hover:bg-[#ece7dd] dark:border-white/15 dark:bg-white/5 dark:text-[#ece7dd] dark:hover:border-white/35 dark:hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bookmark
              className={`h-4 w-4 ${wishlistCount > 0 ? "fill-[#1f5c45] text-[#1f5c45] dark:fill-[#8ec4ad] dark:text-[#8ec4ad]" : ""}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Wishlist</span>
            <span className="font-mono tabular-nums">({wishlistCount})</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
            data-testid="sticky-cart-button"
            className="inline-flex h-10 items-center gap-1.5 sm:gap-2 rounded-full bg-[#141414] px-3.5 sm:px-4 text-xs font-semibold text-[#ece7dd] transition-colors hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#f7f5f0] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Cart</span>
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
