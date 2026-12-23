import * as React from "react";
import { ArrowUpRight, Trash2 } from "lucide-react";
import {
  validateNewListing,
  type ListingMode,
  type ProductCategory,
  type ProductListing,
} from "../utils/marketplaceLogic";

interface SellSectionProps {
  userListings: ProductListing[];
  onPublishListing: (listing: ProductListing) => void;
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

    onPublishListing(created);
    setConfirmation(`"${created.title}" is now live in Rent or Buy.`);
    setTitle("");
    setNeighborhood("");
    setDescription("");
  };

  return (
    <section
      id="sell"
      className="border-b border-[#dad3c4] bg-[#ece7dd] py-20 transition-colors duration-300 dark:border-white/10 dark:bg-[#151412] lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
          {/* Left column: editorial rationale + user's published items */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-sm font-medium text-[#1f5c45] dark:text-[#8ec4ad]">02. Sell or Rent Out</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#141414] dark:text-[#f7f5f0] sm:text-4xl">
                Give your unused items a new purpose.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4b473f] dark:text-[#b4aea2]">
                Tools in the garage, cameras on a shelf, or bikes waiting for a rider can earn steady local income or
                find a new home down the block.
              </p>

              <dl className="mt-8 space-y-5 border-t border-[#d6cfc0] pt-6 dark:border-white/10">
                <div>
                  <dt className="text-sm font-semibold text-[#141414] dark:text-[#ece7dd]">
                    Sell outright or rent by the day
                  </dt>
                  <dd className="mt-1 text-sm text-[#57534a] dark:text-[#a7a195]">
                    List an item for daily rental, direct sale, or offer both options so neighbors choose what fits.
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-[#141414] dark:text-[#ece7dd]">
                    Direct neighborhood handoff
                  </dt>
                  <dd className="mt-1 text-sm text-[#57534a] dark:text-[#a7a195]">
                    Arrange local pickup or pair bulky furniture and equipment with a Rengiv transport helper.
                  </dd>
                </div>
              </dl>
            </div>

            {/* Active user listings */}
            <div className="mt-10 border-t border-[#d6cfc0] pt-6 dark:border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#141414] dark:text-[#ece7dd]">Your Published Listings</h3>
                <span className="font-mono text-xs tabular-nums text-[#57534a] dark:text-[#969084]">
                  {userListings.length} active
                </span>
              </div>

              {userListings.length === 0 ? (
                <p className="mt-3 text-sm text-[#57534a] dark:text-[#a7a195]">
                  Items you publish appear here and immediately go live in the Rent or Buy marketplace above.
                </p>
              ) : (
                <ul className="mt-4 space-y-3" data-testid="user-listings-list">
                  {userListings.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#d6cfc0] bg-[#f7f5f0] px-4 py-3 dark:border-white/12 dark:bg-[#1b1a17]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#141414] dark:text-[#f7f5f0]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#57534a] dark:text-[#a7a195]">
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
                          className="inline-flex h-9 items-center gap-1 rounded-md px-2.5 text-xs font-semibold text-[#1f5c45] hover:bg-[#ece7dd] dark:text-[#8ec4ad] dark:hover:bg-white/10 cursor-pointer"
                        >
                          <span>View</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteListing(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#57534a] hover:bg-[#ece7dd] hover:text-[#141414] dark:text-[#a7a195] dark:hover:bg-white/10 dark:hover:text-[#f7f5f0] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right column: Listing creation form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex h-full flex-col justify-between rounded-2xl border border-[#d6cfc0] bg-[#f7f5f0] p-6 dark:border-white/12 dark:bg-[#1b1a17] sm:p-8"
            >
              <div>
                <h3 className="text-xl font-bold text-[#141414] dark:text-[#f7f5f0]">Post an item to Rengiv</h3>
                <p className="mt-1 text-sm text-[#57534a] dark:text-[#b4aea2]">
                  Fill in the details below to publish directly to your local Rent or Buy catalog.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="sell-title"
                      className="block text-xs font-semibold text-[#141414] dark:text-[#ece7dd]"
                    >
                      Item name
                    </label>
                    <input
                      id="sell-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Bosch Random Orbital Sander"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#d6cfc0] bg-white px-3.5 text-sm text-[#141414] placeholder:text-[#857f74] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#121110] dark:text-[#f7f5f0] dark:placeholder:text-[#7f7a70] dark:focus:border-[#8ec4ad]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="sell-category"
                      className="block text-xs font-semibold text-[#141414] dark:text-[#ece7dd]"
                    >
                      Category
                    </label>
                    <select
                      id="sell-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ProductCategory)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#d6cfc0] bg-white px-3.5 text-sm text-[#141414] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#121110] dark:text-[#f7f5f0] dark:focus:border-[#8ec4ad]"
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
                      className="block text-xs font-semibold text-[#141414] dark:text-[#ece7dd]"
                    >
                      Neighborhood
                    </label>
                    <input
                      id="sell-neighborhood"
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="e.g. Cedar Heights"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#d6cfc0] bg-white px-3.5 text-sm text-[#141414] placeholder:text-[#857f74] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#121110] dark:text-[#f7f5f0] dark:placeholder:text-[#7f7a70] dark:focus:border-[#8ec4ad]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <span className="block text-xs font-semibold text-[#141414] dark:text-[#ece7dd]">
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
                          className={`h-10 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            mode === opt.id
                              ? "border-[#141414] bg-[#141414] text-[#ece7dd] dark:border-[#ece7dd] dark:bg-[#ece7dd] dark:text-[#141414]"
                              : "border-[#d6cfc0] bg-white text-[#4b473f] hover:border-[#141414] dark:border-white/15 dark:bg-[#121110] dark:text-[#b4aea2] dark:hover:border-[#ece7dd] dark:hover:text-[#f7f5f0]"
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
                        className="block text-xs font-semibold text-[#141414] dark:text-[#ece7dd]"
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
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#d6cfc0] bg-white px-3.5 font-mono text-sm tabular-nums text-[#141414] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#121110] dark:text-[#f7f5f0] dark:focus:border-[#8ec4ad]"
                      />
                    </div>
                  )}

                  {(mode === "buy" || mode === "both") && (
                    <div>
                      <label
                        htmlFor="sell-buy-price"
                        className="block text-xs font-semibold text-[#141414] dark:text-[#ece7dd]"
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
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#d6cfc0] bg-white px-3.5 font-mono text-sm tabular-nums text-[#141414] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#121110] dark:text-[#f7f5f0] dark:focus:border-[#8ec4ad]"
                      />
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="sell-description"
                      className="block text-xs font-semibold text-[#141414] dark:text-[#ece7dd]"
                    >
                      Condition &amp; included accessories
                    </label>
                    <textarea
                      id="sell-description"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe condition, pickup flexibility, and what comes with it..."
                      className="mt-1.5 w-full rounded-lg border border-[#d6cfc0] bg-white px-3.5 py-2.5 text-sm text-[#141414] placeholder:text-[#857f74] focus:border-[#1f5c45] focus:outline-none dark:border-white/15 dark:bg-[#121110] dark:text-[#f7f5f0] dark:placeholder:text-[#7f7a70] dark:focus:border-[#8ec4ad]"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6">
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
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#141414] px-6 text-sm font-semibold text-[#ece7dd] transition-colors hover:bg-[#1f5c45] dark:bg-[#ece7dd] dark:text-[#141414] dark:hover:bg-[#8ec4ad] cursor-pointer sm:w-auto"
                >
                  Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
