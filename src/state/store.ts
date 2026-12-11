import { create } from 'zustand'
import type { Face } from '@/content/tracks'

export type Phase = 'loading' | 'gate' | 'macro' | 'diving' | 'groove' | 'surfacing'

interface Store {
  phase: Phase
  face: Face
  sound: boolean
  muted: boolean
  progress: number
  progressLabel: string
  flipping: boolean
  trackIndex: number
  set: (p: Partial<Store>) => void
}

export const useStore = create<Store>(set => ({
  phase: 'loading',
  face: 'b',
  sound: false,
  muted: false,
  progress: 0,
  progressLabel: 'Pressage',
  flipping: false,
  trackIndex: -1,
  set: p => set(p),
}))

// Values that change every frame live outside React.
export const live = {
  dive: 0,          // 0 = whole record, 1 = inside the groove
  spin: 0,          // record rotation (radians) while seen from above
  s: 0,             // distance travelled along the groove
  vel: 0,           // scroll impulse (units / s)
  scratch: 0,       // scratch rate while the hand holds the record
  scratching: false,
  rate: 0,          // playback rate fed to the audio (1 = normal)
  playing: false,
  level: 0,
  bass: 0,
  wipe: 0,          // 0..1 radius of the face-flip wipe
  wipeFrom: 1,      // 0 = face A, 1 = face B
  wipeTo: 1,
  radius: 0,
  groove: 0,
  zoom: 1,
  pointer: { x: 0, y: 0 },
}
