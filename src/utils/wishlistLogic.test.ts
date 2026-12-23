import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { INITIAL_PRODUCTS, INITIAL_PROPERTIES } from "./marketplaceLogic";
import {
  filterWishlistItems,
  isWishlisted,
  parseStoredWishlist,
  pruneWishlistEntries,
  removeWishlistEntry,
  resolveWishlistItems,
  serializeWishlist,
  toggleWishlistEntry,
  type WishlistEntry,
} from "./wishlistLogic";

describe("wishlistLogic bookmarking and storage", () => {
  it("toggles products and properties immutably without duplicates", () => {
    let entries: WishlistEntry[] = [];

    entries = toggleWishlistEntry(entries, "product", "prod-camera", 1000);
    assert.equal(entries.length, 1);
    assert.equal(isWishlisted(entries, "product", "prod-camera"), true);
    assert.equal(isWishlisted(entries, "property", "prod-camera"), false);

    entries = toggleWishlistEntry(entries, "property", "prop-house-1", 2000);
    assert.equal(entries.length, 2);
    assert.equal(entries[0].id, "prop-house-1");
    assert.equal(entries[1].id, "prod-camera");

    // Toggle product off
    entries = toggleWishlistEntry(entries, "product", "prod-camera", 3000);
    assert.equal(entries.length, 1);
    assert.equal(isWishlisted(entries, "product", "prod-camera"), false);
    assert.equal(isWishlisted(entries, "property", "prop-house-1"), true);

    // Explicit remove
    entries = removeWishlistEntry(entries, "property", "prop-house-1");
    assert.equal(entries.length, 0);
  });

  it("resolves saved products and properties with clean pricing and filters by kind", () => {
    const entries: WishlistEntry[] = [
      { id: "prop-house-1", kind: "property", savedAt: 2000 },
      { id: "prod-camera", kind: "product", savedAt: 1000 },
      { id: "missing-id", kind: "product", savedAt: 500 },
    ];

    const resolved = resolveWishlistItems(entries, INITIAL_PRODUCTS, INITIAL_PROPERTIES);
    assert.equal(resolved.length, 2);
    assert.equal(resolved[0].kind, "property");
    assert.equal(resolved[0].sectionHref, "#properties");
    assert.match(resolved[0].priceLabel, /\$2,650 \/ mo/);

    assert.equal(resolved[1].kind, "product");
    assert.equal(resolved[1].sectionHref, "#rent-or-buy");
    assert.match(resolved[1].priceLabel, /\$38 \/ day/);
    assert.match(resolved[1].priceLabel, /\$1,240 buy/);

    assert.equal(filterWishlistItems(resolved, "all").length, 2);
    assert.equal(filterWishlistItems(resolved, "product").length, 1);
    assert.equal(filterWishlistItems(resolved, "property").length, 1);
  });

  it("prunes stale entries when a user-created listing is removed", () => {
    const entries: WishlistEntry[] = [
      { id: "user-123", kind: "product", savedAt: 100 },
      { id: "prod-camera", kind: "product", savedAt: 200 },
      { id: "prop-land-1", kind: "property", savedAt: 300 },
    ];
    const pruned = pruneWishlistEntries(
      entries,
      new Set(INITIAL_PRODUCTS.map((p) => p.id)),
      new Set(INITIAL_PROPERTIES.map((p) => p.id))
    );
    assert.equal(pruned.length, 2);
    assert.equal(isWishlisted(pruned, "product", "user-123"), false);
  });

  it("safely serializes and parses stored wishlist JSON, dropping malformed or duplicate records", () => {
    const initial: WishlistEntry[] = [
      { id: "prod-ebike", kind: "product", savedAt: 10 },
      { id: "prop-room-1", kind: "property", savedAt: 20 },
    ];
    const roundTripped = parseStoredWishlist(serializeWishlist(initial));
    assert.deepEqual(roundTripped, initial);

    assert.deepEqual(parseStoredWishlist(null), []);
    assert.deepEqual(parseStoredWishlist("not valid json"), []);
    assert.deepEqual(
      parseStoredWishlist(
        JSON.stringify([
          { id: "prod-ebike", kind: "product", savedAt: 10 },
          { id: "prod-ebike", kind: "product", savedAt: 99 },
          { id: "bad", kind: "auction" },
          null,
        ])
      ),
      [{ id: "prod-ebike", kind: "product", savedAt: 10 }]
    );
  });
});
