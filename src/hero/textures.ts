// Every texture of the scene is drawn here, on canvases: nothing to download.
import * as THREE from 'three'
import { KD_VIEWBOX } from '@/content/kd'
import { LOGO_CM, path2d, pieces, S } from './geometry'
import type { PieceId } from './state'

function canvas(w: number, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  return { c, ctx }
}

function rand(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function monoFamily() {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim()
  return v || 'ui-monospace, monospace'
}

/* ------------------------------------------------------------------ paper */

/** Millimetre paper: a 10 cm tile, printed in sienna on an off-white sheet. */
export function gridTile(px = 1024) {
  const { c, ctx } = canvas(px)
  ctx.fillStyle = '#f7f7f4'
  ctx.fillRect(0, 0, px, px)
  // paper tone, very slightly uneven
  const r = rand(7)
  for (let i = 0; i < 900; i++) {
    const x = r() * px
    const y = r() * px
    const rad = 20 + r() * 90
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    const a = 0.018 * r()
    g.addColorStop(0, r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(112,104,92,${a})`)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  const mm = px / 100
  const ink = (a: number) => `rgba(200, 106, 60, ${a})`
  for (let i = 0; i < 100; i++) {
    const p = Math.round(i * mm) + 0.5
    const big = i % 10 === 0
    const mid = i % 5 === 0
    ctx.strokeStyle = ink(big ? 0.4 : mid ? 0.26 : 0.13)
    ctx.lineWidth = big ? 2 : mid ? 1.3 : 0.9
    ctx.beginPath()
    ctx.moveTo(p, 0)
    ctx.lineTo(p, px)
    ctx.moveTo(0, p)
    ctx.lineTo(px, p)
    ctx.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

/** A strip softbox for the studio, seen only in reflections: a soft bright band that
 *  crosses the panel on a slant, over a faint glow. */
export function scrimTile(px = 512) {
  const { c, ctx } = canvas(px)
  const img = ctx.createImageData(px, px)
  for (let y = 0; y < px; y++) {
    for (let x = 0; x < px; x++) {
      const u = x / (px - 1)
      const v = 1 - y / (px - 1)
      // distance to the slanted centre line, in v units
      const d = v - (0.1 + 0.8 * u)
      const band = Math.exp(-(d * d) / (2 * 0.06 * 0.06))
      const glow = 0.22 * Math.exp(-(d * d) / (2 * 0.24 * 0.24))
      // soft ends, so the panel never shows a hard edge in a reflection
      const ends = Math.min(1, u / 0.12, (1 - u) / 0.12, v / 0.08, (1 - v) / 0.08)
      const k = Math.max(0, Math.min(1, (band + glow) * Math.max(0, ends)))
      const o = (y * px + x) * 4
      img.data[o] = img.data[o + 1] = img.data[o + 2] = Math.round(255 * Math.pow(k, 1 / 2.2))
      img.data[o + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Paper fibres, for the bump map. */
export function fibreTile(px = 512) {
  const { c, ctx } = canvas(px)
  const img = ctx.createImageData(px, px)
  const r = rand(11)
  for (let i = 0; i < px * px; i++) {
    const v = 128 + (r() - 0.5) * 70
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  ctx.globalAlpha = 0.18
  for (let i = 0; i < 1400; i++) {
    ctx.strokeStyle = r() > 0.5 ? '#fff' : '#000'
    ctx.lineWidth = 0.6
    const x = r() * px
    const y = r() * px
    const a = r() * Math.PI
    const l = 4 + r() * 14
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 3, y + Math.sin(a) * l * 0.5 + r() * 3, x + Math.cos(a) * l, y + Math.sin(a) * l)
    ctx.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

/** side of the drawing that lies under the monogram, in cm */
export const SKETCH_CM = 40

/**
 * Pencil construction of the monogram, drawn on the paper under the pieces:
 * the outline, the arc, the angles, a dimension. You see it through the acrylic,
 * and in full once the pieces are moved.
 */
export function sketch(px = 2048) {
  const { c, ctx } = canvas(px)
  const cm = px / SKETCH_CM
  const u = cm * (LOGO_CM / KD_VIEWBOX) // px per SVG unit
  const ox = px / 2 - (KD_VIEWBOX / 2) * u
  const oy = px / 2 - (KD_VIEWBOX / 2) * u
  const graphite = (a: number) => `rgba(58, 58, 64, ${a})`
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // the traced outline of both pieces
  ctx.save()
  ctx.translate(ox, oy)
  ctx.scale(u, u)
  ctx.lineWidth = 1.5 / u
  ctx.strokeStyle = graphite(0.55)
  ctx.stroke(path2d('K'))
  ctx.stroke(path2d('D'))
  ctx.restore()

  // the protractor arc and its radii, centred on the corner of the monogram
  const cx = ox
  const cy = oy + KD_VIEWBOX * u
  const R = KD_VIEWBOX * u
  ctx.strokeStyle = graphite(0.38)
  ctx.lineWidth = 1.1
  ctx.setLineDash([10, 9])
  ctx.beginPath()
  ctx.arc(cx, cy, R + 1.2 * cm, -Math.PI / 2 - 0.12, 0.1)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(cx, cy, R * 0.42, -Math.PI / 2, 0)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.lineTo(cx + Math.cos(-Math.PI / 4) * (R + 2.2 * cm), cy + Math.sin(-Math.PI / 4) * (R + 2.2 * cm))
  ctx.moveTo(cx - 1.4 * cm, cy)
  ctx.lineTo(cx + R + 2.4 * cm, cy)
  ctx.moveTo(cx, cy + 1.4 * cm)
  ctx.lineTo(cx, cy - R - 2.4 * cm)
  ctx.stroke()

  const mono = monoFamily()
  ctx.fillStyle = graphite(0.62)
  ctx.font = `500 ${Math.round(0.42 * cm)}px ${mono}`
  ctx.textBaseline = 'middle'
  // angles
  const lbl = (t: string, a: number, rr: number) => {
    ctx.fillText(t, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)
  }
  lbl('45°', -Math.PI / 4 - 0.05, R + 2.6 * cm)
  lbl('90°', -Math.PI / 2 + 0.06, R + 2.0 * cm)
  lbl('0°', -0.06, R + 2.7 * cm)
  // dimension under the monogram
  const y = cy + 1.6 * cm
  ctx.strokeStyle = graphite(0.5)
  ctx.lineWidth = 1.1
  ctx.beginPath()
  ctx.moveTo(cx, y)
  ctx.lineTo(cx + R, y)
  for (const [x, d] of [
    [cx, 1],
    [cx + R, -1],
  ] as const) {
    ctx.moveTo(x, y - 0.35 * cm)
    ctx.lineTo(x, y + 0.35 * cm)
    ctx.moveTo(x, y)
    ctx.lineTo(x + d * 0.4 * cm, y - 0.18 * cm)
    ctx.moveTo(x, y)
    ctx.lineTo(x + d * 0.4 * cm, y + 0.18 * cm)
  }
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.fillStyle = graphite(0.65)
  ctx.fillText(`${LOGO_CM} cm`, cx + R / 2, y + 0.62 * cm)
  // a note in the corner, like on a working sheet
  ctx.textAlign = 'left'
  ctx.font = `500 ${Math.round(0.36 * cm)}px ${mono}`
  ctx.fillStyle = graphite(0.5)
  ctx.fillText('KD — monogramme, étude n° 3', cx + 0.1 * cm, cy + 3.0 * cm)
  ctx.fillText('équerre + rapporteur, acrylique 3 mm', cx + 0.1 * cm, cy + 3.6 * cm)
  // registration cross
  const rx = cx + R + 1.8 * cm
  const ry = cy + 2.8 * cm
  ctx.strokeStyle = graphite(0.5)
  ctx.beginPath()
  ctx.arc(rx, ry, 0.32 * cm, 0, Math.PI * 2)
  ctx.moveTo(rx - 0.55 * cm, ry)
  ctx.lineTo(rx + 0.55 * cm, ry)
  ctx.moveTo(rx, ry - 0.55 * cm)
  ctx.lineTo(rx, ry + 0.55 * cm)
  ctx.stroke()

  // graphite is never perfectly even
  ctx.globalCompositeOperation = 'destination-out'
  const r = rand(3)
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.5})`
    ctx.fillRect(r() * px, r() * px, 1 + r() * 2, 1 + r() * 2)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/* ---------------------------------------------------------------- shadows */

/** three passes of a box blur on the alpha channel approximate a gaussian */
function blurAlpha(img: ImageData, radius: number) {
  const { width: w, height: h, data } = img
  let a = new Float32Array(w * h)
  let b = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) a[i] = data[i * 4 + 3]
  const r = Math.max(1, Math.round(radius))
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) {
      let acc = 0
      for (let x = -r; x <= r; x++) acc += a[y * w + Math.min(w - 1, Math.max(0, x))]
      for (let x = 0; x < w; x++) {
        b[y * w + x] = acc / (2 * r + 1)
        acc += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]
      }
    }
    for (let x = 0; x < w; x++) {
      let acc = 0
      for (let y = -r; y <= r; y++) acc += b[Math.min(h - 1, Math.max(0, y)) * w + x]
      for (let y = 0; y < h; y++) {
        a[y * w + x] = acc / (2 * r + 1)
        acc += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]
      }
    }
  }
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = 255
    data[i * 4 + 3] = a[i]
  }
  return img
}

