'use client'
import { CITY, HEADLINE, ROLE } from '@/content/brand'
import { scrollTo } from '@/lib/scroll'

// Few words: who, the line, and a mark that says « go down ». The monogram says the rest,
// and the pointer finds out by itself that it can disturb it.
export function Hero() {
  return (
    <section className="hero" id="top" data-scene="0" data-label="Accueil" aria-labelledby="hero-title">
      <div className="hero__ui">
        <p className="hero__kicker mono">
          {ROLE} — {CITY}
        </p>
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
    </section>
  )
}
