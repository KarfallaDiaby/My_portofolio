'use client'
// The night workshop: the monogram in points of light, its construction drawing, and the
// camera that travels through the five states of the world as the page scrolls.
import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { Tier } from '@/lib/env'
import { scroll } from '@/lib/scroll'
import { PROJECTS } from '@/content/projects'
import { ARC, COL, DUST, LOGO, colAngle, colBottom, colTop, colY, makeCloud } from './cloud'
import { epureGeometry } from './epure'
import { linesFrag, linesVert, pointsFrag, pointsVert } from './shaders'
import { Trail } from './trail'
import { progress, world } from './state'

const BLUE = new THREE.Color('#5271ff')
const PAPER = new THREE.Color('#efede8')
const SIENNA = new THREE.Color('#c86a3c')
const INTRO = 2.8
const N = PROJECTS.length
const Y = new THREE.Vector3(0, 1, 0)
const deg = THREE.MathUtils.degToRad
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => {
  const x = clamp01(t)
  return x * x * (3 - 2 * x)
}
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))
/** the lens: 30° (about a 80 mm); it opens a little when the page moves fast */
const FOV = 30
/** ease in and out, with no jerk at either end */
const smoother = (t: number) => {
  const x = clamp01(t)
  return x * x * x * (x * (x * 6 - 15) + 10)
}
/**
 * The camera does not go straight from one state to the next: in the middle of each move
 * its path bends by this much (world units), like a crane shot.
 */
const ARCS = [
  // monogram → dust: a dive that swings to the left
  new THREE.Vector3(-10, 5, -3),
  // dust → column: around, and up to the top of the column
  new THREE.Vector3(12, 8, 6),
  // column → protractor: back and up, the protractor opens out
  new THREE.Vector3(-7, 14, 10),
  // protractor → monogram: a sweep from the right
  new THREE.Vector3(9, -3, 8),
]
/**
 * A critically damped spring, solved implicitly: x goes to the target with no overshoot,
 * at the same pace whatever the frame rate. omega sets the pace (rad/s).
 */
function spring(x: THREE.Vector3, v: THREE.Vector3, target: THREE.Vector3, omega: number, dt: number) {
  const f = 1 + 2 * dt * omega
  const hoo = dt * omega * omega
  const hhoo = dt * hoo
  const inv = 1 / (f + hhoo)
  for (const k of ['x', 'y', 'z'] as const) {
    const nx = (f * x[k] + dt * v[k] + hhoo * target[k]) * inv
    v[k] = (v[k] + hoo * (target[k] - x[k])) * inv
    x[k] = nx
  }
}
/** the column rests on each project, then turns quickly to the next */
const rest = (v: number) => {
  const i = Math.floor(v)
  const f = v - i
  const x = clamp01((f - 0.18) / 0.64)
  return i + x * x * (3 - 2 * x)
}

interface Key {
  pos: THREE.Vector3
  look: THREE.Vector3
  /** where the look target sits on screen, as fractions of the canvas */
  sx: number
  sy: number
}

/** Camera of each state, for a canvas of this aspect ratio. */
function keys(aspect: number): Key[] {
  const t = Math.tan(deg(FOV / 2))
  const portrait = aspect < 0.9
  const wide = aspect >= 1.25
  // the monogram: on the right of the title on a wide screen, above it otherwise
  const L = portrait
    ? { sx: 0.5, sy: 0.32, kH: 0.3, kW: 0.7 }
    : wide
      ? { sx: 0.71, sy: 0.47, kH: 0.5, kW: 0.33 }
      : { sx: 0.7, sy: 0.3, kH: 0.32, kW: 0.4 }
  const d0 = Math.max(LOGO / (L.kH * 2 * t), LOGO / (L.kW * aspect * 2 * t))
  // the protractor fills the width, within reason on a phone
  const d3 = THREE.MathUtils.clamp((ARC.r * 2.15) / (2 * t * aspect), 58, 96)
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
  const mono: Key = { pos: v(0, 0, d0), look: v(0, 0, 0), sx: L.sx, sy: L.sy }
  return [
    mono,
    { pos: v(0, 6, 31), look: v(DUST.x, DUST.y, DUST.z), sx: 0.5, sy: 0.5 },
    // the column: set every frame by columnKey
    { pos: v(0, 0, 36), look: v(0, 0, 0), sx: 0.5, sy: 0.5 },
    { pos: v(0, 3, d3), look: v(0, portrait ? 4 : 2, 0), sx: 0.5, sy: portrait ? 0.42 : 0.5 },
    { ...mono, pos: mono.pos.clone().multiplyScalar(1.05) },
  ]
}