/** side of a shadow texture, in cm: the piece plus a margin for the blur */
export const SHADOW_CM = 22

/** Soft shadow of a piece, centred on the piece centre. */
export function shadowOf(id: PieceId, blurCm: number, px = 512) {
  const p = pieces()[id]
  const { c, ctx } = canvas(px)
  const k = px / SHADOW_CM // px per cm
  ctx.translate(px / 2, px / 2)
  ctx.scale(k * S, k * S)
  ctx.translate(-p.center.x, -p.center.y)
  ctx.fillStyle = '#000'
  ctx.fill(path2d(id))
  const img = blurAlpha(ctx.getImageData(0, 0, px, px), blurCm * k)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  return t
}

/** Soft shadow of the pencil (a long rounded bar), in a 20 x 4 cm frame. */
export function pencilShadow(blurCm: number, px = 512) {
  const W = 20
  const H = 4
  const k = px / W
  const { c, ctx } = canvas(px, Math.round(H * k))
  ctx.fillStyle = '#000'
  const len = 17.6 * k
  const th = 0.62 * k
  const x0 = (px - len) / 2
  const y0 = (H * k - th) / 2
  // flat end on the left, sharpened tip on the right (like the model)
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.lineTo(x0 + len - 2.2 * k, y0)
  ctx.lineTo(x0 + len, y0 + th / 2)
  ctx.lineTo(x0 + len - 2.2 * k, y0 + th)
  ctx.lineTo(x0, y0 + th)
  ctx.closePath()
  ctx.fill()
  const img = blurAlpha(ctx.getImageData(0, 0, c.width, c.height), blurCm * k)
  ctx.putImageData(img, 0, 0)
  return new THREE.CanvasTexture(c)
}

