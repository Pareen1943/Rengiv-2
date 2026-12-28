import test from "node:test";
import assert from "node:assert/strict";
import {
  AUTH_INTENT_STORAGE_KEY,
  AUTH_INTENT_TTL_MS,
  clearAuthIntent,
  consumeAuthIntent,
  createAuthIntent,
  getIntentContextCopy,
  isValidAuthIntent,
  readAuthIntent,
  sanitizeAuthDestination,
  saveAuthIntent,
  type StorageLike,
} from "./auth-intent";

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

test("sanitizeAuthDestination allows safe internal paths and hash anchors", () => {
  assert.equal(sanitizeAuthDestination("/"), "/");
  assert.equal(sanitizeAuthDestination("/elite-club"), "/elite-club");
  assert.equal(sanitizeAuthDestination("#rent-or-buy"), "#rent-or-buy");
  assert.equal(sanitizeAuthDestination("#auctions"), "#auctions");
});

test("sanitizeAuthDestination blocks external URLs, protocol-relative URLs, and scripts", () => {
  assert.equal(sanitizeAuthDestination("https://evil.example"), undefined);
  assert.equal(sanitizeAuthDestination("//evil.example/path"), undefined);
  assert.equal(sanitizeAuthDestination("javascript:alert(1)"), undefined);
  assert.equal(sanitizeAuthDestination("/unknown-route"), undefined);
  assert.equal(sanitizeAuthDestination("#arbitrary"), undefined);
  assert.equal(sanitizeAuthDestination("/elite-club\r\nSet-Cookie:x"), undefined);
});

test("createAuthIntent strips sensitive keys from metadata", () => {
  const intent = createAuthIntent(
    {
      action: "rent_item",
      label: "Rent Camera",
      destination: "#rent-or-buy",
      metadata: {
        itemId: "prod-camera",
        password: "secret",
        authToken: "tok_123",
        count: 1,
      },
    },
    1000
  );
  assert.equal(intent.metadata?.itemId, "prod-camera");
  assert.equal(intent.metadata?.count, 1);
  assert.equal("password" in (intent.metadata ?? {}), false);
  assert.equal("authToken" in (intent.metadata ?? {}), false);
});

test("save, read, consume execute at most once and clear storage", () => {
  const storage = createMemoryStorage();
  const now = Date.now();
  const intent = createAuthIntent(
    { action: "place_bid", label: "Place Bid", destination: "#auctions", resourceId: "auc-1" },
    now
  );

  assert.equal(saveAuthIntent(storage, intent), true);
  assert.equal(readAuthIntent(storage, now)?.id, intent.id);

  const consumed = consumeAuthIntent(storage, now);
  assert.equal(consumed?.id, intent.id);
  assert.equal(readAuthIntent(storage, now), null);
  assert.equal(consumeAuthIntent(storage, now), null);
});

test("expired intents are rejected and purged automatically", () => {
  const storage = createMemoryStorage();
  const oldTime = Date.now() - AUTH_INTENT_TTL_MS - 5000;
  const expired = createAuthIntent(
    { action: "publish_listing", label: "Publish Listing", destination: "#sell" },
    oldTime
  );
  storage.setItem(AUTH_INTENT_STORAGE_KEY, JSON.stringify(expired));

  assert.equal(isValidAuthIntent(expired), false);
  assert.equal(readAuthIntent(storage), null);
  clearAuthIntent(storage);
});

test("getIntentContextCopy returns contextual guidance per action", () => {
  const rent = createAuthIntent({ action: "rent_item", label: "Rent" });
  const bid = createAuthIntent({ action: "place_bid", label: "Bid" });
  assert.match(getIntentContextCopy(rent), /rent/i);
  assert.match(getIntentContextCopy(bid), /bid/i);
  assert.equal(getIntentContextCopy(null), "One account. Endless possibilities.");
});
