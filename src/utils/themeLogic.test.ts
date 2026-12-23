import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  THEME_STORAGE_KEY,
  getThemeToggleMeta,
  resolveInitialTheme,
  toggleThemeMode,
} from "./themeLogic";

describe("themeLogic light and dark mode state", () => {
  it("resolves persisted preference first and falls back to system preference", () => {
    assert.equal(THEME_STORAGE_KEY, "rengiv-theme");
    assert.equal(resolveInitialTheme("dark", false), "dark");
    assert.equal(resolveInitialTheme("light", true), "light");
    assert.equal(resolveInitialTheme(null, true), "dark");
    assert.equal(resolveInitialTheme(null, false), "light");
    assert.equal(resolveInitialTheme("invalid-value", false), "light");
    assert.equal(resolveInitialTheme(undefined, true), "dark");
  });

  it("toggles cleanly between light and dark modes with accurate accessible labels", () => {
    assert.equal(toggleThemeMode("light"), "dark");
    assert.equal(toggleThemeMode("dark"), "light");

    const fromLight = getThemeToggleMeta("light");
    assert.equal(fromLight.nextTheme, "dark");
    assert.equal(fromLight.ariaLabel, "Switch to dark mode");
    assert.equal(fromLight.shortLabel, "Dark");

    const fromDark = getThemeToggleMeta("dark");
    assert.equal(fromDark.nextTheme, "light");
    assert.equal(fromDark.ariaLabel, "Switch to light mode");
    assert.equal(fromDark.shortLabel, "Light");
  });
});
