/**
 * Platform configuration. Every value is environment-driven so the platform can be
 * renamed and rebranded without touching components (FR-1114).
 */

function readString(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim()
  return trimmed && trimmed.length > 0 ? trimmed : fallback
}

function readBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback
  return value === 'true' || value === '1'
}

export const platform = {
  name: readString(import.meta.env.VITE_PLATFORM_NAME, 'DIT Software Club'),
  shortName: readString(import.meta.env.VITE_PLATFORM_SHORT_NAME, 'DSC'),
  institution: 'Dar es Salaam Institute of Technology',
  timezone: readString(import.meta.env.VITE_DEFAULT_TIMEZONE, 'Africa/Dar_es_Salaam'),
  useMockApi: readBoolean(import.meta.env.VITE_USE_MOCK_API, true),
  apiBaseUrl: readString(import.meta.env.VITE_API_BASE_URL, '/api/v1'),
  enableDemoSession: readBoolean(import.meta.env.VITE_ENABLE_DEMO_SESSION, import.meta.env.DEV),
} as const
