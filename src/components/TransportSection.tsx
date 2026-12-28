import * as React from "react";
import { Check, Truck } from "lucide-react";
import {
  estimateTransportQuote,
  type TransportBooking,
  type TransportProvider,
} from "../utils/marketplaceLogic";
import { RevealBlock, SectionAmbient, SectionEyebrow, SpotlightCard } from "./RaycastPrimitives";
import transportVanImg from "../assets/images/rengiv_transport_van_1798120996885.jpg";

interface TransportSectionProps {
  providers: TransportProvider[];
  bookings: TransportBooking[];
  onBookTransport: (booking: TransportBooking) => boolean | void;
  onAddProvider: (provider: TransportProvider) => boolean | void;
}

const LOAD_SIZES: Array<"Small" | "Medium" | "Full Move"> = ["Small", "Medium", "Full Move"];

export function TransportSection({
  providers,
  bookings,
  onBookTransport,
  onAddProvider,
}: TransportSectionProps) {
  const [pickup, setPickup] = React.useState("Cedar Heights");
  const [dropoff, setDropoff] = React.useState("Riverside Quarter");
  const [distanceKm, setDistanceKm] = React.useState(8);
  const [loadSize, setLoadSize] = React.useState<"Small" | "Medium" | "Full Move">("Medium");
  const [selectedProviderId, setSelectedProviderId] = React.useState<string>(providers[0]?.id ?? "");
  const [bookingError, setBookingError] = React.useState<string | null>(null);
  const [bookingNotice, setBookingNotice] = React.useState<string | null>(null);

  // Driver signup toggle
  const [showDriverForm, setShowDriverForm] = React.useState(false);
  const [driverName, setDriverName] = React.useState("");
  const [driverVehicle, setDriverVehicle] = React.useState("");
  const [driverArea, setDriverArea] = React.useState("");
  const [driverBase, setDriverBase] = React.useState("25");
  const [driverCapacity, setDriverCapacity] = React.useState<"Small" | "Medium" | "Full Move">("Medium");
  const [driverError, setDriverError] = React.useState<string | null>(null);
  const [imgFailed, setImgFailed] = React.useState(false);

  const activeProvider = providers.find((p) => p.id === selectedProviderId) ?? providers[0];
  const activeQuote = activeProvider ? estimateTransportQuote(activeProvider, distanceKm, loadSize) : 0;

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingNotice(null);
    if (!pickup.trim() || !dropoff.trim()) {
      setBookingError("Enter both a pickup neighborhood and dropoff neighborhood.");
      return;
    }
    if (!activeProvider) {
      setBookingError("Select a local carrier below.");
      return;
    }
    setBookingError(null);
    const created: TransportBooking = {
      id: `mv-${Date.now()}`,
      providerId: activeProvider.id,
      providerName: activeProvider.name,
      pickup: pickup.trim(),
      dropoff: dropoff.trim(),
      distanceKm,
      loadSize,
      estimatedTotal: activeQuote,
      status: "Confirmed",
    };
    const executed = onBookTransport(created);
    if (executed === false) {
      setBookingNotice("Complete sign up to confirm your move request.");
      return;
    }
    setBookingNotice(
      `Move booked with ${activeProvider.name} (${created.pickup} to ${created.dropoff}, est. $${created.estimatedTotal}).`
    );
  };

  const handleRegisterDriver = (e: React.FormEvent) => {
    e.preventDefault();
    if (driverName.trim().length < 2 || driverVehicle.trim().length < 3 || driverArea.trim().length < 2) {
      setDriverError("Enter your name, vehicle type, and neighborhood.");
      return;
    }
    const base = Number(driverBase);
    if (!Number.isFinite(base) || base <= 0) {
      setDriverError("Enter a valid base rate above 0.");
      return;
    }
    setDriverError(null);
    const newProvider: TransportProvider = {
      id: `tr-user-${Date.now()}`,
      name: driverName.trim(),
      vehicle: driverVehicle.trim(),
      capacity: driverCapacity,
      baseRate: base,
      perKmRate: 1.6,
      neighborhood: driverArea.trim(),
      completedMoves: 1,
      availableWindow: "Available Today",
    };
    const executed = onAddProvider(newProvider);
    if (executed === false) {
      return;
    }
    setSelectedProviderId(newProvider.id);
    setDriverName("");
    setDriverVehicle("");
    setDriverArea("");
    setShowDriverForm(false);
  };

  return (
    <section
      id="transport"
      className="relative scroll-mt-16 overflow-hidden border-b border-white/[0.08] bg-[#070709] py-22 text-[#f3f0e8] lg:py-28"
    >
      <SectionAmbient tone="sage" align="center" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#8ec4ad]">
              <span className="tabular-nums opacity-85">03</span>
              <span aria-hidden="true" className="opacity-35">·</span>
              <span>Transport &amp; Delivery</span>
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#faf7f0] sm:text-5xl sm:leading-[1.06]">
              Connect with neighbors who can help move anything.
            </h2>
            <p className="mt-3.5 text-base leading-relaxed text-[#b2ada2]">
              Book a local cargo van, electric pickup, or e-cargo bike for furniture handoffs and moves—or offer your
              own vehicle to help others.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDriverForm((v) => !v)}
            className="rg-liquid-glass-dark inline-flex h-11 items-center justify-center rounded-full border border-white/[0.16] bg-white/[0.05] px-5 text-xs font-semibold text-[#f3f0e8] hover:border-white/40 hover:bg-white/[0.12] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showDriverForm ? "Close Driver Form" : "Offer Transport Services"}
          </button>
        </RevealBlock>

        {/* Optional Driver Registration Drawer */}
        {showDriverForm && (
          <form
            onSubmit={handleRegisterDriver}
            noValidate
            className="mt-8 rounded-2xl border border-white/[0.12] bg-[#111115]/95 p-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.09)] backdrop-blur-xl"
          >
            <h3 className="text-lg font-semibold text-[#faf7f0]">Join Rengiv Local Carriers</h3>
            <p className="mt-1 text-sm text-[#a8a296]">
              List your van, pickup truck, or cargo bike to earn on neighborhood deliveries.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label htmlFor="driver-name" className="block text-xs font-medium text-[#d5cfc4]">
                  Your name
                </label>
                <input
                  id="driver-name"
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="Sam Rivera"
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.11] bg-[#070709] px-3 text-sm text-[#f3f0e8] placeholder:text-white/35 focus:border-[#8ec4ad] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="driver-vehicle" className="block text-xs font-medium text-[#d5cfc4]">
                  Vehicle
                </label>
                <input
                  id="driver-vehicle"
                  type="text"
                  value={driverVehicle}
                  onChange={(e) => setDriverVehicle(e.target.value)}
                  placeholder="Ford Transit Cargo Van"
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.11] bg-[#070709] px-3 text-sm text-[#f3f0e8] placeholder:text-white/35 focus:border-[#8ec4ad] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="driver-area" className="block text-xs font-medium text-[#d5cfc4]">
                  Base neighborhood
                </label>
                <input
                  id="driver-area"
                  type="text"
                  value={driverArea}
                  onChange={(e) => setDriverArea(e.target.value)}
                  placeholder="Elmwood"
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.11] bg-[#070709] px-3 text-sm text-[#f3f0e8] placeholder:text-white/35 focus:border-[#8ec4ad] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="driver-capacity" className="block text-xs font-medium text-[#d5cfc4]">
                  Capacity
                </label>
                <select
                  id="driver-capacity"
                  value={driverCapacity}
                  onChange={(e) => setDriverCapacity(e.target.value as "Small" | "Medium" | "Full Move")}
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.11] bg-[#070709] px-3 text-sm text-[#f3f0e8] focus:border-[#8ec4ad] focus:outline-none"
                >
                  {LOAD_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="driver-rate" className="block text-xs font-medium text-[#d5cfc4]">
                  Base rate ($)
                </label>
                <input
                  id="driver-rate"
                  type="number"
                  min="5"
                  value={driverBase}
                  onChange={(e) => setDriverBase(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.11] bg-[#070709] px-3 font-mono text-sm tabular-nums text-[#f3f0e8] focus:border-[#8ec4ad] focus:outline-none"
                />
              </div>
            </div>
            {driverError && (
              <p role="alert" className="mt-3 text-sm text-[#f2a2a2]">
                {driverError}
              </p>
            )}
            <div className="mt-5">
              <button
                type="submit"
                className="rg-liquid-glass-dark inline-flex h-10 items-center rounded-full border border-white/40 bg-[#f5efe4] px-6 text-xs font-semibold text-[#0d0d10] hover:bg-white cursor-pointer"
              >
                Add My Vehicle
              </button>
            </div>
          </form>
        )}

        {/* Editorial Split: Atmospheric Photo + Live Quote Estimator */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          <RevealBlock className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101014] shadow-[0_26px_70px_-28px_rgba(0,0,0,0.9)] lg:col-span-7">
            {!imgFailed ? (
              <>
                <img
                  src={transportVanImg}
                  alt="Matte charcoal cargo van parked outside a modern neighborhood townhouse with warm interior light"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full min-h-[300px] w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/85 via-transparent to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-6">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8ec4ad]">
                      Neighborhood Dispatch
                    </p>
                    <p className="mt-1 text-base font-semibold text-[#faf7f0]">
                      Same-day local pickup &amp; furniture moves
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#d5cfc4]">
                    {providers.length} active carriers
                  </span>
                </div>
              </>
            ) : (
              <div className="flex h-full min-h-[300px] items-center justify-center bg-[#101014] p-8 text-center">
                <div>
                  <Truck className="mx-auto h-10 w-10 text-[#8ec4ad]" aria-hidden="true" />
                  <p className="mt-3 text-sm text-[#d5cfc4]">
                    Neighborhood cargo vans, pickups, and e-cargo bikes
                  </p>
                </div>
              </div>
            )}
          </RevealBlock>

          <RevealBlock className="lg:col-span-5" delay={0.08}>
            <form
              onSubmit={handleBook}
              noValidate
              className="flex h-full flex-col justify-between rounded-2xl border border-white/[0.09] bg-gradient-to-b from-[#17171c]/95 to-[#0f0f13]/95 p-6 shadow-[0_26px_70px_-28px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.09)] backdrop-blur-xl sm:p-8"
            >
              <div>
                <h3 className="text-xl font-bold text-[#faf7f0]">Estimate &amp; request a move</h3>
                <p className="mt-1 text-sm text-[#a8a296]">
                  Choose your load size, route distance, and preferred local carrier below.
                </p>

                <div className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="move-pickup" className="block text-xs font-medium text-[#d5cfc4]">
                        Pickup area
                      </label>
                      <input
                        id="move-pickup"
                        type="text"
                        value={pickup}
                        onChange={(e) => setPickup(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.11] bg-[#070709] px-3 text-sm text-[#f3f0e8] focus:border-[#8ec4ad] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="move-dropoff" className="block text-xs font-medium text-[#d5cfc4]">
                        Dropoff area
                      </label>
                      <input
                        id="move-dropoff"
                        type="text"
                        value={dropoff}
                        onChange={(e) => setDropoff(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.11] bg-[#070709] px-3 text-sm text-[#f3f0e8] focus:border-[#8ec4ad] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[#d5cfc4]">Load size</span>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {LOAD_SIZES.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setLoadSize(sz)}
                          aria-pressed={loadSize === sz}
                          className={`rg-liquid-glass-dark h-10 rounded-full border text-xs font-semibold whitespace-nowrap cursor-pointer ${
                            loadSize === sz
                              ? "border-[#f5efe4] bg-[#f5efe4] text-[#0d0d10]"
                              : "border-white/[0.14] bg-white/[0.04] text-[#d5cfc4] hover:border-white/35 hover:bg-white/[0.09]"
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="move-distance" className="font-medium text-[#d5cfc4]">
                        Estimated distance
                      </label>
                      <span className="font-mono tabular-nums text-[#f2be72]">{distanceKm} km</span>
                    </div>
                    <input
                      id="move-distance"
                      type="range"
                      min="2"
                      max="60"
                      value={distanceKm}
                      onChange={(e) => setDistanceKm(Number(e.target.value))}
                      className="rg-range mt-3 w-full"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-7 border-t border-white/[0.08] pt-5">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#969084]">Selected carrier</p>
                    <p className="mt-0.5 truncate text-sm font-semibold text-[#faf7f0]">
                      {activeProvider?.name}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs text-[#969084]">Estimated total</p>
                    <p
                      className="font-mono text-2xl font-bold tabular-nums text-[#f2be72]"
                      data-testid="transport-quote"
                    >
                      ${activeQuote}
                    </p>
                  </div>
                </div>

                {bookingError && (
                  <p role="alert" className="mt-3 text-xs font-medium text-[#f2a2a2]">
                    {bookingError}
                  </p>
                )}
                {bookingNotice && (
                  <p role="status" className="mt-3 text-xs font-medium text-[#8ec4ad]">
                    {bookingNotice}
                  </p>
                )}

                <button
                  type="submit"
                  className="rg-liquid-glass-dark mt-5 inline-flex h-11 w-full items-center justify-center rounded-full border border-white/40 bg-[#f5efe4] px-5 text-sm font-semibold text-[#0d0d10] hover:bg-white cursor-pointer"
                >
                  Book Local Transport
                </button>
              </div>
            </form>
          </RevealBlock>
        </div>

        {/* Carriers directory */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {providers.map((provider) => {
            const quote = estimateTransportQuote(provider, distanceKm, loadSize);
            const isSelected = provider.id === activeProvider?.id;
            return (
              <div
                key={provider.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                  isSelected
                    ? "border-[#8ec4ad]/60 bg-[#121916] shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(142,196,173,0.18)]"
                    : "border-white/[0.085] bg-[#111115]/90 hover:border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#969084]">
                    <span>{provider.neighborhood}</span>
                    <span className="font-mono tabular-nums">{provider.completedMoves} moves</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-semibold text-[#faf7f0]">{provider.name}</h3>
                  <p className="mt-1 text-sm text-[#b2ada2]">{provider.vehicle}</p>
                  <p className="mt-2 text-xs text-[#8ec4ad]">{provider.availableWindow}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4">
                  <span className="font-mono text-base font-semibold tabular-nums text-[#faf7f0]">
                    ${quote}
                    <span className="font-sans text-xs font-normal text-[#969084]"> est.</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedProviderId(provider.id)}
                    aria-pressed={isSelected}
                    className={`rg-liquid-glass-dark inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? "border-[#8ec4ad]/80 bg-[#8ec4ad] text-[#0c100e]"
                        : "border-white/[0.16] bg-white/[0.04] text-[#f3f0e8] hover:border-white/40 hover:bg-white/[0.1]"
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{isSelected ? "Selected" : "Select Carrier"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active confirmed moves */}
        {bookings.length > 0 && (
          <div
            className="mt-8 rounded-2xl border border-[#8ec4ad]/30 bg-[#111715] p-5"
            data-testid="transport-bookings"
          >
            <h3 className="text-sm font-semibold text-[#faf7f0]">Confirmed Move Requests</h3>
            <ul className="mt-3 divide-y divide-white/[0.08]">
              {bookings.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="text-[#ece7dd]">
                    {b.providerName} · {b.pickup} to {b.dropoff} ({b.loadSize}, {b.distanceKm} km)
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#8ec4ad]">
                    ${b.estimatedTotal} · {b.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
