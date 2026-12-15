// The construction drawing of the monogram, in lines of light: the arc of the protractor,
// its graduations, the 45° diagonal of the set square, the cut between the two pieces,
// a right angle and a dimension line. Each vertex knows when the pen reaches it (aProg).
import * as THREE from 'three'
import { CORNER, LOGO } from './cloud'
import { KD_VIEWBOX } from '@/content/kd'

type P = [number, number]
interface Stroke {
  pts: P[]
  /** 0 faint, 1 line, 2 blue */
  kind: number
  /** dash period in world units, or 0 for a solid line */
  dash: number
  from: number
  to: number
}

const C = CORNER
const R = LOGO
const rad = (d: number) => (d * Math.PI) / 180
const polar = (r: number, deg: number): P => [C.x + r * Math.cos(rad(deg)), C.y + r * Math.sin(rad(deg))]
const arc = (r: number, a0: number, a1: number, n = 96): P[] =>
  Array.from({ length: n + 1 }, (_, i) => polar(r, a0 + ((a1 - a0) * i) / n))
const svg = (x: number, y: number): P => [((x - KD_VIEWBOX / 2) / KD_VIEWBOX) * LOGO, -((y - KD_VIEWBOX / 2) / KD_VIEWBOX) * LOGO]

function strokes(): Stroke[] {
  const out: Stroke[] = [
    { pts: [[C.x - 6, C.y], [C.x + R + 5, C.y]], kind: 0, dash: 0, from: 0, to: 0.14 },
    { pts: [[C.x, C.y - 5], [C.x, C.y + R + 5]], kind: 0, dash: 0, from: 0.04, to: 0.18 },
    { pts: arc(R, 90, 0, 120), kind: 1, dash: 0, from: 0.14, to: 0.42 },
    { pts: arc(R, 0, -24, 24), kind: 0, dash: 0.55, from: 0.4, to: 0.48 },
    { pts: arc(R, 90, 114, 24), kind: 0, dash: 0.55, from: 0.42, to: 0.5 },
  ]
  // graduations every 5°, longer every 10°
  for (let a = 0; a <= 90; a += 5) {
    const t = 0.44 + (a / 90) * 0.2
    out.push({ pts: [polar(R + 0.35, a), polar(R + (a % 10 === 0 ? 1.25 : 0.75), a)], kind: 1, dash: 0, from: t, to: t + 0.012 })
  }
  // the diagonal of the set square, from the corner
  out.push({ pts: [[C.x, C.y], polar(R + 3, 45)], kind: 2, dash: 0, from: 0.56, to: 0.7 })
  // the cut between the K and the D, extended
  const a = svg(319.42, 2014)
  const b = svg(1629.94, 703.48)
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const l = Math.hypot(dx, dy)
  out.push({
    pts: [[a[0] - (dx / l) * 2, a[1] - (dy / l) * 2], [b[0] + (dx / l) * 2.5, b[1] + (dy / l) * 2.5]],
    kind: 1,
    dash: 0.4,
    from: 0.64,
    to: 0.76,
  })
  out.push({ pts: arc(R * 0.8, 90, 0, 80), kind: 0, dash: 0.45, from: 0.7, to: 0.84 })
  // right angle at the corner, and a small arc for the 45°
  out.push({ pts: [[C.x, C.y + 1.3], [C.x + 1.3, C.y + 1.3], [C.x + 1.3, C.y]], kind: 1, dash: 0, from: 0.8, to: 0.86 })
  out.push({ pts: arc(3.2, 0, 45, 24), kind: 2, dash: 0, from: 0.82, to: 0.88 })
  // dimension line under the monogram, with its end marks
  const y = C.y - 2.4
  out.push({ pts: [[C.x, y], [C.x + R, y]], kind: 1, dash: 0, from: 0.86, to: 0.95 })
  out.push({ pts: [[C.x, y - 0.6], [C.x, y + 0.6]], kind: 1, dash: 0, from: 0.86, to: 0.88 })
  out.push({ pts: [[C.x + R, y - 0.6], [C.x + R, y + 0.6]], kind: 1, dash: 0, from: 0.93, to: 0.95 })
  // the square that holds the monogram
  out.push({
    pts: [[C.x, C.y], [C.x + R, C.y], [C.x + R, C.y + R], [C.x, C.y + R], [C.x, C.y]],
    kind: 0,
    dash: 0.6,
    from: 0.9,
    to: 1,
  })
  return out
}

export function epureGeometry() {
  const pos: number[] = []
  const prog: number[] = []
  const kind: number[] = []
  const dash: number[] = []
  for (const s of strokes()) {
    const lens = [0]
    for (let i = 1; i < s.pts.length; i++)
      lens.push(lens[i - 1] + Math.hypot(s.pts[i][0] - s.pts[i - 1][0], s.pts[i][1] - s.pts[i - 1][1]))
    const total = lens[lens.length - 1] || 1
    for (let i = 1; i < s.pts.length; i++) {
      for (const j of [i - 1, i]) {
        pos.push(s.pts[j][0], s.pts[j][1], 0.02)
        prog.push(s.from + (s.to - s.from) * (lens[j] / total))
        kind.push(s.kind)
        dash.push(s.dash > 0 ? lens[j] / s.dash : -1)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aProg', new THREE.Float32BufferAttribute(prog, 1))
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1))
  g.setAttribute('aDash', new THREE.Float32BufferAttribute(dash, 1))
  return g
}
