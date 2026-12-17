// Sound design « Nuit d'atelier ». Everything is synthesised on the fly with Web Audio:
// no file to download (the reference ships a 950 KB sprite, about 14 s on a 0.55 Mbit/s line).
//
// Four layers, mixed like a film:
//  · the bed: a slow chord in D that breathes. It changes with the states of the world and
//    sinks when a project opens (the room changes, as the reference slows its music down);
//  · the wind: what the movement makes. Brown noise through moving resonances, gusts and a
//    faint whistle; it rises with the speed of the scroll, and most of all around the column,
//    where every plate that goes past the camera adds its own whoosh;
//  · the touch: the pointer stirring the particles (a breath, and glass grains when it is fast);
//  · the instruments: graduations under the pointer, acrylic taps, one note per link and per
//    project, all tuned to the same scale and placed in the stereo field where they happen.
// Off by default; the choice is remembered on the device. Silent while the tab is hidden.
import { useSyncExternalStore } from 'react'

const KEY = 'kd-sound'
const listeners = new Set<() => void>()
let enabled = false
let armed = false

/* ------------------------------------------------------------------ tuning */

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

// one chord per state of the world (0 monogram, 1 dust, 2 column, 3 protractor, 4 monogram).
// Five voices that move by small steps from one chord to the next.
const CHORDS = [
  [38, 45, 54, 61, 64], // D maj9
  [35, 42, 50, 57, 64], // B m11, in the dust
  [31, 38, 47, 54, 57], // G maj9, lower: the column is another room
  [40, 47, 55, 62, 66], // E m9, open: the protractor
  [38, 45, 52, 54, 61], // D maj9, resolved
]
// the bed is darker in the dust, brighter on the protractor (low-pass cutoff, Hz)
const CUTOFF = [1500, 820, 1100, 2300, 1600]
// glass notes and link notes: D major pentatonic, two octaves (D5 to B6)
export const SCALE = [74, 76, 78, 81, 83, 86, 88, 90, 93, 95]
const VOICE_LEVEL = [0.11, 0.07, 0.055, 0.04, 0.032]
const VOICE_PAN = [0, -0.35, 0.4, -0.55, 0.6]
const BED = 0.6
const MASTER = 0.85

/** the note of project i of n on the column: high at the top, low at the bottom */
export function projectNote(i: number, n: number) {
  return clamp(Math.round(((n - 1 - i) / Math.max(1, n - 1)) * (SCALE.length - 1)), 0, SCALE.length - 1)
}

/* ------------------------------------------------------------------ engine */

type Wind = {
  gain: GainNode
  body: BiquadFilterNode
  whistle: BiquadFilterNode
  whistleGain: GainNode
  pan: StereoPannerNode | null
  v: number
  level: number
  bodyF: number
  whistleF: number
  side: number
}

type Stir = { gain: GainNode; filter: BiquadFilterNode; pan: StereoPannerNode | null; target: number; v: number; level: number; x: number; f: number; side: number }

type Engine = {
  c: AudioContext
  master: GainNode
  meter: AnalyserNode
  verb: GainNode
  bed: GainNode
  bedFilter: BiquadFilterNode
  voices: OscillatorNode[][]
  ui: GainNode
  noise: AudioBuffer
  brown: AudioBuffer
  wind: Wind
  stir: Stir
  chord: number
  cut: number
  duck: boolean
  nextChime: number
  last: Record<string, number>
}

let E: Engine | null = null

function panner(c: AudioContext, v: number): AudioNode {
  if (typeof c.createStereoPanner !== 'function') return c.createGain()
  const p = c.createStereoPanner()
  p.pan.value = clamp(v, -1, 1)
  return p
}

function stereoPanner(c: AudioContext): StereoPannerNode | null {
  return typeof c.createStereoPanner === 'function' ? c.createStereoPanner() : null
}

function noiseBuffer(c: AudioContext, seconds: number) {
  const b = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return b
}

