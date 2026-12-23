import * as React from "react";
import { ArrowUpRight, Bookmark, Check, X } from "lucide-react";
import {
  filterProperties,
  type PropertyInquiry,
  type PropertyKind,
  type PropertyListing,
  type PropertyOffer,
} from "../utils/marketplaceLogic";

interface PropertiesSectionProps {
  properties: PropertyListing[];
  inquiries: PropertyInquiry[];
  onSubmitInquiry: (inquiry: PropertyInquiry) => void;
  wishlistedIds: Set<string>;
  onToggleWishlist: (propertyId: string) => void;
  highlightedId?: string | null;
}

function LandSurveyPlat({ title, areaLabel, neighborhood }: { title: string; areaLabel: string; neighborhood: string }) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between bg-[#e9e4d7] p-5 text-[#141414] dark:bg-[#181d1a] dark:text-[#ece7dd]"
      aria-label={`Architectural land survey plat for ${title}`}
    >
      <div className="flex items-center justify-between pr-12 text-[11px] font-mono text-[#57534a] dark:text-[#969084]">
        <span>PLAT SURVEY · {neighborhood.toUpperCase()}</span>
        <span>N ↑</span>
      </div>
      <svg viewBox="0 0 300 155" fill="none" className="my-2 h-full w-full" aria-hidden="true">
        {/* Topographic elevation contours */}
        <path d="M10 120 C80 95, 160 115, 290 78" strokeWidth="1.2" className="stroke-[#cfc8b6] dark:stroke-white/12" />
        <path d="M10 95 C90 68, 170 86, 290 48" strokeWidth="1.2" className="stroke-[#cfc8b6] dark:stroke-white/12" />
        <path d="M10 68 C100 42, 180 58, 290 22" strokeWidth="1.2" className="stroke-[#cfc8b6] dark:stroke-white/12" />
        <path d="M10 142 C90 124, 175 138, 290 108" strokeWidth="1.2" className="stroke-[#cfc8b6] dark:stroke-white/12" />
        {/* Parcel boundary polygon */}
        <polygon
          points="56,34 228,24 252,118 76,132"
          fillOpacity="0.14"
          strokeWidth="2.2"
          className="fill-[#1f5c45] stroke-[#1f5c45] dark:fill-[#8ec4ad] dark:stroke-[#8ec4ad]"
        />
        {/* Architectural setback dashed lines */}
        <polygon
          points="72,48 214,40 234,106 88,118"
          strokeWidth="1.2"
          strokeDasharray="4 4"
          className="stroke-[#141414] dark:stroke-[#ece7dd]/65"
        />
        {/* Corner survey pins */}
        <circle cx="56" cy="34" r="3.5" className="fill-[#141414] dark:fill-[#ece7dd]" />
        <circle cx="228" cy="24" r="3.5" className="fill-[#141414] dark:fill-[#ece7dd]" />
        <circle cx="252" cy="118" r="3.5" className="fill-[#141414] dark:fill-[#ece7dd]" />
        <circle cx="76" cy="132" r="3.5" className="fill-[#141414] dark:fill-[#ece7dd]" />
      </svg>
      <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#141414] dark:text-[#ece7dd]">
        <span>LOT AREA: {areaLabel}</span>
        <span className="text-[#1f5c45] dark:text-[#8ec4ad]">SURVEYED</span>
      </div>
    </div>
  );
}

