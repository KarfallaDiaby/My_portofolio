'use client'
// Light version for browsers without WebGL: same identity, no 3D.
import { useState } from 'react'
import { TRACKS, type Face } from '@/content/tracks'
import { FULL_NAME, TAGLINE, CITY } from '@/content/brand'
import { Wordmark } from './Interface'

export default function Lite() {
  const [face, setFace] = useState<Face>('b')
  const pick = (f: Face) => { setFace(f); document.documentElement.dataset.face = f }
  return (
    <main className="lite">
      <header className="lite-bar">
        <span className="bar-mark"><Wordmark /></span>
        <div className="faces" role="group" aria-label="Face du disque" data-face={face}>
          <span className="faces-blob" />
          {(['a', 'b'] as const).map(f => (
            <button key={f} type="button" aria-pressed={face === f} onClick={() => pick(f)}>{f.toUpperCase()}</button>
          ))}
        </div>
      </header>
      <section className="lite-hero">
        <div className="lite-disc" aria-hidden="true"><i /></div>
        <div>
          <h1>Au microscope, un morceau devient <em>paysage.</em></h1>
          <p>{FULL_NAME}. {TAGLINE} {CITY}.</p>
        </div>
      </section>
      <ol className="lite-list" aria-label={`Face ${face.toUpperCase()}`}>
        {TRACKS[face].map(t => (
          <li key={t.id}><span>{t.id}</span><b>{t.title}</b><small>{t.kind}</small></li>
        ))}
      </ol>
      <p className="lite-note">Ton navigateur n&apos;affiche pas la 3D. Voici la version légère du disque.</p>
    </main>
  )
}
