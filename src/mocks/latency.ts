/**
 * Simulated network behaviour for the mock API.
 *
 * Development-only. The controls let a reviewer see loading, error and retry states
 * deliberately rather than by chance (NFR-014, journey J10).
 */

const STORAGE_KEY = 'dsc.mock.network'

export interface NetworkSettings {
  /** Minimum and maximum artificial delay, in milliseconds. */
  minDelayMs: number
  maxDelayMs: number
  /** Probability that a request fails, 0 to 1. */
  failureRate: number
}

const defaults: NetworkSettings = {
  minDelayMs: 120,
  maxDelayMs: 420,
  failureRate: 0,
}

let settings: NetworkSettings = load()

function load(): NetworkSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return { ...defaults }
    return { ...defaults, ...(JSON.parse(stored) as Partial<NetworkSettings>) }
  } catch {
    return { ...defaults }
  }
}

export function getNetworkSettings(): NetworkSettings {
  return { ...settings }
}

export function setNetworkSettings(next: Partial<NetworkSettings>): NetworkSettings {
  settings = { ...settings, ...next }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Storage unavailable: the settings still apply for this session.
  }
  return { ...settings }
}

export function resetNetworkSettings(): void {
  settings = { ...defaults }
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignored.
  }
}

export async function simulateLatency(): Promise<void> {
  const { minDelayMs, maxDelayMs } = settings
  const delay = minDelayMs + Math.random() * Math.max(0, maxDelayMs - minDelayMs)
  await new Promise((resolve) => setTimeout(resolve, delay))
}

export function shouldFail(): boolean {
  return Math.random() < settings.failureRate
}
