// Smooth scrolling (Lenis) for mouse and trackpad. Touch keeps native scrolling.
import Lenis from 'lenis'
import { reducedMotion } from './env'

let lenis: Lenis | null = null

export function startScroll(): Lenis | null {
  if (lenis || reducedMotion()) return lenis
  lenis = new Lenis({ autoRaf: true, lerp: 0.12, smoothWheel: true, anchors: false })
  return lenis
}

export function scrollTo(target: string | number | HTMLElement) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.3 })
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
