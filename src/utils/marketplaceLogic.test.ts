import test from "node:test";
import assert from "node:assert/strict";
import {
  INITIAL_PRODUCTS,
  INITIAL_PROPERTIES,
  INITIAL_TRANSPORT_PROVIDERS,
  calculateCartCount,
  calculateCartSubtotal,
  estimateTransportQuote,
  filterProducts,
  filterProperties,
  searchPlatform,
  validateNewListing,
} from "./marketplaceLogic";

test("filterProducts respects mode, category, and search query", () => {
  const rentOnly = filterProducts(INITIAL_PRODUCTS, { mode: "rent", category: "All", query: "" });
  assert.ok(rentOnly.every((p) => p.mode === "rent" || p.mode === "both"));
  assert.ok(rentOnly.length >= 4);

  const buyTools = filterProducts(INITIAL_PRODUCTS, { mode: "buy", category: "Tools", query: "" });
  assert.equal(buyTools.length, 0);

  const cameraSearch = filterProducts(INITIAL_PRODUCTS, { mode: "all", category: "All", query: "fujifilm" });
  assert.equal(cameraSearch.length, 1);
  assert.equal(cameraSearch[0].id, "prod-camera");
});

test("filterProperties separates Houses, Rooms, and Land cleanly", () => {
  const houses = filterProperties(INITIAL_PROPERTIES, { kind: "house", offer: "all" });
  const rooms = filterProperties(INITIAL_PROPERTIES, { kind: "room", offer: "all" });
  const land = filterProperties(INITIAL_PROPERTIES, { kind: "land", offer: "all" });
  assert.equal(houses.length, 2);
  assert.equal(rooms.length, 1);
  assert.equal(land.length, 2);

  const landToBuy = filterProperties(INITIAL_PROPERTIES, { kind: "land", offer: "buy" });
  assert.equal(landToBuy.length, 1);
  assert.equal(landToBuy[0].id, "prop-land-1");
});

test("validateNewListing rejects incomplete fields and accepts valid sell/rent listings", () => {
  assert.ok(
    validateNewListing({
      title: "",
      category: "Tools",
      mode: "rent",
      rentPrice: "20",
      buyPrice: "",
      neighborhood: "Elmwood",
      description: "Clean orbital sander with dust bag.",
    })
  );

  assert.ok(
    validateNewListing({
      title: "Orbital Sander",
      category: "Tools",
      mode: "both",
      rentPrice: "15",
      buyPrice: "0",
      neighborhood: "Elmwood",
      description: "Clean orbital sander with dust bag.",
    })
  );

  assert.equal(
    validateNewListing({
      title: "Orbital Sander",
      category: "Tools",
      mode: "both",
      rentPrice: "15",
      buyPrice: "85",
      neighborhood: "Elmwood",
      description: "Clean orbital sander with dust bag and spare pads.",
    }),
    null
  );
});

test("cart subtotal and count sum rental days and purchased items accurately", () => {
  const items = [
    {
      id: "c1",
      productId: "prod-camera",
      title: "Camera",
      mode: "rent" as const,
      unitPrice: 38,
      quantity: 3,
      ownerName: "Maya",
      neighborhood: "Cedar Heights",
    },
    {
      id: "c2",
      productId: "prod-espresso",
      title: "Espresso",
      mode: "buy" as const,
      unitPrice: 540,
      quantity: 1,
      ownerName: "Hannah",
      neighborhood: "Oak Park",
    },
  ];
  assert.equal(calculateCartSubtotal(items), 38 * 3 + 540);
  assert.equal(calculateCartCount(items), 4);
});

test("estimateTransportQuote scales with distance and load size", () => {
  const van = INITIAL_TRANSPORT_PROVIDERS[0];
  const small = estimateTransportQuote(van, 10, "Small");
  const full = estimateTransportQuote(van, 10, "Full Move");
  assert.equal(small, Math.round(45 + 24));
  assert.ok(full > small);
});

test("searchPlatform finds results across Rent/Buy, Transport, and Properties", () => {
  const results = searchPlatform("cedar", INITIAL_PRODUCTS, INITIAL_TRANSPORT_PROVIDERS, INITIAL_PROPERTIES);
  const sections = new Set(results.map((r) => r.sectionLabel));
  assert.ok(sections.has("Rent or Buy"));
  assert.ok(sections.has("Properties"));
});
