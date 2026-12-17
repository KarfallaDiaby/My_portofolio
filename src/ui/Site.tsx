'use client'
import { useEffect } from 'react'
import { finePointer, reducedMotion } from '@/lib/env'
import { onTick, scroll, scrollTo, startScroll } from '@/lib/scroll'
import { sound } from '@/lib/sound'
import { world } from '@/gl/state'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/**
 * Page-wide behaviour: smooth scroll, reveals, in-page links, and what the page tells
 * the 3D world (which state to show, where the pointer is, a press).
 */
export function Site() {
  useEffect(() => {
    sound.init()
    startScroll()
    const reduced = reducedMotion()

    // reveal blocks as they enter the screen
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.01 },
    )
    document.querySelectorAll('.rv').forEach(el => io.observe(el))

    // in-page links scroll smoothly (project links open the case study instead)
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]') as HTMLAnchorElement | null
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return
      const href = a.getAttribute('href')!
      if (href.startsWith('#projet/') || href === '#') return
      const target = document.querySelector(href)
      if (!target) return
      e.preventDefault()
      scrollTo(href)
    }
    document.addEventListener('click', click)

    // each section says which state of the world it wants (data-scene)
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'))
    let marks: { top: number; v: number }[] = []
    const measure = () => {
      const y = window.scrollY
      marks = sections.map(el => ({ top: el.getBoundingClientRect().top + y, v: Number(el.dataset.scene) || 0 }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    window.addEventListener('resize', measure)

    const title = document.querySelector<HTMLElement>('.hero__title')
    const stretch = finePointer() && !reduced
    let lastV = ''
    let atTop: boolean | null = null

    const off = onTick((_, dt) => {
      if (!marks.length) return
      // a section takes over when its top is near the top of the screen; the change
      // starts as soon as it enters the screen from below
      const vh = scroll.vh
      const probe = scroll.y + vh * 0.2
      let i = 0
      while (i < marks.length - 1 && marks[i + 1].top <= probe) i++
      let v = marks[i].v
      const next = marks[i + 1]
      if (next && next.v !== v) v += (next.v - v) * clamp((scroll.y + vh - next.top) / (vh * 0.8), 0, 1)
      world.scene = v
      // at the top, the portrait is the image (the still drawing steps aside when there is no 3D)
      const top = scroll.y < scroll.vh * 0.5
      if (top !== atTop) {
        atTop = top
        document.documentElement.classList.toggle('at-top', top)
      }
      // the sound follows the same story: one chord per state, wind with the speed
      sound.frame(v, scroll.vel, dt)
      // the protractor turns a little while the index goes by
      const dial = marks.find(m => m.v === 3)
      world.dial = dial ? clamp(((scroll.y + vh * 0.5 - dial.top) / vh) * 0.05, -0.06, 0.2) : 0
      // the title stretches with the speed of the scroll
      if (stretch && title) {
        const s = clamp(scroll.vel / 40, -1, 1).toFixed(2)
        if (s !== lastV) {
          title.style.setProperty('--v', s)
          lastV = s
        }
      }
    })

    // the pointer, for the trail and the field around it; a press sends a ring
    let last = { x: 0, y: 0, t: 0 }
    const move = (e: PointerEvent) => {
      world.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      world.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
      world.pointer.on = true
      // the faster the pointer goes through the particles, the more they answer
      if (e.pointerType === 'mouse') {
        const dt = e.timeStamp - last.t
        if (dt > 0 && dt < 200) sound.pointer(e.clientX / window.innerWidth, Math.hypot(e.clientX - last.x, e.clientY - last.y) / dt)
        last = { x: e.clientX, y: e.clientY, t: e.timeStamp }
      }
    }
    const leave = () => {
      world.pointer.on = false
    }
    const up = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') leave()
    }
    const down = (e: PointerEvent) => {
      move(e)
      if ((e.target as Element).closest?.('a, button, input, textarea, select, label, [role="button"], .case')) return
      world.pulse.x = world.pointer.x
      world.pulse.y = world.pointer.y
      world.pulse.t = performance.now() / 1000
      sound.press(e.clientX / window.innerWidth)
    }

    // every link and button answers the pointer (a graduation passes and the link sings its
    // note, data-note) and the press (an acrylic tap and the same note, confirmed). Hover
    // sounds only where there is a hover: not on touch screens.
    const PRESSABLE = 'a, button, [role="button"], [data-cursor]'
    const noteOf = (el: Element) => {
      const n = el.getAttribute('data-note')
      return n === null ? null : Number(n)
    }
    let over: Element | null = null
    const hover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const el = (e.target as Element).closest?.(PRESSABLE) ?? null
      if (el === over) return
      const x = e.clientX / window.innerWidth
      if (over && !over.closest('[data-sound="off"]')) sound.leave(x)
      over = el
      if (el && !el.closest('[data-sound="off"]')) sound.hover(x, noteOf(el))
    }
    const tap = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.(PRESSABLE)
      if (!el || el.closest('[data-sound="off"], [data-click="off"]')) return
      sound.click(e.detail ? e.clientX / window.innerWidth : 0.5, noteOf(el))
    }
    window.addEventListener('pointerover', hover, { passive: true })
    document.addEventListener('click', tap, true)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    window.addEventListener('pointerup', up, { passive: true })
    window.addEventListener('pointercancel', leave, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('blur', leave)

    return () => {
      io.disconnect()
      ro.disconnect()
      off()
      document.removeEventListener('click', click)
      window.removeEventListener('resize', measure)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', leave)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('blur', leave)
      window.removeEventListener('pointerover', hover)
      document.removeEventListener('click', tap, true)
    }
  }, [])

  return null
}
