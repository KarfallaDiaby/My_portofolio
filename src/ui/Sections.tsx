// The editorial part of the page. Plain HTML, rendered at build time.
// Project links are hashes (#projet/slug): the case overlay listens to them.
import { CITY, CONTACT, COUNTRY, NAME, SOON, STUDIO } from '@/content/brand'
import { bySlug, FEATURED, PROJECTS, type Project } from '@/content/projects'
import { Frame } from './Frame'
import { KDMark } from './KDMark'

const pad = (n: number) => String(n).padStart(2, '0')

export function About() {
  return (
    <section className="about wrap" id="apropos" aria-label="À propos">
      <p className="label rv">À propos</p>
      <p className="about__lead rv">
        Designer graphique et UI/UX à {CITY}, je conçois des identités visuelles et des interfaces,{' '}
        <em>du premier trait jusqu’au dernier écran.</em>
      </p>
      <dl className="about__facts rv">
        <div>
          <dt>Disciplines</dt>
          <dd>Identité visuelle, UI/UX, campagnes</dd>
        </div>
        <div>
          <dt>Basé à</dt>
          <dd>
            {CITY}, {COUNTRY}
          </dd>
        </div>
        <div>
          <dt>Ici</dt>
          <dd>{PROJECTS.length} projets</dd>
        </div>
      </dl>
    </section>
  )
}

/** layout of the featured grid: one wide piece, then two pairs */
const SLOTS: { cls: string; ratio: string; fit?: 'contain'; sizes: string }[] = [
  { cls: 'sel__item--wide', ratio: '16 / 9', sizes: '(min-width: 900px) 92vw, 100vw' },
  { cls: 'sel__item--l', ratio: '16 / 10', sizes: '(min-width: 900px) 56vw, 100vw' },
  { cls: 'sel__item--s', ratio: '4 / 5', fit: 'contain', sizes: '(min-width: 900px) 36vw, 100vw' },
  { cls: 'sel__item--s sel__item--drop', ratio: '4 / 5', sizes: '(min-width: 900px) 36vw, 100vw' },
  { cls: 'sel__item--l', ratio: '3 / 2', sizes: '(min-width: 900px) 56vw, 100vw' },
]