/**
 * Brown noise (each sample leans on the one before), the colour of real wind.
 * Two independent channels for width; the end fades into the start, so the loop has no seam.
 */
function brownBuffer(c: AudioContext, seconds: number) {
  const n = Math.floor(c.sampleRate * seconds)
  const fade = Math.floor(c.sampleRate * 0.25)
  const b = c.createBuffer(2, n, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const raw = new Float32Array(n + fade)
    let last = 0
    for (let i = 0; i < raw.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
      raw[i] = last * 3.5
    }
    const d = b.getChannelData(ch)
    for (let i = 0; i < n; i++) {
      if (i < fade) {
        const a = i / fade
        d[i] = raw[i] * a + raw[n + i] * (1 - a)
      } else d[i] = raw[i]
    }
  }
  return b
}

/** a room, made rather than downloaded: stereo noise that fades out and darkens */
function room(c: AudioContext, seconds: number) {
  const n = Math.floor(c.sampleRate * seconds)
  const b = c.createBuffer(2, n, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch)
    let lp = 0
    for (let i = 0; i < n; i++) {
      const t = i / n
      // the high end dies first, as in a real room
      const k = 0.55 - 0.45 * t
      lp += k * (Math.random() * 2 - 1 - lp)
      d[i] = lp * Math.pow(1 - t, 2.6)
    }
  }
  return b
}

/** a slow sine that moves an audio parameter around its value */
function lfo(c: AudioContext, rate: number, depth: number, target: AudioParam) {
  const o = c.createOscillator()
  o.frequency.value = rate
  const g = c.createGain()
  g.gain.value = depth
  o.connect(g)
  g.connect(target)
  o.start()
}

