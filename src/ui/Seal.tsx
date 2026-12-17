// The seal of the hero: the KD monogram in the middle of a small protractor, whose ring of
// graduations and words turns slowly (the reference has a turning badge; this one is an
// instrument). Decoration: the words are said elsewhere on the page.
import { CITY, ROLE } from '@/content/brand'
import { KDMark } from './KDMark'

const R = 64
const C = 2 * Math.PI * R
// rounded: the server and the browser do not compute cos and sin to the same last digit
const at = (v: number) => Math.round(v * 100) / 100

export function Seal() {
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2
    const long = i % 6 === 0
    const r0 = 76
    const r1 = long ? 70 : 73
    return (
      <line
        key={i}
        x1={at(80 + Math.cos(a) * r0)}
        y1={at(80 + Math.sin(a) * r0)}
        x2={at(80 + Math.cos(a) * r1)}
        y2={at(80 + Math.sin(a) * r1)}
        className={long ? 'seal__major' : undefined}
      />
    )
  })
  return (
    <div className="seal" aria-hidden>
      <svg className="seal__ring" viewBox="0 0 160 160">
        <defs>
          <path id="seal-path" d={`M ${80 - R},80 a ${R},${R} 0 1,1 ${2 * R},0 a ${R},${R} 0 1,1 ${-2 * R},0`} />
        </defs>
        <circle cx="80" cy="80" r="77" />
        {ticks}
        <text>
          <textPath href="#seal-path" textLength={at(C - 6)} lengthAdjust="spacing">
            {`${ROLE} · ${CITY} · KD Design ·`.toUpperCase()}
          </textPath>
        </text>
      </svg>
      <span className="seal__mark">
        <KDMark size={40} />
      </span>
    </div>
  )
}