function PropertyVisual({ property }: { property: PropertyListing }) {
  const [failed, setFailed] = React.useState(false);

  if (property.kind === "land" || !property.image || failed) {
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
      src={property.image}
      alt={property.title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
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
    onSubmitInquiry({
      id: `inq-${Date.now()}`,
      propertyId: selected.id,
      propertyTitle: selected.title,
      name: name.trim(),
      email: email.trim(),
      preferredDate,
      message: message.trim() || "Interested in viewing this space.",
    });
    setName("");
    setEmail("");
    setMessage("");
    setSelected(null);
  };

  return (
    <section
      id="properties"
      className="border-b border-[#e2ddd2] bg-[#f7f5f0] py-20 transition-colors duration-300 dark:border-white/10 dark:bg-[#111110] lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#1f5c45] dark:text-[#8ec4ad]">
              04. Properties — Houses, Rooms &amp; Land
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#141414] dark:text-[#f7f5f0] sm:text-4xl">
              Discover houses, rooms and land to rent or buy.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#57534a] dark:text-[#b4aea2]">
              A dedicated Rengiv marketplace separate from everyday goods—browse verified local homes, sunlit rooms, and
              surveyed land parcels directly from owners.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter property type"
              className="inline-flex items-center gap-1 rounded-lg border border-[#ded8cc] bg-[#ece7dd] p-1 dark:border-white/12 dark:bg-[#1a1917]"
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
                  className={`h-9 rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    kind === tab.id
                      ? "bg-[#141414] text-[#ece7dd] dark:bg-[#ece7dd] dark:text-[#141414]"
                      : "text-[#57534a] hover:text-[#141414] dark:text-[#a7a195] dark:hover:text-[#f7f5f0]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Filter rent or buy properties"
              className="inline-flex items-center gap-1 rounded-lg border border-[#ded8cc] bg-white p-1 dark:border-white/12 dark:bg-[#181715]"
            >
              {(["all", "rent", "buy"] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setOffer(o)}
                  aria-pressed={offer === o}
                  className={`h-9 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    offer === o
                      ? "bg-[#1f5c45] text-[#f7f5f0] dark:bg-[#8ec4ad] dark:text-[#111110]"
                      : "text-[#57534a] hover:text-[#141414] dark:text-[#a7a195] dark:hover:text-[#f7f5f0]"
                  }`}
                >
                  {o === "all" ? "Rent & Buy" : o === "rent" ? "Rent" : "Buy"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Property Cards */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[#e2ddd2] bg-white px-6 py-14 text-center dark:border-white/10 dark:bg-[#181715]">
            <p className="text-base font-semibold text-[#141414] dark:text-[#f7f5f0]">
              No properties match this combination yet.
            </p>
            <button
              type="button"
              onClick={() => {
                setKind("all");
                setOffer("all");
              }}
              className="mt-4 inline-flex h-10 items-center rounded-full bg-[#141414] px-5 text-xs font-semibold text-[#ece7dd] hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad] cursor-pointer"
            >
              Show All Spaces
            </button>
          </div>
        ) : (
          <div
            data-testid="properties-grid"
            className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((property) => {
              const hasInquired = inquiredIds.has(property.id);
              const isHighlighted = highlightedId === property.id;
              const isSaved = wishlistedIds.has(property.id);
              return (
                <article
                  key={property.id}
                  className={`group flex flex-col overflow-hidden rounded-xl border bg-white transition-all duration-200 hover:-translate-y-0.5 dark:bg-[#181715] ${
                    isHighlighted
                      ? "border-[#1f5c45] ring-2 ring-[#1f5c45]/25 dark:border-[#8ec4ad] dark:ring-[#8ec4ad]/25"
                      : "border-[#e2ddd2] dark:border-white/10"
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ece7dd] dark:bg-[#1d1c19]">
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
                      aria-label={isSaved ? `Remove ${property.title} from wishlist` : `Bookmark ${property.title}`}
                      data-testid={`bookmark-property-${property.id}`}
                      className={`absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-xs transition-colors cursor-pointer ${
                        isSaved
                          ? "border-[#1f5c45] bg-[#1f5c45] text-[#f7f5f0] hover:bg-[#184836] dark:border-[#8ec4ad] dark:bg-[#8ec4ad] dark:text-[#111110] dark:hover:bg-[#a6d4c0]"
                          : "border-[#141414]/15 bg-[#f7f5f0]/90 text-[#141414] hover:border-[#141414] hover:bg-[#f7f5f0] dark:border-white/20 dark:bg-[#141311]/85 dark:text-[#f7f5f0] dark:hover:border-white/45 dark:hover:bg-[#141311]"
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs text-[#6e6a61] dark:text-[#969084]">
                      <span className="capitalize">{property.kind}</span>
                      <span aria-hidden="true">·</span>
                      <span>{property.offer === "rent" ? "For Rent" : "For Sale"}</span>
                      <span aria-hidden="true">·</span>
                      <span>{property.neighborhood}</span>
                    </div>

                    <h3 className="mt-2 text-lg font-semibold leading-snug text-[#141414] dark:text-[#f7f5f0]">
                      <button
                        type="button"
                        onClick={() => {
                          setFormError(null);
                          setSelected(property);
                        }}
                        className="text-left hover:text-[#1f5c45] dark:hover:text-[#8ec4ad] transition-colors cursor-pointer"
                      >
                        {property.title}
                      </button>
                    </h3>

                    <p className="mt-1.5 text-xs text-[#57534a] dark:text-[#a7a195]">
                      {property.areaLabel} · {property.specs}
                    </p>

                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#57534a] dark:text-[#b4aea2]">
                      {property.description}
                    </p>

                    <div className="mt-auto pt-5">
                      <div className="flex items-baseline justify-between border-t border-[#ece7dd] pt-4 dark:border-white/10">
                        <span className="font-mono text-lg font-bold tabular-nums text-[#141414] dark:text-[#f7f5f0]">
                          ${property.price.toLocaleString()}
                          {property.priceUnit === "/mo" && (
                            <span className="font-sans text-xs font-normal text-[#6e6a61] dark:text-[#969084]">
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
                        className={`mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors cursor-pointer ${
                          hasInquired
                            ? "border border-[#1f5c45] bg-[#f7f5f0] text-[#1f5c45] dark:border-[#8ec4ad] dark:bg-[#121110] dark:text-[#8ec4ad]"
                            : "bg-[#141414] text-[#ece7dd] hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad]"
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
              );
            })}
          </div>
        )}

        {inquiries.length > 0 && (
          <div
            className="mt-8 rounded-xl border border-[#d6cfc0] bg-[#ece7dd] p-5 dark:border-white/12 dark:bg-[#1a1917]"
            data-testid="property-inquiries"
          >
            <h3 className="text-sm font-semibold text-[#141414] dark:text-[#f7f5f0]">Your Property Inquiries</h3>
            <ul className="mt-2.5 divide-y divide-[#d6cfc0] dark:divide-white/10">
              {inquiries.map((inq) => (
                <li key={inq.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <span className="font-medium text-[#141414] dark:text-[#ece7dd]">{inq.propertyTitle}</span>
                  <span className="text-xs text-[#57534a] dark:text-[#a7a195]">
                    Preferred tour: <span className="font-mono tabular-nums">{inq.preferredDate}</span> · Sent to owner
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Property Inquiry Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Inquire about ${selected.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#e2ddd2] bg-[#f7f5f0] p-6 dark:border-white/15 dark:bg-[#181715] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium capitalize text-[#1f5c45] dark:text-[#8ec4ad]">
                  {selected.kind} · {selected.offer === "rent" ? "For Rent" : "For Sale"} · {selected.neighborhood}
                </p>
                <h3 className="mt-1 text-2xl font-bold text-[#141414] dark:text-[#f7f5f0]">{selected.title}</h3>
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
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                    wishlistedIds.has(selected.id)
                      ? "border-[#1f5c45] bg-[#1f5c45] text-[#f7f5f0] hover:bg-[#184836] dark:border-[#8ec4ad] dark:bg-[#8ec4ad] dark:text-[#111110] dark:hover:bg-[#a6d4c0]"
                      : "border-[#d6cfc0] text-[#141414] hover:bg-[#ece7dd] dark:border-white/15 dark:text-[#ece7dd] dark:hover:bg-white/10"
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
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6cfc0] text-[#141414] hover:bg-[#ece7dd] dark:border-white/15 dark:text-[#ece7dd] dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#4b473f] dark:text-[#b4aea2]">{selected.description}</p>
            <p className="mt-2 text-xs text-[#57534a] dark:text-[#969084]">
              {selected.areaLabel} · {selected.specs} · Listed by {selected.hostName}
            </p>

            <form
              onSubmit={handleInquiry}
              noValidate
              className="mt-6 space-y-4 border-t border-[#e2ddd2] pt-5 dark:border-white/10"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-semibold text-[#141414] dark:text-[#ece7dd]">
                    Your name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#d6cfc0] bg-white px-3 text-sm text-[#141414] placeholder:text-[#857f74] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#121110] dark:text-[#f7f5f0] dark:placeholder:text-[#7f7a70] dark:focus:border-[#8ec4ad]"
                  />
                </div>
                <div>
                  <label htmlFor="inq-email" className="block text-xs font-semibold text-[#141414] dark:text-[#ece7dd]">
                    Email address
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#d6cfc0] bg-white px-3 text-sm text-[#141414] placeholder:text-[#857f74] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#121110] dark:text-[#f7f5f0] dark:placeholder:text-[#7f7a70] dark:focus:border-[#8ec4ad]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inq-date" className="block text-xs font-semibold text-[#141414] dark:text-[#ece7dd]">
                  Preferred tour date
                </label>
                <input
                  id="inq-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#d6cfc0] bg-white px-3 font-mono text-sm text-[#141414] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#121110] dark:text-[#f7f5f0] dark:focus:border-[#8ec4ad]"
                />
              </div>

              <div>
                <label htmlFor="inq-msg" className="block text-xs font-semibold text-[#141414] dark:text-[#ece7dd]">
                  Note to owner (optional)
                </label>
                <textarea
                  id="inq-msg"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share move-in timeline or questions about the property..."
                  className="mt-1.5 w-full rounded-lg border border-[#d6cfc0] bg-white px-3 py-2 text-sm text-[#141414] placeholder:text-[#857f74] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#121110] dark:text-[#f7f5f0] dark:placeholder:text-[#7f7a70] dark:focus:border-[#8ec4ad]"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-[#9f2b2b] dark:text-[#f29c9c]">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#141414] px-5 text-sm font-semibold text-[#ece7dd] hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad] cursor-pointer"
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
