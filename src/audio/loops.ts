/* eslint-disable */
// Procedural placeholder soundtrack (the final site uses a commissioned score).
// Two loops of identical length (Face A: calm, kora and keys; Face B: groove, log drums and shaker),
// played through a variable-rate reader so the disc can be scratched forwards and backwards.

export const SR = 44100
const BPM = 110
const BARS = 8

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

// seeded random so both loops sound the same on every visit
let seed = 20261211
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const nz = () => rnd() * 2 - 1

export function makeLoop(face: 'a' | 'b'): { data: Float32Array; len: number } {
  seed = face === 'a' ? 1111 : 2222
  const st = 60 / BPM / 4
  const N = Math.round(st * 16 * BARS * SR)
  const dry = new Float32Array(N)
  const send = new Float32Array(N)
  const at = (s: number) => Math.round(s * st * SR)
  const add = (buf: Float32Array, start: number, arr: Float32Array, g: number) => { for (let i = 0; i < arr.length; i++) buf[(start + i) % N] += arr[i] * g }

  const kick = () => {
    const L = Math.round(0.42 * SR), a = new Float32Array(L); let ph = 0
    for (let i = 0; i < L; i++) {
      const t = i / SR, f = 44 + 110 * Math.exp(-t * 26)
      ph += (2 * Math.PI * f) / SR
      a[i] = Math.sin(ph) * Math.exp(-t * 6.5) + (i < 80 ? nz() * 0.25 * (1 - i / 80) : 0)
    }
    return a
  }
  const noise = (dur: number, hp: number, dec: number) => {
    const L = Math.round(dur * SR), a = new Float32Array(L); let prev = 0, y = 0
    for (let i = 0; i < L; i++) { const x = nz(); y = hp * (y + x - prev); prev = x; a[i] = y * Math.exp((-i / SR) * dec) }
    return a
  }
  const logd = (f: number) => {
    const L = Math.round(0.6 * SR), a = new Float32Array(L); let ph = 0
    for (let i = 0; i < L; i++) {
      const t = i / SR, ff = f * (1 + 1.1 * Math.exp(-t * 38))
      ph += (2 * Math.PI * ff) / SR
      a[i] = Math.tanh(2.2 * Math.sin(ph)) * Math.exp(-t * 5.5) * Math.min(1, i / 40)
    }
    return a
  }
  // Karplus-Strong pluck, close to a kora string
  const kora = (f: number, dur = 1.8) => {
    const L = Math.round(dur * SR), a = new Float32Array(L)
    const P = Math.max(2, Math.round(SR / f)), d = new Float32Array(P)
    let lp = 0
    for (let i = 0; i < P; i++) { lp += (nz() - lp) * 0.6; d[i] = lp }
    let idx = 0
    for (let i = 0; i < L; i++) {
      const nx = (idx + 1) % P, v = d[idx]
      d[idx] = 0.997 * 0.5 * (v + d[nx])
      a[i] = v * Math.exp((-i / SR) * 0.9)
      idx = nx
    }
    return a
  }
  const keys = (f: number) => {
    const L = Math.round(2.2 * SR), a = new Float32Array(L)
    for (let i = 0; i < L; i++) {
      const t = i / SR, e = Math.min(1, t / 0.004) * Math.exp(-t * 2.2)
      a[i] = e * (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 3) + 0.12 * Math.sin(6 * Math.PI * f * t) * Math.exp(-t * 5))
    }
    return a
  }
  const pad = (notes: number[], dur: number) => {
    const L = Math.round(dur * SR), a = new Float32Array(L)
    for (let i = 0; i < L; i++) {
      const t = i / SR, e = Math.min(1, t / 0.7) * Math.min(1, (dur - t) / 0.9)
      let s = 0
      for (const m of notes) { const f = hz(m); s += Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 1.003 * t + 1) }
      a[i] = (s / notes.length) * Math.max(0, e)
    }
    return a
  }

  const chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 64]]
  const penta = [69, 72, 74, 76, 79, 81, 84]
  const riffB = [0, 2, 3, 1, 4, 2]
  const riffStepsB = [0, 3, 6, 8, 11, 14]
  const K = kick(), SH = noise(0.05, 0.95, 70), RIM = noise(0.12, 0.6, 32), CLK = noise(0.03, 0.9, 140)

  for (let bar = 0; bar < BARS; bar++) {
    const ch = chords[Math.floor(bar / 2) % 4], root = ch[0] - 12, b0 = bar * 16
    if (bar % 2 === 0) add(send, at(b0), pad(face === 'a' ? ch.map(n => n + 12) : ch, st * 32), face === 'a' ? 0.09 : 0.06)
    for (let s = 0; s < 16; s++) {
      const t = at(b0 + s)
      if (face === 'b') {
        if (s % 4 === 0) add(dry, t, K, 0.75)
        add(dry, t, SH, s % 4 === 2 ? 0.16 : s % 2 ? 0.07 : 0.11)
        if (s === 4 || s === 12) add(dry, t, RIM, 0.22)
        const li = [3, 6, 10, 11, 14].indexOf(s)
        if (li >= 0) add(dry, t, logd(hz(root + [0, 0, 7, 5, 3][li])), 0.42)
        const ri = riffStepsB.indexOf(s)
        if (ri >= 0) { const k = kora(hz(penta[(riffB[ri] + bar) % penta.length])); add(dry, t, k, 0.2); add(send, t, k, 0.12) }
      } else {
        if (s === 0) add(dry, t, K, 0.38)
        if (s === 4 || s === 12) add(dry, t, CLK, 0.1)
        if (s % 2 === 0) add(dry, t, SH, 0.035)
        if (s % 2 === 0) { const n = ch[(s / 2) % 4] + 12 + (s >= 8 ? 12 : 0); const k = kora(hz(n)); add(dry, t, k, 0.18); add(send, t, k, 0.16) }
        if (s === 0 || s === 10) { const kk = keys(hz(ch[3] + (s ? 12 : 0))); add(dry, t, kk, 0.14); add(send, t, kk, 0.1) }
      }
    }
  }

  // small Schroeder reverb on the send, run twice around the loop so the tail wraps seamlessly
  const sc = SR / 44100 as number
  const combs = [1557, 1617, 1491, 1422].map(d => ({ b: new Float32Array(Math.round(d * sc)), i: 0, f: 0 }))
  const aps = [556, 225].map(d => ({ b: new Float32Array(Math.round(d * sc)), i: 0 }))
  const rev = new Float32Array(N)
  for (let n = 0; n < 2 * N; n++) {
    const x = send[n % N] * 0.25
    let y = 0
    for (const c of combs) { const o = c.b[c.i]; c.f = o * 0.75 + c.f * 0.25; c.b[c.i] = x + c.f * 0.82; c.i = (c.i + 1) % c.b.length; y += o }
    for (const a of aps) { const o = a.b[a.i]; const v = -y + o; a.b[a.i] = y + o * 0.5; a.i = (a.i + 1) % a.b.length; y = v }
    if (n >= N) rev[n - N] = y
  }
  const out = new Float32Array(N + 2)
  let peak = 0
  for (let i = 0; i < N; i++) { const v = Math.tanh((dry[i] + send[i] * 0.6 + rev[i] * 0.9) * 1.1); out[i] = v; peak = Math.max(peak, Math.abs(v)) }
  const g = 0.85 / (peak || 1)
  for (let i = 0; i < N; i++) out[i] *= g
  out[N] = out[0]; out[N + 1] = out[1]
  return { data: out, len: N }
}

