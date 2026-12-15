'use client'
// The arrival: the construction drawing of the monogram traces itself while the site loads.
// It never waits for long: 2.6 s at most (1.4 s on a second visit), then a protractor
// needle sweeps it away. The page underneath is already there and readable.
import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '@/lib/env'
import { world } from '@/gl/state'
import { Epure } from './Epure'

const KEY = 'kd-intro'

function begin() {
  world.go = true
  document.documentElement.classList.add('is-in')
}

export function Intro() {
  const [phase, setPhase] = useState<'on' | 'out' | 'off'>('on')
  const count = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (reducedMotion()) {
      begin()
      setPhase('off')
      return
    }
    let seen = false
    try {
      seen = sessionStorage.getItem(KEY) === '1'
      sessionStorage.setItem(KEY, '1')
    } catch {}
    const min = seen ? 600 : 1700
    const max = seen ? 1400 : 2600
    const t0 = performance.now()
    let target = 0.08
    let shown = 0
    let raf = 0
    let done = false
    const lift = (v: number) => (target = Math.max(target, v))
    document.fonts?.ready.then(() => lift(0.35))
    world.onProgress = p => lift(0.35 + p * 0.65)
    if (world.ready) lift(1)
    world.onReady = () => lift(1)

    const finish = () => {
      if (done) return
      done = true
      begin()
      setPhase('out')
    }
    const loop = (now: number) => {
      const t = now - t0
      // the counter runs towards what has really loaded, and to 100 when time is up
      const goal = t > max ? 1 : Math.min(target, 0.25 + t / max)
      shown += (goal - shown) * 0.09
      if (count.current) count.current.textContent = String(Math.round(shown * 100)).padStart(3, '0')
      if ((shown > 0.985 && t > min) || t > max + 700) {
        if (count.current) count.current.textContent = '100'
        finish()
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      world.onProgress = null
      world.onReady = null
    }
  }, [])

  // in case the sweep animation never reports its end
  useEffect(() => {
    if (phase !== 'out') return
    const t = setTimeout(() => setPhase('off'), 1600)
    return () => clearTimeout(t)
  }, [phase])

  if (phase === 'off') return null
  return (
    <div
      className={`intro ${phase === 'out' ? 'is-out' : ''}`}
      aria-hidden
      onAnimationEnd={e => {
        if (e.target === e.currentTarget && phase === 'out') setPhase('off')
      }}
    >
      <div className="intro__sheet">
        <div className="intro__draw">
          <Epure />
        </div>
        <p className="intro__count mono">
          <span ref={count}>000</span>
        </p>
      </div>
      <span className="intro__needle" />
    </div>
  )
}
