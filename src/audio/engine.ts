import { makeLoop, SR } from './loops'
import { live } from '@/state/store'
import type { Face } from '@/content/tracks'

// Vinyl engine: two loops read at a variable rate, so the record can be scratched both ways.
// An analyser feeds the visuals (groove walls, type width, dust).
type Loop = { data: Float32Array; len: number }

class Engine {
  loops: Partial<Record<Face, Loop>> = {}
  ctx: AudioContext | null = null
  gain: GainNode | null = null
  analyser: AnalyserNode | null = null
  bins: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(64))
  pos = 0
  rate = 0
  mix = 1
  face: Face = 'b'
  on = false

  render(face: Face) { this.loops[face] = makeLoop(face) }

  async start() {
    const AC: typeof AudioContext | undefined = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    const A = this.loops.a, B = this.loops.b
    if (!AC || !A || !B) throw new Error('audio unavailable')
    const ctx = new AC()
    this.ctx = ctx
    const gain = ctx.createGain()
    gain.gain.value = 0
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 128
    analyser.smoothingTimeConstant = 0.7
    this.bins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
    const node = ctx.createScriptProcessor(1024, 0, 2)
    const N = A.len, ratio = SR / ctx.sampleRate
    let lp = 0, pop = 0, dl = 0
    const delay = new Float32Array(Math.round(ctx.sampleRate * 0.012))
    node.onaudioprocess = e => {
      const L = e.outputBuffer.getChannelData(0), R = e.outputBuffer.getChannelData(1)
      const k = live.scratching ? 0.02 : 0.0012
      const mt = this.face === 'a' ? 0 : 1
      for (let i = 0; i < L.length; i++) {
        this.rate += (live.rate - this.rate) * k
        this.mix += (mt - this.mix) * 0.0004
        let p = this.pos + this.rate * ratio
        if (p >= N) p -= N
        if (p < 0) p += N
        this.pos = p
        const i0 = p | 0, fr = p - i0
        const a = A.data[i0] + (A.data[i0 + 1] - A.data[i0]) * fr
        const b = B.data[i0] + (B.data[i0 + 1] - B.data[i0]) * fr
        let s = a * (1 - this.mix) + b * this.mix
        const ar = Math.abs(this.rate)
        lp += (s - lp) * Math.min(1, 0.08 + ar * 0.92)
        s = lp * Math.min(1, ar * 1.6)
        if (Math.random() < 0.0003) pop = (Math.random() * 2 - 1) * 0.1
        pop *= 0.9
        s += (pop + (Math.random() * 2 - 1) * 0.002) * Math.min(1, 0.3 + ar)
        // slight Haas widening
        const d = delay[dl]; delay[dl] = s; dl = (dl + 1) % delay.length
        L[i] = s * 0.92 + d * 0.08
        R[i] = s * 0.8 + d * 0.2
      }
    }
    node.connect(analyser)
    analyser.connect(gain)
    gain.connect(ctx.destination)
    this.gain = gain
    this.analyser = analyser
    if (ctx.state === 'suspended') await ctx.resume()
    gain.gain.setTargetAtTime(0.9, ctx.currentTime, 0.25)
    this.on = true
  }

  setMuted(m: boolean) {
    if (!this.ctx || !this.gain) return
    this.gain.gain.cancelScheduledValues(this.ctx.currentTime)
    this.gain.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.08)
  }

  // called every frame by the scene
  sample() {
    if (!this.analyser) return
    this.analyser.getByteFrequencyData(this.bins)
    let b = 0, all = 0
    for (let i = 0; i < this.bins.length; i++) { all += this.bins[i]; if (i < 5) b += this.bins[i] }
    live.bass += (b / 5 / 255 - live.bass) * 0.35
    live.level += (all / this.bins.length / 255 - live.level) * 0.25
  }

  seconds() { return this.pos / SR }
}

export const engine = new Engine()
