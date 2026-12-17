'use client'
import { CITY, HEADLINE, ROLE } from '@/content/brand'
import { PROJECTS } from '@/content/projects'
import { projectNote } from '@/lib/sound'
import { scrollTo } from '@/lib/scroll'
import { Seal } from './Seal'

// As in the reference, the person is the axis of the page: the title on top, centred, the
// portrait under it, the projects turning around the head (drawn by the 3D world, see
// gl/Orbit), a few satellites in the corners. The image here is what the world loads, and
// what shows when there is no 3D. The links of the orbit are kept over the plates by the world.
export function Hero() {
  const stack = PROJECTS.slice(0, 4)
  return (
    <section className="hero" id="top" data-scene="0" data-label="Accueil" aria-labelledby="hero-title">
      <figure className="hero__portrait">
        <img
          src="portrait/karfalla.webp"
          srcSet="portrait/karfalla-sm.webp 586w, portrait/karfalla.webp 915w"
          sizes="(max-width: 720px) 92vw, 46vw"
          width={915}
          height={1000}
          alt="Karfalla Diaby, designer graphique et UI/UX à Conakry"
          fetchPriority="high"
        />
      </figure>

      <div className="hero__ui">
        <h1 className="hero__title" id="hero-title" aria-label={HEADLINE.join(' ')}>
          {HEADLINE.map((line, i) => {
            // the last word is the feeling: it gets the Didone
            const cut = i === HEADLINE.length - 1 ? line.lastIndexOf(' ') : -1
            return (
              <span key={line} className={`hero__line l${i + 1}`} aria-hidden>
                <span>
                  {cut > 0 ? (
                    <>
                      {line.slice(0, cut + 1)}
                      <em className="serif">{line.slice(cut + 1)}</em>
                    </>
                  ) : (
                    line
                  )}
                </span>
              </span>
            )
          })}
        </h1>
        <p className="hero__kicker mono">
          {ROLE} — {CITY}
        </p>

        <div className="hero__foot">
          <a className="hero__stack" href="#travaux" data-note={0}>
            <span className="hero__faces" aria-hidden>
              {stack.map(p => (
                <img key={p.slug} src={`work/${p.slug}/orbit.webp`} alt="" width={32} height={32} fetchPriority="low" style={{ background: p.tone }} />
              ))}
              <i>+{PROJECTS.length - stack.length}</i>
            </span>
            <span className="mono">{PROJECTS.length} marques</span>
          </a>
          <a
            className="hero__down"
            href="#travaux"
            aria-label="Voir les projets"
            onClick={e => {
              e.preventDefault()
              scrollTo('#travaux')
            }}
          >
            <i aria-hidden />
          </a>
        </div>
      </div>

      <Seal />

      {/* the links over the plates of the orbit, moved by the 3D world every frame */}
      <div className="orbit" aria-hidden>
        {PROJECTS.map((p, i) => (
          <a
            key={p.slug}
            className="orbit__hot"
            href={`#projet/${p.slug}`}
            tabIndex={-1}
            data-cursor={p.title}
            data-note={projectNote(i, PROJECTS.length)}
          />
        ))}
      </div>
    </section>
  )
}
