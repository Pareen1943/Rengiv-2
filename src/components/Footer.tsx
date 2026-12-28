import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { RENGIV_DEFAULT_LINKS } from "./ui/pendulum-wipe-hero";
import { getThemeToggleMeta, type ThemeMode } from "../utils/themeLogic";
import { ELITE_CLUB_PATH } from "../utils/eliteClubLogic";
import { useCookieConsent } from "./ui/cookie-consent";
import {
  CONTACT_PATH,
  COOKIE_POLICY_PATH,
  PRIVACY_PATH,
  REGISTER_PATH,
  TERMS_PATH,
} from "../utils/legalLogic";

interface FooterProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (href: string) => void;
}

export function Footer({ theme, onToggleTheme, onNavigate }: FooterProps) {
  const toggleMeta = getThemeToggleMeta(theme);
  const { openSettings } = useCookieConsent();

  return (
    <footer className="bg-[#eae6dc] py-16 text-[#141413] transition-colors duration-300 dark:bg-[#060608] dark:text-[#ece7dd]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("#top");
              }}
              className="text-sm font-bold uppercase tracking-[0.28em] text-[#141413] dark:text-[#faf7f0]"
            >
              Rengiv
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#5a564e] dark:text-[#9c968b]">
              Smart Local Rental &amp; Reuse Platform — borrow or buy everyday gear, give unused items a second life,
              move with local carriers, and discover houses, rooms, and land.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 md:col-span-8">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6b665d] dark:text-[#7f7a70]">
                Marketplace
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { label: "Rent or Buy", href: "#rent-or-buy" },
                  { label: "Sell or Rent Out", href: "#sell" },
                  { label: "Auctions", href: "#auctions" },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(item.href);
                      }}
                      className="text-[#4b473f] transition-colors hover:text-[#141413] dark:text-[#b2ada2] dark:hover:text-[#faf7f0]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6b665d] dark:text-[#7f7a70]">
                Logistics &amp; Space
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { label: "How It Works", href: "#ecosystem" },
                  { label: "Transport", href: "#transport" },
                  { label: "Properties", href: "#properties" },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(item.href);
                      }}
                      className="text-[#4b473f] transition-colors hover:text-[#141413] dark:text-[#b2ada2] dark:hover:text-[#faf7f0]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6b665d] dark:text-[#7f7a70]">
                Membership
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href={ELITE_CLUB_PATH}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(ELITE_CLUB_PATH);
                    }}
                    className="font-medium text-[#9f2b3a] transition-colors hover:text-[#7c1d2a] dark:text-[#f29aa7] dark:hover:text-[#ffd2d9]"
                  >
                    Elite Club
                  </a>
                </li>
                <li>
                  <a
                    href={REGISTER_PATH}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(REGISTER_PATH);
                    }}
                    data-testid="footer-register-link"
                    className="text-[#4b473f] transition-colors hover:text-[#141413] dark:text-[#b2ada2] dark:hover:text-[#faf7f0]"
                  >
                    Create Account
                  </a>
                </li>
                {RENGIV_DEFAULT_LINKS.filter((l) => l.label !== "Elite Club").slice(0, 1).map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(link.href);
                      }}
                      className="text-[#4b473f] transition-colors hover:text-[#141413] dark:text-[#b2ada2] dark:hover:text-[#faf7f0]"
                    >
                      Explore Catalog
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6b665d] dark:text-[#7f7a70]">
                Legal &amp; Support
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { label: "Terms & Conditions", href: TERMS_PATH },
                  { label: "Privacy Policy", href: PRIVACY_PATH },
                  { label: "Cookie Policy", href: COOKIE_POLICY_PATH },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(item.href);
                      }}
                      className="text-[#4b473f] transition-colors hover:text-[#141413] dark:text-[#b2ada2] dark:hover:text-[#faf7f0]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={openSettings}
                    data-testid="footer-cookie-settings"
                    className="text-left text-[#4b473f] transition-colors hover:text-[#141413] dark:text-[#b2ada2] dark:hover:text-[#faf7f0] cursor-pointer"
                  >
                    Cookie Settings
                  </button>
                </li>
                <li>
                  <a
                    href={CONTACT_PATH}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(CONTACT_PATH);
                    }}
                    className="text-[#4b473f] transition-colors hover:text-[#141413] dark:text-[#b2ada2] dark:hover:text-[#faf7f0]"
                  >
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-[#141413]/10 pt-6 text-xs text-[#6b665d] dark:border-white/[0.08] dark:text-[#868178] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Rengiv. Built for neighborhood reuse and local exchange.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Rent or Buy · Sell · Transport · Properties</span>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-pressed={theme === "dark"}
              aria-label={toggleMeta.ariaLabel}
              data-testid="footer-theme-toggle"
              className="rg-liquid-glass inline-flex h-9 items-center gap-2 rounded-full border border-[#141413]/12 bg-white/55 px-3.5 text-xs font-medium text-[#141413] hover:bg-white/85 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/[0.12] cursor-pointer whitespace-nowrap"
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
