import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { RENGIV_DEFAULT_LINKS } from "./ui/pendulum-wipe-hero";
import { getThemeToggleMeta, type ThemeMode } from "../utils/themeLogic";

interface FooterProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (href: string) => void;
}

export function Footer({ theme, onToggleTheme, onNavigate }: FooterProps) {
  const toggleMeta = getThemeToggleMeta(theme);

  return (
    <footer className="border-t border-[#ded8cc] bg-[#ece7dd] py-14 text-[#141414] transition-colors duration-200 dark:border-white/10 dark:bg-[#0d0d0c] dark:text-[#ece7dd]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("#top");
              }}
              className="text-base font-bold uppercase tracking-[0.22em] text-[#141414] dark:text-[#f7f5f0]"
            >
              Rengiv
            </a>
            <p className="mt-2 max-w-md text-sm text-[#57534a] dark:text-[#a6a095]">
              Smart Local Rental &amp; Reuse Platform — rent or buy everyday products, give unused items a second life,
              coordinate local transport, and discover houses, rooms, and land.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
            {RENGIV_DEFAULT_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.href);
                }}
                className="text-sm font-medium text-[#4b473f] hover:text-[#141414] transition-colors whitespace-nowrap dark:text-[#b4aea2] dark:hover:text-[#f7f5f0]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-[#d6cfc0] pt-6 text-xs text-[#6e6a61] dark:border-white/10 dark:text-[#969084] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Rengiv. Built for neighborhood reuse and local exchange.</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>Rent or Buy · Sell · Transport · Properties</p>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-pressed={theme === "dark"}
              aria-label={toggleMeta.ariaLabel}
              data-testid="footer-theme-toggle"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#cfc8b9] bg-[#f7f5f0] px-3.5 text-xs font-medium text-[#141414] transition-colors hover:border-[#141414] dark:border-white/15 dark:bg-white/5 dark:text-[#ece7dd] dark:hover:border-white/35 cursor-pointer whitespace-nowrap"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
