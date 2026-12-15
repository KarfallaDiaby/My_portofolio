// The points of light. Each point has one place in each state of the world:
//   mono  the KD monogram, sampled from the two vector paths of the logo
//   dust  a slow vortex of graphite dust
//   col   the graduated column: ten circular protractors stacked like vertebrae on an
//         axis, a double helix running through them, stays that hold the projects,
//         motes rising around it, the millimetre paper underneath
//   arc   a protractor, graduated degree by degree
// Nothing is downloaded: everything comes from KD_SET and KD_PRO, and from geometry.
import { KD_PRO, KD_SET, KD_VIEWBOX } from '@/content/kd'

/** width of the monogram in world units */
export const LOGO = 16
const S = LOGO / KD_VIEWBOX
const HALF = KD_VIEWBOX / 2

/** corner of the monogram (the centre of its quarter protractor), in world units */
export const CORNER = { x: -LOGO / 2, y: -LOGO / 2 }
/** centre and radii of the big protractor */
export const ARC = { x: 0, y: -12, r: 28, r2: 21 }
export const DUST = { x: 0, y: -2, z: -16 }

/** The graduated column. Ring i (one per project) sits at height colY(i). */
export const COL = {
  /** vertical distance between two rings: less than a card, so the cards overlap a little */
  gap: 4.4,
  /** radius of a ring (a 360° protractor) */
  r: 4,
  /** distance from the axis to the centre of a project card */
  plate: 7.4,
  /** how far the column goes above the first ring and below the last */
  margin: 6,
}
export const colY = (i: number) => -i * COL.gap
/** angle of project i around the axis: one full turn for all the projects */
export const colAngle = (i: number, n: number) => Math.PI / 2 - (i / n) * Math.PI * 2
export const colTop = () => COL.margin
export const colBottom = (n: number) => colY(n - 1) - COL.margin

/** parts of the column, stored in kind.x */
export const PART = { axis: 0, circle: 1, tick: 2, major: 3, helix: 4, stay: 5, mote: 6, floor: 7 }

export interface Cloud {
  count: number
  mono: Float32Array
  dust: Float32Array
  col: Float32Array
  arc: Float32Array
  /** x: stagger, y: size, z: colour pick, w: twinkle phase */
  rand: Float32Array
  /** 0 the K (set square), 1 the D (protractor), 2 loose motes around them */
  group: Float32Array
  /**
   * x: column part (PART), y: arc part (0 band, 1 long tick, 2 tick, 3 base line),
   * z: ring index (or helix strand, or -1), w: angle on the ring in [0, 1)
   * (or position along the helix, or a phase)
   */
  kind: Float32Array
}

/** a small deterministic random generator, so the world is the same on every visit */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Raster {
  px: number
  inside: Int32Array
  edge: Int32Array
}

/** Fill one path on a canvas and list its pixels, and those on its outline. */
function raster(d: string, px: number): Raster {
  const c = document.createElement('canvas')
  c.width = c.height = px
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.scale(px / KD_VIEWBOX, px / KD_VIEWBOX)
  ctx.fillStyle = '#fff'
  ctx.fill(new Path2D(d))
  const a = ctx.getImageData(0, 0, px, px).data
  const inside: number[] = []
  const edge: number[] = []
  const on = (i: number) => a[i * 4 + 3] > 127
  for (let y = 1; y < px - 1; y++) {
    for (let x = 1; x < px - 1; x++) {
      const i = y * px + x
      if (!on(i)) continue
      inside.push(i)
      if (!on(i - 1) || !on(i + 1) || !on(i - px) || !on(i + px)) edge.push(i)
    }
  }
  return { px, inside: Int32Array.from(inside), edge: Int32Array.from(edge) }
}

function gauss(r: () => number) {
  // Box-Muller, one value
  const u = Math.max(1e-6, r())
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r())
}