function build(): Engine | null {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  const c = new AC({ latencyHint: 'interactive' })

  const master = c.createGain()
  master.gain.value = 0
  const limiter = c.createDynamicsCompressor()
  limiter.threshold.value = -10
  limiter.knee.value = 6
  limiter.ratio.value = 12
  limiter.attack.value = 0.003
  limiter.release.value = 0.25
  const meter = c.createAnalyser()
  meter.fftSize = 512
  master.connect(limiter)
  limiter.connect(meter)
  meter.connect(c.destination)

  const verb = c.createGain()
  const conv = c.createConvolver()
  conv.buffer = room(c, 2.8)
  const verbOut = c.createGain()
  verbOut.gain.value = 0.8
  verb.connect(conv)
  conv.connect(verbOut)
  verbOut.connect(master)

  const noise = noiseBuffer(c, 3)
  const brown = brownBuffer(c, 6)

  // the bed
  const bedFilter = c.createBiquadFilter()
  bedFilter.type = 'lowpass'
  bedFilter.frequency.value = CUTOFF[0]
  bedFilter.Q.value = 0.4
  const bed = c.createGain()
  bed.gain.value = 0
  bedFilter.connect(bed)
  bed.connect(master)
  const bedSend = c.createGain()
  bedSend.gain.value = 0.45
  bed.connect(bedSend)
  bedSend.connect(verb)
  // the filter drifts slowly, so the chord never sounds frozen
  lfo(c, 0.031, 160, bedFilter.frequency)

  const voices = CHORDS[0].map((m, i) => {
    const level = VOICE_LEVEL[i]
    const g = c.createGain()
    g.gain.value = level
    // each voice breathes at its own pace
    lfo(c, 0.045 + i * 0.017, level * 0.45, g.gain)
    const a = c.createOscillator()
    a.frequency.value = hz(m)
    const b = c.createOscillator()
    b.type = 'triangle'
    b.frequency.value = hz(m)
    b.detune.value = 5 + i * 2
    const grain = c.createGain()
    grain.gain.value = 0.32
    a.connect(g)
    b.connect(grain)
    grain.connect(g)
    const p = panner(c, VOICE_PAN[i])
    g.connect(p)
    p.connect(bedFilter)
    a.start()
    b.start()
    return [a, b]
  })

  // the instruments
  const ui = c.createGain()
  ui.connect(master)

  // the wind: body (brown noise, wide), whistle (white noise in a narrow band), gusts
  const windGain = c.createGain()
  windGain.gain.value = 0
  const gust = c.createGain()
  gust.gain.value = 1
  lfo(c, 0.071, 0.22, gust.gain)
  lfo(c, 0.193, 0.14, gust.gain)
  lfo(c, 0.47, 0.06, gust.gain)
  const windPan = stereoPanner(c)
  const brownSource = c.createBufferSource()
  brownSource.buffer = brown
  brownSource.loop = true
  const body = c.createBiquadFilter()
  body.type = 'bandpass'
  body.frequency.value = 320
  body.Q.value = 0.7
  lfo(c, 0.13, 90, body.frequency)
  const bodyLow = c.createBiquadFilter()
  bodyLow.type = 'lowpass'
  bodyLow.frequency.value = 2400
  brownSource.connect(body)
  body.connect(bodyLow)
  bodyLow.connect(gust)
  const whiteSource = c.createBufferSource()
  whiteSource.buffer = noise
  whiteSource.loop = true
  const whistle = c.createBiquadFilter()
  whistle.type = 'bandpass'
  whistle.frequency.value = 700
  whistle.Q.value = 11
  lfo(c, 0.11, 160, whistle.frequency)
  lfo(c, 0.37, 45, whistle.frequency)
  const whistleGain = c.createGain()
  whistleGain.gain.value = 0.18
  whiteSource.connect(whistle)
  whistle.connect(whistleGain)
  whistleGain.connect(gust)
  gust.connect(windGain)
  if (windPan) {
    windGain.connect(windPan)
    windPan.connect(master)
  } else windGain.connect(master)
  const windSend = c.createGain()
  windSend.gain.value = 0.12
  windGain.connect(windSend)
  windSend.connect(verb)
  brownSource.start()
  whiteSource.start()

  // the touch: a breath when the pointer stirs the particles
  const stirSource = c.createBufferSource()
  stirSource.buffer = noise
  stirSource.loop = true
  const stirFilter = c.createBiquadFilter()
  stirFilter.type = 'bandpass'
  stirFilter.frequency.value = 2600
  stirFilter.Q.value = 0.9
  const stirGain = c.createGain()
  stirGain.gain.value = 0
  const stirPan = stereoPanner(c)
  stirSource.connect(stirFilter)
  stirFilter.connect(stirGain)
  if (stirPan) {
    stirGain.connect(stirPan)
    stirPan.connect(master)
  } else stirGain.connect(master)
  stirSource.start(0, 1.3)

  document.addEventListener('visibilitychange', () => {
    if (!E) return
    if (document.hidden) void E.c.suspend()
    else if (enabled) void E.c.resume()
  })

  return {
    c,
    master,
    meter,
    verb,
    bed,
    bedFilter,
    voices,
    ui,
    noise,
    brown,
    wind: { gain: windGain, body, whistle, whistleGain, pan: windPan, v: 0, level: 0, bodyF: 320, whistleF: 700, side: 0 },
    stir: { gain: stirGain, filter: stirFilter, pan: stirPan, target: 0, v: 0, level: 0, x: 0.5, f: 2600, side: 0 },
    chord: 0,
    cut: CUTOFF[0],
    duck: false,
    nextChime: 0,
    last: {},
  }
}

/* ---------------------------------------------------------------- gestures */

function live(): Engine | null {
  return enabled && E && E.c.state === 'running' ? E : null
}

/** true if the same sound played less than ms ago (a hover sweep must not machine-gun) */
function busy(e: Engine, key: string, ms: number) {
  const now = performance.now()
  if (now - (e.last[key] ?? 0) < ms) return true
  e.last[key] = now
  return false
}

function envelope(g: AudioParam, t: number, peak: number, attack: number, decay: number) {
  g.setValueAtTime(0.0001, t)
  g.exponentialRampToValueAtTime(peak, t + attack)
  g.exponentialRampToValueAtTime(0.0001, t + attack + decay)
}

