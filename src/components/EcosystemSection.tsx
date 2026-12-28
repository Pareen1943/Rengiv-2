import * as React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Command,
  Compass,
  Home,
  Repeat2,
  Search,
  Truck,
} from "lucide-react";
import { RevealBlock, SectionAmbient, SectionEyebrow, SpotlightCard } from "./RaycastPrimitives";
import ecosystemImg from "../assets/images/showcase_rent_editorial_1796659465836.jpg";

interface EcosystemSectionProps {
  onOpenSearch: () => void;
  onNavigate: (href: string) => void;
}

const WORKFLOW_STEPS = [
  {
    index: "01",
    title: "Browse nearby",
    copy: "Find tools, cameras, bikes, and spaces listed directly by people in your own district.",
  },
  {
    index: "02",
    title: "Rent or buy",
    copy: "Reserve an item for a weekend project, buy it outright, or bookmark spaces for a tour.",
  },
  {
    index: "03",
    title: "Move locally",
    copy: "Pick up on foot or pair bulky handoffs with a neighbor's cargo van, pickup, or e-cargo bike.",
  },
  {
    index: "04",
    title: "Pass it forward",
    copy: "When a piece sits idle on a shelf, relist it for rent, sale, or a scheduled community auction.",
  },
];

const QUICK_SEARCH_ROWS = [
  { label: "Fujifilm X-T4 + 35mm", section: "Rent or Buy", href: "#rent-or-buy" },
  { label: "High-Roof Cargo Van", section: "Transport", href: "#transport" },
  { label: "Courtyard Family House", section: "Properties", href: "#properties" },
];

