'use client'
// The ruler on the right edge: how far down the page we are. No words.
import { useEffect, useRef } from 'react'
import { onTick, scroll } from '@/lib/scroll'

export function Hud() {
  const ruler = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLSpanElement>(null)

  useEffect(
    () =>
      onTick(() => {
        const max = document.documentElement.scrollHeight - scroll.vh
        const p = max > 0 ? Math.min(1, Math.max(0, scroll.y / max)) : 0
        if (marker.current && ruler.current) {
          const travel = ruler.current.clientHeight - marker.current.offsetHeight
          marker.current.style.transform = `translate3d(0, ${(p * travel).toFixed(1)}px, 0)`
        }
      }),
    [],
  )

  return (
    <div className="hud" aria-hidden>
      <div className="ruler" ref={ruler}>
        <span ref={marker} className="ruler__marker" />
      </div>
    </div>
  )
}