/** a parameter glides towards v, but only when v has really moved (fewer audio events) */
function glide(p: AudioParam, v: number, prev: number, t: number, tc: number, rel = 0.02) {
  if (Math.abs(v - prev) <= Math.abs(prev) * rel + 1e-5) return prev
  p.setTargetAtTime(v, t, tc)
  return v
}

type Burst = { f: number; q: number; peak: number; decay: number; pan?: number; at?: number; send?: number }

/** a short breath of filtered noise: ticks, taps, paper */
function burst(e: Engine, { f, q, peak, decay, pan = 0, at = 0, send = 0.1 }: Burst) {
  const { c } = e
  const t = c.currentTime + at
  const s = c.createBufferSource()
  s.buffer = e.noise
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = f
  filter.Q.value = q
  const g = c.createGain()
  envelope(g.gain, t, peak, 0.001, decay)
  const p = panner(c, pan)
  s.connect(filter)
  filter.connect(g)
  g.connect(p)
  p.connect(e.ui)
  if (send) {
    const sg = c.createGain()
    sg.gain.value = send
    p.connect(sg)
    sg.connect(e.verb)
  }
  s.start(t, Math.random() * 2.5, decay + 0.05)
}

type Glass = { peak: number; decay: number; pan?: number; at?: number; send?: number; ratio?: number; bus?: AudioNode }

/** a struck glass (or acrylic) note: a sine whose brightness fades faster than its body */
function glass(e: Engine, m: number, { peak, decay, pan = 0, at = 0, send = 0.6, ratio = 2.01, bus }: Glass) {
  const { c } = e
  const t = c.currentTime + at
  const f = hz(m)
  const carrier = c.createOscillator()
  carrier.frequency.value = f
  const mod = c.createOscillator()
  mod.frequency.value = f * ratio
  const index = c.createGain()
  index.gain.setValueAtTime(f * 1.4, t)
  index.gain.exponentialRampToValueAtTime(f * 0.01, t + decay * 0.45)
  mod.connect(index)
  index.connect(carrier.frequency)
  const g = c.createGain()
  envelope(g.gain, t, peak, 0.004, decay)
  const p = panner(c, pan)
  carrier.connect(g)
  g.connect(p)
  p.connect(bus ?? e.ui)
  const sg = c.createGain()
  sg.gain.value = send
  p.connect(sg)
  sg.connect(e.verb)
  carrier.start(t)
  mod.start(t)
  carrier.stop(t + decay + 0.1)
  mod.stop(t + decay + 0.1)
}

/** a pitch that falls: the body of a tap */
function thump(e: Engine, from: number, to: number, peak: number, decay: number, pan = 0) {
  const { c } = e
  const t = c.currentTime
  const o = c.createOscillator()
  o.frequency.setValueAtTime(from, t)
  o.frequency.exponentialRampToValueAtTime(to, t + decay)
  const g = c.createGain()
  envelope(g.gain, t, peak, 0.002, decay)
  const p = panner(c, pan)
  o.connect(g)
  g.connect(p)
  p.connect(e.ui)
  o.start(t)
  o.stop(t + decay + 0.05)
}

/**
 * Something large goes past the camera: wind that rises and falls, its pitch going up as it
 * comes and down as it leaves (a Doppler), from one side of the stereo field to the other.
 */
