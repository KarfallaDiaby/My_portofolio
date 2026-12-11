'use client'
import { useEffect, useRef } from 'react'
import { finePointer, reducedMotion } from '@/lib/env'
import { sound } from '@/lib/sound'

/**
 * Follows the mouse over the work: a label on project cards ([data-cursor]),
 * a preview of the project on index rows ([data-preview]). Mouse only.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const img = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (!finePointer()) return
    const el = root.current!
    const still = reducedMotion()
    const pos = { x: -200, y: -200, tx: -200, ty: -200, vx: 0 }
    let current: Element | null = null
    let raf = 0

    const loop = () => {
      const k = still ? 1 : 0.2
      const px = pos.x
      pos.x += (pos.tx - pos.x) * k
      pos.y += (pos.ty - pos.y) * k
      pos.vx = pos.vx * 0.8 + (pos.x - px) * 0.2
      const tilt = Math.max(-8, Math.min(8, pos.vx * 0.6))
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      el.style.setProperty('--tilt', `${tilt}deg`)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const move = (e: PointerEvent) => {
      pos.tx = e.clientX
      pos.ty = e.clientY
      const t = (e.target as Element).closest?.('[data-cursor], [data-preview]') ?? null
      if (t === current) return
      current = t
      if (!t) {
        el.className = 'cursor'
        return
      }
      const preview = t.getAttribute('data-preview')
      if (preview) {
        img.current!.src = preview
        el.style.setProperty('--tone', t.getAttribute('data-tone') || '#ddd')
        el.className = 'cursor cursor--preview is-on'
        sound.tick()
      } else {
        label.current!.textContent = t.getAttribute('data-cursor')
        el.className = 'cursor cursor--label is-on'
      }
    }
    const leave = () => {
      current = null
      el.className = 'cursor'
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    window.addEventListener('blur', leave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      window.removeEventListener('blur', leave)
    }
  }, [])

  return (
    <div ref={root} className="cursor" aria-hidden>
      <span ref={label} className="cursor__label" />
      <span className="cursor__preview">
        <img ref={img} alt="" />
      </span>
    </div>
  )
}
