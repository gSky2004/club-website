/**
 * WCAG 2.2 relative luminance and contrast ratio.
 * Used to keep the design tokens honest (NFR-002); see docs/design-system.md §2.3.
 */

const SRGB_THRESHOLD = 0.03928

function channelsOf(hex: string): [number, number, number] {
  const normalised = hex.replace('#', '')
  if (!/^[0-9a-fA-F]{6}$/.test(normalised)) {
    throw new Error(`Expected a 6-digit hex colour, received "${hex}"`)
  }
  const value = Number.parseInt(normalised, 16)
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff]
}

function linearise(channel: number): number {
  const c = channel / 255
  return c <= SRGB_THRESHOLD ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

/** Relative luminance of an sRGB hex colour, 0 (black) to 1 (white). */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = channelsOf(hex).map(linearise) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Contrast ratio between two hex colours, 1 to 21. Order does not matter. */
export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground)
  const b = relativeLuminance(background)
  const lighter = Math.max(a, b)
  const darker = Math.min(a, b)
  return (lighter + 0.05) / (darker + 0.05)
}

/** WCAG 2.2 AA thresholds. */
export const AA = {
  /** Body text and any text below 18.66px regular / 14px bold. */
  text: 4.5,
  /** Large text: 18.66px regular or 14px bold and above. */
  largeText: 3,
  /** Non-text: control boundaries, focus indicators, meaningful graphics. */
  nonText: 3,
} as const

export function meetsAA(
  foreground: string,
  background: string,
  level: keyof typeof AA = 'text',
): boolean {
  return contrastRatio(foreground, background) >= AA[level]
}
