'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { bySlug, PROJECTS, type Media, type Project } from '@/content/projects'
import { lockScroll } from '@/lib/scroll'
import { sound } from '@/lib/sound'
import { world } from '@/gl/state'
import { Frame } from './Frame'

const PREFIX = '#projet/'
const pad = (n: number) => String(n).padStart(2, '0')

function slugFromHash() {
  return location.hash.startsWith(PREFIX) ? decodeURIComponent(location.hash.slice(PREFIX.length)) : null
}

/** Images in reading order: wide ones alone, tall ones side by side. */
function rows(media: Media[]) {
  const out: Media[][] = []
  let pair: Media[] = []
  for (const m of media) {
    if (m.h > m.w * 1.05) {
      pair.push(m)
      if (pair.length === 2) {
        out.push(pair)
        pair = []
      }
    } else {
      if (pair.length) out.push(pair)
      pair = []
      out.push([m])
    }
  }
  if (pair.length) out.push(pair)
  return out
}

export function CaseOverlay() {
  const [project, setProject] = useState<Project | null>(null)
  const [shown, setShown] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const opener = useRef<Element | null>(null)
  const fromPage = useRef(false)
  const wasShown = useRef(false)
  const syncRef = useRef<() => void>(() => {})

  useEffect(() => {
    const sync = (e?: HashChangeEvent) => {
      const slug = slugFromHash()
      const p = slug ? bySlug(slug) ?? null : null
      if (p) {
        if (e && e.oldURL && !new URL(e.oldURL).hash.startsWith(PREFIX)) fromPage.current = true
        if (!opener.current) opener.current = document.activeElement
        setProject(p)
        requestAnimationFrame(() => setShown(true))
        panel.current?.scrollTo({ top: 0 })
      } else {
        setShown(false)
      }
    }
    sync()
    syncRef.current = () => sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    lockScroll(shown)
    // the page is covered: the 3D world can rest (once the panel has finished opening)
    const rest = shown ? setTimeout(() => (world.paused = true), 1000) : undefined
    if (!shown) world.paused = false
    if (shown) {
      sound.open()
      wasShown.current = true
      closeBtn.current?.focus({ preventScroll: true })
    } else if (wasShown.current) {
      wasShown.current = false
      sound.close()
    }
    if (!shown && opener.current instanceof HTMLElement) {
      opener.current.focus({ preventScroll: true })
      opener.current = null
    }
    return () => clearTimeout(rest)
  }, [shown])

  const close = useCallback(() => {
    if (fromPage.current) {
      fromPage.current = false
      history.back()
    } else {
      history.replaceState(null, '', location.pathname + location.search)
      setShown(false)
    }
  }, [])

  useEffect(() => {
    if (!shown) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown, close])

  const i = project ? PROJECTS.indexOf(project) : 0
  const next = PROJECTS[(i + 1) % PROJECTS.length]

  return (
    <div
      className={`case ${shown ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!shown}
      aria-label={project ? `Projet ${project.title}` : undefined}
    >
      <div
        className="case__panel"
        ref={panel}
        data-lenis-prevent
        onTransitionEnd={e => {
          if (e.target === e.currentTarget && !shown) setProject(null)
        }}
      >
        {project && (
          <article className="case__inner" key={project.slug} style={{ '--tone': project.tone } as React.CSSProperties}>
            <div className="case__bar mono">
              <button ref={closeBtn} type="button" className="case__close" onClick={close}>
                ← Fermer <span className="case__esc">Échap</span>
              </button>
              <span>
                {pad(i + 1)} / {pad(PROJECTS.length)}
              </span>
            </div>

            <header className="case__head wrap">
              <h2 className="case__title">{project.title}</h2>
              <p className="case__sum">{project.summary}</p>
            </header>

            <div className="wrap">
              <Frame media={project.media[project.cover]} tone={project.tone} eager sizes="100vw" className="case__cover" />
            </div>

            <div className="case__gallery wrap">
              {rows(project.media.filter((_, k) => k !== project.cover)).map((row, k) => (
                <div key={k} className={`case__row case__row--${row.length}`}>
                  {row.map(m => (
                    <Frame
                      key={m.src}
                      media={m}
                      tone={project.tone}
                      sizes={row.length === 2 ? '(min-width: 900px) 46vw, 100vw' : '100vw'}
                    />
                  ))}
                </div>
              ))}
            </div>

            <div className="case__body wrap">
              <dl className="case__meta">
                <div>
                  <dt>Année</dt>
                  <dd>{project.year}</dd>
                </div>
                <div>
                  <dt>Disciplines</dt>
                  <dd>{project.disciplines.join(', ')}</dd>
                </div>
                <div className="case__deliv">
                  <dt>Livrables</dt>
                  <dd>
                    <ul>
                      {project.deliverables.map(d => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt>Palette</dt>
                  <dd className="case__palette">
                    {project.palette.map(c => (
                      <span key={c.hex} className="swatch">
                        <i style={{ background: c.hex }} />
                        <span className="mono">
                          {c.name ? `${c.name} ` : ''}
                          {c.hex.toUpperCase()}
                        </span>
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
              <div className="case__intro">
                {project.intro.map((t, k) => (
                  <p key={k}>{t}</p>
                ))}
                {project.note && <p className="case__note mono">{project.note}</p>}
              </div>
            </div>

            <a
              className="case__next"
              href={`#projet/${next.slug}`}
              onClick={e => {
                // stay on one history entry while browsing projects
                e.preventDefault()
                history.replaceState(null, '', `#projet/${next.slug}`)
                syncRef.current()
              }}
            >
              <span className="label">Suivant</span>
              <span className="case__next-title">{next.title}</span>
            </a>
          </article>
        )}
      </div>
    </div>
  )
}
