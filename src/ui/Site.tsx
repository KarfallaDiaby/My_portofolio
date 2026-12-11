'use client'
import { useEffect, useRef } from 'react'
import { startScroll, scrollTo } from '@/lib/scroll'
import { sound } from '@/lib/sound'

/** Page-wide behaviour: smooth scroll, reveals, in-page links, the ruler. */
export function Site() {
  const ruler = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLSpanElement>(null)
  const value = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    sound.init()
    startScroll()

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

    // the ruler on the right edge shows how far down the page you are
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? window.scrollY / max : 0
      if (marker.current && ruler.current) {
        const travel = ruler.current.clientHeight - marker.current.offsetHeight
        marker.current.style.transform = `translate3d(0, ${(p * travel).toFixed(1)}px, 0)`
      }
      if (value.current) value.current.textContent = String(Math.round(p * 100)).padStart(3, '0')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      document.removeEventListener('click', click)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div className="ruler" aria-hidden ref={ruler}>
      <span ref={marker} className="ruler__marker">
        <span ref={value} className="ruler__value mono">
          000
        </span>
      </span>
    </div>
  )
}
