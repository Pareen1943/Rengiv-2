import * as React from "react";
import { ArrowUpRight, Bookmark, Check, X } from "lucide-react";
import {
  filterProperties,
  type PropertyInquiry,
  type PropertyKind,
  type PropertyListing,
  type PropertyOffer,
} from "../utils/marketplaceLogic";
import { RevealBlock, SectionAmbient, SectionEyebrow, SpotlightCard } from "./RaycastPrimitives";

import houseImg from "../assets/images/rengiv_property_house_1798120997510.jpg";
import roomImg from "../assets/images/rengiv_property_room_1798120996136.jpg";
import townhouseImg from "../assets/images/rengiv_property_townhouse_1798121044393.jpg";

const PROPERTY_MEDIA: Record<string, string> = {
  "prop-house-1": houseImg,
  "prop-room-1": roomImg,
  "prop-house-2": townhouseImg,
};

interface PropertiesSectionProps {
  properties: PropertyListing[];
  inquiries: PropertyInquiry[];
  onSubmitInquiry: (inquiry: PropertyInquiry) => boolean | void;
  wishlistedIds: Set<string>;
  onToggleWishlist: (propertyId: string) => void;
  highlightedId?: string | null;
}

function LandSurveyPlat({
  title,
  areaLabel,
  neighborhood,
}: {
  title: string;
  areaLabel: string;
  neighborhood: string;
}) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between bg-[#eae6dc] p-5 text-[#141413] dark:bg-[#0e1312] dark:text-[#ece7dd]"
      aria-label={`Architectural land survey plat for ${title}`}
    >
      <div className="flex items-center justify-between pr-12 font-mono text-[10px] tracking-[0.14em] text-[#5a564e] dark:text-[#8fa39c]">
        <span>PLAT SURVEY · {neighborhood.toUpperCase()}</span>
        <span>N ↑</span>
      </div>
      <svg viewBox="0 0 300 155" fill="none" className="my-2 h-full w-full" aria-hidden="true">
        <path d="M10 120 C80 95, 160 115, 290 78" strokeWidth="1.1" className="stroke-[#cfc8b6] dark:stroke-white/[0.09]" />
        <path d="M10 95 C90 68, 170 86, 290 48" strokeWidth="1.1" className="stroke-[#cfc8b6] dark:stroke-white/[0.09]" />
        <path d="M10 68 C100 42, 180 58, 290 22" strokeWidth="1.1" className="stroke-[#cfc8b6] dark:stroke-white/[0.09]" />
        <path d="M10 142 C90 124, 175 138, 290 108" strokeWidth="1.1" className="stroke-[#cfc8b6] dark:stroke-white/[0.09]" />
        <polygon
          points="56,34 228,24 252,118 76,132"
          fillOpacity="0.16"
          strokeWidth="2"
          className="fill-[#1f5c45] stroke-[#1f5c45] dark:fill-[#8ec4ad] dark:stroke-[#8ec4ad]"
        />
        <polygon
          points="72,48 214,40 234,106 88,118"
          strokeWidth="1.1"
          strokeDasharray="4 4"
          className="stroke-[#141413]/70 dark:stroke-[#ece7dd]/55"
        />
        <circle cx="56" cy="34" r="3.5" className="fill-[#141413] dark:fill-[#f2be72]" />
        <circle cx="228" cy="24" r="3.5" className="fill-[#141413] dark:fill-[#f2be72]" />
        <circle cx="252" cy="118" r="3.5" className="fill-[#141413] dark:fill-[#f2be72]" />
        <circle cx="76" cy="132" r="3.5" className="fill-[#141413] dark:fill-[#f2be72]" />
      </svg>
      <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[#141413] dark:text-[#ece7dd]">
        <span>AREA: {areaLabel}</span>
        <span className="text-[#1f5c45] dark:text-[#8ec4ad]">SURVEYED</span>
      </div>
    </div>
  );
}