function whoosh(e: Engine, { dir = 1, k = 1, dur = 0.75, from = 320, top = 1500 }: { dir?: number; k?: number; dur?: number; from?: number; top?: number }) {
  const { c } = e
  const t = c.currentTime
  const peakAt = t + dur * 0.42
  const s = c.createBufferSource()
  s.buffer = e.brown
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.Q.value = 1.1
  bp.frequency.setValueAtTime(from, t)
  bp.frequency.exponentialRampToValueAtTime(top, peakAt)
  bp.frequency.exponentialRampToValueAtTime(from * 1.2, t + dur)
  const air = c.createBufferSource()
  air.buffer = e.noise
  const hp = c.createBiquadFilter()
  hp.type = 'bandpass'
  hp.Q.value = 1.4
  hp.frequency.setValueAtTime(top * 1.4, t)
  hp.frequency.exponentialRampToValueAtTime(top * 2.6, peakAt)
  hp.frequency.exponentialRampToValueAtTime(top * 1.2, t + dur)
  const airGain = c.createGain()
  airGain.gain.value = 0.22
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.16 * k, peakAt)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  const p = stereoPanner(c)
  s.connect(bp)
  bp.connect(g)
  air.connect(hp)
  hp.connect(airGain)
  airGain.connect(g)
  if (p) {
    p.pan.setValueAtTime(-0.85 * dir, t)
    p.pan.linearRampToValueAtTime(0.85 * dir, t + dur)
    g.connect(p)
    p.connect(e.ui)
  } else g.connect(e.ui)
  const sg = c.createGain()
  sg.gain.value = 0.25
  g.connect(sg)
  sg.connect(e.verb)
  s.start(t, Math.random() * 4, dur + 0.05)
  air.start(t, Math.random() * 2, dur + 0.05)
}

/** the breath of a sheet that slides in (up) or away, over a low D */
function swell(e: Engine, up: boolean, k = 1) {
  const { c } = e
  const t = c.currentTime
  const dur = up ? 1.1 : 0.75
  const s = c.createBufferSource()
  s.buffer = e.noise
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.Q.value = 0.9
  lp.frequency.setValueAtTime(up ? 240 : 2400, t)
  lp.frequency.exponentialRampToValueAtTime(up ? 2600 : 200, t + dur * 0.65)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.036 * k, t + dur * (up ? 0.45 : 0.12))
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(lp)
  lp.connect(g)
  g.connect(e.ui)
  const sg = c.createGain()
  sg.gain.value = 0.3
  g.connect(sg)
  sg.connect(e.verb)
  s.start(t, Math.random(), dur + 0.1)
  for (const [m, level] of [
    [38, 0.065],
    [50, 0.025],
  ]) {
    const o = c.createOscillator()
    o.frequency.setValueAtTime(hz(m) * (up ? 0.94 : 1), t)
    o.frequency.exponentialRampToValueAtTime(hz(m) * (up ? 1 : 0.92), t + dur)
    const og = c.createGain()
    og.gain.setValueAtTime(0.0001, t)
    og.gain.exponentialRampToValueAtTime(level * k, t + dur * (up ? 0.4 : 0.1))
    og.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(og)
    og.connect(e.ui)
    o.start(t)
    o.stop(t + dur + 0.05)
  }
}

/** the bed sinks (a project is open) or comes back */
function duck(e: Engine, on: boolean) {
  e.duck = on
  const t = e.c.currentTime
  e.bed.gain.setTargetAtTime(on ? BED * 0.55 : BED, t, on ? 0.35 : 0.8)
  e.cut = on ? 420 : -1
  e.bedFilter.frequency.setTargetAtTime(on ? 420 : CUTOFF[e.chord], t, on ? 0.35 : 0.8)
}

/** the note under the pointer: the element's own (data-note), else its place on screen */
function noteFor(x: number, note?: number | null) {
  if (note != null && Number.isFinite(note)) return SCALE[clamp(Math.round(note), 0, SCALE.length - 1)]
  return SCALE[Math.round(clamp(x, 0, 1) * (SCALE.length - 1))]
}

/* --------------------------------------------------------------- on / off */

