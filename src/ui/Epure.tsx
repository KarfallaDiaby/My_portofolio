import { KD_PRO, KD_SET, KD_VIEWBOX } from '@/content/kd'

// The construction drawing of the monogram, in SVG (logo units, y down).
// Used by the intro (drawn line by line) and when the browser has no WebGL.
const V = KD_VIEWBOX
const C = { x: 0, y: V }
const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180
  return { x: C.x + r * Math.cos(a), y: C.y - r * Math.sin(a) }
}
const arc = (r: number, a0: number, a1: number) => {
  const p = pt(r, a0)
  const q = pt(r, a1)
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0
  const sweep = a1 < a0 ? 1 : 0
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}A${r} ${r} 0 ${large} ${sweep} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`
}
const ticks = Array.from({ length: 19 }, (_, i) => {
  const a = i * 5
  const p = pt(V + 44, a)
  const q = pt(V + (a % 10 === 0 ? 150 : 95), a)
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`
}).join('')
// the cut between the two pieces, extended a little
const cut = (() => {
  const a = { x: 319.42, y: 2014 }
  const b = { x: 1629.94, y: 703.48 }
  const k = 1 / Math.SQRT2
  return `M${a.x - 240 * k} ${a.y + 240 * k}L${b.x + 300 * k} ${b.y - 300 * k}`
})()
const diag = (() => {
  const q = pt(V + 380, 45)
  return `M${C.x} ${C.y}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`
})()

export function Epure({ className = '' }: { className?: string }) {
  return (
    <svg className={`epure ${className}`} viewBox="-820 -640 3740 3420" aria-hidden focusable="false">
      <g className="epure__faint">
        <path pathLength={1} d={`M-760 ${V}H${V + 640}`} />
        <path pathLength={1} d={`M0 ${V + 600}V-600`} />
        <path className="dash" d={`M0 ${V}H${V}V0H0Z`} />
        <path className="dash" d={arc(V * 0.8, 90, 0)} />
        <path className="dash" d={arc(V, 0, -24)} />
        <path className="dash" d={arc(V, 90, 114)} />
      </g>
      <g className="epure__line">
        <path pathLength={1} d={arc(V, 90, 0)} />
        <path pathLength={1} d={ticks} />
        <path pathLength={1} d={`M0 ${V - 160}H160V${V}`} />
        <path className="dash" d={cut} />
        <path pathLength={1} d={`M0 ${V + 300}H${V}M0 ${V + 240}V${V + 360}M${V} ${V + 240}V${V + 360}`} />
      </g>
      <g className="epure__blue">
        <path pathLength={1} d={diag} />
        <path pathLength={1} d={arc(400, 0, 45)} />
      </g>
      <g className="epure__mark">
        <path className="epure__k" pathLength={1} d={KD_SET} />
        <path className="epure__d" pathLength={1} d={KD_PRO} />
      </g>
      <g className="epure__text">
        <text x={-40} y={-90} textAnchor="end">90°</text>
        <text x={pt(V + 210, 45).x} y={pt(V + 210, 45).y}>45°</text>
        <text x={V + 200} y={V + 30}>0°</text>
        <text x={V / 2} y={V + 400} textAnchor="middle">16 cm</text>
      </g>
    </svg>
  )
}
