// The editorial part of the page. Plain HTML, rendered at build time, with as few words as
// possible: the visitor lives the site, he does not read it. Each section tells the 3D
// world which state to show (data-scene). Project links are hashes (#projet/slug): the
// case overlay listens to them.
import { CITY, CONTACT, NAME, SOON } from '@/content/brand'
import { bySlug, type Project } from '@/content/projects'
import { Frame } from './Frame'
import { KDMark } from './KDMark'

export function About() {
  return (
    <section className="about wrap" id="apropos" data-scene="1" data-label="À propos" aria-label="À propos">
      <p className="about__lead rv">
        Designer graphique et UI/UX à {CITY}, je conçois des identités visuelles et des interfaces,{' '}
        <em>du premier trait jusqu’au dernier écran.</em>
      </p>
    </section>
  )
}

function UiCase({ p }: { p: Project }) {
  const ui = p.ui!
  const [a, b, c] = ui.media.map(i => p.media[i])
  return (
    <article className="uic">
      <a className="uic__title rv" href={`#projet/${p.slug}`} data-cursor="Voir l’étude">
        <h3>{p.title}</h3>
        <span aria-hidden>↗</span>
      </a>
      <div className="uic__grid">
        <Frame
          media={a}
          tone={p.tone}
          ratio={a.h > a.w ? '4 / 5' : '16 / 10'}
          gl
          className="uic__a rv rv--frame"
          sizes="(min-width: 900px) 40vw, 100vw"
        />
        {b && <Frame media={b} tone={p.tone} ratio="1 / 1" fit="contain" gl className="uic__b rv rv--frame" sizes="(min-width: 900px) 22vw, 50vw" />}
        {c && <Frame media={c} tone={p.tone} ratio="16 / 10" fit="contain" gl className="uic__c rv rv--frame" sizes="(min-width: 900px) 22vw, 50vw" />}
      </div>
    </article>
  )
}

export function Interfaces() {
  const list = ['zalama', 'veru'].map(s => bySlug(s)!).filter(p => p.ui)
  return (
    <section className="ui" id="interfaces" data-scene="3" data-label="Interfaces" aria-labelledby="ui-title">
      <div className="wrap">
        <h2 className="ui__title rv" id="ui-title">
          Interfaces
        </h2>
        {list.map(p => (
          <UiCase key={p.slug} p={p} />
        ))}
      </div>
    </section>
  )
}

export function Soon() {
  return (
    <section className="soon wrap" id="bientot" data-scene="3" data-label="Bientôt" aria-label="Bientôt">
      <p className="soon__line rv">
        <span className="soon__tag mono">
          <i aria-hidden />
          Bientôt
        </span>
        {SOON.map(s => s.title).join(' · ')}
      </p>
    </section>
  )
}

export function Contact() {
  // only what is filled in: nothing « to complete » shows on the page
  const filled = CONTACT.filter(c => c.value)
  return (
    <section className="ct wrap" id="contact" data-scene="4" data-label="Contact" aria-labelledby="ct-title">
      <h2 className="ct__title rv" id="ct-title">
        Une marque à dessiner&nbsp;? <span>Parlons-en.</span>
      </h2>
      {filled.length > 0 && (
        <ul className="ct__list">
          {filled.map(c => (
            <li key={c.label} className="rv">
              <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                <span className="mono">{c.label}</span>
                {c.value}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function Footer() {
  return (
    <footer className="ft" data-scene="4">
      <div className="ft__sign wrap" aria-hidden>
        <KDMark size={120} />
        <span>{NAME}</span>
      </div>
      <div className="wrap ft__row mono">
        <span>© 2026</span>
        <a href="#top" className="ft__top" aria-label="Haut de page">
          ↑
        </a>
      </div>
    </footer>
  )
}
