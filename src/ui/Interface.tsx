'use client'
import { useEffect, useRef, useState } from 'react'
import { useStore, live } from '@/state/store'
import { engine } from '@/audio/engine'
import { TRACKS, TRACK_LEN } from '@/content/tracks'
import { WORDMARK, FULL_NAME, TAGLINE, CITY } from '@/content/brand'
import { GROOVES } from '@/experience/shaders/vinyl'

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`wm ${className}`} aria-label={WORDMARK}>
      <span aria-hidden="true">{WORDMARK}</span>
      <span className="wm-dot" aria-hidden="true" />
    </span>
  )
}

function Split({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  // letters rise one by one, but each word stays unbreakable
  let i = 0
  const words = text.split(' ')
  return (
    <span className={`split ${className}`} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} className="w" aria-hidden="true">
          {[...w].map(c => {
            const d = delay + i++ * 0.028
            return <span key={i} className="c" style={{ animationDelay: `${d}s` }}>{c}</span>
          })}
          {wi < words.length - 1 ? <span className="sp">{' '}</span> : null}
        </span>
      ))}
    </span>
  )
}

function Loader() {
  const progress = useStore(s => s.progress)
  const label = useStore(s => s.progressLabel)
  const [shown, setShown] = useState(0)
  useEffect(() => {
    let raf = 0
    const step = () => { setShown(v => (v >= progress ? progress : v + Math.max(0.5, (progress - v) * 0.1))); raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [progress])
  useEffect(() => {
    if (shown >= 100) { const t = setTimeout(() => useStore.getState().set({ phase: 'gate' }), 350); return () => clearTimeout(t) }
  }, [shown])
  // a spiral that draws itself as the record is pressed
  const turns = 5, pts: string[] = []
  for (let i = 0; i <= 400; i++) {
    const a = (i / 400) * turns * Math.PI * 2, r = 22 + (i / 400) * 70
    pts.push(`${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`)
  }
  const L = 1800
  return (
    <div className="loader" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(shown)} aria-label="Chargement">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <polyline points={pts.join(' ')} pathLength={L} style={{ strokeDasharray: L, strokeDashoffset: L * (1 - shown / 100) }} />
        <circle cx="100" cy="100" r="14" />
      </svg>
      <div className="loader-meta">
        <span>{label}</span>
        <span className="num">{String(Math.round(shown)).padStart(3, '0')}</span>
      </div>
    </div>
  )
}

function Gate({ onEnter }: { onEnter: (s: boolean) => void }) {
  return (
    <div className="gate">
      <h1 className="gate-mark kinetic"><Wordmark /></h1>
      <p className="gate-line">{FULL_NAME} · {TAGLINE} {CITY}.</p>
      <div className="gate-actions">
        <button type="button" className="btn" onClick={() => onEnter(true)}>Entrer avec le son</button>
        <button type="button" className="btn ghost" onClick={() => onEnter(false)}>Sans le son</button>
      </div>
      <p className="gate-note">Casque conseillé.</p>
    </div>
  )
}

const fmt = (n: number, d = 2) => n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d })

