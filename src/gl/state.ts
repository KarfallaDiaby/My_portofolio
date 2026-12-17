// Shared, mutable state between the page (HTML) and the 3D stage.
// A plain object: read every frame, it never triggers a React render.

export const world = {
  /** where the world is in its story: 0 monogram, 1 dust, 2 column, 3 protractor, 4 monogram again */
  scene: 0,
  /** the same, eased by the stage (read by the parts that follow the world) */
  sceneE: 0,
  /** turn of the protractor while the interfaces go by (radians) */
  dial: 0,
  /** on the graduated column: index of the project in front, continuous (0 … n - 1) */
  work: 0,
  /** the same, eased and shaped to rest on each project */
  workE: 0,
  /** 1 when a project matches the category chosen in « Que cherchez-vous ? » */
  match: new Float32Array(16).fill(1),
  /** project pointed in the index (its ring lights up), or -1 */
  hot: -1,
  /** the invisible link the stage keeps over the plate in front */
  hotEl: null as HTMLElement | null,
  /** the orbit of the hero: the plate under the pointer, or -1 */
  orbitHot: -1,
  /** the portrait: how far it has developed on arrival (0 … 1) */
  develop: 0,
  /** what is behind the glass of the orbit: the portrait and the night, small, with mipmaps */
  backTex: null as import('three').Texture | null,
  /** development only: switch parts of the hero off, to measure what each costs */
  dev: { capture: true, prepass: true, orbit: true },
  /** pointer in [-1, 1], y up; `on` once it has moved over the page */
  pointer: { x: 0, y: 0, on: false },
  /** last press on the page: position in [-1, 1] and time (s) */
  pulse: { x: 0, y: 0, t: -100 },
  /** the intro has finished: the points may gather into the monogram */
  go: false,
  /** a case study covers the page: the stage stops rendering */
  paused: false,
  /** loading, for the intro counter */
  ready: false,
  onProgress: null as null | ((p: number) => void),
  onReady: null as null | (() => void),
}

// in development, the state can be read from the console
if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined') {
  ;(window as unknown as { __world: typeof world }).__world = world
}

export function progress(p: number) {
  world.onProgress?.(p)
  if (p >= 1 && !world.ready) {
    world.ready = true
    world.onReady?.()
  }
}