export function EcosystemSection({ onOpenSearch, onNavigate }: EcosystemSectionProps) {
  return (
    <section
      id="ecosystem"
      aria-label="How Rengiv works"
      className="relative scroll-mt-16 overflow-hidden border-b border-[#e2ddd2] bg-[#f1eee7] py-22 text-[#141413] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#09090c] dark:text-[#f3f0e8] lg:py-28"
    >
      <SectionAmbient tone="amber" align="center" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="mx-auto max-w-3xl text-center">
          <SectionEyebrow index="00" label="The Rengiv Ecosystem" accent="amber" />
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#141413] dark:text-[#faf7f0] sm:text-5xl sm:leading-[1.05]">
            Everything your neighborhood shares, wired together.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#5a564e] dark:text-[#b2ada2] sm:text-lg">
            Instead of scattering rentals, resale, local hauling, and property listings across separate apps, Rengiv
            brings all four flows into one calm workspace.
          </p>
        </RevealBlock>

        {/* Asymmetric Raycast-style Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Wide left bento: 4-step circulation model over subtle editorial image */}
          <RevealBlock className="lg:col-span-7" delay={0.04}>
            <SpotlightCard accent="amber" className="h-full p-6 sm:p-8">
              <div className="flex h-full flex-col justify-between gap-8">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-xl font-bold tracking-tight text-[#141413] dark:text-[#faf7f0] sm:text-2xl">
                      Built for circular neighborhood flow
                    </h3>
                    <Repeat2 className="h-5 w-5 shrink-0 text-[#8a5d1c] dark:text-[#f2be72]" aria-hidden="true" />
                  </div>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5a564e] dark:text-[#a8a296]">
                    One account moves seamlessly from borrowing a drill to booking a cargo van or scheduling a home tour.
                  </p>
                </div>

                <div className="relative overflow-hidden rounded-xl border border-[#141413]/10 dark:border-white/[0.08]">
                  <img
                    src={ecosystemImg}
                    alt="Curated everyday objects arranged for local rental and sharing"
                    referrerPolicy="no-referrer"
                    className="h-44 w-full object-cover object-center brightness-95 dark:brightness-75 dark:contrast-[1.06] sm:h-52"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090c]/85 via-[#09090c]/20 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3 text-xs text-[#f5f0e6]">
                    <span className="font-mono tracking-[0.14em] uppercase">Rent · Buy · Move · Stay</span>
                    <button
                      type="button"
                      onClick={() => onNavigate("#rent-or-buy")}
                      className="rg-liquid-glass-dark inline-flex h-8 items-center gap-1 rounded-full bg-white/[0.12] px-3.5 font-semibold text-[#f5c77e] hover:bg-white/[0.2] hover:text-white cursor-pointer"
                    >
                      <span>Start browsing</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {WORKFLOW_STEPS.map((step) => (
                    <li
                      key={step.index}
                      className="border-t border-[#141413]/10 pt-3.5 dark:border-white/[0.08]"
                    >
                      <span className="font-mono text-[11px] tabular-nums text-[#8a5d1c] dark:text-[#f2be72]">
                        {step.index}
                      </span>
                      <h4 className="mt-1 text-sm font-semibold text-[#141413] dark:text-[#f5f1e8]">
                        {step.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#5a564e] dark:text-[#a8a296]">
                        {step.copy}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </SpotlightCard>
          </RevealBlock>

          {/* Right tall bento: Tactile Command-Palette Search preview */}
          <RevealBlock className="lg:col-span-5" delay={0.1}>
            <SpotlightCard accent="sage" className="h-full p-6 sm:p-8">
              <div className="flex h-full flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xl font-bold tracking-tight text-[#141413] dark:text-[#faf7f0] sm:text-2xl">
                      Jump anywhere in one search
                    </h3>
                    <Command className="h-5 w-5 shrink-0 text-[#1f5c45] dark:text-[#8ec4ad]" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#5a564e] dark:text-[#a8a296]">
                    Filter tools, local carriers, houses, rooms, and surveyed land simultaneously from the global
                    finder.
                  </p>
                </div>

                {/* Interactive Command Bar Replica */}
                <div className="rounded-xl border border-[#141413]/12 bg-[#f7f5f0] p-3 shadow-inner dark:border-white/[0.1] dark:bg-[#070709]/95">
                  <button
                    type="button"
                    onClick={onOpenSearch}
                    data-testid="ecosystem-open-search"
                    className="rg-liquid-glass flex h-11 w-full items-center gap-2.5 rounded-xl border border-[#141413]/10 bg-white/80 px-3.5 text-left text-sm text-[#6b665d] hover:border-[#1f5c45]/50 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#b2ada2] dark:hover:border-[#f2be72]/45 dark:hover:text-[#f5f1e8] cursor-pointer"
                  >
                    <Search className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                    <span className="truncate flex-1">Search items, vans, homes...</span>
                    <kbd className="hidden rounded border border-[#141413]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#6b665d] dark:border-white/15 dark:text-[#a8a296] sm:inline">
                      Open
                    </kbd>
                  </button>

                  <ul className="mt-3 divide-y divide-[#141413]/8 dark:divide-white/[0.06]">
                    {QUICK_SEARCH_ROWS.map((row) => (
                      <li key={row.label}>
                        <button
                          type="button"
                          onClick={() => onNavigate(row.href)}
                          className="group flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors hover:bg-[#141413]/5 dark:hover:bg-white/[0.05] cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#141413] dark:text-[#f3f0e8]">
                              {row.label}
                            </p>
                            <p className="text-[11px] text-[#6b665d] dark:text-[#908a7f]">{row.section}</p>
                          </div>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 shrink-0 text-[#6b665d] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-[#908a7f] dark:group-hover:text-[#f2be72]"
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#141413]/10 pt-4 text-xs dark:border-white/[0.08]">
                  <span className="text-[#5a564e] dark:text-[#9c968b]">Products · Carriers · Properties</span>
                  <button
                    type="button"
                    onClick={onOpenSearch}
                    className="rg-liquid-glass inline-flex h-8 items-center gap-1 rounded-full bg-white/60 px-3.5 font-semibold text-[#1f5c45] hover:bg-white dark:bg-white/[0.05] dark:text-[#8ec4ad] dark:hover:bg-white/[0.12] cursor-pointer"
                  >
                    <span>Launch finder</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </SpotlightCard>
          </RevealBlock>

          {/* Bottom 3-column architectural advantages */}
          <RevealBlock className="lg:col-span-4" delay={0.08}>
            <SpotlightCard accent="amber" className="h-full p-6">
              <Compass className="h-5 w-5 text-[#8a5d1c] dark:text-[#f2be72]" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold text-[#141413] dark:text-[#faf7f0]">
                Try before you buy
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5a564e] dark:text-[#a8a296]">
                Many listings support both daily rental and outright purchase so you can test gear on a real project
                first.
              </p>
            </SpotlightCard>
          </RevealBlock>

          <RevealBlock className="lg:col-span-4" delay={0.14}>
            <SpotlightCard accent="sage" className="h-full p-6">
              <Truck className="h-5 w-5 text-[#1f5c45] dark:text-[#8ec4ad]" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold text-[#141413] dark:text-[#faf7f0]">
                Local hauling built in
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5a564e] dark:text-[#a8a296]">
                Estimate transparent rates by distance and load size, then reserve cargo vans, electric pickups, or
                cargo bikes directly.
              </p>
            </SpotlightCard>
          </RevealBlock>

          <RevealBlock className="lg:col-span-4" delay={0.2}>
            <SpotlightCard accent="crimson" className="h-full p-6">
              <Home className="h-5 w-5 text-[#9f2b3a] dark:text-[#f29aa7]" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold text-[#141413] dark:text-[#faf7f0]">
                Spaces kept separate
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5a564e] dark:text-[#a8a296]">
                Houses, sunlit rooms, and surveyed land live in a dedicated marketplace with clean parcel plats and
                direct tour inquiries.
              </p>
            </SpotlightCard>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
