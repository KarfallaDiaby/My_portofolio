import * as THREE from 'three'

/** A copy of the image, at most `max` px on its long side: enough for the screen, light for the GPU. */
export function textureOf(img: HTMLImageElement, max = 1024) {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.naturalWidth * k))
  c.height = Math.max(1, Math.round(img.naturalHeight * k))
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** A line of technical text (Geist Mono, capitals) on a transparent texture. */
export function labelOf(text: string, color = 'rgba(239, 237, 232, 0.82)') {
  const fam = getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim() || 'ui-monospace, monospace'
  const size = 44
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  const font = `500 ${size}px ${fam}`
  ctx.font = font
  const spaced = text.toUpperCase().split('').join(' ')
  const w = Math.ceil(ctx.measureText(spaced).width) + 8
  c.width = w
  c.height = Math.round(size * 1.5)
  ctx.font = font
  ctx.fillStyle = color
  ctx.textBaseline = 'middle'
  ctx.fillText(spaced, 4, c.height / 2)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return { texture: t, aspect: c.width / c.height }
}
