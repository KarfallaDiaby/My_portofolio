'use client'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { CITY, COUNTRY, HEADLINE, INTRO, ROLE } from '@/content/brand'
import { detectTier, finePointer, hasWebGL2, reducedMotion, type Tier } from '@/lib/env'
import { scrollTo } from '@/lib/scroll'
import { hero } from '@/hero/state'

const HeroCanvas = dynamic(() => import('@/hero/HeroCanvas'), { ssr: false })

type Mode = 'pending' | 'webgl' | 'poster'

export function Hero() {
  const section = useRef<HTMLElement>(null)
  const [mode, setMode] = useState<Mode>('pending')
  const [tier, setTier] = useState<Tier>('high')
  const [reduced, setReduced] = useState(false)
  const [interactive, setInteractive] = useState(false)
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(true)
  const [dragged, setDragged] = useState(false)

  useEffect(() => {
    const webgl = hasWebGL2() && new URLSearchParams(location.search).get('webgl') !== '0'
    setReduced(reducedMotion())
    setTier(detectTier())
    setInteractive(finePointer())
    if (!webgl) setMode('poster')
    else {
      // the scene prints text on its textures: wait for the mono font (at most 2.5 s)
      const fam = getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim()
      const fonts = fam ? Promise.all([document.fonts.load(`500 40px ${fam}`), document.fonts.load(`600 40px ${fam}`)]) : Promise.resolve()
      Promise.race([fonts, new Promise(r => setTimeout(r, 2500))])
        .catch(() => {})
        .finally(() => setMode('webgl'))
    }
    hero.onReady = () => setReady(true)
    hero.onFirstDrag = () => setDragged(true)
    return () => {
      hero.onReady = null
      hero.onFirstDrag = null
    }
  }, [])

  // scroll progress through the pinned hero, and whether it is on screen at all
  useEffect(() => {
    const el = section.current!
    let on = true
    const update = () => {
      const r = el.getBoundingClientRect()
      const total = Math.max(1, el.offsetHeight - window.innerHeight)
      const p = Math.min(1, Math.max(0, -r.top / total))
      hero.progress = p
      el.style.setProperty('--p', p.toFixed(4))
      const visible = r.bottom > 0 && document.visibilityState === 'visible'
      if (visible !== on) {
        on = visible
        setActive(visible)
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    const move = (e: PointerEvent) => {
      hero.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      hero.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  return (
    <section ref={section} className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero__sticky">
        <div className={`hero__stage ${ready || mode === 'poster' ? 'is-ready' : ''}`}>
          {mode === 'webgl' && <HeroCanvas tier={tier} reduced={reduced} interactive={interactive} active={active} />}
          {mode === 'poster' && (
            <picture className="hero__poster">
              <source media="(max-aspect-ratio: 9/10)" srcSet="hero/poster-mobile.webp" />
              <img src="hero/poster.webp" alt="" width={1920} height={1080} />
            </picture>
          )}
          <div className="hero__veil" aria-hidden />
        </div>
        {mode === 'webgl' && !ready && (
          <p className="hero__loading mono" aria-hidden>
            Préparation de l’atelier
          </p>
        )}

        {mode === 'webgl' && (
          <div className="hero__callouts" aria-hidden>
            <Callout id="K" dir="nw" title="Fig. 1 — L’équerre" text="le K du monogramme" />
            <Callout id="D" dir="se" title="Fig. 2 — Le rapporteur" text="le D du monogramme" />
          </div>
        )}

        <div className="hero__ui">
          <p className="hero__kicker mono">
            <span>{ROLE}</span>
            <span>
              {CITY}, {COUNTRY}
            </span>
          </p>
          <h1 className="hero__title" id="hero-title">
            <span className="l1">{HEADLINE[0]}</span>
            <span className="l2">{HEADLINE[1]}</span>
            <span className="l3">{HEADLINE[2]}</span>
          </h1>
          <div className="hero__foot">
            <p className="hero__intro">{INTRO}</p>
            <a
              className="btn"
              href="#selection"
              onClick={e => {
                e.preventDefault()
                scrollTo('#selection')
              }}
            >
              Voir les projets
              <span aria-hidden>↓</span>
            </a>
          </div>
          <p className="hero__coords mono" aria-hidden>
            9°30′33″ N &nbsp;·&nbsp; 13°42′44″ O
          </p>
          {mode === 'webgl' && interactive && (
            <p className={`hero__hint mono ${dragged ? 'is-done' : ''}`} aria-hidden>
              <span className="hero__hint-dot" />
              Déplacez les instruments
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

/** A technical label that the 3D scene keeps next to an instrument. */
function Callout({ id, dir, title, text }: { id: 'K' | 'D'; dir: 'nw' | 'se'; title: string; text: string }) {
  return (
    <div className={`callout callout--${dir}`} ref={el => void (hero.callouts[id] = el)}>
      <svg className="callout__line" width="132" height="64" viewBox="0 0 132 64">
        {dir === 'nw' ? <path d="M132 64 L84 16 H0" /> : <path d="M0 0 L48 48 H132" />}
      </svg>
      <span className="callout__dot" />
      <p className="callout__text">
        <span>{title}</span>
        <span>{text}</span>
      </p>
    </div>
  )
}