function start(greet: boolean) {
  if (!E) E = build()
  if (!E) return
  const e = E
  const go = () => {
    const t = e.c.currentTime
    e.master.gain.cancelScheduledValues(t)
    e.master.gain.setTargetAtTime(MASTER, t, 0.03)
    e.bed.gain.cancelScheduledValues(t)
    e.bed.gain.setTargetAtTime(e.duck ? BED * 0.55 : BED, t, 0.9)
    e.nextChime = t + 4
    // switching on: three glass notes going up, and a breath of wind
    if (greet) {
      ;[74, 81, 88].forEach((m, i) => glass(e, m, { peak: 0.035, decay: 2.2, at: 0.08 + i * 0.11, pan: -0.4 + i * 0.4 }))
      whoosh(e, { dir: 1, k: 0.5, dur: 1.4, from: 260, top: 1100 })
    }
  }
  if (e.c.state === 'running') go()
  else void e.c.resume().then(go)
}

function stop() {
  if (!E) return
  const e = E
  const t = e.c.currentTime
  // switching off: the same notes going down, then silence
  if (e.c.state === 'running') [88, 81, 74].forEach((m, i) => glass(e, m, { peak: 0.03, decay: 0.9, at: i * 0.09, pan: 0.4 - i * 0.4 }))
  e.master.gain.cancelScheduledValues(t)
  e.master.gain.setTargetAtTime(0, t + 0.35, 0.1)
  setTimeout(() => {
    if (!enabled) void e.c.suspend()
  }, 1200)
}

/** a returning visitor who left the sound on: it starts with their first gesture */
function arm() {
  if (armed) return
  armed = true
  const once = () => {
    window.removeEventListener('pointerdown', once, true)
    window.removeEventListener('keydown', once, true)
    armed = false
    if (enabled) start(false)
  }
  window.addEventListener('pointerdown', once, true)
  window.addEventListener('keydown', once, true)
}

function emit() {
  listeners.forEach(l => l())
}

