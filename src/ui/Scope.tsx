'use client'
// The sound switch is an oscilloscope: off, a flat line; on, the trace of what you hear.
import { useEffect, useRef } from 'react'
import { reducedMotion } from '@/lib/env'
import { sound } from '@/lib/sound'

const W = 30
const H = 14

export function Scope({ on }: { on: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current!
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = W * dpr
    cv.height = H * dpr
    const g = cv.getContext('2d')!
    g.scale(dpr, dpr)
    g.lineWidth = 1.25
    g.lineJoin = 'round'
    const color = () => getComputedStyle(cv).color
    let data: Uint8Array<ArrayBuffer> | null = null
    let raf = 0
    let frame = 0
    let calm = 0

    const draw = (wave: ((x: number) => number) | null) => {
      g.clearRect(0, 0, W, H)
      g.strokeStyle = color()
      g.beginPath()
      for (let i = 0; i <= 24; i++) {
        const x = (i / 24) * W
        const y = H / 2 - (wave ? wave(i / 24) : 0) * (H / 2 - 1.5)
        if (i) g.lineTo(x, y)
        else g.moveTo(x, y)
      }
      g.stroke()
    }

    const loop = () => {
      raf = requestAnimationFrame(loop)
      // 30 images a second are enough for a 30 px trace
      if (frame++ % 2) return
      const meter = sound.meter()
      if (!meter) {
        // the engine is waking up: a soft breathing line meanwhile
        calm += 0.12
        draw(x => Math.sin(x * Math.PI * 2 + calm) * 0.25 * Math.sin(x * Math.PI))
        return
      }
      if (!data || data.length !== meter.fftSize) data = new Uint8Array(meter.fftSize)
      meter.getByteTimeDomainData(data)
      const d = data
      // the bed is quiet: its trace is magnified, and the ends of the line stay on the axis
      draw(x => Math.max(-1, Math.min(1, ((d[Math.floor(x * (d.length - 1))] - 128) / 128) * 5)) * Math.sin(x * Math.PI))
    }

    if (!on) draw(null)
    else if (reducedMotion()) draw(x => Math.sin(x * Math.PI * 4) * 0.5 * Math.sin(x * Math.PI))
    else raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [on])

  return <canvas ref={ref} className="scope" style={{ width: W, height: H }} aria-hidden />
}
