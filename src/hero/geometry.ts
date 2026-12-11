// The KD monogram as two physical pieces: the K is a set square, the D a protractor.
// Units: centimetres. The SVG plane (x right, y down) lies on the paper as (x, z).
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { KD_PRO, KD_SET, KD_VIEWBOX } from '@/content/kd'
import type { PieceId } from './state'

/** side of the monogram, in cm */
export const LOGO_CM = 16
/** cm per SVG unit */
export const S = LOGO_CM / KD_VIEWBOX
const DEPTH = 34
const BEVEL_T = 5
const BEVEL_S = 4
/** thickness of a piece, in cm (about 3.5 mm of acrylic) */
export const THICK = (DEPTH + 2 * BEVEL_T) * S

export interface Piece {
  id: PieceId
  /** outline in SVG units (absolute) */
  shapes: THREE.Shape[]
  /** centre of the bounding box, SVG units */
  center: THREE.Vector2
  /** rest position of the piece centre, cm, relative to the monogram centre */
  rest: THREE.Vector3
  geometry: THREE.ExtrudeGeometry
  /** outer contour in cm, relative to the piece centre, in the paper plane (x, z) */
  outline: THREE.Vector2[]
}

function shapesOf(d: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${KD_VIEWBOX} ${KD_VIEWBOX}"><path d="${d}"/></svg>`
  const data = new SVGLoader().parse(svg)
  return data.paths.flatMap(p => SVGLoader.createShapes(p))
}

function build(id: PieceId, d: string): Piece {
  const shapes = shapesOf(d)
  const box = new THREE.Box2().setFromPoints(shapes.flatMap(s => s.getPoints(16)))
  const center = box.getCenter(new THREE.Vector2())
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: BEVEL_T,
    bevelSize: BEVEL_S,
    bevelOffset: -BEVEL_S,
    bevelSegments: 3,
    curveSegments: 32,
  })
  geometry.translate(-center.x, -center.y, 0)
  // SVG (x, y) -> paper (x, z); the extrusion then points down: lift it onto the paper
  geometry.rotateX(Math.PI / 2)
  geometry.translate(0, DEPTH + BEVEL_T, 0)
  geometry.scale(S, S, S)
  geometry.computeVertexNormals()
  const half = KD_VIEWBOX / 2
  const rest = new THREE.Vector3((center.x - half) * S, 0, (center.y - half) * S)
  const outline = shapes[0].getPoints(10).map(p => new THREE.Vector2((p.x - center.x) * S, (p.y - center.y) * S))
  return { id, shapes, center, rest, geometry, outline }
}

let cache: Record<PieceId, Piece> | null = null
export function pieces(): Record<PieceId, Piece> {
  if (!cache) cache = { K: build('K', KD_SET), D: build('D', KD_PRO) }
  return cache
}

/** Path2D of a piece in SVG units, for drawing on canvases. */
export function path2d(id: PieceId) {
  return new Path2D(id === 'K' ? KD_SET : KD_PRO)
}

/** outline of a piece placed at (x, z) with yaw r, in paper coordinates */
export function placed(p: Piece, x: number, z: number, r: number) {
  const c = Math.cos(r)
  const s = Math.sin(r)
  // a yaw of r around +y maps (x, z) to (x cos r + z sin r, -x sin r + z cos r)
  return p.outline.map(v => new THREE.Vector2(x + v.x * c + v.y * s, z - v.x * s + v.y * c))
}

function inside(pt: THREE.Vector2, poly: THREE.Vector2[]) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]
    const b = poly[j]
    if (a.y > pt.y !== b.y > pt.y && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) hit = !hit
  }
  return hit
}

export function overlaps(a: THREE.Vector2[], b: THREE.Vector2[]) {
  for (let i = 0; i < a.length; i += 2) if (inside(a[i], b)) return true
  for (let i = 0; i < b.length; i += 2) if (inside(b[i], a)) return true
  return false
}