/* ------------------------------------------------------------------- API */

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
    if (enabled) arm()
    emit()
  },

  /** on or off, from a gesture (the entry, the switch in the header) */
  set(on: boolean, greet = true) {
    if (!on && enabled) stop()
    enabled = on
    try {
      localStorage.setItem(KEY, on ? '1' : '0')
    } catch {}
    if (on) start(greet)
    emit()
  },

  toggle() {
    sound.set(!enabled)
  },

  /** the live signal, for the oscilloscope in the header */
  meter(): AnalyserNode | null {
    return live()?.meter ?? null
  },

  /**
   * Every frame: the state of the world (0 to 4), the scroll speed (px per 60 fps frame) and
   * the time since the last frame (s).
   */
  frame(scene: number, vel: number, dt = 1 / 60) {
    const e = live()
    if (!e) return
    const t = e.c.currentTime
    const s = clamp(scene, 0, 4)
    const k = Math.round(s)
    if (k !== e.chord) {
      e.chord = k
      e.voices.forEach((pair, i) => pair.forEach(o => o.frequency.setTargetAtTime(hz(CHORDS[k][i]), t, 1.3)))
    }
    if (!e.duck) {
      const i0 = Math.floor(s)
      const i1 = Math.min(4, i0 + 1)
      const cut = CUTOFF[i0] + (CUTOFF[i1] - CUTOFF[i0]) * (s - i0)
      if (e.cut < 0 || Math.abs(cut - e.cut) / e.cut > 0.03) {
        e.cut = cut
        e.bedFilter.frequency.setTargetAtTime(cut, t, 0.6)
      }
    }

    // the wind: it rises fast with the movement and dies down slowly, like air that was pushed.
    // Loudest around the column, where the plates turn.
    const w = e.wind
    const target = Math.min(1, Math.abs(vel) / 36)
    w.v += (target - w.v) * (1 - Math.exp(-dt / (target > w.v ? 0.08 : 0.5)))
    const column = Math.max(0, 1 - Math.abs(s - 2) * 1.2)
    const presence = 0.4 + 0.6 * column
    const level = (0.003 + 0.36 * Math.pow(w.v, 1.3)) * presence * (e.duck ? 0.2 : 1)
    w.level = glide(w.gain.gain, level, w.level, t, 0.06, 0.04)
    w.bodyF = glide(w.body.frequency, 260 + 760 * w.v, w.bodyF, t, 0.12)
    w.whistleF = glide(w.whistle.frequency, 620 + 1700 * w.v * (0.6 + 0.4 * column), w.whistleF, t, 0.15)
    if (w.pan) {
      // the air goes the way of the movement
      const side = Math.round(Math.sign(vel) * w.v * 0.4 * 20) / 20
      if (side !== w.side) {
        w.side = side
        w.pan.pan.setTargetAtTime(side, t, 0.35)
      }
    }

    // the touch: the breath of the pointer through the particles, and glass grains when it is fast
    const st = e.stir
    st.v += (st.target - st.v) * (1 - Math.exp(-dt / (st.target > st.v ? 0.05 : 0.18)))
    st.target *= Math.exp(-dt / 0.08)
    const field = 1 - 0.6 * column
    st.level = glide(st.gain.gain, 0.07 * Math.pow(st.v, 1.4) * field * (e.duck ? 0 : 1), st.level, t, 0.04, 0.05)
    if (st.pan) {
      const side = Math.round((st.x * 2 - 1) * 0.7 * 20) / 20
      if (side !== st.side) {
        st.side = side
        st.pan.pan.setTargetAtTime(side, t, 0.05)
      }
    }
    st.f = glide(st.filter.frequency, 1800 + 3000 * st.v, st.f, t, 0.06, 0.04)
    if (st.v > 0.3 && !e.duck && Math.random() < st.v * 0.3 * dt * 60 && !busy(e, 'grain', 55)) {
      const m = SCALE[Math.floor(Math.random() * SCALE.length)] + 12
      glass(e, m, { peak: (0.006 + 0.012 * st.v) * field, decay: 0.4, pan: (st.x * 2 - 1) * 0.8, send: 0.5, ratio: 3.01 })
    }

    // now and then, a glass note from the chord of the moment
    if (t > e.nextChime) {
      e.nextChime = t + 4.5 + Math.random() * 6
      if (!e.duck) {
        const pcs = CHORDS[k].map(m => m % 12)
        const notes = SCALE.filter(m => pcs.includes(m % 12))
        const m = notes[Math.floor(Math.random() * notes.length)] ?? SCALE[0]
        glass(e, m, { peak: 0.016 + Math.random() * 0.012, decay: 3.4, pan: Math.random() * 1.2 - 0.6, send: 0.75, bus: e.bed })
      }
    }
  },

  /** the pointer moved: x from 0 to 1, speed in px per ms */
  pointer(x: number, speed: number) {
    const e = live()
    if (!e) return
    e.stir.x = x
    e.stir.target = Math.max(e.stir.target, Math.min(1, speed / 2.6))
  },

  /** the pointer meets something to press: a graduation passes under it and the link sings its note */
  hover(x = 0.5, note?: number | null) {
    const e = live()
    if (!e || busy(e, 'hover', 40)) return
    const pan = (x * 2 - 1) * 0.7
    burst(e, { f: 8800 + Math.random() * 900, q: 3, peak: 0.07, decay: 0.03, pan, send: 0 })
    glass(e, noteFor(x, note), { peak: 0.032, decay: 0.32, pan, send: 0.25, ratio: 1 })
  },

  /** the pointer leaves it: the same graduation, softer, a little lower */
  leave(x = 0.5) {
    const e = live()
    if (!e || busy(e, 'leave', 60)) return
    burst(e, { f: 6200 + Math.random() * 600, q: 3, peak: 0.03, decay: 0.025, pan: (x * 2 - 1) * 0.7, send: 0 })
  },

  /** a link or a button is pressed: an acrylic tap, and its note an octave up to confirm */
  click(x = 0.5, note?: number | null) {
    const e = live()
    if (!e || busy(e, 'click', 60)) return
    const pan = (x * 2 - 1) * 0.6
    burst(e, { f: 2900, q: 3.5, peak: 0.09, decay: 0.045, pan, send: 0.1 })
    thump(e, 210, 95, 0.07, 0.08, pan)
    const m = noteFor(x, note)
    glass(e, m, { peak: 0.03, decay: 0.7, pan, send: 0.5 })
    glass(e, m + 7, { peak: 0.022, decay: 0.8, pan, send: 0.5, at: 0.07 })
  },

  /** the drawing itself is touched: a deeper tap and a note that rings */
  press(x = 0.5) {
    const e = live()
    if (!e || busy(e, 'press', 90)) return
    const pan = (x * 2 - 1) * 0.6
    burst(e, { f: 2300, q: 3, peak: 0.06, decay: 0.06, pan, send: 0.12 })
    thump(e, 150, 62, 0.09, 0.12, pan)
    glass(e, 74, { peak: 0.025, decay: 1.6, pan, send: 0.7 })
    whoosh(e, { dir: x < 0.5 ? 1 : -1, k: 0.35, dur: 0.9, from: 200, top: 900 })
  },

  /** a graduation of the column goes by: the dial clicks, a little higher when it turns fast */
  tick(pan = 0, k = 1) {
    const e = live()
    if (!e || busy(e, 'tick', 26)) return
    const speed = e.wind.v
    burst(e, { f: 6800 + speed * 2400 + Math.random() * 900, q: 2.8, peak: 0.13 * k, decay: 0.022, pan, send: 0.05 })
    burst(e, { f: 1500 + speed * 600, q: 5, peak: 0.035 * k, decay: 0.03, pan, send: 0 })
  },

  /** the dial clicks over n graduations (a category is chosen) */
  ratchet(n = 4) {
    const e = live()
    if (!e) return
    for (let i = 0; i < n; i++) {
      const pan = -0.4 + (0.8 * i) / Math.max(1, n - 1)
      burst(e, { f: 7600 + i * 420, q: 2.8, peak: 0.09, decay: 0.022, at: i * 0.036, pan, send: 0.05 })
      burst(e, { f: 1400 + i * 120, q: 5, peak: 0.03, decay: 0.03, at: i * 0.036, pan, send: 0 })
    }
    glass(e, SCALE[0] + 12, { peak: 0.02, decay: 0.6, at: n * 0.036 + 0.02, send: 0.5 })
  },

  /**
   * Project i of n stands in front: its plate has just gone past the camera (a whoosh that
   * crosses the stereo field the way the column turns) and the column plays its note.
   * dir: 1 going down the page, -1 going up.
   */
  pose(i: number, n: number, pan = 0, dir = 1) {
    const e = live()
    if (!e) return
    const speed = e.wind.v
    whoosh(e, { dir, k: 0.35 + 0.65 * speed, dur: 0.9 - 0.35 * speed })
    glass(e, SCALE[projectNote(i, n)], { peak: 0.045, decay: 1.9, pan, send: 0.65, at: 0.12 })
    burst(e, { f: 8600, q: 2.5, peak: 0.06, decay: 0.025, pan, send: 0 })
  },

  /** a project opens: the sheet slides in, the room goes quiet */
  open() {
    const e = live()
    if (!e) return
    swell(e, true)
    whoosh(e, { dir: 1, k: 0.6, dur: 1.0, from: 240, top: 1300 })
    duck(e, true)
  },

  close() {
    const e = live()
    if (!e) return
    swell(e, false)
    whoosh(e, { dir: -1, k: 0.45, dur: 0.7, from: 300, top: 1200 })
    duck(e, false)
  },

  /** the menu on a phone */
  menu(open: boolean) {
    const e = live()
    if (!e) return
    swell(e, open, 0.6)
    whoosh(e, { dir: open ? 1 : -1, k: 0.45, dur: 0.7 })
  },
}

// development only: the engine, to measure the mix from the console
if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined')
  (window as unknown as { __sound: object }).__sound = {
    get engine() {
      return E
    },
    api: sound,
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