export function Selected() {
  return (
    <section className="sel wrap" id="selection" aria-labelledby="sel-title">
      <header className="sec-hd">
        <p className="label rv">Sélection</p>
        <h2 className="sec-hd__title rv" id="sel-title">
          Projets choisis
        </h2>
        <p className="sec-hd__meta mono rv">2025 — 2026</p>
      </header>
      <ol className="sel__list">
        {FEATURED.map((p, i) => {
          const slot = SLOTS[i % SLOTS.length]
          return (
            <li key={p.slug} className={`sel__item ${slot.cls}`}>
              <a href={`#projet/${p.slug}`} className="sel__link" data-cursor="Voir le projet">
                <Frame
                  media={p.media[p.cover]}
                  tone={p.tone}
                  ratio={slot.ratio}
                  fit={slot.fit}
                  sizes={slot.sizes}
                  className="rv rv--frame"
                />
                <div className="sel__meta rv">
                  <span className="sel__num mono">{pad(i + 1)}</span>
                  <h3 className="sel__title">{p.title}</h3>
                  <p className="sel__sum">{p.summary}</p>
                  <p className="sel__tags mono">
                    {p.disciplines.join(' · ')} — {p.year}
                  </p>
                </div>
              </a>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export function Index() {
  return (
    <section className="idx wrap" id="identites" aria-labelledby="idx-title">
      <header className="sec-hd">
        <p className="label rv">Identités visuelles</p>
        <h2 className="sec-hd__title rv" id="idx-title">
          Index
        </h2>
        <p className="sec-hd__meta mono rv">{PROJECTS.length} projets</p>
      </header>
      <div className="idx__head mono" aria-hidden>
        <span>N°</span>
        <span>Projet</span>
        <span>Disciplines</span>
        <span>Année</span>
      </div>
      <ul className="idx__list">
        {PROJECTS.map((p, i) => (
          <li key={p.slug} className="rv">
            <a href={`#projet/${p.slug}`} className="idx__row" data-preview={p.media[p.cover].thumb} data-tone={p.tone}>
              <span className="idx__n mono">{pad(i + 1)}</span>
              <span className="idx__t">{p.title}</span>
              <span className="idx__d">{p.disciplines.join(', ')}</span>
              <span className="idx__y mono">{p.year}</span>
              <span className="idx__go" aria-hidden>
                ↗
              </span>
              <img className="idx__thumb" src={p.media[p.cover].thumb} alt="" loading="lazy" decoding="async" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function UiCase({ p, n }: { p: Project; n: number }) {
  const ui = p.ui!
  const [a, b, c] = ui.media.map(i => p.media[i])
  return (
    <article className="uic">
      <div className="uic__text">
        <p className="mono uic__n">
          {pad(n)} — {p.title}
        </p>
        <h3 className="uic__title rv">{ui.title}</h3>
        <p className="uic__body rv">{ui.text}</p>
        <a className="btn btn--light" href={`#projet/${p.slug}`}>
          Voir l’étude
          <span aria-hidden>→</span>
        </a>
      </div>
      <div className="uic__grid">
        <Frame media={a} tone={p.tone} ratio={a.h > a.w ? '4 / 5' : '16 / 10'} className="uic__a rv rv--frame" sizes="(min-width: 900px) 40vw, 100vw" />
        {b && <Frame media={b} tone={p.tone} ratio="1 / 1" fit="contain" className="uic__b rv rv--frame" sizes="(min-width: 900px) 22vw, 50vw" />}
        {c && <Frame media={c} tone={p.tone} ratio="16 / 10" fit="contain" className="uic__c rv rv--frame" sizes="(min-width: 900px) 22vw, 50vw" />}
      </div>
    </article>
  )
}

export function Interfaces() {
  const list = ['zalama', 'veru'].map(s => bySlug(s)!).filter(p => p.ui)
  return (
    <section className="ui" id="interfaces" data-theme="dark" aria-labelledby="ui-title">
      <div className="wrap">
        <header className="sec-hd">
          <p className="label rv">UI/UX</p>
          <h2 className="sec-hd__title rv" id="ui-title">
            Interfaces
          </h2>
          <p className="sec-hd__meta mono rv">Audit, design system, écrans</p>
        </header>
        <ol className="ui__steps">
          {[
            ['Auditer', 'Tout mettre à plat : couleurs, composants, statuts, mots.'],
            ['Structurer', 'Des tokens et des composants communs, documentés.'],
            ['Dessiner', "Chaque écran, du premier état jusqu'au dernier."],
          ].map(([t, d], i) => (
            <li key={t} className="rv">
              <span className="mono">{pad(i + 1)}</span>
              <strong>{t}</strong>
              <span>{d}</span>
            </li>
          ))}
        </ol>
        {list.map((p, i) => (
          <UiCase key={p.slug} p={p} n={i + 1} />
        ))}
        <p className="ui__note mono">Les écrans complets seront publiés avec l’accord des clients.</p>
      </div>
    </section>
  )
}

export function Soon() {
  return (
    <section className="soon wrap" id="bientot" aria-labelledby="soon-title">
      <header className="sec-hd">
        <p className="label rv">Bientôt</p>
        <h2 className="sec-hd__title rv" id="soon-title">
          Espaces réservés
        </h2>
      </header>
      <div className="soon__grid">
        {SOON.map((s, i) => (
          <div key={s.title} className="soon__box rv">
            <span className="soon__tag mono">Réservé · 0{i + 1}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <section className="ct wrap" id="contact" aria-labelledby="ct-title">
      <p className="label rv">Contact</p>
      <h2 className="ct__title rv" id="ct-title">
        Une marque à dessiner&nbsp;? <span>Parlons-en.</span>
      </h2>
      <ul className="ct__list">
        {CONTACT.map(c => (
          <li key={c.label} className="rv">
            <span className="mono">{c.label}</span>
            {c.value ? (
              <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                {c.value}
              </a>
            ) : (
              <span className="ct__todo">à compléter</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="ft">
      <div className="wrap ft__row mono">
        <span>
          {STUDIO} · {CITY}
        </span>
        <span>© 2026</span>
        <a href="#top" className="ft__top">
          Haut de page ↑
        </a>
      </div>
      <div className="ft__sign wrap" aria-hidden>
        <KDMark size={120} />
        <span>{NAME}</span>
      </div>
    </footer>
  )
}
