'use client'
import { Component, useEffect, useRef, useState, useCallback, type ReactNode } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import World from './World'
import { labelTexture, etchTexture } from './textures'
import { live, useStore } from '@/state/store'
import { engine } from '@/audio/engine'
import Interface from '@/ui/Interface'
import Lite from '@/ui/Lite'

// Without WebGL (old phones, locked-down browsers) the site falls back to a light version.
function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}
class GLBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

export default function Experience() {
  const set = useStore(s => s.set)
  const phase = useStore(s => s.phase)
  const [tex, setTex] = useState<{ label: THREE.Texture; etch: THREE.Texture } | null>(null)
  const [wide, setWide] = useState(true)
  const [low, setLow] = useState(false)
  const reduce = useRef(false)
  const [gl, setGl] = useState<'unknown' | 'yes' | 'no'>('unknown')
  useEffect(() => { setGl(hasWebGL() ? 'yes' : 'no') }, [])

  // ---- loading: fonts, textures, the two loops, then the first frames of the scene
  useEffect(() => {
    reduce.current = matchMedia('(prefers-reduced-motion: reduce)').matches
    const ua = navigator.userAgent
    setLow(/Android|iPhone|iPad|Mobile/.test(ua) || (navigator.hardwareConcurrency || 8) <= 4)
    const fit = () => setWide(innerWidth / innerHeight > 1.05 && innerWidth > 820)
    fit()
    addEventListener('resize', fit)
    let dead = false
    ;(async () => {
      try { await Promise.race([document.fonts.ready, wait(3000)]) } catch { /* fallback fonts */ }
      if (dead) return
      set({ progress: 18, progressLabel: 'Gravure du sillon' }); await wait(40)
      const t = { label: labelTexture(), etch: etchTexture() }
      if (dead) return
      setTex(t)
      set({ progress: 42, progressLabel: 'Mixage, face B' }); await wait(40)
      try { engine.render('b') } catch { /* silent */ }
      set({ progress: 70, progressLabel: 'Mixage, face A' }); await wait(40)
      try { engine.render('a') } catch { /* silent */ }
      set({ progress: 88, progressLabel: 'Mise en lumière' }); await wait(500)
      if (dead) return
      set({ progress: 100, progressLabel: 'Prêt' })
    })()
    return () => { dead = true; removeEventListener('resize', fit) }
  }, [set])

  // ---- transitions
  const dive = useCallback(() => {
    const st = useStore.getState()
    if (st.phase !== 'macro') return
    set({ phase: 'diving' })
    // let the record stop on a full turn so the needle lands where the camera goes
    const target = Math.ceil(live.spin / (Math.PI * 2) + 0.35) * Math.PI * 2
    gsap.to(live, { spin: target, duration: reduce.current ? 0.01 : 2.2, ease: 'power3.out' })
    gsap.to(live, {
      dive: 1, duration: reduce.current ? 0.01 : 5.2, ease: 'none', delay: reduce.current ? 0 : 0.4,
      onComplete: () => set({ phase: 'groove' }),
    })
  }, [set])

  const surface = useCallback(() => {
    if (useStore.getState().phase !== 'groove') return
    set({ phase: 'surfacing' })
    gsap.to(live, { dive: 0, duration: reduce.current ? 0.01 : 3.6, ease: 'none', onComplete: () => { live.s = 0; set({ phase: 'macro' }) } })
  }, [set])

  const flip = useCallback(() => {
    const st = useStore.getState()
    if (st.flipping || st.phase === 'loading' || st.phase === 'gate') return
    const next = st.face === 'a' ? 'b' : 'a'
    set({ flipping: true })
    engine.face = next
    live.wipeFrom = st.face === 'a' ? 0 : 1
    live.wipeTo = next === 'a' ? 0 : 1
    live.wipe = 0
    gsap.to(live, {
      wipe: 1, duration: reduce.current ? 0.01 : 1.15, ease: 'power2.inOut',
      onUpdate() { if (this.progress() > 0.45 && useStore.getState().face !== next) set({ face: next }) },
      onComplete: () => { live.wipeFrom = live.wipeTo; live.wipe = 0; set({ flipping: false, face: next }) },
    })
  }, [set])

  const enter = useCallback(async (withSound: boolean) => {
    if (withSound) {
      try { await engine.start(); set({ sound: true }) } catch { set({ sound: false }) }
    }
    set({ phase: 'macro' })
    setTimeout(() => { live.playing = true }, reduce.current ? 0 : 600)
  }, [set])

  // ---- input: wheel / swipe to move, horizontal drag to scratch
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      const p = useStore.getState().phase
      if (p === 'macro' && e.deltaY > 4) dive()
      if (p === 'groove') live.vel = THREE.MathUtils.clamp(live.vel + e.deltaY * 0.0009, -1.2, 2.4)
    }
    let down = false, axis: 'x' | 'y' | null = null, lx = 0, ly = 0, lt = 0, sx = 0, sy = 0, lastMove = 0
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button,a,input')) return
      down = true; axis = null; sx = lx = e.clientX; sy = ly = e.clientY; lt = performance.now()
    }
    const onMove = (e: PointerEvent) => {
      live.pointer.x = (e.clientX / innerWidth) * 2 - 1
      live.pointer.y = (e.clientY / innerHeight) * 2 - 1
      if (!down) return
      const now = performance.now(), dt = Math.max(8, now - lt) / 1000
      const dx = e.clientX - lx, dy = e.clientY - ly
      if (!axis && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) {
        axis = Math.abs(e.clientX - sx) > Math.abs(e.clientY - sy) || e.pointerType === 'mouse' ? 'x' : 'y'
        if (axis === 'x') { live.scratching = true; live.scratch = live.rate; useStore.getState().set({}) }
      }
      if (axis === 'x') {
        const k = useStore.getState().phase === 'groove' ? 1 / 260 : 1 / 320
        live.scratch = live.scratch * 0.35 + (dx / dt) * k * 0.65
        lastMove = now
      } else if (axis === 'y') {
        const p = useStore.getState().phase
        if (p === 'macro' && sy - e.clientY > 40) dive()
        if (p === 'groove') live.vel = THREE.MathUtils.clamp(live.vel - dy * 0.012, -1.2, 2.4)
      }
      lx = e.clientX; ly = e.clientY; lt = now
    }
    const onUp = () => { down = false; axis = null; live.scratching = false }
    const still = setInterval(() => { if (live.scratching && performance.now() - lastMove > 70) live.scratch *= 0.6 }, 30)
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.('input,textarea')) return
      const p = useStore.getState().phase
      if (e.key === 'f' || e.key === 'F') flip()
      if (e.key === ' ' && p !== 'gate' && p !== 'loading') { e.preventDefault(); live.playing = !live.playing }
      if ((e.key === 'ArrowDown' || e.key === 'Enter') && p === 'macro') dive()
      if (e.key === 'Escape') surface()
      if (p === 'groove' && e.key === 'ArrowDown') live.vel = Math.min(2.4, live.vel + 0.6)
      if (p === 'groove' && e.key === 'ArrowUp') live.vel = Math.max(-1.2, live.vel - 0.6)
    }
    el.addEventListener('wheel', onWheel, { passive: true })
    el.addEventListener('pointerdown', onDown)
    addEventListener('pointermove', onMove)
    addEventListener('pointerup', onUp)
    addEventListener('pointercancel', onUp)
    addEventListener('keydown', onKey)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerup', onUp)
      removeEventListener('pointercancel', onUp)
      removeEventListener('keydown', onKey)
      clearInterval(still)
    }
  }, [dive, flip, surface])

  if (gl === 'no') return <Lite />
  return (
    <div ref={wrap} className="stage" data-phase={phase}>
      {tex && gl === 'yes' && (
        <GLBoundary onFail={() => setGl('no')}>
        <Canvas className="gl" dpr={low ? [1, 1.25] : [1, 1.75]} gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
          camera={{ fov: 35, position: [0, 80, 60], near: 0.1, far: 1000 }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.NoToneMapping }}>
          <World label={tex.label} etch={tex.etch} wide={wide} low={low} />
        </Canvas>
        </GLBoundary>
      )}
      <Interface onEnter={enter} onDive={dive} onSurface={surface} onFlip={flip} />
    </div>
  )
}
