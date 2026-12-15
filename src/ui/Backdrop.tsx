'use client'
// The world behind the page. WebGL when the browser has it (desktop or phone level),
// otherwise the construction drawing, still. The 3D code loads after the page is readable.
import dynamic from 'next/dynamic'
import { Component, useEffect, useState, type ReactNode } from 'react'
import { detectTier, reducedMotion, webglAllowed, type Tier } from '@/lib/env'
import { progress } from '@/gl/state'
import { Epure } from './Epure'

const Stage = dynamic(() => import('@/gl/Stage'), { ssr: false })

/** If the 3D fails (no GPU, a lost chunk on a bad network), show the drawing instead. */
class Fallback extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function Backdrop() {
  const [mode, setMode] = useState<'pending' | 'gl' | 'still'>('pending')
  const [tier, setTier] = useState<Tier>('low')
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const html = document.documentElement
    setReduced(reducedMotion())
    if (!webglAllowed()) {
      html.classList.add('no-gl')
      setMode('still')
      progress(1)
      return
    }
    const t = detectTier()
    html.dataset.tier = t
    setTier(t)
    setMode('gl')
  }, [])

  const fail = () => {
    document.documentElement.classList.add('no-gl')
    setMode('still')
    progress(1)
  }

  return (
    <div className="backdrop" aria-hidden>
      {mode === 'gl' && (
        <Fallback onError={fail}>
          <Stage tier={tier} reduced={reduced} />
        </Fallback>
      )}
      {mode === 'still' && <Epure className="backdrop__epure" />}
    </div>
  )
}