function PropertyVisual({ property }: { property: PropertyListing }) {
  const [failed, setFailed] = React.useState(false);
  const src = PROPERTY_MEDIA[property.id] ?? property.image;

  if (property.kind === "land" || !src || failed) {
    return (
      <LandSurveyPlat
        title={property.title}
        areaLabel={property.areaLabel}
        neighborhood={property.neighborhood}
      />
    );
  }

  return (
    <img
      src={src}
      alt={property.title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
    />
  );
}

export function PropertiesSection({
  properties,
  inquiries,
  onSubmitInquiry,
  wishlistedIds,
  onToggleWishlist,
  highlightedId,
}: PropertiesSectionProps) {
  const [kind, setKind] = React.useState<"all" | PropertyKind>("all");
  const [offer, setOffer] = React.useState<"all" | PropertyOffer>("all");
  const [selected, setSelected] = React.useState<PropertyListing | null>(null);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [preferredDate, setPreferredDate] = React.useState("2026-12-10");
  const [message, setMessage] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);

  const filtered = React.useMemo(
    () => filterProperties(properties, { kind, offer }),
    [properties, kind, offer]
  );

  const inquiredIds = React.useMemo(() => new Set(inquiries.map((i) => i.propertyId)), [inquiries]);
  const showFeaturedLayout = kind === "all" && offer === "all" && filtered.length >= 4;

  React.useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (name.trim().length < 2) {
      setFormError("Enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError("Enter a valid email address so the host can reply.");
      return;
    }
    setFormError(null);
    const executed = onSubmitInquiry({
      id: `inq-${Date.now()}`,
      propertyId: selected.id,
      propertyTitle: selected.title,
      name: name.trim(),
      email: email.trim(),
      preferredDate,
      message: message.trim() || "Interested in viewing this space.",
    });
    if (executed === false) {
      return;
    }
    setName("");
    setEmail("");
    setMessage("");
    setSelected(null);
  };

  return (
    <section
      id="properties"
      className="relative scroll-mt-16 overflow-hidden border-b border-[#e2ddd2] bg-[#f6f4ef] py-22 text-[#141413] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#09090c] dark:text-[#f3f0e8] lg:py-28"
    >
      <SectionAmbient tone="amber" align="left" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <SectionEyebrow index="04" label="Properties · Houses, Rooms & Land" accent="amber" />
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#141413] dark:text-[#faf7f0] sm:text-5xl sm:leading-[1.06]">
              Discover houses, rooms and land to rent or buy.
            </h2>
            <p className="mt-3.5 text-base leading-relaxed text-[#5a564e] dark:text-[#b2ada2]">
              A dedicated marketplace separate from everyday goods—browse verified local homes, sunlit rooms, and
              surveyed land parcels directly from owners.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Filter property type"
              className="inline-flex items-center gap-1 rounded-full border border-[#141413]/12 bg-[#eae6dc] p-1 dark:border-white/[0.1] dark:bg-white/[0.04]"
            >
              {(
                [
                  { id: "all", label: "All Spaces" },
                  { id: "house", label: "Houses" },
                  { id: "room", label: "Rooms" },
                  { id: "land", label: "Land" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setKind(tab.id)}
                  aria-pressed={kind === tab.id}
                  className={`h-9 rounded-full px-3.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    kind === tab.id
                      ? "rg-liquid-glass-solid bg-[#141413] text-[#f6f4ef] dark:bg-[#f5efe4] dark:text-[#0d0d10]"
                      : "rg-liquid-glass bg-white/40 text-[#5a564e] hover:text-[#141413] dark:bg-white/[0.03] dark:text-[#a8a296] dark:hover:text-[#faf7f0]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Filter rent or buy properties"
              className="inline-flex items-center gap-1 rounded-full border border-[#141413]/12 bg-white p-1 dark:border-white/[0.1] dark:bg-white/[0.03]"
            >
              {(["all", "rent", "buy"] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setOffer(o)}
                  aria-pressed={offer === o}
                  className={`h-9 rounded-full px-3 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    offer === o
                      ? "rg-liquid-glass-solid bg-[#1f5c45] text-[#f6f4ef] dark:bg-[#8ec4ad] dark:text-[#0b0d0c]"
                      : "rg-liquid-glass bg-white/40 text-[#5a564e] hover:text-[#141413] dark:bg-white/[0.03] dark:text-[#a8a296] dark:hover:text-[#faf7f0]"
                  }`}
                >
                  {o === "all" ? "Rent & Buy" : o === "rent" ? "Rent" : "Buy"}
                </button>
              ))}
            </div>
          </div>
        </RevealBlock>

        {/* Property Cards */}
        {filtered.length === 0 ? (
          <div className="rg-card-elevated mt-10 rounded-2xl px-6 py-16 text-center">
            <p className="text-base font-semibold text-[#141413] dark:text-[#faf7f0]">
              No properties match this combination yet.
            </p>
            <button
              type="button"
              onClick={() => {
                setKind("all");
                setOffer("all");
              }}
              className="rg-liquid-glass-solid mt-5 inline-flex h-10 items-center rounded-full bg-[#141413] px-5 text-xs font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white cursor-pointer"
            >
              Show All Spaces
            </button>
          </div>
        ) : (
          <div
            data-testid="properties-grid"
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((property, index) => {
              const hasInquired = inquiredIds.has(property.id);
              const isHighlighted = highlightedId === property.id;
              const isSaved = wishlistedIds.has(property.id);
              const isFeatured = showFeaturedLayout && index === 0;

              return (
                <RevealBlock
                  key={property.id}
                  delay={Math.min(index * 0.045, 0.22)}
                  className={isFeatured ? "sm:col-span-2 lg:col-span-2" : ""}
                >
                  <SpotlightCard
                    accent="amber"
                    className={`group flex h-full flex-col hover:-translate-y-0.5 ${
                      isHighlighted
                        ? "ring-2 ring-[#1f5c45]/60 dark:ring-[#f2be72]/70"
                        : ""
                    }`}
                  >
                    <article className={`flex h-full flex-col ${isFeatured ? "md:flex-row" : ""}`}>
                      <div
                        className={`relative overflow-hidden bg-[#eae6dc] dark:bg-[#121216] ${
                          isFeatured
                            ? "aspect-[4/3] md:aspect-auto md:w-[54%] md:shrink-0"
                            : "aspect-[4/3] w-full"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setFormError(null);
                            setSelected(property);
                          }}
                          aria-label={`View ${property.title}`}
                          className="h-full w-full text-left cursor-pointer"
                        >
                          <PropertyVisual property={property} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(property.id)}
                          aria-pressed={isSaved}
                          aria-label={
                            isSaved
                              ? `Remove ${property.title} from wishlist`
                              : `Bookmark ${property.title}`
                          }
                          data-testid={`bookmark-property-${property.id}`}
                          className={`absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer ${
                            isSaved
                              ? "rg-liquid-glass-solid border-[#1f5c45] bg-[#1f5c45] text-[#f6f4ef] hover:bg-[#184836] dark:border-[#f2be72] dark:bg-[#f2be72] dark:text-[#0d0d10]"
                              : "rg-liquid-glass border-[#141413]/15 bg-[#f6f4ef]/82 text-[#141413] hover:bg-[#f6f4ef] dark:border-white/20 dark:bg-[#0d0d10]/70 dark:text-[#f5f1e8] dark:hover:border-white/40 dark:hover:bg-[#0d0d10]/90"
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} aria-hidden="true" />
                        </button>
                      </div>

                      <div className={`flex flex-1 flex-col ${isFeatured ? "p-6 sm:p-7" : "p-5"}`}>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6b665d] dark:text-[#969084]">
                          <span className="capitalize">{property.kind}</span>
                          <span aria-hidden="true">·</span>
                          <span>{property.offer === "rent" ? "For Rent" : "For Sale"}</span>
                          <span aria-hidden="true">·</span>
                          <span>{property.neighborhood}</span>
                        </div>

                        <h3
                          className={`mt-2.5 font-semibold leading-snug text-[#141413] dark:text-[#faf7f0] ${
                            isFeatured ? "text-xl sm:text-2xl tracking-tight" : "text-lg"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setFormError(null);
                              setSelected(property);
                            }}
                            className="text-left transition-colors hover:text-[#1f5c45] dark:hover:text-[#f2be72] cursor-pointer"
                          >
                            {property.title}
                          </button>
                        </h3>

                        <p className="mt-1.5 text-xs text-[#5a564e] dark:text-[#a8a296]">
                          {property.areaLabel} · {property.specs}
                        </p>

                        <p
                          className={`mt-2.5 text-sm leading-relaxed text-[#5a564e] dark:text-[#a8a296] ${
                            isFeatured ? "line-clamp-4" : "line-clamp-2"
                          }`}
                        >
                          {property.description}
                        </p>

                        <div className="mt-auto pt-5">
                          <div className="flex items-baseline justify-between gap-2 border-t border-[#141413]/10 pt-4 dark:border-white/[0.08]">
                            <span className="font-mono text-lg font-bold tabular-nums text-[#141413] dark:text-[#f5c77e]">
                              ${property.price.toLocaleString()}
                              {property.priceUnit === "/mo" && (
                                <span className="font-sans text-xs font-normal text-[#6b665d] dark:text-[#969084]">
                                  {" "}
                                  / mo
                                </span>
                              )}
                            </span>
                            <span className="text-xs font-medium text-[#1f5c45] dark:text-[#8ec4ad]">
                              {property.availability}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setFormError(null);
                              setSelected(property);
                            }}
                            className={`mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold cursor-pointer ${
                              hasInquired
                                ? "rg-liquid-glass border border-[#1f5c45] bg-transparent text-[#1f5c45] dark:border-[#8ec4ad] dark:bg-white/[0.04] dark:text-[#8ec4ad]"
                                : "rg-liquid-glass-solid bg-[#141413] text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white"
                            }`}
                          >
                            {hasInquired ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Viewing Requested</span>
                              </>
                            ) : (
                              <>
                                <span>Inspect &amp; Request Tour</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  </SpotlightCard>
                </RevealBlock>
              );
            })}
          </div>
        )}

        {inquiries.length > 0 && (
          <div
            className="rg-card-elevated mt-8 rounded-2xl p-5"
            data-testid="property-inquiries"
          >
            <h3 className="text-sm font-semibold text-[#141413] dark:text-[#faf7f0]">
              Your Property Inquiries
            </h3>
            <ul className="mt-2.5 divide-y divide-[#141413]/10 dark:divide-white/[0.08]">
              {inquiries.map((inq) => (
                <li key={inq.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="font-medium text-[#141413] dark:text-[#ece7dd]">{inq.propertyTitle}</span>
                  <span className="text-xs text-[#5a564e] dark:text-[#a8a296]">
                    Preferred tour: <span className="font-mono tabular-nums">{inq.preferredDate}</span> · Sent to owner
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Frosted-glass Property Inquiry Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Inquire about ${selected.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          onClick={() => setSelected(null)}
        >
          <div
            className="rg-surface-glass max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium capitalize text-[#1f5c45] dark:text-[#f2be72]">
                  {selected.kind} · {selected.offer === "rent" ? "For Rent" : "For Sale"} · {selected.neighborhood}
                </p>
                <h3 className="mt-1 text-2xl font-bold text-[#141413] dark:text-[#faf7f0]">
                  {selected.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(selected.id)}
                  aria-pressed={wishlistedIds.has(selected.id)}
                  aria-label={
                    wishlistedIds.has(selected.id)
                      ? `Remove ${selected.title} from wishlist`
                      : `Bookmark ${selected.title}`
                  }
                  data-testid={`modal-bookmark-property-${selected.id}`}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full border cursor-pointer ${
                    wishlistedIds.has(selected.id)
                      ? "rg-liquid-glass-solid border-[#1f5c45] bg-[#1f5c45] text-[#f6f4ef] hover:bg-[#184836] dark:border-[#f2be72] dark:bg-[#f2be72] dark:text-[#0d0d10]"
                      : "rg-liquid-glass border-[#141413]/15 bg-white/55 text-[#141413] hover:bg-white/80 dark:border-white/15 dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/12"
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${wishlistedIds.has(selected.id) ? "fill-current" : ""}`}
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close property inquiry"
                  className="rg-liquid-glass inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#141413]/15 bg-white/55 text-[#141413] hover:bg-white/80 dark:border-white/15 dark:bg-white/[0.05] dark:text-[#ece7dd] dark:hover:bg-white/12 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#4b473f] dark:text-[#b4aea2]">
              {selected.description}
            </p>
            <p className="mt-2 text-xs text-[#5a564e] dark:text-[#969084]">
              {selected.areaLabel} · {selected.specs} · Listed by {selected.hostName}
            </p>

            <form
              onSubmit={handleInquiry}
              noValidate
              className="mt-6 space-y-4 border-t border-[#141413]/10 pt-5 dark:border-white/[0.08]"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-semibold text-[#141413] dark:text-[#ece7dd]">
                    Your name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="rg-input mt-1.5 h-10 w-full rounded-xl px-3 text-sm placeholder:text-[#857f74] dark:placeholder:text-[#757068]"
                  />
                </div>
                <div>
                  <label htmlFor="inq-email" className="block text-xs font-semibold text-[#141413] dark:text-[#ece7dd]">
                    Email address
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="rg-input mt-1.5 h-10 w-full rounded-xl px-3 text-sm placeholder:text-[#857f74] dark:placeholder:text-[#757068]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inq-date" className="block text-xs font-semibold text-[#141413] dark:text-[#ece7dd]">
                  Preferred tour date
                </label>
                <input
                  id="inq-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="rg-input mt-1.5 h-10 w-full rounded-xl px-3 font-mono text-sm"
                />
              </div>

              <div>
                <label htmlFor="inq-msg" className="block text-xs font-semibold text-[#141413] dark:text-[#ece7dd]">
                  Note to owner (optional)
                </label>
                <textarea
                  id="inq-msg"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share move-in timeline or questions about the property..."
                  className="rg-input mt-1.5 w-full rounded-xl px-3 py-2 text-sm placeholder:text-[#857f74] dark:placeholder:text-[#757068]"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-[#9f2b2b] dark:text-[#f29c9c]">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="rg-liquid-glass-solid inline-flex h-11 w-full items-center justify-center rounded-full bg-[#141413] px-5 text-sm font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white cursor-pointer"
              >
                Send Viewing Inquiry
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