/** count points; rings: number of projects on the column */
export function makeCloud(count: number, rings: number): Cloud {
  const r = rng(2014)
  const K = raster(KD_SET, 512)
  const D = raster(KD_PRO, 512)

  const mono = new Float32Array(count * 3)
  const dust = new Float32Array(count * 3)
  const col = new Float32Array(count * 3)
  const arc = new Float32Array(count * 3)
  const rand = new Float32Array(count * 4)
  const group = new Float32Array(count)
  const kind = new Float32Array(count * 4)

  // share of each piece follows its area, so both have the same density
  const motes = 0.07
  const kShare = ((1 - motes) * K.inside.length) / (K.inside.length + D.inside.length)
  const top = colTop()
  const bottom = colBottom(rings)

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const i4 = i * 4
    rand[i4] = r()
    rand[i4 + 1] = r()
    rand[i4 + 2] = r()
    rand[i4 + 3] = r()

    /* ---------------------------------------------------------- monogram */
    const pick = r()
    const g = pick < kShare ? 0 : pick < 1 - motes ? 1 : 2
    group[i] = g
    if (g < 2) {
      const src = g === 0 ? K : D
      // a third of the points trace the outline, the rest fill the piece
      const list = r() < 0.32 ? src.edge : src.inside
      const p = list[Math.floor(r() * list.length)]
      const sx = ((p % src.px) + r()) * (KD_VIEWBOX / src.px)
      const sy = (Math.floor(p / src.px) + r()) * (KD_VIEWBOX / src.px)
      mono[i3] = (sx - HALF) * S
      mono[i3 + 1] = -(sy - HALF) * S
      mono[i3 + 2] = (r() - 0.5) * 0.45
    } else {
      // motes: a loose halo, denser along the arc of the protractor
      const a = (r() * 0.7 - 0.1) * Math.PI
      const rad = LOGO * (0.55 + r() * 0.75)
      mono[i3] = CORNER.x + Math.cos(a) * rad + gauss(r) * 1.4
      mono[i3 + 1] = CORNER.y + Math.sin(a) * rad + gauss(r) * 1.4
      mono[i3 + 2] = gauss(r) * 3
    }

    /* -------------------------------------------------------------- dust */
    {
      const rad = 3 + 42 * Math.pow(r(), 0.75)
      const armIndex = Math.floor(r() * 3)
      const th = (armIndex * Math.PI * 2) / 3 + rad * 0.17 + gauss(r) * (0.28 + rad * 0.006)
      const y = gauss(r) * (0.5 + rad * 0.045)
      // tilt the disc towards the camera
      const tilt = -0.42
      const x = Math.cos(th) * rad
      const z = Math.sin(th) * rad
      dust[i3] = DUST.x + x
      dust[i3 + 1] = DUST.y + y * Math.cos(tilt) - z * Math.sin(tilt)
      dust[i3 + 2] = DUST.z + y * Math.sin(tilt) + z * Math.cos(tilt)
    }

    /* ------------------------------------------------------------ column */
    {
      const u = r()
      let part = PART.axis
      let ring = -1
      let w = 0
      let x = 0
      let y = 0
      let z = 0
      if (u < 0.06) {
        // the axis, like the needle of a compass
        x = gauss(r) * 0.035
        z = gauss(r) * 0.035
        y = bottom + r() * (top - bottom)
      } else if (u < 0.5) {
        // a ring: a 360° protractor
        ring = Math.floor(r() * rings)
        const v = r()
        let a = r() * Math.PI * 2
        let rad = COL.r
        if (v < 0.4) {
          part = PART.circle
          rad = COL.r + gauss(r) * 0.025
        } else if (v < 0.54) {
          part = PART.circle
          rad = COL.r * 0.78 + gauss(r) * 0.02
        } else {
          // graduations every 5°, longer every 30°
          const t = Math.floor(r() * 72)
          a = (t * Math.PI * 2) / 72
          const major = t % 6 === 0
          part = major ? PART.major : PART.tick
          rad = COL.r - 0.08 - r() * (major ? 1.15 : 0.5)
        }
        w = a / (Math.PI * 2)
        x = Math.cos(a) * rad
        z = Math.sin(a) * rad
        y = colY(ring) + gauss(r) * 0.02
      } else if (u < 0.68) {
        // the double helix: its place along the column is computed in the shader
        part = PART.helix
        ring = r() < 0.5 ? 0 : 1
        w = r()
        x = gauss(r) * 0.06
        z = gauss(r) * 0.06
        y = (r() - 0.5) * 0.25
      } else if (u < 0.74) {
        // two stays hold each plate to the axis
        part = PART.stay
        ring = Math.floor(r() * rings)
        const th = colAngle(ring, rings)
        const up = r() < 0.5 ? 1 : -1
        const t = r()
        w = t
        const ax = 0
        const ay = colY(ring) + up * 1.6
        const px = Math.cos(th) * (COL.plate - 0.4)
        const py = colY(ring) + up * 1.2
        const pz = Math.sin(th) * (COL.plate - 0.4)
        x = ax + (px - ax) * t
        y = ay + (py - ay) * t
        z = pz * t
      } else if (u < 0.9) {
        // motes rising around the column; their height moves in the shader
        part = PART.mote
        const a = r() * Math.PI * 2
        const rad = 5.5 + 16 * Math.pow(r(), 0.8)
        x = Math.cos(a) * rad
        z = Math.sin(a) * rad
        y = bottom + r() * (top - bottom)
        w = r()
      } else {
        // the sheet of millimetre paper the column stands on
        part = PART.floor
        const major = r() < 0.34
        const n = major ? Math.floor(r() * 9) * 5 - 20 : Math.floor(r() * 41) - 20
        const along = (r() * 2 - 1) * 40
        const line = n * 2 + gauss(r) * 0.015
        if (r() < 0.5) {
          x = line
          z = along
        } else {
          x = along
          z = line
        }
        y = bottom - 2 + gauss(r) * 0.02
        w = major || n % 5 === 0 ? 1 : 0
      }
      col[i3] = x
      col[i3 + 1] = y
      col[i3 + 2] = z
      kind[i4] = part
      kind[i4 + 2] = ring
      kind[i4 + 3] = w
    }

    /* --------------------------------------------------------------- arc */
    {
      const u = r()
      let x = 0
      let y = 0
      let part = 0
      if (u < 0.27) {
        // outer band
        const a = r() * Math.PI
        const rad = ARC.r + gauss(r) * 0.07
        x = Math.cos(a) * rad
        y = Math.sin(a) * rad
      } else if (u < 0.37) {
        // inner arc
        const a = r() * Math.PI
        const rad = ARC.r2 + gauss(r) * 0.05
        x = Math.cos(a) * rad
        y = Math.sin(a) * rad
      } else if (u < 0.88) {
        // graduations, one per degree, longer every 5 and 10
        const deg = Math.floor(r() * 181)
        const long = deg % 10 === 0
        const len = long ? 2.8 : deg % 5 === 0 ? 1.8 : 0.95
        const a = (deg * Math.PI) / 180
        const rad = ARC.r - 0.15 - r() * len
        x = Math.cos(a) * rad
        y = Math.sin(a) * rad
        part = long ? 1 : 2
      } else if (u < 0.97) {
        // the base line
        x = (r() * 2 - 1) * (ARC.r + 1.5)
        y = gauss(r) * 0.03
        part = 3
      } else {
        // the small half circle at the centre
        const a = r() * Math.PI
        x = Math.cos(a) * 1.6
        y = Math.sin(a) * 1.6
        part = 1
      }
      arc[i3] = ARC.x + x
      arc[i3 + 1] = ARC.y + y
      arc[i3 + 2] = gauss(r) * 0.12
      kind[i4 + 1] = part
    }
  }
  return { count, mono, dust, col, arc, rand, group, kind }
}
