/**
 * Pure theme preference resolution and toggle metadata for Rengiv's
 * Light and Dark Mode switch.
 */

export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "rengiv-theme";

export interface ThemeToggleMeta {
  nextTheme: ThemeMode;
  ariaLabel: string;
  shortLabel: string;
}

/**
 * Resolves initial theme mode from persisted preference with fallback to OS preference.
 */
export function resolveInitialTheme(
  storedValue: string | null | undefined,
  systemPrefersDark: boolean
): ThemeMode {
  if (storedValue === "dark" || storedValue === "light") {
    return storedValue;
  }
  return systemPrefersDark ? "dark" : "light";
}

/**
 * Flips between light and dark theme modes.
 */
export function toggleThemeMode(current: ThemeMode): ThemeMode {
  return current === "dark" ? "light" : "dark";
}

/**
 * Returns accessible labeling for theme toggle buttons.
 */
export function getThemeToggleMeta(current: ThemeMode): ThemeToggleMeta {
  if (current === "dark") {
    return {
      nextTheme: "light",
      ariaLabel: "Switch to light mode",
      shortLabel: "Light",
    };
  }
  return {
    nextTheme: "dark",
    ariaLabel: "Switch to dark mode",
    shortLabel: "Dark",
  };
}