/* ------------------------------------------------------------ printed ink */

/**
 * Graduations and imprint printed on the top face of a piece, in the SVG frame
 * of the monogram (so the texture lines up with the cut shapes).
 */
export function printOf(id: PieceId, px = 2048) {
  const { c, ctx } = canvas(px)
  const u = px / KD_VIEWBOX
  const mm = 10 / (S * 100) // SVG units per mm
  const mono = monoFamily()
  ctx.scale(u, u)
  ctx.save()
  ctx.clip(path2d(id))
  if (id === 'K') {
    // millimetre scale along the left edge of the set square, white ink
    ctx.fillStyle = 'rgba(255,255,255,0.92)'
    for (let i = 4; i <= 158; i++) {
      const y = KD_VIEWBOX - i * mm
      const len = i % 10 === 0 ? 92 : i % 5 === 0 ? 62 : 38
      ctx.fillRect(0, y - 3.2, len, 6.4)
    }
    ctx.font = `600 50px ${mono}`
    ctx.textBaseline = 'middle'
    for (let n = 1; n <= 15; n++) ctx.fillText(String(n), 112, KD_VIEWBOX - n * 10 * mm + 2)
    ctx.save()
    ctx.translate(250, 1250)
    ctx.rotate(-Math.PI / 2)
    ctx.font = `600 40px ${mono}`
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    ctx.fillText('KD DESIGN  ·  CONAKRY', 0, 0)
    ctx.restore()
  } else {
    // millimetre scale along the base of the protractor, black ink
    ctx.fillStyle = 'rgba(20,20,22,0.88)'
    const x0 = 640
    for (let i = 0; i * mm + x0 < 1980; i++) {
      const x = x0 + i * mm
      const len = i % 10 === 0 ? 92 : i % 5 === 0 ? 62 : 38
      ctx.fillRect(x - 3.2, KD_VIEWBOX - len, 6.4, len)
    }
    ctx.font = `600 50px ${mono}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    for (let n = 0; n * 10 * mm + x0 < 1960; n++) ctx.fillText(String(n), x0 + n * 10 * mm, KD_VIEWBOX - 112)
    ctx.textAlign = 'left'
    ctx.font = `600 38px ${mono}`
    ctx.fillStyle = 'rgba(20,20,22,0.75)'
    ctx.fillText('KARFALLA DIABY', 1130, 1720)
  }
  ctx.restore()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/* ----------------------------------------------------------------- pencil */

/**
 * Lacquer of the pencil body, with a foil imprint on one face.
 * CylinderGeometry maps u around the body (one band of the canvas per face)
 * and v along its length (canvas top = top of the cylinder).
 */
export function pencilBody(face: number, len = 2048) {
  const B = 96
  const { c, ctx } = canvas(B * 6, len)
  ctx.fillStyle = '#131315'
  ctx.fillRect(0, 0, B * 6, len)
  const r = rand(5)
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.014 * r()})`
    ctx.fillRect(r() * B * 6, r() * len, 1, 30 + r() * 160)
  }
  // a hairline where two faces meet
  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  for (let k = 1; k < 6; k++) ctx.fillRect(k * B - 1, 0, 2, len)
  const mono = monoFamily()
  ctx.save()
  ctx.translate(face * B + B / 2, len)
  ctx.rotate(-Math.PI / 2)
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#e6d3a1'
  ctx.font = `600 42px ${mono}`
  ctx.fillText('KARFALLA DIABY', len * 0.2, 0)
  ctx.fillStyle = 'rgba(230,211,161,0.78)'
  ctx.font = `500 32px ${mono}`
  ctx.fillText('KD DESIGN  ·  HB', len * 0.56, 0)
  ctx.restore()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Wood of the sharpened cone. */
export function woodTile(px = 512) {
  const { c, ctx } = canvas(px)
  ctx.fillStyle = '#d9b48a'
  ctx.fillRect(0, 0, px, px)
  const r = rand(9)
  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = `rgba(${140 + r() * 30},${90 + r() * 20},${50 + r() * 15},${0.12 + r() * 0.2})`
    ctx.lineWidth = 1 + r() * 3
    const x = r() * px
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.bezierCurveTo(x + r() * 16 - 8, px / 3, x + r() * 16 - 8, (2 * px) / 3, x + r() * 10 - 5, px)
    ctx.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
