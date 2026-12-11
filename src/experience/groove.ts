import { RIN, PITCH } from './shaders/vinyl'

// The needle's path: one turn of the spiral, starting near r = 22 on the left of the record.
export const TH0 = 2.2
export const G0 = Math.round((22 - RIN) / PITCH)
export const R0 = RIN + PITCH * (G0 + 0.5 - TH0 / (2 * Math.PI))
export const BASE_SPEED = 0.32 // scene units per second at normal speed

export const grooveRadius = (th: number) => RIN + PITCH * (G0 + 0.5 - th / (2 * Math.PI))
export const thetaAt = (s: number) => TH0 + s / R0

// slow part of the groove modulation, so the camera rides the wiggle (mirrors the shader)
export function sway(th: number, r: number) {
  const a = 0.06 + 0.05 * Math.sin(G0 * 0.37)
  const s = th * r
  return -PITCH * a * (0.6 * Math.sin(s * 38 + G0 * 1.7) + 0.4 * Math.sin(s * 17))
}
