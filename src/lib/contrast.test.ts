import { describe, expect, it } from 'vitest'

import { AA, contrastRatio, relativeLuminance } from './contrast'

/**
 * These assertions guard NFR-002. Tokens mirror src/styles/tokens.css; changing a token
 * without updating this file should fail the build rather than ship a contrast regression.
 */
const light = {
  bg: '#F7F8FC',
  surface: '#FFFFFF',
  surfaceSunken: '#EFF1F7',
  text: '#101828',
  textMuted: '#475467',
  textSubtle: '#667085',
  borderControl: '#79869C',
  primary: '#3155D9',
  primaryActive: '#233FA8',
  onPrimary: '#FFFFFF',
  accent: '#0F766E',
  success: '#15803D',
  warning: '#B45309',
  danger: '#DC2626',
} as const

const dark = {
  bg: '#0B0F17',
  surface: '#151A23',
  text: '#E6E9F0',
  textMuted: '#9BA6B8',
  borderControl: '#667085',
  primary: '#8AA2F5',
  onPrimary: '#0B0F17',
  accent: '#4FD1C5',
  success: '#4ADE80',
  warning: '#FBBF24',
  danger: '#F87171',
} as const

describe('contrast maths', () => {
  it('matches the WCAG reference values for black and white', () => {
    expect(relativeLuminance('#000000')).toBe(0)
    expect(relativeLuminance('#FFFFFF')).toBe(1)
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5)
  })

  it('is order independent', () => {
    expect(contrastRatio('#101828', '#FFFFFF')).toBeCloseTo(contrastRatio('#FFFFFF', '#101828'), 10)
  })

  it('rejects a malformed colour', () => {
    expect(() => relativeLuminance('#12345')).toThrow()
  })
})

describe('light theme tokens meet WCAG 2.2 AA', () => {
  const textPairs: Array<[string, string, string]> = [
    ['text on background', light.text, light.bg],
    ['text on surface', light.text, light.surface],
    ['text on sunken surface', light.text, light.surfaceSunken],
    ['muted text on surface', light.textMuted, light.surface],
    ['muted text on background', light.textMuted, light.bg],
    ['subtle text on surface', light.textSubtle, light.surface],
    ['primary link on surface', light.primary, light.surface],
    ['on-primary on primary', light.onPrimary, light.primary],
    ['on-primary on primary-active', light.onPrimary, light.primaryActive],
    ['white on accent', '#FFFFFF', light.accent],
    ['success on surface', light.success, light.surface],
    ['warning on surface', light.warning, light.surface],
    ['danger on surface', light.danger, light.surface],
  ]

  it.each(textPairs)('%s reaches 4.5:1', (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA.text)
  })

  const nonTextPairs: Array<[string, string, string]> = [
    ['control border on surface', light.borderControl, light.surface],
    ['control border on background', light.borderControl, light.bg],
    ['focus ring on background', light.primary, light.bg],
    ['focus ring on surface', light.primary, light.surface],
  ]

  it.each(nonTextPairs)('%s reaches 3:1', (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA.nonText)
  })
})

describe('dark theme tokens meet WCAG 2.2 AA', () => {
  const textPairs: Array<[string, string, string]> = [
    ['text on surface', dark.text, dark.surface],
    ['text on background', dark.text, dark.bg],
    ['muted text on surface', dark.textMuted, dark.surface],
    ['primary on surface', dark.primary, dark.surface],
    ['on-primary on primary', dark.onPrimary, dark.primary],
    ['accent on surface', dark.accent, dark.surface],
    ['success on surface', dark.success, dark.surface],
    ['warning on surface', dark.warning, dark.surface],
    ['danger on surface', dark.danger, dark.surface],
  ]

  it.each(textPairs)('%s reaches 4.5:1', (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA.text)
  })

  it('control border reaches 3:1 on surface', () => {
    expect(contrastRatio(dark.borderControl, dark.surface)).toBeGreaterThanOrEqual(AA.nonText)
  })
})

describe('rejected palette values are documented as failing', () => {
  it('the supplied accent #0D9488 does not meet AA for normal text (ADR-006)', () => {
    expect(contrastRatio('#0D9488', '#FFFFFF')).toBeLessThan(AA.text)
  })

  it('the decorative border #E4E7EC does not meet the 3:1 non-text threshold (ADR-006)', () => {
    expect(contrastRatio('#E4E7EC', '#FFFFFF')).toBeLessThan(AA.nonText)
  })
})
