// The portrait at the start of the world. The photo (public/portrait/, made by
// scripts/portrait.py) is shown as a plane, and every point of light takes a place on it,
// with its colour. As the page scrolls, the photo tears apart and the points it lets go
// fly off into the dust; scrolling back, they come back and the face forms again.

/** size of the photo in world units (height) and its proportion (width / height) */
export const PORTRAIT = { h: 22, aspect: 0.9887, x: 0, y: 0 }
export const PORTRAIT_W = PORTRAIT.h * PORTRAIT.aspect
/** centre of the face on the photo (uv, y up): it is the last thing to go */
export const FACE_UV: [number, number] = [0.622, 0.66]
/**
 * The head on the photo (uv, y up): the centre of the orbit of the projects, and its height
 * (from the top of the hair to the chin), which sets the size of the orbit.
 */
export const HEAD = { u: 0.515, v: 0.7, h: 0.454 }
/** the photo is black and white: its points take the KD colours (blue in the dark, paper in the light) */
export const MONO = true

/** the head in world units */
export const headWorld = () => ({
  x: PORTRAIT.x + (HEAD.u - 0.5) * PORTRAIT_W,
  y: PORTRAIT.y + (HEAD.v - 0.5) * PORTRAIT.h,
  size: HEAD.h * PORTRAIT.h,
})

/** a small deterministic random generator, so the portrait is the same on every visit */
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

const toLinear = (c: number) => Math.pow(c / 255, 2.2)
const sstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// KD blue (#5271ff) and paper (#efede8), in linear light
const BLUE_L = [0.0844, 0.165, 1.0]
const PAPER_L = [0.863, 0.846, 0.807]

/**
 * Give every point a place on the photo and its colour.
 * The places are drawn at random, more where the photo is bright and on the face, so the
 * portrait in points reads even with few of them (a random order also keeps it whole when
 * the quality ladder draws only the first points).
 */
export function samplePortrait(img: HTMLImageElement, count: number, pos: Float32Array, col: Float32Array) {
  const W = 200
  const H = Math.round(W / PORTRAIT.aspect)
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const g = cv.getContext('2d', { willReadFrequently: true })
  if (!g) return false
  g.drawImage(img, 0, 0, W, H)
  const d = g.getImageData(0, 0, W, H).data

  const cdf = new Float64Array(W * H)
  let sum = 0
  for (let i = 0; i < W * H; i++) {
    const a = d[i * 4 + 3] / 255
    let w = 0
    if (a > 0.35) {
      const lum = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255
      const u = (i % W) / W - FACE_UV[0]
      const v = 1 - Math.floor(i / W) / H - FACE_UV[1]
      const head = Math.exp(-(u * u + v * v * 0.6) / 0.03)
      w = a * (0.45 + 0.55 * lum) * (1 + 1.4 * head)
    }
    sum += w
    cdf[i] = sum
  }
  if (sum <= 0) return false

  const r = rng(1983)
  for (let k = 0; k < count; k++) {
    const target = r() * sum
    let lo = 0
    let hi = W * H - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (cdf[mid] < target) lo = mid + 1
      else hi = mid
    }
    const x = (lo % W) + r()
    const y = Math.floor(lo / W) + r()
    const lum = (0.2126 * d[lo * 4] + 0.7152 * d[lo * 4 + 1] + 0.0722 * d[lo * 4 + 2]) / 255
    pos[k * 3] = PORTRAIT.x + (x / W - 0.5) * PORTRAIT_W
    pos[k * 3 + 1] = PORTRAIT.y + (0.5 - y / H) * PORTRAIT.h
    // a shallow relief: the light parts a little closer, so the points have depth when the camera turns
    pos[k * 3 + 2] = (lum - 0.4) * 0.9 + (r() - 0.5) * 0.25
    if (MONO) {
      // a black and white photo gives KD light: blue in the shadows, paper in the light
      const t = sstep(0.08, 0.8, lum)
      const k2 = 0.3 + 1.25 * lum
      for (let c = 0; c < 3; c++) col[k * 3 + c] = (BLUE_L[c] * 0.9 * (1 - t) + PAPER_L[c] * t) * k2 + 0.01
    } else {
      // the colour of the photo, brighter: the points are light added to the night
      col[k * 3] = toLinear(d[lo * 4]) * 1.7 + 0.015
      col[k * 3 + 1] = toLinear(d[lo * 4 + 1]) * 1.7 + 0.015
      col[k * 3 + 2] = toLinear(d[lo * 4 + 2]) * 1.7 + 0.02
    }
  }
  return true
}