function Readout() {
  const phase = useStore(s => s.phase)
  const face = useStore(s => s.face)
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    let raf = 0
    const loop = () => {
      const el = ref.current
      if (el) {
        if (phase === 'macro') el.textContent = `33⅓ tr/min · face ${face.toUpperCase()} · ${GROOVES} sillons · Ø 30 cm`
        else if (phase === 'diving' || phase === 'surfacing') el.textContent = `Grossissement ×${Math.round(live.zoom).toLocaleString('fr-FR')}`
        else if (phase === 'groove') el.textContent = `r ${fmt(live.radius / 2)} cm · sillon ${live.groove}/${GROOVES} · vitesse ${fmt(live.rate)}×`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [phase, face])
  return <p ref={ref} className="readout" aria-live="off" />
}

function NowPlaying() {
  const face = useStore(s => s.face)
  const sound = useStore(s => s.sound)
  const muted = useStore(s => s.muted)
  const set = useStore(s => s.set)
  const bars = useRef<(HTMLElement | null)[]>([])
  const time = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let raf = 0
    const loop = (t: number) => {
      bars.current.forEach((b, i) => { if (b) b.style.transform = `scaleY(${0.15 + Math.min(0.85, live.level * 3.2 * (0.6 + 0.4 * Math.abs(Math.sin(t / 150 + i * 1.7))))})` })
      if (time.current) { const s = Math.floor(engine.on ? engine.seconds() : 0); time.current.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="now">
      <span className="eq" aria-hidden="true">{[0, 1, 2, 3].map(i => <i key={i} ref={el => { bars.current[i] = el }} />)}</span>
      <span className="now-meta"><b>Face {face.toUpperCase()} · Ouverture</b><span><span ref={time}>00:00</span> · BO provisoire</span></span>
      {sound && (
        <button type="button" className="pill" onClick={() => { engine.setMuted(!muted); set({ muted: !muted }) }} aria-pressed={muted}>
          {muted ? 'Son coupé' : 'Son'}
        </button>
      )}
    </div>
  )
}

function FaceSwitch({ onFlip }: { onFlip: () => void }) {
  const face = useStore(s => s.face)
  const flipping = useStore(s => s.flipping)
  return (
    <div className="faces" role="group" aria-label="Face du disque" data-face={face}>
      <span className="faces-blob" />
      <button type="button" aria-pressed={face === 'a'} disabled={flipping} onClick={() => face !== 'a' && onFlip()}>A</button>
      <button type="button" aria-pressed={face === 'b'} disabled={flipping} onClick={() => face !== 'b' && onFlip()}>B</button>
    </div>
  )
}

function TrackCard() {
  const face = useStore(s => s.face)
  const phase = useStore(s => s.phase)
  const [idx, setIdx] = useState(-1)
  useEffect(() => {
    let raf = 0
    const loop = () => {
      const list = TRACKS[face]
      const i = phase === 'groove' ? list.findIndex(t => live.s >= t.at && live.s < t.at + TRACK_LEN) : -1
      setIdx(p => (p === i ? p : i))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [face, phase])
  const tr = idx >= 0 ? TRACKS[face][idx] : null
  return (
    <div className="track" aria-live="polite">
      {tr && (
        <div key={face + tr.id} className="track-in">
          <span className="track-id">{tr.id}</span>
          <h2 className="kinetic"><Split text={tr.title} /></h2>
          <p><Split text={tr.kind} delay={0.25} /></p>
          <span className="track-soon">Notes de pochette, vidéo et images : à venir</span>
        </div>
      )}
    </div>
  )
}

function Cursor() {
  const phase = useStore(s => s.phase)
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf = 0
    const mv = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; if (ring.current) ring.current.dataset.touch = e.pointerType === 'mouse' ? '0' : '1' }
    const loop = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18
      if (ring.current) {
        ring.current.style.transform = `translate(${x}px, ${y}px)`
        ring.current.style.setProperty('--s', String(1 + Math.min(1.5, Math.abs(live.rate - 1) * (live.scratching ? 0.5 : 0))))
      }
      raf = requestAnimationFrame(loop)
    }
    addEventListener('pointermove', mv)
    raf = requestAnimationFrame(loop)
    return () => { removeEventListener('pointermove', mv); cancelAnimationFrame(raf) }
  }, [])
  const label = phase === 'macro' ? 'Plonger' : phase === 'groove' ? 'Scratch' : ''
  return <div ref={ring} className="cursor" aria-hidden="true"><span>{label}</span></div>
}

// type and the full stop of the wordmark breathe with the bass
function useKinetic() {
  useEffect(() => {
    let raf = 0, spin = 0, last = performance.now()
    const root = document.documentElement
    const loop = (t: number) => {
      const dt = (t - last) / 1000; last = t
      spin += live.rate * dt * 200
      root.style.setProperty('--wdth', (100 + Math.min(1, live.bass * 1.6) * 28).toFixed(1))
      root.style.setProperty('--spin', `${spin % 360}deg`)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
}

interface Props { onEnter: (s: boolean) => void; onDive: () => void; onSurface: () => void; onFlip: () => void }

export default function Interface({ onEnter, onDive, onSurface, onFlip }: Props) {
  const phase = useStore(s => s.phase)
  const face = useStore(s => s.face)
  useKinetic()
  useEffect(() => { document.documentElement.dataset.face = face }, [face])
  const inside = phase === 'groove'
  return (
    <div className="ui" data-phase={phase}>
      <Cursor />
      {phase === 'loading' && <Loader />}
      {phase === 'gate' && <Gate onEnter={onEnter} />}
      {phase !== 'loading' && phase !== 'gate' && (
        <>
          <header className="bar">
            <a className="bar-mark" href="#" onClick={e => { e.preventDefault(); onSurface() }} aria-label="Retour à la vue du disque"><Wordmark /></a>
            <div className="bar-right">
              <NowPlaying />
              <FaceSwitch onFlip={onFlip} />
            </div>
          </header>

          <section className={`hero ${phase === 'macro' ? 'on' : ''}`} aria-hidden={phase !== 'macro'}>
            <h1 className="kinetic">
              <Split text="Au microscope," />
              <Split text="un morceau" delay={0.2} />
              <Split text="devient paysage." delay={0.4} className="accent" />
            </h1>
            <p className="hero-sub">{FULL_NAME}. {TAGLINE} Chaque projet est un morceau gravé dans ce disque.</p>
            <button type="button" className="btn dive" onClick={onDive}>Plonger dans le sillon</button>
          </section>

          <TrackCard />

          <footer className="foot">
            <Readout />
            <p className="hint">
              {phase === 'macro' && 'Défile ou clique pour plonger · glisse pour scratcher · F pour retourner le disque'}
              {inside && 'Défile pour avancer · glisse pour scratcher · F pour retourner · Échap pour remonter'}
            </p>
            {inside && <button type="button" className="pill" onClick={onSurface}>Remonter</button>}
          </footer>
        </>
      )}
    </div>
  )
}