/**
 * On the column, the camera turns around the axis as it goes down: it stays a little to
 * the side of the plate in front, so the spine shows next to it.
 */
function columnKey(a: number, aspect: number, key: Key) {
  const portrait = aspect < 0.9
  const th = colAngle(a, N)
  const y = colY(a)
  // a little above the ring, so the protractors read as ellipses; nearly in line with the
  // plate, so the spine shows above and below it, its rings wider than the plate
  // far enough on a phone for a landscape card to fit the width
  const rc = portrait ? 47 : 29
  const phi = th + (portrait ? 0.2 : 0.3)
  key.pos.set(Math.cos(phi) * rc, y + (portrait ? 5 : 4.6), Math.sin(phi) * rc)
  const k = portrait ? 0.85 : 0.72
  key.look.set(Math.cos(th) * COL.plate * k, y + (portrait ? 0.9 : 0.2), Math.sin(th) * COL.plate * k)
  key.sx = portrait ? 0.5 : 0.53
  key.sy = portrait ? 0.42 : 0.5
}

export function World({ tier, reduced }: { tier: Tier; reduced: boolean }) {
  const high = tier === 'high'
  const count = high ? 80000 : 24000
  const gl = useThree(s => s.gl)
  const scene = useThree(s => s.scene)
  const camera = useThree(s => s.camera) as THREE.PerspectiveCamera
  const setDpr = useThree(s => s.setDpr)

  const trail = useMemo(() => new Trail(high ? 128 : 64), [high])

  const points = useMemo(() => {
    const c = makeCloud(count, N)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(c.mono, 3))
    g.setAttribute('aDust', new THREE.BufferAttribute(c.dust, 3))
    g.setAttribute('aCol', new THREE.BufferAttribute(c.col, 3))
    g.setAttribute('aArc', new THREE.BufferAttribute(c.arc, 3))
    g.setAttribute('aRand', new THREE.BufferAttribute(c.rand, 4))
    g.setAttribute('aGroup', new THREE.BufferAttribute(c.group, 1))
    g.setAttribute('aKind', new THREE.BufferAttribute(c.kind, 4))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 500)
    const m = new THREE.ShaderMaterial({
      vertexShader: pointsVert,
      fragmentShader: pointsFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uScene: { value: 0 },
        uIntro: { value: 0 },
        uSize: { value: high ? 2.35 : 3.3 },
        uPixelRatio: { value: 1 },
        uViewH: { value: 800 },
        uAspect: { value: 1 },
        uMotion: { value: reduced ? 0 : 1 },
        uDial: { value: 0 },
        uPointer: { value: new THREE.Vector2(9, 9) },
        uPointerOn: { value: 0 },
        uPulse: { value: new THREE.Vector3(0, 0, 100) },
        uTrail: { value: trail.texture },
        uTrailOn: { value: reduced ? 0 : 1 },
        uBlue: { value: BLUE },
        uPaper: { value: PAPER },
        uSienna: { value: SIENNA },
        uDustC: { value: new THREE.Vector3(DUST.x, DUST.y, DUST.z) },
        uArcC: { value: new THREE.Vector3(ARC.x, ARC.y, 0) },
        uActive: { value: 0 },
        uSweep: { value: 0 },
        uHot: { value: -1 },
        uMatch: { value: world.match },
        uColSpan: { value: new THREE.Vector2(colTop(), colBottom(N)) },
        uTurns: { value: N },
        uRingR: { value: COL.r },
        uTwist: { value: 0 },
        uShield: { value: 1 },
        uMaxPoint: { value: high ? 26 : 20 },
        // without the bloom of the desktop, the points carry their own light
        uGain: { value: high ? 1 : 1.15 },
        uCrisp: { value: high ? 0 : 1 },
      },
    })
    // in development, the material can be tuned from the console
    if (process.env.NODE_ENV !== 'production') (window as unknown as { __points: THREE.ShaderMaterial }).__points = m
    return { g, m }
  }, [count, high, reduced, trail])

  const lines = useMemo(() => {
    const g = epureGeometry()
    const m = new THREE.ShaderMaterial({
      vertexShader: linesVert,
      fragmentShader: linesFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uDraw: { value: 0 },
        uFade: { value: 1 },
        uPaper: { value: PAPER },
        uBlue: { value: BLUE },
      },
    })
    return { g, m }
  }, [])

  useEffect(
    () => () => {
      points.g.dispose()
      points.m.dispose()
      lines.g.dispose()
      lines.m.dispose()
      trail.dispose()
    },
    [points, lines, trail],
  )

  // compile the shaders before the first frame is shown
  useEffect(() => {
    gl.compile(scene, camera)
    progress(0.8)
  }, [gl, scene, camera])

  const s = useRef({
    frames: 0,
    start: -1,
    scene: 0,
    dial: 0,
    px: 0,
    py: 0,
    on: 0,
    work: 0,
    twist: 0,
    active: -1,
    sweepAt: -10,
    look: new THREE.Vector3(),
    // the camera rig: where it is, how fast it goes, where it looks, its roll and lens
    cam: {
      init: false,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      look: new THREE.Vector3(),
      lookVel: new THREE.Vector3(),
      roll: 0,
      fov: FOV,
      want: new THREE.Vector3(),
      wantLook: new THREE.Vector3(),
      off: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      right: new THREE.Vector3(),
    },
    // frame-rate watch for the quality ladder
    watch: { n: 0, sum: 0, level: 0, slow: 0, calm: 0 },
  })
  const tmp = useMemo(() => ({ key: null as Key[] | null, aspect: 0 }), [])

  // the trail runs first, so the points read this frame's field
  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const p = world.pointer
    trail.update(gl, dt, p.x * 0.5 + 0.5, p.y * 0.5 + 0.5, state.size.width / state.size.height, p.on && !reduced)
  }, -1)

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const st = s.current
    const time = state.clock.elapsedTime
    const { width, height } = state.size
    const aspect = width / height

    st.frames++
    if (st.frames === 3) progress(1)
    if (world.go && st.start < 0) st.start = time
    const intro = reduced ? (world.go ? 1 : 0) : st.start < 0 ? 0 : clamp01((time - st.start) / INTRO)

    st.scene = reduced ? world.scene : damp(st.scene, world.scene, 2.4, dt)
    st.dial = damp(st.dial, world.dial, 3, dt)
    st.px = damp(st.px, world.pointer.x, 4, dt)
    st.py = damp(st.py, world.pointer.y, 4, dt)
    st.on = damp(st.on, world.pointer.on ? 1 : 0, 3, dt)
    // the column: which project is in front, eased, resting on each one
    st.work = reduced ? world.work : damp(st.work, world.work, 3.4, dt)
    const aw = Math.min(N - 1, Math.max(0, rest(st.work)))
    world.workE = aw
    world.sceneE = st.scene
    st.twist = damp(st.twist, reduced ? 0 : THREE.MathUtils.clamp(scroll.vel, -40, 40) * 0.004, 4, dt)

    /* camera */
    if (!tmp.key || Math.abs(tmp.aspect - aspect) > 1e-3) {
      tmp.key = keys(aspect)
      tmp.aspect = aspect
    }
    const K = tmp.key
    columnKey(aw, aspect, K[2])
    const c = st.cam
    const i = Math.min(3, Math.floor(st.scene))
    const fr = st.scene - i
    const f = smoother(fr)
    const A = K[i]
    const B = K[i + 1]
    // where the story wants the camera: between two states, on a bent path
    c.want.lerpVectors(A.pos, B.pos, f)
    c.wantLook.lerpVectors(A.look, B.look, f)
    if (!reduced) c.want.addScaledVector(ARCS[i], Math.sin(Math.PI * f))
    const sx = A.sx + (B.sx - A.sx) * f
    const sy = A.sy + (B.sy - A.sy) * f
    // the arrival: from a little further away
    if (!reduced) c.want.multiplyScalar(1 + 0.14 * (1 - smooth(intro * 1.2)))

    if (reduced || !c.init) {
      c.pos.copy(c.want)
      c.look.copy(c.wantLook)
      c.vel.set(0, 0, 0)
      c.lookVel.set(0, 0, 0)
      c.init = true
    } else {
      // the camera follows on springs: it accelerates and slows down like a real crane
      spring(c.pos, c.vel, c.want, 4.2, dt)
      spring(c.look, c.lookVel, c.wantLook, 5.2, dt)
    }

    camera.position.copy(c.pos)
    if (!reduced) {
      // the pointer turns the camera a little around what it looks at, and it breathes
      c.off.subVectors(c.pos, c.look)
      c.off.applyAxisAngle(Y, -st.px * 0.1 + Math.sin(time * 0.13) * 0.025)
      c.right.crossVectors(c.off, Y).normalize()
      c.off.applyAxisAngle(c.right, st.py * 0.06 + Math.cos(time * 0.11) * 0.015)
      camera.position.copy(c.look).add(c.off)
    }
    camera.lookAt(c.look)
    if (!reduced) {
      // it banks into the turns, like a drone
      c.dir.subVectors(c.look, c.pos).normalize()
      c.right.crossVectors(c.dir, Y).normalize()
      const lateral = c.vel.dot(c.right)
      c.roll = damp(c.roll, THREE.MathUtils.clamp(-lateral * 0.012, -0.13, 0.13), 3, dt)
      camera.rotateZ(c.roll)
      // and the lens opens a little with the speed of the scroll
      c.fov = damp(c.fov, FOV + Math.min(7, Math.abs(scroll.vel) * 0.14 + c.vel.length() * 0.06), 3, dt)
      camera.fov = c.fov
    }
    camera.setViewOffset(width, height, (0.5 - sx) * width, (0.5 - sy) * height, width, height)

    /* points */
    const u = points.m.uniforms
    u.uTime.value = time
    u.uScene.value = st.scene
    u.uIntro.value = intro
    u.uDial.value = st.dial
    u.uPixelRatio.value = state.viewport.dpr
    u.uViewH.value = height
    u.uAspect.value = aspect
    u.uPointer.value.set(st.px, st.py)
    u.uPointerOn.value = st.on * (reduced ? 0 : 1)
    const pulse = world.pulse
    u.uPulse.value.set(pulse.x, pulse.y, time - pulse.t)
    // the protractor in front measures itself each time a new project arrives
    const front = Math.round(aw)
    if (front !== st.active) {
      st.active = front
      st.sweepAt = time
    }
    u.uActive.value = aw
    u.uSweep.value = reduced ? 1 : clamp01((time - st.sweepAt) / 1.1)
    u.uHot.value = world.hot
    u.uTwist.value = st.twist
    // the texts of the column sit on the left on a wide screen, at the bottom on a phone
    u.uShield.value = aspect < 0.9 ? 0 : 1

    /* construction lines: drawn on arrival, gone in the middle of the page, back at the end */
    const l = lines.m.uniforms
    l.uDraw.value = reduced ? 1 : clamp01(intro * 1.15)
    l.uFade.value = (1 - smooth(st.scene / 0.45)) + 0.7 * smooth((st.scene - 3.5) / 0.5)

    /* quality ladder: if the machine struggles, fewer points and fewer pixels */
    const w = st.watch
    // watched well after the arrival: the first seconds compile shaders and upload images,
    // and a frame frozen by that (over 0.2 s) says nothing about the machine, so it is left
    // out. A step down needs two slow windows in a row.
    if (st.start >= 0 && time - st.start > INTRO + 3 && w.level < 2 && !document.hidden && rawDt < 0.2) {
      w.n++
      w.sum += rawDt
      if (w.n === 120) {
        const slow = w.sum / w.n > 1 / 40
        w.slow = slow ? w.slow + 1 : 0
        if (w.slow >= 2) {
          w.level++
          w.slow = 0
          setDpr(1)
          points.g.setDrawRange(0, Math.floor(count * (w.level === 1 ? 0.62 : 0.4)))
        } else if (!slow && w.calm++ >= 3) w.level = 2
        w.n = 0
        w.sum = 0
      }
    }
  })

  return (
    <>
      <points geometry={points.g} material={points.m} frustumCulled={false} />
      <lineSegments geometry={lines.g} material={lines.m} frustumCulled={false} renderOrder={1} />
    </>
  )
}
