"use client";

import * as React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  MapPin,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  X,
} from "lucide-react";
import {
  SWING,
  angleFrom,
  dropIn,
  stepSwing,
  type Pt,
  type Swing,
} from "../utils/pendulumPhysics";
import {
  SPATIAL_CATEGORIES,
  STOP_ANGLES,
  angleToCategoryIndex,
  computeParallaxOffset,
  getMagneticPendulumTorque,
  type SpatialCategorySpec,
  type SpatialHeroCardItem,
} from "../utils/spatialHeroLogic";
import { RENGIV_DEFAULT_LINKS, type WipeLink } from "./ui/pendulum-wipe-hero";

export interface SpatialPendulumHeroProps {
  height?: number | string;
  brand?: string;
  links?: WipeLink[];
  bagCount?: number;
  onBag?: () => void;
  wishlistCount?: number;
  onWishlist?: () => void;
  onSearch?: () => void;
  onNavigate?: (href: string) => void;
  onSelectCatalogMode?: (mode: "rent" | "buy") => void;
  onInspectItem?: (id: string, href: string) => void;
  theme?: "light" | "dark";
  onToggleTheme?: () => void;
  className?: string;
}

const spatialStyles = `
.sph-root {
  position: relative;
  width: 100%;
  overflow: hidden;
  isolation: isolate;
  background-color: #070709;
  color: #f3efe7;
  font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
}

.sph-glass-panel {
  background: linear-gradient(
    158deg,
    rgba(255, 248, 232, 0.085) 0%,
    rgba(16, 15, 19, 0.58) 46%,
    rgba(9, 9, 12, 0.78) 100%
  );
  backdrop-filter: blur(24px) saturate(140%);
  -webkit-backdrop-filter: blur(24px) saturate(140%);
  border: 1px solid rgba(255, 248, 232, 0.13);
  box-shadow:
    0 22px 58px -22px rgba(0, 0, 0, 0.9),
    inset 0 1px 0 rgba(255, 248, 232, 0.2);
  transition:
    transform 280ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 240ms ease,
    box-shadow 280ms cubic-bezier(0.16, 1, 0.3, 1),
    background 240ms ease;
}

.sph-glass-panel:hover {
  transform: translateY(-3px);
  border-color: rgba(242, 190, 114, 0.44);
  box-shadow:
    0 28px 68px -22px rgba(0, 0, 0, 0.94),
    0 0 42px -18px rgba(242, 190, 114, 0.28),
    inset 0 1px 0 rgba(255, 248, 232, 0.3);
}

.sph-glass-detail {
  background: linear-gradient(
    162deg,
    rgba(28, 24, 24, 0.86) 0%,
    rgba(13, 12, 16, 0.92) 56%,
    rgba(8, 8, 11, 0.96) 100%
  );
  backdrop-filter: blur(28px) saturate(145%);
  -webkit-backdrop-filter: blur(28px) saturate(145%);
  border: 1px solid rgba(242, 190, 114, 0.32);
  box-shadow:
    0 34px 92px -18px rgba(0, 0, 0, 0.96),
    0 0 60px -26px rgba(242, 190, 114, 0.24),
    inset 0 1px 0 rgba(255, 248, 232, 0.26);
}

.sph-charmbox {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 22;
  filter:
    drop-shadow(0 18px 24px rgba(0, 0, 0, 0.68))
    drop-shadow(0 0 24px rgba(242, 178, 84, 0.2));
  will-change: transform;
}

.sph-charm-btn {
  position: relative;
  display: block;
  padding: 0;
  margin: 0;
  border: 0;
  background: transparent;
  cursor: grab;
  touch-action: none;
  transform-origin: 50% 1%;
  -webkit-tap-highlight-color: transparent;
}

.sph-charm-btn:active {
  cursor: grabbing;
}

.sph-charm-btn:focus-visible {
  outline: 2px solid #f0b65e;
  outline-offset: 6px;
  border-radius: 9999px;
}

.sph-diorama-layer {
  transition:
    opacity 780ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 920ms cubic-bezier(0.16, 1, 0.3, 1);
  will-change: opacity, transform;
}

.sph-vignette {
  background:
    linear-gradient(90deg, rgba(7, 7, 9, 0.88) 0%, rgba(7, 7, 9, 0.4) 34%, rgba(7, 7, 9, 0.08) 54%, rgba(7, 7, 9, 0.46) 80%, rgba(7, 7, 9, 0.9) 100%),
    linear-gradient(180deg, rgba(7, 7, 9, 0.78) 0%, rgba(7, 7, 9, 0.08) 24%, rgba(7, 7, 9, 0.06) 68%, rgba(7, 7, 9, 0.95) 100%);
}

@keyframes sph-card-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.sph-card-enter {
  animation: sph-card-in 380ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.sph-sheet {
  transition:
    transform 420ms cubic-bezier(0.16, 1, 0.3, 1),
    visibility 0s 420ms;
  visibility: hidden;
  transform: translateY(-102%);
}

.sph-sheet[data-open="true"] {
  visibility: visible;
  transform: translateY(0);
  transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1);
}

.sph-root a:focus-visible,
.sph-root button:focus-visible {
  outline: 2px solid #f0b65e;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .sph-diorama-layer,
  .sph-glass-panel,
  .sph-card-enter,
  .sph-sheet {
    animation: none;
    transition: none;
  }
  .sph-glass-panel:hover {
    transform: none;
  }
}
`;

