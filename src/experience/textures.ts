import * as THREE from 'three'
import { WORDMARK, CITY } from '@/content/brand'

const fam = (v: string, fb: string) => {
  const f = getComputedStyle(document.documentElement).getPropertyValue(v).trim()
  return f ? `${f}, ${fb}` : fb
}

// Paper label: neutral white with black type. The shader tints it gold on face B.
export function labelTexture(size = 2048) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const R = size / 2
  g.translate(R, R)
  g.fillStyle = '#F3EFE8'
  g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill()
  g.strokeStyle = 'rgba(10,10,10,.22)'
  g.lineWidth = size / 400
  for (const k of [0.94, 0.9]) { g.beginPath(); g.arc(0, 0, R * k, 0, Math.PI * 2); g.stroke() }

  g.fillStyle = '#0B0B0C'
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  const display = fam('--f-display', 'sans-serif')
  const mono = fam('--f-mono', 'monospace')
  ;(g as unknown as { fontStretch: string }).fontStretch = 'expanded'
  g.font = `800 ${size * 0.2}px ${display}`
  const w = g.measureText(WORDMARK).width
  g.fillText(WORDMARK, -size * 0.03, size * 0.07)
  // the full stop is a tiny record
  const dx = -size * 0.03 + w / 2 + size * 0.06, dy = size * 0.055
  g.beginPath(); g.arc(dx, dy, size * 0.03, 0, Math.PI * 2); g.fill()
  g.fillStyle = '#F3EFE8'
  g.beginPath(); g.arc(dx, dy, size * 0.011, 0, Math.PI * 2); g.fill()
  g.fillStyle = '#0B0B0C'
  g.beginPath(); g.arc(dx, dy, size * 0.003, 0, Math.PI * 2); g.fill()

  ;(g as unknown as { fontStretch: string }).fontStretch = 'normal'
  g.font = `500 ${size * 0.028}px ${mono}`
  g.fillText(`33⅓ TR/MIN · ${CITY.toUpperCase()} · MMXXVI`, 0, size * 0.25)
  g.fillText('STÉRÉO', 0, -size * 0.25)

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// Text scratched by hand in the dead wax, like a pressing plant's matrix number.
export function etchTexture() {
  const c = document.createElement('canvas')
  c.width = 4096
  c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = '#fff'
  g.textBaseline = 'middle'
  g.font = `500 64px ${fam('--f-mono', 'monospace')}`
  const line = `${WORDMARK.toUpperCase()}–B1  ✶  ${CITY.toUpperCase()} MMXXVI  ✶  PRESSÉ À LA MAIN  ✶  `
  let x = 20
  while (x < c.width) { g.fillText(line, x, 128); x += g.measureText(line).width }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}
