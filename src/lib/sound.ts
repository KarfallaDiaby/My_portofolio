// Small interface sounds, made on the fly with Web Audio (no files).
// Off by default; the choice is remembered on the device.
import { useSyncExternalStore } from 'react'

const KEY = 'kd-sound'
let enabled = false
let ctx: AudioContext | null = null
let master: GainNode | null = null
const listeners = new Set<() => void>()

function audio(): AudioContext | null {
  if (!enabled) return null
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function noise(c: AudioContext, seconds: number) {
  const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * seconds)), c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const s = c.createBufferSource()
  s.buffer = b
  return s
}

function env(c: AudioContext, peak: number, attack: number, decay: number) {
  const g = c.createGain()
  const t = c.currentTime
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  return g
}

export const sound = {
  get enabled() {
    return enabled
  },
  init() {
    try {
      enabled = localStorage.getItem(KEY) === '1'
    } catch {
      enabled = false
    }
    listeners.forEach(l => l())
  },
  toggle() {
    enabled = !enabled
    try {
      localStorage.setItem(KEY, enabled ? '1' : '0')
    } catch {}
    listeners.forEach(l => l())
    if (enabled) sound.tick()
  },
  /** a pencil tap on paper */
  tick() {
    const c = audio()
    if (!c || !master) return
    const n = noise(c, 0.05)
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 3200 + Math.random() * 900
    f.Q.value = 1.4
    const g = env(c, 0.18, 0.002, 0.035)
    n.connect(f).connect(g).connect(master)
    n.start()
  },
  /** acrylic landing on paper */
  clack(strength = 1) {
    const c = audio()
    if (!c || !master) return
    const n = noise(c, 0.08)
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 2300
    f.Q.value = 3
    const g = env(c, 0.35 * strength, 0.001, 0.06)
    n.connect(f).connect(g).connect(master)
    n.start()
    const o = c.createOscillator()
    o.type = 'sine'
    o.frequency.setValueAtTime(190, c.currentTime)
    o.frequency.exponentialRampToValueAtTime(70, c.currentTime + 0.08)
    const g2 = env(c, 0.25 * strength, 0.002, 0.09)
    o.connect(g2).connect(master)
    o.start()
    o.stop(c.currentTime + 0.12)
  },
  /** a sheet sliding */
  swoosh() {
    const c = audio()
    if (!c || !master) return
    const n = noise(c, 0.5)
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = 0.8
    f.frequency.setValueAtTime(700, c.currentTime)
    f.frequency.exponentialRampToValueAtTime(2600, c.currentTime + 0.35)
    const g = env(c, 0.12, 0.12, 0.3)
    n.connect(f).connect(g).connect(master)
    n.start()
  },
}

export function useSoundOn() {
  return useSyncExternalStore(
    cb => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => enabled,
    () => false,
  )
}