/**
 * Brushed-silver Rengiv circular-exchange medallion charm (exact 240×292 geometry
 * preserved from the original PendulumWipeHero, warmed subtly with amber rim glint).
 */
const RengivCharmSvg = () => (
  <svg viewBox="0 0 240 292" fill="none" className="h-full w-full pointer-events-none" aria-hidden="true">
    <defs>
      <linearGradient id="sph-silver-ring" x1="40" y1="12" x2="200" y2="270" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#faf4e8" />
        <stop offset="30%" stopColor="#d4c7b4" />
        <stop offset="56%" stopColor="#8a7f72" />
        <stop offset="82%" stopColor="#e6d6bc" />
        <stop offset="100%" stopColor="#5e564d" />
      </linearGradient>
      <linearGradient id="sph-silver-face" x1="56" y1="84" x2="188" y2="246" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ece4d6" />
        <stop offset="48%" stopColor="#b5aa99" />
        <stop offset="100%" stopColor="#6c645a" />
      </linearGradient>
      <linearGradient id="sph-core" x1="78" y1="108" x2="162" y2="222" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#231f1c" />
        <stop offset="100%" stopColor="#0f0d0c" />
      </linearGradient>
    </defs>

    <circle cx="120" cy="24" r="17" stroke="url(#sph-silver-ring)" strokeWidth="10" />
    <rect x="108" y="40" width="24" height="32" rx="9" fill="url(#sph-silver-ring)" stroke="#4c453e" strokeWidth="2" />
    <circle cx="120" cy="172" r="102" fill="url(#sph-silver-ring)" stroke="#4c453e" strokeWidth="3" />
    <circle cx="120" cy="172" r="88" fill="url(#sph-silver-face)" stroke="#fff4de" strokeWidth="2" strokeOpacity="0.65" />
    <circle cx="120" cy="172" r="68" fill="url(#sph-core)" stroke="#3e362e" strokeWidth="2" />
    <path d="M84 162 A38 38 0 0 1 151 149" stroke="#f5ebd8" strokeWidth="9" strokeLinecap="round" />
    <path d="M142 136 L157 151 L138 156" stroke="#f5ebd8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M156 182 A38 38 0 0 1 89 195" stroke="#f5ebd8" strokeWidth="9" strokeLinecap="round" />
    <path d="M98 208 L83 193 L102 188" stroke="#f5ebd8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="120" cy="172" r="7" fill="url(#sph-silver-ring)" />
  </svg>
);

export function SpatialPendulumHero({
  height = "100svh",
  brand = "Rengiv",
  links = RENGIV_DEFAULT_LINKS,
  bagCount = 0,
  onBag,
  wishlistCount = 0,
  onWishlist,
  onSearch,
  onNavigate,
  onSelectCatalogMode,
  onInspectItem,
  theme = "dark",
  onToggleTheme,
  className,
}: SpatialPendulumHeroProps) {
  const rootRef = React.useRef<HTMLElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const ropeRef = React.useRef<SVGLineElement>(null);
  const ropeShRef = React.useRef<SVGLineElement>(null);
  const ropeHiRef = React.useRef<SVGLineElement>(null);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const charmRef = React.useRef<HTMLButtonElement>(null);
  const menuBtnRef = React.useRef<HTMLButtonElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = React.useState<number>(0);
  const [expandedCard, setExpandedCard] = React.useState<SpatialHeroCardItem | null>(null);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [size, setSize] = React.useState({ w: 1440, h: 900 });
  const [reducedMotion, setReducedMotion] = React.useState(false);

  // Physics + pointer state kept in ref so the 240 Hz loop never restarts on React renders.
  const live = React.useRef({
    s: { a1: STOP_ANGLES[0], w1: 0, a2: STOP_ANGLES[0], w2: 0 } as Swing,
    activeIndex: 0,
    targetIndex: 0,
    w: 1440,
    h: 900,
    drag: null as null | {
      id: number;
      to: number;
      hist: [number, number][];
      moved: number;
      x0: number;
      y0: number;
    },
    lastUser: -1e9,
    t0: 0,
    reduced: false,
    parallaxTarget: { nx: 0, ny: 0 },
    parallaxCurr: { nx: 0, ny: 0 },
  });

  // Geometry: machined pivot mounted just beneath the header bar so the cord never cuts across nav links
  // and all four calibrated arc stops stay cleanly inside the diorama arena on desktop, tablet, and phone.
  const geo = React.useCallback((w: number, h: number) => {
    const mobile = w < 768;
    const tablet = w >= 768 && w < 1100;
    const px = w / 2;
    const py = mobile ? 74 : 78;
    const maxAngleSin = Math.sin(0.52);
    const L = mobile
      ? Math.max(185, Math.min((w * 0.295) / maxAngleSin, h * 0.28))
      : tablet
        ? Math.max(300, Math.min((w * 0.30) / maxAngleSin, h * 0.48))
        : Math.max(380, Math.min(((w - 820) * 0.45) / maxAngleSin, h * 0.56));
    const arcY = py + L;
    const charmSize = mobile ? 48 : tablet ? 64 : Math.max(66, Math.min(78, h * 0.085));
    return { px, py, p: [px, py] as Pt, L, arcY, charmSize, mobile };
  }, []);

  React.useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        live.current.w = r.width;
        live.current.h = r.height;
        setSize({ w: r.width, h: r.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Main physics + parallax loop (reusing fixed-step stepSwing from pendulumPhysics.ts).
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const st = live.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    st.reduced = mq.matches;
    setReducedMotion(mq.matches);
    const onMq = () => {
      st.reduced = mq.matches;
      setReducedMotion(mq.matches);
    };
    mq.addEventListener("change", onMq);

    let raf = 0;
    let last = performance.now();
    st.t0 = last;
    let acc = 0;
    let visible = true;
    const io = new IntersectionObserver((es) => {
      visible = es[0] ? es[0].isIntersecting : true;
    });
    io.observe(el);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const dtw = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { w, h } = st;
      if (!w || !h) return;
      const { px, py, L, charmSize } = geo(w, h);
      const t = (now - st.t0) / 1000;
      const s = st.s;

      if (st.reduced) {
        const target = STOP_ANGLES[st.targetIndex];
        s.a1 = target;
        s.a2 = target;
        s.w1 = 0;
        s.w2 = 0;
      } else {
        const target = STOP_ANGLES[st.targetIndex];
        const torque = st.drag ? 0 : getMagneticPendulumTorque(s, target);
        acc += dtw;
        let steps = 0;
        while (acc >= SWING.dt && steps < 40) {
          stepSwing(s, torque, st.drag ? st.drag.to : null);
          acc -= SWING.dt;
          steps++;
        }
        if (steps >= 40) acc = 0;

        // While dragging, preview the category directly as the rod crosses stops.
        if (st.drag) {
          const nextIdx = angleToCategoryIndex(s.a1, st.activeIndex, 0.04);
          if (nextIdx !== st.activeIndex) {
            st.activeIndex = nextIdx;
            st.targetIndex = nextIdx;
            setActiveIndex(nextIdx);
            setExpandedCard(null);
          }
        }
      }

      // Apply subtle compositor-only parallax to the glass diorama stage.
      const lerp = st.reduced ? 1 : 0.065;
      st.parallaxCurr.nx += (st.parallaxTarget.nx - st.parallaxCurr.nx) * lerp;
      st.parallaxCurr.ny += (st.parallaxTarget.ny - st.parallaxCurr.ny) * lerp;
      const pxRes = computeParallaxOffset(st.parallaxCurr.nx, st.parallaxCurr.ny, 1, st.reduced);
      const stage = stageRef.current;
      if (stage) {
        stage.style.transform = st.reduced
          ? "none"
          : `perspective(1400px) translate3d(${pxRes.x}px, ${pxRes.y}px, 0) rotateX(${pxRes.rotateX}deg) rotateY(${pxRes.rotateY}deg) scale(1.045)`;
      }

      // Draw physical cord & sculpted medallion charm along the arc.
      const drop = st.reduced ? 1 : dropIn(t);
      const rl = L * drop;
      const a = s.a1;
      const rx = px + rl * Math.sin(a);
      const ry = py + rl * Math.cos(a);

      const rope = ropeRef.current;
      const ropeSh = ropeShRef.current;
      const ropeHi = ropeHiRef.current;
      if (rope && ropeSh && ropeHi) {
        const hx = -0.75 * Math.cos(a);
        const hy = 0.75 * Math.sin(a);
        for (const [ln, dx, dy] of [
          [rope, 0, 0],
          [ropeSh, 8, 12],
          [ropeHi, hx, hy],
        ] as [SVGLineElement, number, number][]) {
          ln.setAttribute("x1", (px + dx).toFixed(2));
          ln.setAttribute("y1", (py + dy).toFixed(2));
          ln.setAttribute("x2", (rx + dx).toFixed(2));
          ln.setAttribute("y2", (ry + dy).toFixed(2));
        }
      }

      const box = boxRef.current;
      const ch = charmRef.current;
      if (box && ch) {
        box.style.transform = `translate3d(${(rx - charmSize / 2).toFixed(2)}px, ${(ry - charmSize * 0.015).toFixed(2)}px, 0)`;
        ch.style.transform = `rotate(${(-s.a2).toFixed(5)}rad)`;
      }
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, [geo]);

  // Menu sheet Escape focus return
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

  const selectCategory = React.useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(SPATIAL_CATEGORIES.length - 1, index));
    live.current.targetIndex = clamped;
    live.current.activeIndex = clamped;
    live.current.lastUser = performance.now();
    setActiveIndex(clamped);
    setExpandedCard(null);
  }, []);

  const localPt = (e: { clientX: number; clientY: number }): Pt => {
    const r = rootRef.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  const onCharmDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = live.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { p } = geo(st.w, st.h);
    const q = localPt(e);
    const a = Math.max(-0.72, Math.min(0.72, angleFrom(p, q)));
    st.drag = {
      id: e.pointerId,
      to: a,
      hist: [[performance.now(), a]],
      moved: 0,
      x0: q[0],
      y0: q[1],
    };
    st.lastUser = performance.now();
  };

  const onCharmMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = live.current;
    const d = st.drag;
    if (!d || d.id !== e.pointerId) return;
    const { p } = geo(st.w, st.h);
    const q = localPt(e);
    const a = Math.max(-0.72, Math.min(0.72, angleFrom(p, q)));
    d.to = a;
    d.moved = Math.max(d.moved, Math.hypot(q[0] - d.x0, q[1] - d.y0));
    const now = performance.now();
    d.hist.push([now, a]);
    while (d.hist.length > 2 && now - d.hist[0][0] > 90) d.hist.shift();
    st.lastUser = now;
  };

  const onCharmUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = live.current;
    const d = st.drag;
    if (!d || d.id !== e.pointerId) return;
    st.drag = null;
    st.lastUser = performance.now();

    // Quick click on medallion cycles smoothly to the next pendulum stop.
    if (d.moved < 8) {
      selectCategory((st.activeIndex + 1) % SPATIAL_CATEGORIES.length);
      return;
    }

    const h0 = d.hist[0];
    const h1 = d.hist[d.hist.length - 1];
    const dt = (h1[0] - h0[0]) / 1000;
    let vel = 0;
    if (dt > 0.008) {
      vel = Math.max(-2.6, Math.min(2.6, (h1[1] - h0[1]) / dt));
      st.s.w1 = vel;
    }

    // Project lightly along flick velocity so swift gestures feel responsive & weighty.
    const projectedAngle = st.s.a1 + vel * 0.14;
    const nextIdx = angleToCategoryIndex(projectedAngle, st.activeIndex, 0.02);
    selectCategory(nextIdx);
  };

  const onCharmKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectCategory(activeIndex - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      selectCategory(activeIndex + 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectCategory((activeIndex + 1) % SPATIAL_CATEGORIES.length);
    }
  };

  const onRootPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = rootRef.current?.getBoundingClientRect();
    if (!r) return;
    live.current.parallaxTarget = {
      nx: ((e.clientX - r.left) / r.width) * 2 - 1,
      ny: ((e.clientY - r.top) / r.height) * 2 - 1,
    };
  };

  const onRootPointerLeave = () => {
    live.current.parallaxTarget = { nx: 0, ny: 0 };
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(href);
    }
    setMenuOpen(false);
  };

  const handleExploreNearby = () => {
    const cat = SPATIAL_CATEGORIES[activeIndex];
    if (cat.catalogMode && onSelectCatalogMode) {
      onSelectCatalogMode(cat.catalogMode);
    }
    if (onNavigate) {
      onNavigate(cat.ctaHref);
    }
  };

  const handleCardAction = (card: SpatialHeroCardItem) => {
    if (card.catalogMode && onSelectCatalogMode) {
      onSelectCatalogMode(card.catalogMode);
    }
    setExpandedCard(null);
    if (card.linkedItemId && onInspectItem) {
      onInspectItem(card.linkedItemId, card.destinationHref);
    } else if (onNavigate) {
      onNavigate(card.destinationHref);
    }
  };

  const activeCategory: SpatialCategorySpec = SPATIAL_CATEGORIES[activeIndex];
  const { px, py, L, charmSize, mobile } = geo(size.w, size.h);

  // Calibrated arc SVG path aligned mathematically with the pendulum cord radius.
  const arcMin = -0.64;
  const arcMax = 0.64;
  const arcStartX = px + L * Math.sin(arcMin);
  const arcStartY = py + L * Math.cos(arcMin);
  const arcEndX = px + L * Math.sin(arcMax);
  const arcEndY = py + L * Math.cos(arcMax);

  return (
    <section
      id="top"
      ref={rootRef}
      data-testid="spatial-pendulum-hero"
      data-active-category={activeCategory.id}
      aria-label="Rengiv interactive spatial marketplace hero"
      className={`sph-root ${className ?? ""}`}
      style={{ height, minHeight: mobile ? 680 : 660 }}
      onPointerMove={onRootPointerMove}
      onPointerLeave={onRootPointerLeave}
    >
      <style>{spatialStyles}</style>

      {/* Atmospheric glass-enclosed miniature neighbourhood diorama stage with pointer parallax */}
      <div
        ref={stageRef}
        className="pointer-events-none absolute inset-0 z-0"
        style={{ transformOrigin: "50% 52%" }}
        aria-hidden="true"
      >
        {SPATIAL_CATEGORIES.map((cat, i) => {
          const isActive = i === activeIndex;
          return (
            <img
              key={cat.id}
              src={cat.dioramaImage}
              alt=""
              referrerPolicy="no-referrer"
              className="sph-diorama-layer absolute inset-0 h-full w-full object-cover"
              style={{
                opacity: isActive ? 1 : 0,
                objectPosition: mobile ? "50% 42%" : "52% 48%",
                transform: isActive ? "scale(1)" : reducedMotion ? "scale(1)" : "scale(1.035)",
                transformOrigin: cat.focalOrigin,
              }}
            />
          );
        })}
      </div>

      {/* Subtle warm ambient bounce & restrained crimson rim light */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(52% 48% at 50% 56%, rgba(242, 178, 86, 0.08), transparent 72%), radial-gradient(36% 42% at 88% 72%, rgba(220, 38, 60, 0.09), transparent 75%)",
        }}
      />

      {/* Contrast vignette keeping the glowing miniature centre crisp while securing readable text */}
      <div className="sph-vignette pointer-events-none absolute inset-0 z-[2]" aria-hidden="true" />

      {/* Top Glass Header (Preserves all Rengiv navigation including Elite Club) */}
      <header className="relative z-30 mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
        <a
          href="#top"
          onClick={(e) => handleLinkClick(e, "#top")}
          className="text-[14px] font-bold tracking-[0.28em] text-[#f5f0e6] uppercase whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
        >
          {brand}
        </a>

        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-1 rounded-full border border-white/[0.09] bg-[#0b0b0e]/55 px-2 py-1.5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
        >
          {links.map((link) => {
            const isElite = link.label === "Elite Club";
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium tracking-[0.01em] transition-colors whitespace-nowrap shrink-0 ${
                  isElite
                    ? "text-[#f7a8b4] hover:bg-[#f43f5e]/15 hover:text-[#ffd2d9]"
                    : "text-[#ded7ca] hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              data-testid="hero-theme-toggle"
              aria-pressed={theme === "dark"}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-[#e7e0d4] transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
              <span className="hidden xl:inline">{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSearch}
            aria-label="Search Rengiv"
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-medium text-[#e7e0d4] transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="hidden xl:inline">Search</span>
          </button>
          {onWishlist && (
            <button
              type="button"
              onClick={onWishlist}
              data-testid="hero-wishlist-button"
              aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? "saved item" : "saved items"}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-medium text-[#e7e0d4] transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap"
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              <span className="inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-[#f3efe7] px-1.5 text-[11px] font-semibold text-[#11100f] tabular-nums">
                {wishlistCount}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onBag}
            data-testid="hero-cart-button"
            aria-label={`Cart, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-medium text-[#e7e0d4] transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-[#f3efe7] px-1.5 text-[11px] font-semibold text-[#11100f] tabular-nums">
              {bagCount}
            </span>
          </button>
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label="Open menu"
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-full text-[#e7e0d4] transition-colors hover:bg-white/10 cursor-pointer"
          >
            <Menu className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Calibrated Pendulum Arc Track & Physical Cord (Central Interactive Controller) */}
      <svg
        className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Subtle engraved arc rail showing the pendulum's sweeping travel */}
        <path
          d={`M ${arcStartX.toFixed(1)} ${arcStartY.toFixed(1)} A ${L.toFixed(1)} ${L.toFixed(1)} 0 0 0 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
          fill="none"
          stroke="rgba(245, 232, 208, 0.22)"
          strokeWidth={1.2}
          strokeDasharray="3 6"
        />

        {/* Stop tick notches along the calibrated arc */}
        {SPATIAL_CATEGORIES.map((cat, i) => {
          const isActive = i === activeIndex;
          const x1 = px + (L - (isActive ? 10 : 6)) * Math.sin(cat.stopAngle);
          const y1 = py + (L - (isActive ? 10 : 6)) * Math.cos(cat.stopAngle);
          const x2 = px + (L + (isActive ? 10 : 6)) * Math.sin(cat.stopAngle);
          const y2 = py + (L + (isActive ? 10 : 6)) * Math.cos(cat.stopAngle);
          return (
            <line
              key={cat.id}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isActive ? "#f5bd66" : "rgba(245, 232, 208, 0.35)"}
              strokeWidth={isActive ? 2.4 : 1.3}
              strokeLinecap="round"
            />
          );
        })}

        {/* Subtle machined pivot gimbal beneath header bar */}
        <g aria-hidden="true">
          <circle cx={px} cy={py} r={8} fill="rgba(18,16,14,0.72)" stroke="rgba(245,232,208,0.42)" strokeWidth={1.2} />
          <circle cx={px} cy={py} r={2.8} fill="#f5c77e" />
        </g>

        {/* Multi-layer physical suspension cord */}
        <line ref={ropeShRef} stroke="rgba(0,0,0,0.42)" strokeWidth={3.5} strokeLinecap="round" />
        <line ref={ropeRef} stroke="#b6ab9c" strokeWidth={2} strokeLinecap="round" />
        <line ref={ropeHiRef} stroke="rgba(255,248,232,0.55)" strokeWidth={0.85} strokeLinecap="round" />
      </svg>

      {/* Engraved Interactive Arc Stop Labels — guide the pendulum directly along its sweep */}
      <div className="pointer-events-none absolute inset-0 z-20" role="group" aria-label="Pendulum category stops">
        {SPATIAL_CATEGORIES.map((cat, i) => {
          const isActive = i === activeIndex;
          const labelR = L + (mobile ? charmSize * 1.18 + 18 : charmSize * 1.2 + 18);
          const lx = px + labelR * Math.sin(cat.stopAngle);
          const ly = py + labelR * Math.cos(cat.stopAngle);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => selectCategory(i)}
              data-testid={`pendulum-stop-${cat.id}`}
              aria-pressed={isActive}
              className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-1 text-center transition-all duration-200 cursor-pointer whitespace-nowrap"
              style={{
                left: `${lx}px`,
                top: `${ly}px`,
              }}
            >
              <span
                className={`block font-semibold uppercase transition-colors ${
                  mobile
                    ? "text-[9.5px] tracking-[0.13em]"
                    : "text-[11px] sm:text-[11.5px] tracking-[0.2em]"
                } ${isActive ? "text-[#f5c77e]" : "text-white/55 hover:text-white/90"}`}
              >
                {cat.label}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="mx-auto mt-1 block h-px w-6 bg-[#f5c77e]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* The Original Physical Pendulum Medallion Controller */}
      <div
        ref={boxRef}
        className="sph-charmbox"
        style={{ width: charmSize, height: charmSize * 1.2167 }}
      >
        <button
          ref={charmRef}
          type="button"
          className="sph-charm-btn"
          data-testid="spatial-pendulum-charm"
          aria-label={`Pendulum set to ${activeCategory.label}. Drag, click, or use arrow keys to swing between Rent, Buy, Transport, and Properties.`}
          onPointerDown={onCharmDown}
          onPointerMove={onCharmMove}
          onPointerUp={onCharmUp}
          onPointerCancel={onCharmUp}
          onKeyDown={onCharmKey}
          style={{ width: charmSize, height: charmSize * 1.2167 }}
        >
          <RengivCharmSvg />
        </button>
      </div>

      {/* Left-Anchored Editorial Hero Copy + Prominent Explore Nearby CTA */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 top-16 z-20 mx-auto flex max-w-[1440px] flex-col justify-end px-5 pb-2 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:pb-14">
        <div className="pointer-events-auto max-w-[340px] lg:max-w-[350px]">
          <div className="flex items-center gap-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#ecc078]">
            <span className="tabular-nums">{activeCategory.index}</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span>{activeCategory.accentLabel}</span>
          </div>

          <h1
            key={activeCategory.id}
            data-testid="spatial-hero-headline"
            className="sph-card-enter mt-2.5 whitespace-pre-line text-[clamp(2.1rem,4vw,3.3rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[#faf6ee]"
          >
            {activeCategory.headline}
          </h1>

          <p className="mt-3 max-w-[34ch] text-[13.5px] leading-[1.55] text-[#d5cdc0] sm:text-[14.5px]">
            {activeCategory.tagline}
          </p>

          <div className="mt-5 flex flex-col items-start gap-2.5">
            <button
              type="button"
              onClick={handleExploreNearby}
              data-testid="hero-explore-nearby"
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#f5efe4] px-6 text-[14px] font-semibold text-[#12100f] shadow-[0_12px_34px_-10px_rgba(0,0,0,0.75)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white cursor-pointer whitespace-nowrap"
            >
              <span>Explore Nearby</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-[11.5px] tracking-[0.02em] text-white/52">
              Drag the pendulum or click a stop above
            </span>
          </div>
        </div>

        {/* Right-Flank Floating Frosted-Glass Listing Cards (Secondary & Uncluttered) */}
        <div
          key={`${activeCategory.id}-cards`}
          className={`pointer-events-auto mt-5 hidden w-full max-w-[348px] flex-col gap-3.5 transition-all duration-200 md:flex lg:mt-0 ${
            expandedCard ? "pointer-events-none opacity-0 scale-[0.98]" : "opacity-100 scale-100"
          }`}
          aria-label={`${activeCategory.label} nearby highlights`}
          aria-hidden={Boolean(expandedCard)}
        >
          {activeCategory.cards.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => setExpandedCard(card)}
              data-testid={`hero-listing-card-${card.id}`}
              style={{ animationDelay: `${idx * 70}ms` }}
              className="sph-glass-panel sph-card-enter group flex w-full items-center gap-3 rounded-[20px] p-3 text-left cursor-pointer"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[12px] bg-black/40">
                <img
                  src={card.image}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-[13.5px] font-semibold leading-[1.28] text-[#faf6ee]">
                  {card.title}
                </p>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-[14px] font-semibold text-[#f5c77e] tabular-nums">
                    {card.priceLabel}
                  </span>
                  {card.priceUnit && (
                    <span className="text-[11px] text-[#bdb3a4]">{card.priceUnit}</span>
                  )}
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-[#b9afa1]">
                  <MapPin className="h-3 w-3 shrink-0 text-[#f5c77e]/80" aria-hidden="true" />
                  <span className="truncate">{card.neighborhood}</span>
                  <span aria-hidden="true">·</span>
                  <span className="shrink-0 tabular-nums">{card.distanceLabel}</span>
                </div>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-white/45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#f5c77e]"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Expanded Frosted-Glass Listing Detail Popover anchored cleanly in place of the right card stack */}
      {expandedCard && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={expandedCard.title}
          data-testid="hero-listing-detail-modal"
          className="sph-glass-detail sph-card-enter absolute right-5 bottom-6 z-40 w-[calc(100vw-40px)] max-w-[368px] rounded-[24px] p-5 md:top-1/2 md:right-8 md:bottom-auto md:-translate-y-1/2 lg:right-10"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#f5c77e]">
                {expandedCard.category} · {expandedCard.distanceLabel}
              </p>
              <h2 className="mt-1 text-[17px] font-semibold leading-snug text-[#faf6ee]">
                {expandedCard.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setExpandedCard(null)}
              aria-label="Close listing preview"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/14 bg-white/[0.05] text-white/75 transition-colors hover:bg-white/12 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3.5 h-36 w-full overflow-hidden rounded-[15px] bg-black/40">
            <img
              src={expandedCard.image}
              alt={expandedCard.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="mt-3.5 flex items-baseline justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[20px] font-bold text-[#f5c77e] tabular-nums">
                {expandedCard.priceLabel}
              </span>
              {expandedCard.priceUnit && (
                <span className="text-[12px] text-[#c7bdb0]">{expandedCard.priceUnit}</span>
              )}
            </div>
            <span className="text-[12px] text-[#c7bdb0]">{expandedCard.neighborhood}</span>
          </div>

          <p className="mt-3 text-[13px] leading-[1.55] text-[#d5cdc0]">
            {expandedCard.description}
          </p>
          <p className="mt-2 text-[11.5px] text-[#a69b8d]">
            {expandedCard.ownerOrHost} · {expandedCard.meta}
          </p>

          <button
            type="button"
            onClick={() => handleCardAction(expandedCard)}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[14px] bg-[#f5efe4] px-4 text-[13px] font-semibold text-[#12100f] transition-colors hover:bg-white cursor-pointer"
          >
            <span>{expandedCard.actionLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Mobile Drawer Menu Sheet */}
      <div
        ref={sheetRef}
        className="sph-sheet fixed inset-0 z-50 flex flex-col bg-[#0b0a09]/98 p-6 text-[#f3efe7] backdrop-blur-xl"
        data-open={menuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 cursor-pointer"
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
                className="text-[32px] font-bold tracking-[-0.02em] text-[#f5efe4] hover:text-[#f5c77e] transition-colors"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            handleExploreNearby();
          }}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#f5efe4] px-6 text-[14px] font-semibold text-[#12100f] cursor-pointer"
        >
          <span>Explore Nearby</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Screen-reader live announcement for pendulum state */}
      <p className="sr-only" aria-live="polite">
        {`Active zone: ${activeCategory.label}. ${activeCategory.headline.replace("\n", " ")}`}
      </p>
    </section>
  );
}

export default SpatialPendulumHero;
