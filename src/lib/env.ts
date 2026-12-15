// What the device can do. Decided once, on the client.

export type Tier = 'high' | 'low'

export function hasWebGL2(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!c.getContext('webgl2')
  } catch {
    return false
  }
}

export function reducedMotion(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function finePointer(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches
}

/** The visitor asked to save data, or the connection is very slow. */
export function saveData(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return !!c && (c.saveData === true || c.effectiveType === 'slow-2g' || c.effectiveType === '2g')
}

/** ?webgl=0 turns the 3D off, for testing. */
export function webglAllowed(): boolean {
  return hasWebGL2() && new URLSearchParams(location.search).get('webgl') !== '0'
}

/** ?tier=low|high forces a tier, for testing. */
export function detectTier(): Tier {
  const forced = new URLSearchParams(location.search).get('tier')
  if (forced === 'low' || forced === 'high') return forced
  const nav = navigator as Navigator & { deviceMemory?: number }
  const small = Math.min(window.innerWidth, window.innerHeight) < 700
  if (!finePointer() || small || saveData()) return 'low'
  if ((nav.hardwareConcurrency || 8) < 4 || (nav.deviceMemory || 8) < 4) return 'low'
  return 'high'
}
