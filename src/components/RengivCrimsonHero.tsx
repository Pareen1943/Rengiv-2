import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUpRight, LogOut, Mail, Menu, Moon, Search, Sun, User, X } from "lucide-react";
import { HERO_PRIMARY_NAV } from "../utils/organicSculptureLogic";
import { useAuth } from "./auth/auth-provider";
import { useAuthGateway } from "./auth/auth-gateway";

export interface RengivCrimsonHeroProps {
  brand?: string;
  onNavigate?: (href: string) => void;
  onOpenSearchModal?: () => void;
  theme?: "light" | "dark";
  onToggleTheme?: () => void;
  className?: string;
}

const DRAWER_LINKS = [
  { label: "Explore", href: "#marketplace-showcase" },
  { label: "Marketplace", href: "#rent-or-buy" },
  { label: "About", href: "#ecosystem" },
  { label: "Sell or Rent Out", href: "#sell" },
  { label: "Transport", href: "#transport" },
  { label: "Properties", href: "#properties" },
  { label: "Auctions", href: "#auctions" },
  { label: "Elite Club", href: "/elite-club", accent: true },
  { label: "Contact", href: "/contact" },
];

export function RengivCrimsonHero({
  brand = "RENGIV",
  onNavigate,
  onOpenSearchModal,
  theme = "dark",
  onToggleTheme,
  className = "",
}: RengivCrimsonHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const { user, isAuthenticated, logout } = useAuth();
  const { openAuthDialog } = useAuthGateway();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const menuBtnRef = React.useRef<HTMLButtonElement>(null);
  const drawerRef = React.useRef<HTMLDivElement>(null);

  const displayBrand = brand.toUpperCase().replace(/\.+$/, "");

  React.useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      drawerRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    }, 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(href);
    }
    setMenuOpen(false);
  };

  const handleScrollExplore = () => {
    if (onNavigate) {
      onNavigate("#marketplace-showcase");
      return;
    }
    document.getElementById("marketplace-showcase")?.scrollIntoView({ behavior: "smooth" });
  };

  const headlineLines: { word: string; accent?: boolean; delay: number }[] = [
    { word: "ACCESS.", delay: 0.28 },
    { word: "SHARE.", delay: 0.42 },
    { word: "REPEAT.", accent: true, delay: 0.56 },
  ];

  return (
    <section
      id="top"
      data-testid="rengiv-crimson-hero"
      aria-label="Rengiv hero"
      className={`relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-[#050505] text-[#F5F5F5] lg:h-[100svh] lg:min-h-[680px] ${className}`}
    >
      {/* Layer 1 & 2: Near-black backdrop + Custom organic 3D crimson sculpture */}
      <div
        aria-hidden="true"
        data-testid="hero-logo-image"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent"
      >
        <img
          src="/assets/rengiv-logo.png"
          alt=""
          className="absolute right-[6%] top-1/2 w-[min(44vw,520px)] -translate-y-1/2 object-contain opacity-95 max-sm:right-[-6%] max-sm:top-[43%] max-sm:w-[min(74vw,420px)] max-sm:opacity-65"
        />
      </div>

      {/* Subtle obsidian edge scrims keeping headline, top nav, and mobile copy razor-legible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-[linear-gradient(90deg,rgba(5,5,5,0.68)_0%,rgba(5,5,5,0.28)_34%,transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-20 bg-[linear-gradient(to_bottom,rgba(5,5,5,0.72)_0%,rgba(5,5,5,0.24)_56%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[52%] bg-[linear-gradient(to_top,#050505_0%,rgba(5,5,5,0.88)_36%,rgba(5,5,5,0.28)_66%,transparent_100%)] sm:h-28 sm:bg-[linear-gradient(to_top,#050505_0%,rgba(5,5,5,0.34)_48%,transparent_100%)]"
      />

      {/* Minimal Transparent Navigation Bar (Zero glass container, zero backdrop blur over WebGL) */}
      <header className="relative z-30 flex h-[76px] w-full shrink-0 items-center justify-between gap-6 px-6 sm:px-10 lg:px-14">
        {/* Left: RENGIV wordmark */}
        <a
          href="#top"
          onClick={(e) => handleLinkClick(e, "#top")}
          data-testid="hero-brand-wordmark"
          className="shrink-0 whitespace-nowrap text-[15px] font-extrabold uppercase tracking-[0.26em] text-[#F5F5F5] transition-opacity hover:opacity-80"
        >
          {displayBrand}
          <span className="text-[#D92F42]">.</span>
        </a>

        {/* Center: Minimal uppercase typography links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-10 md:flex"
        >
          {HERO_PRIMARY_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
              className="group relative shrink-0 whitespace-nowrap py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-[#A1A1AA] transition-colors duration-200 hover:text-[#F5F5F5]"
            >
              {item.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#D92F42] transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Right: Contact icon + Menu icon */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, "/contact")}
            data-testid="hero-contact-link"
            aria-label="Contact Rengiv"
            className="inline-flex h-10 w-10 items-center justify-center text-[#F5F5F5]/80 transition-colors duration-200 hover:text-[#FF354F]"
          >
            <Mail className="h-[18px] w-[18px] stroke-[1.6]" aria-hidden="true" />
          </a>

          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            data-testid="hero-menu-button"
            aria-expanded={menuOpen}
            aria-controls="hero-nav-drawer"
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center text-[#F5F5F5]/90 transition-colors duration-200 hover:text-[#FF354F] cursor-pointer"
          >
            <Menu className="h-5 w-5 stroke-[1.7]" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Layer 3: Editorial Content (Left-aligned) + Lower-Right Scroll Indicator */}
      <div className="relative z-10 flex w-full flex-1 flex-col justify-end px-6 pb-12 pt-16 sm:justify-center sm:px-10 sm:pb-14 sm:pt-8 lg:px-14">
        <div className="max-w-[740px]">
          {/* Small introductory label */}
          <motion.p
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="mb-5 text-[11px] font-medium uppercase tracking-[0.26em] text-[#A1A1AA] sm:mb-6"
          >
            A CONNECTED WORLD OF POSSIBILITIES
          </motion.p>

          {/* Monumental condensed uppercase headline */}
          <h1
            data-testid="hero-headline"
            className="font-hero uppercase leading-[0.89] tracking-[0.01em] text-[clamp(4.2rem,17.5vw,6.2rem)] sm:text-[clamp(5.6rem,11.8vw,9rem)] lg:text-[clamp(6.2rem,9.8vw,10.2rem)]"
          >
            {headlineLines.map(({ word, accent, delay }) => (
              <span key={word} className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  initial={prefersReducedMotion ? { y: 0, opacity: 1 } : { y: "102%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.85,
                    delay,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`block ${accent ? "text-[#D92F42]" : "text-[#F5F5F5]"}`}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* Supporting copy */}
          <motion.p
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.75, delay: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-[36ch] text-[15px] font-light leading-[1.6] text-[#A1A1AA] sm:mt-7 sm:text-[16.5px]"
          >
            Rent, buy, sell and share — all in one place.
          </motion.p>

          {/* Restrained Minimal Crimson CTA */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.75, delay: 0.86, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex items-center gap-6 sm:mt-10"
          >
            <button
              type="button"
              onClick={handleScrollExplore}
              data-testid="hero-explore-cta"
              className="group inline-flex h-11 items-center gap-2.5 rounded-[2px] border border-[#D92F42]/80 bg-[#650D1B]/30 px-6 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#F5F5F5] transition-all duration-200 hover:border-[#FF354F] hover:bg-[#D92F42] active:scale-[0.985] cursor-pointer whitespace-nowrap"
            >
              <span>EXPLORE RENGIV</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-[#FF354F] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F5F5F5]"
                aria-hidden="true"
              />
            </button>
          </motion.div>
        </div>

        {/* Lower-Right Circular Scroll Indicator */}
        <motion.button
          type="button"
          onClick={handleScrollExplore}
          data-testid="hero-scroll-indicator"
          aria-label="Scroll down to explore Rengiv"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.8, delay: 1.0, ease: [0.16, 1, 0.3, 1] }}
          className="group absolute bottom-7 right-6 z-20 inline-flex h-20 w-20 items-center justify-center rounded-full border border-[#F5F5F5]/16 bg-[#050505]/50 text-[#F5F5F5]/90 transition-colors duration-200 hover:border-[#D92F42] hover:text-[#FF354F] sm:bottom-9 sm:right-10 sm:h-24 sm:w-24 lg:bottom-11 lg:right-14 cursor-pointer"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className={`absolute inset-0 h-full w-full ${prefersReducedMotion ? "" : "rg-spin-slow"}`}
          >
            <defs>
              <path
                id="rg-scroll-circle-path"
                d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
              />
            </defs>
            <text
              fill="currentColor"
              fontSize="10.2"
              fontWeight="500"
              letterSpacing="3.4"
              className="uppercase opacity-75"
            >
              <textPath href="#rg-scroll-circle-path" startOffset="0%">
                SCROLL DOWN • SCROLL DOWN •
              </textPath>
            </text>
          </svg>
          <ArrowDown
            className={`h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5 ${
              prefersReducedMotion ? "" : "rg-scroll-arrow"
            }`}
            aria-hidden="true"
          />
        </motion.button>
      </div>

      {/* Full-Screen Obsidian Navigation Drawer preserving all existing routes & account controls */}
      <div
        ref={drawerRef}
        id="hero-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        data-open={menuOpen}
        className={`fixed inset-0 z-50 flex flex-col bg-[#050505] px-6 py-6 text-[#F5F5F5] transition-all duration-300 sm:px-10 lg:px-14 ${
          menuOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-[65vh] w-[55vw] bg-[radial-gradient(ellipse_at_80%_20%,rgba(101,13,27,0.3),transparent_70%)]"
        />

        <div className="relative z-10 flex h-12 items-center justify-between">
          <span className="text-[15px] font-extrabold uppercase tracking-[0.26em] text-[#F5F5F5]">
            {displayBrand}
            <span className="text-[#D92F42]">.</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              menuBtnRef.current?.focus();
            }}
            aria-label="Close navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center text-[#F5F5F5]/85 transition-colors hover:text-[#FF354F] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="All sections" className="relative z-10 my-auto grid gap-2 sm:grid-cols-2 sm:gap-x-12 sm:gap-y-3 max-w-4xl">
          {DRAWER_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              tabIndex={menuOpen ? undefined : -1}
              onClick={(e) => handleLinkClick(e, link.href)}
              className={`font-hero text-[clamp(2rem,4.8vw,3.4rem)] uppercase leading-[1.06] tracking-[0.02em] transition-colors duration-200 ${
                link.accent
                  ? "text-[#D92F42] hover:text-[#FF354F]"
                  : "text-[#F5F5F5] hover:text-[#D92F42]"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-center gap-3">
            {onOpenSearchModal && (
              <button
                type="button"
                tabIndex={menuOpen ? undefined : -1}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSearchModal();
                }}
                data-testid="hero-quick-search"
                className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-white/14 px-4 text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#F5F5F5] transition-colors hover:border-[#D92F42] hover:text-[#FF354F] cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Search</span>
              </button>
            )}

            {onToggleTheme && (
              <button
                type="button"
                tabIndex={menuOpen ? undefined : -1}
                onClick={onToggleTheme}
                data-testid="hero-theme-toggle"
                aria-pressed={theme === "dark"}
                className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-white/14 px-4 text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#A1A1AA] transition-colors hover:border-white/30 hover:text-[#F5F5F5] cursor-pointer"
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                <span className="text-[12px] text-[#A1A1AA]">{user.email}</span>
                <button
                  type="button"
                  tabIndex={menuOpen ? undefined : -1}
                  data-testid="hero-logout-button"
                  onClick={() => {
                    setMenuOpen(false);
                    void logout();
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-[#D92F42]/60 px-4 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#FF354F] transition-colors hover:bg-[#D92F42] hover:text-[#F5F5F5] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Log out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                tabIndex={menuOpen ? undefined : -1}
                data-testid="hero-auth-button"
                onClick={() => {
                  setMenuOpen(false);
                  openAuthDialog("signup");
                }}
                className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-[#D92F42]/80 bg-[#650D1B]/35 px-5 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#F5F5F5] transition-colors hover:bg-[#D92F42] cursor-pointer"
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign up / Log in</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default RengivCrimsonHero;
