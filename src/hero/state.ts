// Shared, mutable state between the page (HTML) and the 3D scene.
// Plain object: read every frame, never triggers a React render.

export type PieceId = 'K' | 'D'

export const hero = {
  /** 0 at the top of the hero, 1 when its pinned part has been scrolled through */
  progress: 0,
  /** pointer in [-1, 1], y up */
  pointer: { x: 0, y: 0 },
  hovered: null as PieceId | null,
  dragging: null as PieceId | null,
  dragged: false,
  /** HTML labels the scene moves next to each instrument */
  callouts: { K: null, D: null } as Record<PieceId, HTMLElement | null>,
  onReady: null as null | (() => void),
  onFirstDrag: null as null | (() => void),
}
