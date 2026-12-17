'use client'
// Travaux: the projects on the graduated column. Scrolling turns the column one project at a
// time. Few words: the categories, the number and the name of the project in front, and a
// graduated rail where each tick is a project. Everything else is in the case study.
// Without WebGL, the cover of the project in front shows instead of the column.
import { useEffect, useMemo, useRef, useState } from 'react'
import { PROJECTS, type Project } from '@/content/projects'
import { onTick, scroll, scrollTo } from '@/lib/scroll'
import { projectNote, sound } from '@/lib/sound'
import { world } from '@/gl/state'
import { Frame } from './Frame'

const N = PROJECTS.length
const pad = (n: number) => String(n).padStart(2, '0')

const CATS: { id: string; label: string; test: (p: Project) => boolean }[] = [
  { id: 'tout', label: 'Tout', test: () => true },
  { id: 'identites', label: 'Identités', test: p => p.disciplines.includes('Identité visuelle') },
  { id: 'interfaces', label: 'Interfaces', test: p => p.kind.includes('uiux') },
  { id: 'campagnes', label: 'Campagnes', test: p => p.disciplines.some(d => /Campagne|Communication|Social|Print/.test(d)) },
  { id: 'logos', label: 'Logos', test: p => p.disciplines.includes('Logo') },
]

export function Work() {
  const section = useRef<HTMLElement>(null)
  const hot = useRef<HTMLAnchorElement>(null)
  const geo = useRef({ top: 0, height: 1 })
  const [active, setActive] = useState(0)
  const [cat, setCat] = useState('tout')
  const matches = useMemo(() => PROJECTS.map(CATS.find(c => c.id === cat)!.test), [cat])

  useEffect(() => {
    const el = section.current!
    const html = document.documentElement
    const measure = () => {
      const r = el.getBoundingClientRect()
      geo.current = { top: r.top + window.scrollY, height: el.offsetHeight }
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    window.addEventListener('resize', measure)
    world.hotEl = hot.current
    let last = -1
    let grad = -1
    let wasIn = false
    const off = onTick(() => {
      const { top, height } = geo.current
      const vh = scroll.vh
      const p = Math.min(1, Math.max(0, (scroll.y - top) / Math.max(1, height - vh)))
      world.work = p * (N - 1)
      const inside = scroll.y > top - vh * 0.5 && scroll.y < top + height - vh * 0.5
      if (inside !== wasIn) {
        wasIn = inside
        html.classList.toggle('in-work', inside)
      }
      // four graduations between two projects: the dial clicks as the column turns
      const g = Math.floor(world.work * 4)
      if (g !== grad) {
        if (grad >= 0 && inside) sound.tick(Math.sin(world.work * 0.628) * 0.5, 0.7)
        grad = g
      }
      const i = Math.round(world.work)
      if (i !== last) {
        // a new project in front: the world takes its colour, the column plays its note
        if (last >= 0 && inside) sound.pose(i, N, Math.sin(i * 0.628) * 0.5, i > last ? 1 : -1)
        last = i
        setActive(i)
        html.style.setProperty('--work-tone', PROJECTS[i].tone)
      }
    })
    return () => {
      off()
      ro.disconnect()
      window.removeEventListener('resize', measure)
      html.classList.remove('in-work')
      world.hotEl = null
      world.hot = -1
    }
  }, [])

  // the chosen category: matching projects stay lit, on the column and on the rail
  useEffect(() => {
    matches.forEach((m, i) => (world.match[i] = m ? 1 : 0))
  }, [matches])

  /** scroll the page until project i is in front of the camera */
  const go = (i: number) => {
    const { top, height } = geo.current
    scrollTo(Math.round(top + (i / (N - 1)) * (height - scroll.vh)) + 1)
  }

  const choose = (id: string) => {
    sound.ratchet(4)
    setCat(id)
    const test = CATS.find(c => c.id === id)!.test
    if (!test(PROJECTS[active])) {
      const first = PROJECTS.findIndex(test)
      if (first >= 0) go(first)
    }
  }

  const p = PROJECTS[active]
  return (
    <section
      ref={section}
      className="work"
      id="travaux"
      data-scene="2"
      data-label="Travaux"
      aria-label="Travaux"
      style={{ '--n': N } as React.CSSProperties}
    >
      <div className="work__pin">
        <div className="work__cats" data-click="off" role="group" aria-label="Catégories">
          {CATS.map((c, k) => (
            <button key={c.id} type="button" data-note={k * 2} className={cat === c.id ? 'is-on' : ''} aria-pressed={cat === c.id} onClick={() => choose(c.id)}>
              {c.label}
            </button>
          ))}
        </div>

        <a className="work__name" key={p.slug} href={`#projet/${p.slug}`} data-note={projectNote(active, N)}>
          <span className="work__n mono">{pad(active + 1)}</span>
          <span className="work__t">{p.title}</span>
        </a>

        {/* the rail: one graduation per project, its name only when pointed */}
        <nav className="work__rail" aria-label="Projets">
          <ol>
            {PROJECTS.map((q, i) => (
              <li key={q.slug}>
                <a
                  href={`#projet/${q.slug}`}
                  data-note={projectNote(i, N)}
                  className={`${i === active ? 'is-on' : ''} ${matches[i] ? '' : 'is-off'}`}
                  aria-current={i === active ? 'true' : undefined}
                  onMouseEnter={() => (world.hot = i)}
                  onMouseLeave={() => (world.hot = -1)}
                  onFocus={e => {
                    // with the keyboard, the column follows the rail
                    if (e.currentTarget.matches(':focus-visible')) go(i)
                  }}
                >
                  <span className="work__tip">{q.title}</span>
                  <i aria-hidden />
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* the cover, shown only when the column cannot be drawn */}
        <Frame key={`c${p.slug}`} media={p.card ?? p.media[p.cover]} tone={p.tone} thumb sizes="(min-width: 900px) 30vw, 70vw" className="work__cover" />
        <a ref={hot} className="work__hot" href={`#projet/${p.slug}`} data-note={projectNote(active, N)} data-cursor="Voir" aria-hidden tabIndex={-1} />
      </div>
    </section>
  )
}
