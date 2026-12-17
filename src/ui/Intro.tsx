'use client'
// The arrival: the construction drawing of the monogram traces itself while the site loads.
// It never waits for long: 2.6 s at most (1.4 s on a second visit), then a protractor
// needle sweeps it away. The page underneath is already there and readable.
// The first time in a session, the drawing then asks how to come in, as the reference
// does: « Entrer » (with the sound) or « Sans le son ». A scroll or a key also comes in,
// without changing anything, so the question never holds anyone back.
import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '@/lib/env'
import { sound } from '@/lib/sound'
import { world } from '@/gl/state'
import { Epure } from './Epure'

const KEY = 'kd-intro'

// read once per page load (effects may run twice in development)
let seenThisSession: boolean | null = null
function seenBefore() {
  if (seenThisSession === null) {
    try {
      seenThisSession = sessionStorage.getItem(KEY) === '1'
      sessionStorage.setItem(KEY, '1')
    } catch {
      seenThisSession = false
    }
  }
  return seenThisSession
}

function begin() {
  world.go = true
  document.documentElement.classList.add('is-in')
}

export function Intro() {
  const [phase, setPhase] = useState<'on' | 'ask' | 'out' | 'off'>('on')
  const count = useRef<HTMLSpanElement>(null)
  const enterBtn = useRef<HTMLButtonElement>(null)
  const asking = useRef(false)

  useEffect(() => {
    if (reducedMotion()) {
      begin()
      setPhase('off')
      return
    }
    const seen = seenBefore()
    asking.current = !seen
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
      if (asking.current) {
        setPhase('ask')
        return
      }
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

  const enter = (withSound: boolean | null) => {
    if (!asking.current) return
    asking.current = false
    if (withSound !== null) sound.set(withSound)
    begin()
    setPhase('out')
  }

  // while the question is up: Entrer has the focus, and a scroll comes in without the sound
  useEffect(() => {
    if (phase !== 'ask') return
    enterBtn.current?.focus({ preventScroll: true })
    const skip = () => enter(null)
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Tab' && e.key !== 'Shift') enter(null)
    }
    window.addEventListener('wheel', skip, { passive: true })
    window.addEventListener('touchmove', skip, { passive: true })
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('wheel', skip)
      window.removeEventListener('touchmove', skip)
      window.removeEventListener('keydown', key)
    }
  }, [phase])

  // in case the sweep animation never reports its end
  useEffect(() => {
    if (phase !== 'out') return
    const t = setTimeout(() => setPhase('off'), 1600)
    return () => clearTimeout(t)
  }, [phase])

  if (phase === 'off') return null
  return (
    <div
      className={`intro ${phase === 'out' ? 'is-out' : ''} ${phase === 'ask' ? 'is-ask' : ''}`}
      aria-hidden={phase !== 'ask'}
      onAnimationEnd={e => {
        if (e.target === e.currentTarget && phase === 'out') setPhase('off')
      }}
    >
      <div className="intro__sheet">
        <div className="intro__draw">
          <Epure />
        </div>
        {phase === 'ask' && (
          <div className="intro__ask" role="group" aria-label="Entrer sur le site">
            <button ref={enterBtn} type="button" className="intro__enter" data-sound="off" onClick={() => enter(true)}>
              <svg className="intro__wave" viewBox="0 0 30 14" aria-hidden>
                <path pathLength={100} d="M0 7 C 3.75 7 3.75 2 7.5 2 S 11.25 12 15 12 S 18.75 2 22.5 2 S 26.25 7 30 7" />
              </svg>
              Entrer
            </button>
            <button type="button" className="intro__mute" data-sound="off" onClick={() => enter(false)}>
              Sans le son
            </button>
          </div>
        )}
        <p className="intro__count mono">
          <span ref={count}>000</span>
        </p>
      </div>
      <span className="intro__needle" />
    </div>
  )
}
