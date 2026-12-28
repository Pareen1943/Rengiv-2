import * as React from "react";
import { ArrowUpRight, Trash2 } from "lucide-react";
import {
  validateNewListing,
  type ListingMode,
  type ProductCategory,
  type ProductListing,
} from "../utils/marketplaceLogic";
import { RevealBlock, SectionAmbient, SectionEyebrow, SpotlightCard } from "./RaycastPrimitives";
import sellEditorialImg from "../assets/images/showcase_sell_editorial_1796659466928.jpg";

interface SellSectionProps {
  userListings: ProductListing[];
  onPublishListing: (listing: ProductListing) => boolean | void;
  onDeleteListing: (id: string) => void;
  onJumpToCatalog: (id: string) => void;
}

const CATEGORIES: ProductCategory[] = ["Photography", "Tools", "Mobility", "Audio", "Outdoor", "Home"];

export function SellSection({
  userListings,
  onPublishListing,
  onDeleteListing,
  onJumpToCatalog,
}: SellSectionProps) {
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState<ProductCategory>("Tools");
  const [mode, setMode] = React.useState<ListingMode>("both");
  const [rentPrice, setRentPrice] = React.useState("22");
  const [buyPrice, setBuyPrice] = React.useState("180");
  const [neighborhood, setNeighborhood] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [confirmation, setConfirmation] = React.useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmation(null);

    const validationError = validateNewListing({
      title,
      category,
      mode,
      rentPrice,
      buyPrice,
      neighborhood,
      description,
    });

    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    const created: ProductListing = {
      id: `user-${Date.now()}`,
      title: title.trim(),
      category,
      mode,
      rentPricePerDay: mode === "rent" || mode === "both" ? Number(rentPrice) : undefined,
      buyPrice: mode === "buy" || mode === "both" ? Number(buyPrice) : undefined,
      condition: "Excellent",
      neighborhood: neighborhood.trim(),
      distanceKm: 0.4,
      ownerName: "You (Local Neighbor)",
      description: description.trim(),
      availableToday: true,
      isUserCreated: true,
    };

    const executed = onPublishListing(created);
    if (executed === false) {
      setConfirmation("Complete sign up to publish this listing.");
      return;
    }
    setConfirmation(`"${created.title}" is now live in Rent or Buy.`);
    setTitle("");
    setNeighborhood("");
    setDescription("");
  };

  return (
    <section
      id="sell"
      className="relative scroll-mt-16 overflow-hidden border-b border-[#dad3c4] bg-[#f1eee7] py-22 text-[#141413] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#0a0a0e] dark:text-[#f3f0e8] lg:py-28"
    >
      <SectionAmbient tone="amber" align="right" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
          {/* Left column: editorial rationale + visual + user's published items */}
          <RevealBlock className="flex flex-col justify-between lg:col-span-5">
            <div>
              <SectionEyebrow index="02" label="Sell or Rent Out" accent="amber" />
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#141413] dark:text-[#faf7f0] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.06]">
                Give your unused items a new purpose.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#5a564e] dark:text-[#b2ada2]">
                Tools in the garage, cameras on a shelf, or bikes waiting for a rider can earn steady local income or
                find a new home down the block.
              </p>

              <div className="mt-7 overflow-hidden rounded-2xl border border-[#141413]/10 dark:border-white/[0.08]">
                <img
                  src={sellEditorialImg}
                  alt="Well-maintained analog turntable and everyday objects prepared for local listing"
                  referrerPolicy="no-referrer"
                  className="h-44 w-full object-cover brightness-95 dark:brightness-75 dark:contrast-[1.05]"
                />
              </div>

              <dl className="mt-7 space-y-5 border-t border-[#141413]/10 pt-6 dark:border-white/[0.08]">
                <div>
                  <dt className="text-sm font-semibold text-[#141413] dark:text-[#f5f1e8]">
                    Sell outright or rent by the day
                  </dt>
                  <dd className="mt-1 text-sm text-[#5a564e] dark:text-[#a8a296]">
                    List an item for daily rental, direct sale, or offer both options so neighbors choose what fits.
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-[#141413] dark:text-[#f5f1e8]">
                    Direct neighborhood handoff
                  </dt>
                  <dd className="mt-1 text-sm text-[#5a564e] dark:text-[#a8a296]">
                    Arrange local pickup or pair bulky furniture and equipment with a Rengiv transport helper.
                  </dd>
                </div>
              </dl>
            </div>

            {/* Active user listings */}
            <div className="mt-10 border-t border-[#141413]/10 pt-6 dark:border-white/[0.08]">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#141413] dark:text-[#f5f1e8]">
                  Your Published Listings
                </h3>
                <span className="font-mono text-xs tabular-nums text-[#5a564e] dark:text-[#969084]">
                  {userListings.length} active
                </span>
              </div>

              {userListings.length === 0 ? (
                <p className="mt-3 text-sm text-[#5a564e] dark:text-[#a8a296]">
                  Items you publish appear here and immediately go live in the Rent or Buy marketplace above.
                </p>
              ) : (
                <ul className="mt-4 space-y-3" data-testid="user-listings-list">
                  {userListings.map((item) => (
                    <li
                      key={item.id}
                      className="rg-card-elevated flex items-center justify-between gap-3 rounded-xl px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#141413] dark:text-[#faf7f0]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5a564e] dark:text-[#a8a296]">
                          {item.category} · {item.neighborhood}
                          {item.rentPricePerDay ? ` · $${item.rentPricePerDay}/day` : ""}
                          {item.buyPrice ? ` · $${item.buyPrice} buy` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onJumpToCatalog(item.id)}
                          aria-label={`View ${item.title} in catalog`}
                          className="rg-liquid-glass inline-flex h-9 items-center gap-1 rounded-full bg-white/50 px-3 text-xs font-semibold text-[#1f5c45] hover:bg-white dark:bg-white/[0.05] dark:text-[#f2be72] dark:hover:bg-white/[0.12] cursor-pointer"
                        >
                          <span>View</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteListing(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="rg-liquid-glass inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/50 text-[#5a564e] hover:bg-white hover:text-[#141413] dark:bg-white/[0.05] dark:text-[#a8a296] dark:hover:bg-white/[0.12] dark:hover:text-[#faf7f0] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </RevealBlock>

          {/* Right column: Raycast-styled glass listing composer */}
          <RevealBlock className="lg:col-span-7" delay={0.08}>
            <SpotlightCard accent="amber" interactive={false} className="h-full">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex h-full flex-col justify-between p-6 sm:p-9"
              >
                <div>
                  <h3 className="text-xl font-bold text-[#141413] dark:text-[#faf7f0] sm:text-2xl">
                    Post an item to Rengiv
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5a564e] dark:text-[#a8a296]">
                    Fill in the details below to publish directly to your local Rent or Buy catalog.
                  </p>

                  <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="sell-title"
                        className="block text-xs font-semibold text-[#141413] dark:text-[#ece7dd]"
                      >
                        Item name
                      </label>
                      <input
                        id="sell-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Bosch Random Orbital Sander"
                        className="rg-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm placeholder:text-[#857f74] dark:placeholder:text-[#757068]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="sell-category"
                        className="block text-xs font-semibold text-[#141413] dark:text-[#ece7dd]"
                      >
                        Category
                      </label>
                      <select
                        id="sell-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as ProductCategory)}
                        className="rg-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="sell-neighborhood"
                        className="block text-xs font-semibold text-[#141413] dark:text-[#ece7dd]"
                      >
                        Neighborhood
                      </label>
                      <input
                        id="sell-neighborhood"
                        type="text"
                        value={neighborhood}
                        onChange={(e) => setNeighborhood(e.target.value)}
                        placeholder="e.g. Cedar Heights"
                        className="rg-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm placeholder:text-[#857f74] dark:placeholder:text-[#757068]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <span className="block text-xs font-semibold text-[#141413] dark:text-[#ece7dd]">
                        Listing type
                      </span>
                      <div className="mt-1.5 grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: "rent", label: "Rent Out" },
                            { id: "buy", label: "Sell" },
                            { id: "both", label: "Rent or Sell" },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setMode(opt.id)}
                            aria-pressed={mode === opt.id}
                            className={`h-10 rounded-full border text-xs font-semibold whitespace-nowrap cursor-pointer ${
                              mode === opt.id
                                ? "rg-liquid-glass-solid border-[#141413] bg-[#141413] text-[#f6f4ef] dark:border-[#f5efe4] dark:bg-[#f5efe4] dark:text-[#0d0d10]"
                                : "rg-liquid-glass border-[#141413]/14 bg-white/60 text-[#4b473f] hover:border-[#141413]/35 dark:border-white/[0.11] dark:bg-white/[0.04] dark:text-[#b2ada2] dark:hover:border-white/30 dark:hover:text-[#faf7f0]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {(mode === "rent" || mode === "both") && (
                      <div>
                        <label
                          htmlFor="sell-rent-price"
                          className="block text-xs font-semibold text-[#141413] dark:text-[#ece7dd]"
                        >
                          Daily rental rate (USD)
                        </label>
                        <input
                          id="sell-rent-price"
                          type="number"
                          min="1"
                          step="1"
                          value={rentPrice}
                          onChange={(e) => setRentPrice(e.target.value)}
                          className="rg-input mt-1.5 h-11 w-full rounded-xl px-3.5 font-mono text-sm tabular-nums"
                        />
                      </div>
                    )}

                    {(mode === "buy" || mode === "both") && (
                      <div>
                        <label
                          htmlFor="sell-buy-price"
                          className="block text-xs font-semibold text-[#141413] dark:text-[#ece7dd]"
                        >
                          Sale price (USD)
                        </label>
                        <input
                          id="sell-buy-price"
                          type="number"
                          min="1"
                          step="1"
                          value={buyPrice}
                          onChange={(e) => setBuyPrice(e.target.value)}
                          className="rg-input mt-1.5 h-11 w-full rounded-xl px-3.5 font-mono text-sm tabular-nums"
                        />
                      </div>
                    )}

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="sell-description"
                        className="block text-xs font-semibold text-[#141413] dark:text-[#ece7dd]"
                      >
                        Condition &amp; included accessories
                      </label>
                      <textarea
                        id="sell-description"
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe condition, pickup flexibility, and what comes with it..."
                        className="rg-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm placeholder:text-[#857f74] dark:placeholder:text-[#757068]"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-7 border-t border-[#141413]/10 pt-5 dark:border-white/[0.08]">
                  {error && (
                    <p role="alert" className="mb-4 text-sm font-medium text-[#9f2b2b] dark:text-[#f29c9c]">
                      {error}
                    </p>
                  )}
                  {confirmation && (
                    <p role="status" className="mb-4 text-sm font-medium text-[#1f5c45] dark:text-[#8ec4ad]">
                      {confirmation}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="rg-liquid-glass-solid inline-flex h-11 w-full items-center justify-center rounded-full bg-[#141413] px-7 text-sm font-semibold text-[#f6f4ef] hover:bg-[#1f5c45] dark:bg-[#f5efe4] dark:text-[#0d0d10] dark:hover:bg-white cursor-pointer sm:w-auto"
                  >
                    Publish Listing
                  </button>
                </div>
              </form>
            </SpotlightCard>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
