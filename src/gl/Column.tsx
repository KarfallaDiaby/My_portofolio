'use client'
// The projects on the graduated column. Each project is a card (16:9) hung from its ring,
// at 36° from the one before: ten projects make one full turn. A card is a plate of
// acrylic: rounded corners, a bevel that catches the light, a back that gives it thickness,
// a streak of light that slides across it as the column turns.
// The card in front turns towards the camera; the others stay facing outwards, smaller and
// darker the further they are.
import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PROJECTS } from '@/content/projects'
import type { Tier } from '@/lib/env'
import { scroll } from '@/lib/scroll'
import { COL, colAngle, colY } from './cloud'
import { planeFrag, planeVert } from './shaders'
import { textureOf } from './texture'
import { world } from './state'

const N = PROJECTS.length
/** a card: landscape 16:9, in world units */
export const CARD = { h: 4.3, w: (4.3 * 16) / 9, depth: 0.14 }
const ASPECT = CARD.w / CARD.h
const REVEAL = 1.4
const BLUE = new THREE.Color('#5271ff')
const PAPER = new THREE.Color('#efede8')
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => {
  const x = clamp01(t)
  return x * x * (3 - 2 * x)
}
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
/** the shortest turn from angle a to angle b */
const turn = (a: number, b: number, t: number) => {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI
  if (d < -Math.PI) d += Math.PI * 2
  return a + d * t
}

interface Card {
  group: THREE.Group
  face: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  back: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  /** the outward yaw */
  yaw: number
  src: string
  start: number
  loadedAt: number
  loading: boolean
  hover: number
}

function material(tone: string, w: number, h: number, contain: boolean, reduced: boolean, slab: boolean) {
  return new THREE.ShaderMaterial({
    vertexShader: planeVert,
    fragmentShader: planeFrag,
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTex: { value: null },
      uPlane: { value: new THREE.Vector2(CARD.w, CARD.h) },
      uImage: { value: new THREE.Vector2(w, h) },
      uContain: { value: contain ? 1 : 0 },
      uTone: { value: new THREE.Color(tone) },
      uBlue: { value: BLUE },
      uPaper: { value: PAPER },
      uReveal: { value: reduced ? 1 : 0 },
      uLoaded: { value: 0 },
      uHover: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uShift: { value: 0 },
      uTime: { value: 0 },
      uBend: { value: 0 },
      uDim: { value: 1 },
      uRadius: { value: 0.05 },
      uRim: { value: 0.028 },
      uGlint: { value: 0 },
      uSlab: { value: slab ? 1 : 0 },
    },
  })
}

