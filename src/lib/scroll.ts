// One animation loop for the whole site: the smooth scroll (Lenis) moves first, then every
// subscriber runs in the same frame (the 3D stage renders here). The HTML and the WebGL
// images can never drift apart by a frame.
// Touch screens keep their native scrolling; Lenis only smooths the wheel and the trackpad.
import Lenis from 'lenis'
import { reducedMotion } from './env'

type Tick = (time: number, dt: number) => void

let lenis: Lenis | null = null
let started = false
let last = 0
const ticks = new Set<Tick>()

/** current scroll (px), its smoothed speed (px per 60 fps frame), the viewport height */
export const scroll = { y: 0, vel: 0, vh: 1 }

function frame(t: number) {
  requestAnimationFrame(frame)
  const dt = last ? Math.min(0.1, (t - last) / 1000) : 1 / 60
  last = t
  lenis?.raf(t)
  const y = lenis ? lenis.animatedScroll : window.scrollY
  const v = (y - scroll.y) / Math.max(dt * 60, 0.25)
  scroll.vel += (v - scroll.vel) * Math.min(1, dt * 12)
  if (Math.abs(scroll.vel) < 0.001) scroll.vel = 0
  scroll.y = y
  for (const f of ticks) f(t / 1000, dt)
}

export function startScroll(): Lenis | null {
  if (started) return lenis
  started = true
  scroll.y = window.scrollY
  scroll.vh = window.innerHeight
  window.addEventListener('resize', () => (scroll.vh = window.innerHeight), { passive: true })
  if (!reducedMotion()) lenis = new Lenis({ autoRaf: false, lerp: 0.11, smoothWheel: true, anchors: false })
  requestAnimationFrame(frame)
  return lenis
}

/** Runs f(time in s, dt in s) every frame, after the scroll has moved. Returns an unsubscribe. */
export function onTick(f: Tick) {
  ticks.add(f)
  return () => {
    ticks.delete(f)
  }
}

export function scrollTo(target: string | number | HTMLElement) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.4 })
    return
  }
  const behavior: ScrollBehavior = reducedMotion() ? 'auto' : 'smooth'
  if (typeof target === 'number') window.scrollTo({ top: target, behavior })
  else (typeof target === 'string' ? document.querySelector(target) : target)?.scrollIntoView({ behavior })
}

export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop()
    else lenis.start()
  }
  document.documentElement.classList.toggle('is-locked', locked)
}
