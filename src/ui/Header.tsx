'use client'
import { useEffect, useState } from 'react'
import { NAME } from '@/content/brand'
import { sound, useSoundOn } from '@/lib/sound'
import { lockScroll, scrollTo } from '@/lib/scroll'
import { KDMark } from './KDMark'

const LINKS = [
  { href: '#apropos', label: 'À propos' },
  { href: '#travaux', label: 'Travaux' },
  { href: '#interfaces', label: 'Interfaces' },
  { href: '#contact', label: 'Contact' },
]

export function Header() {
  const on = useSoundOn()
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    lockScroll(menu)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menu])

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setMenu(false)
    sound.tick()
    scrollTo(href)
  }

  return (
    <header className={`hd ${menu ? 'hd--menu' : ''}`}>
      <a className="hd__brand" href="#top" onClick={go('#top')} aria-label={`${NAME}, haut de page`}>
        <KDMark size={26} />
        <span className="hd__name">{NAME}</span>
      </a>
      <nav className="hd__nav" aria-label="Sections">
        {LINKS.map((l, i) => (
          <a key={l.href} href={l.href} onClick={go(l.href)}>
            <span className="hd__n">0{i + 1}</span>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="hd__tools">
        <button
          type="button"
          className={`hd__sound ${on ? 'is-on' : ''}`}
          aria-pressed={on}
          onClick={() => sound.toggle()}
          title={on ? 'Couper le son' : 'Activer le son'}
        >
          <span className="bars" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          <span>Son</span>
        </button>
        <button type="button" className="hd__burger" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(m => !m)}>
          {menu ? 'Fermer' : 'Menu'}
        </button>
      </div>
      <div id="menu" className="menu" hidden={!menu}>
        <nav aria-label="Menu">
          {LINKS.map((l, i) => (
            <a key={l.href} href={l.href} onClick={go(l.href)} style={{ '--i': i } as React.CSSProperties}>
              <span className="mono">0{i + 1}</span>
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
