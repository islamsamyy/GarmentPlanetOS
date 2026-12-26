/**
 * Reads CSS custom property colors at runtime so Recharts, Canvas, and Three.js
 * stay synchronized with dark/light theme tokens.
 */
export function getTokenColor(name: string, fallback: string): string {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return fallback;
  }
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}