export function Column({ tier, reduced }: { tier: Tier; reduced: boolean }) {
  const camera = useThree(s => s.camera)
  const gl = useThree(s => s.gl)
  const scene = useThree(s => s.scene)
  const root = useRef<THREE.Group>(null!)
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, 12, 1), [])
  const ray = useMemo(() => new THREE.Raycaster(), [])
  const tmp = useMemo(
    () => ({ v: new THREE.Vector3(), ndc: new THREE.Vector2(), corners: [-0.5, 0.5].flatMap(x => [-0.5, 0.5].map(y => new THREE.Vector3(x, y, 0))) }),
    [],
  )
  const clock = useRef(0)
  const busy = useRef(0)

  const cards = useMemo<Card[]>(
    () =>
      PROJECTS.map((p, i) => {
        const img = p.card ?? p.media[p.cover]
        // a cover far from the 16:9 of a card is shown whole, on the colour of the identity
        const contain = !p.card && Math.abs(Math.log(img.w / img.h / ASPECT)) > 0.18
        const face = new THREE.Mesh(geo, material(p.tone, img.w, img.h, contain, reduced, false))
        face.scale.set(CARD.w, CARD.h, 1)
        // drawn before the points: the points behind a card are hidden, those in front add up
        face.renderOrder = -1
        const back = new THREE.Mesh(geo, material(p.tone, img.w, img.h, contain, reduced, true))
        back.scale.set(CARD.w, CARD.h, 1)
        back.position.z = -CARD.depth
        back.renderOrder = -2
        const group = new THREE.Group()
        const th = colAngle(i, N)
        group.position.set(Math.cos(th) * COL.plate, colY(i), Math.sin(th) * COL.plate)
        const yaw = Math.atan2(Math.cos(th), Math.sin(th))
        group.rotation.y = yaw
        group.add(back, face)
        return { group, face, back, yaw, src: img.thumb, start: reduced ? 0 : -1, loadedAt: -1, loading: false, hover: 0 }
      }),
    [geo, reduced],
  )

  useEffect(() => {
    const g = root.current
    cards.forEach(c => g.add(c.group))
    // compile the card shader now, in the background, not when the column first shows
    // (on Windows a shader takes long to compile: it froze the page for a second)
    g.visible = true
    gl.compileAsync(g, camera, scene).catch(() => {})
    return () => {
      cards.forEach(c => {
        g.remove(c.group)
        ;(c.face.material.uniforms.uTex.value as THREE.Texture | null)?.dispose()
        c.face.material.dispose()
        c.back.material.dispose()
      })
    }
  }, [cards, gl, camera, scene])

  useEffect(() => () => geo.dispose(), [geo])

  /** load the images one or two at a time, nearest to the card in front first */
  const loadNext = (a: number) => {
    if (busy.current >= 2) return
    let best = -1
    let bd = Infinity
    cards.forEach((c, i) => {
      if (c.loading) return
      const d = Math.abs(i - a)
      if (d < bd) {
        bd = d
        best = i
      }
    })
    if (best < 0) return
    const c = cards[best]
    c.loading = true
    busy.current++
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      busy.current--
      const u = c.face.material.uniforms
      u.uTex.value = textureOf(img, tier === 'high' ? 1024 : 640)
      u.uImage.value.set(img.naturalWidth, img.naturalHeight)
      c.loadedAt = clock.current
    }
    img.onerror = () => {
      busy.current--
    }
    img.src = c.src
  }

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const time = state.clock.elapsedTime
    clock.current = time
    const sc = world.sceneE
    const vis = smooth((sc - 1.3) / 0.6) * (1 - smooth((sc - 2.15) / 0.55))
    const g = root.current
    const hot = world.hotEl
    g.visible = vis > 0.004
    if (!g.visible) {
      if (hot) hot.style.visibility = 'hidden'
      return
    }
    const a = world.workE
    if (sc > 1.1) loadNext(a)
    const vel = reduced ? 0 : THREE.MathUtils.clamp(scroll.vel, -60, 60)
    const front = Math.round(a)

    // the pointer over the card in front
    let hit: THREE.Intersection | null = null
    if (world.pointer.on && vis > 0.6) {
      tmp.ndc.set(world.pointer.x, world.pointer.y)
      ray.setFromCamera(tmp.ndc, camera)
      hit = ray.intersectObject(cards[front].face, false)[0] ?? null
    }

    cards.forEach((c, i) => {
      const d = Math.abs(i - a)
      const act = clamp01(1 - d)
      const gp = c.group.position
      // the card in front turns towards the camera
      const toCam = Math.atan2(camera.position.x - gp.x, camera.position.z - gp.z)
      c.group.rotation.y = turn(c.yaw, toCam, smooth(act) * 0.85)
      gp.y = colY(i) + (reduced ? 0 : Math.sin(time * 0.6 + i * 1.7) * 0.06)
      const s = (0.74 + 0.26 * smooth(act)) * (0.7 + 0.3 * vis)
      c.group.scale.setScalar(s)

      const u = c.face.material.uniforms
      const b = c.back.material.uniforms
      if (c.start < 0 && d < 1.6 && vis > 0.5) c.start = time
      if (c.start >= 0 && !reduced) b.uReveal.value = u.uReveal.value = ease(clamp01((time - c.start) / REVEAL))
      u.uLoaded.value = c.loadedAt < 0 ? 0 : clamp01((time - c.loadedAt) / 0.5)
      const over = i === front && hit ? 1 : 0
      c.hover += (over - c.hover) * Math.min(1, dt * 6)
      if (over && hit?.uv) u.uMouse.value.copy(hit.uv)
      u.uHover.value = reduced ? 0 : c.hover
      // perceived brightness, turned into linear light (what the shader multiplies):
      // the card in front is bright, the others step back, more so outside the category
      const match = world.match[i]
      const pointed = world.hot === i ? 1 : 0
      const seen = Math.min(0.91, 0.32 + 0.59 * smooth(act) + 0.25 * pointed) * (0.45 + 0.55 * match)
      b.uDim.value = u.uDim.value = Math.pow(seen, 2.2) * vis
      // the streak of light slides across as the card turns in front of the camera
      const rel = turn(0, toCam - c.group.rotation.y, 1)
      b.uGlint.value = u.uGlint.value = Math.sin(rel * 2.2 + time * 0.12) * 0.95
      b.uTime.value = u.uTime.value = time
      u.uShift.value = vel * 0.00012
      b.uBend.value = u.uBend.value = vel * 0.0025
    })

    // the invisible link over the card in front: a click opens the project
    if (hot) {
      const c = cards[front]
      if (vis > 0.6 && Math.abs(front - a) < 0.3) {
        let x0 = Infinity
        let y0 = Infinity
        let x1 = -Infinity
        let y1 = -Infinity
        c.face.updateWorldMatrix(true, false)
        const { width, height } = state.size
        for (const k of tmp.corners) {
          tmp.v.copy(k).applyMatrix4(c.face.matrixWorld).project(camera)
          const x = ((tmp.v.x + 1) / 2) * width
          const y = ((1 - tmp.v.y) / 2) * height
          x0 = Math.min(x0, x)
          y0 = Math.min(y0, y)
          x1 = Math.max(x1, x)
          y1 = Math.max(y1, y)
        }
        hot.style.visibility = 'visible'
        hot.style.transform = `translate3d(${x0.toFixed(1)}px, ${y0.toFixed(1)}px, 0)`
        hot.style.width = `${Math.max(0, x1 - x0).toFixed(1)}px`
        hot.style.height = `${Math.max(0, y1 - y0).toFixed(1)}px`
      } else hot.style.visibility = 'hidden'
    }
  })

  return <group ref={root} />
}
