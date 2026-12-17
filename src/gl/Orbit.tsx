'use client'
// The orbit of the hero. Around the head of the portrait, a graduated ring leans towards the
// camera: a 360° protractor, the designer's halo. The ten projects turn on it as panes of
// frosted glass, curved around the head like the cards of the reference: the portrait shows
// through them, blurred, bent at their thick rim. They pass behind the head (the photo
// writes its depth, so what goes behind it is hidden) and in front of the face.
// The pointer stops the orbit on a pane, which turns to face it and lights up; its link, kept
// over the pane in the page, opens the project and sings its note. The scroll spins the
// ring, then flings the panes out into the dust while the photo tears.
import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PROJECTS } from '@/content/projects'
import type { Tier } from '@/lib/env'
import { scroll } from '@/lib/scroll'
import { headWorld } from './portrait'
import { glassFrag, glassVert, ringFrag, ringVert } from './shaders'
import { textureOf } from './texture'
import { world } from './state'

const N = PROJECTS.length
const TAU = Math.PI * 2
/** the ring leans towards the camera: its front passes under the mouth, its back above the head */
const TILT = 0.42
/** one turn a minute; the scroll spins it */
const SPEED = TAU / 60
/** a pane: a little taller than 16:9, so the picture sits inside a margin of glass */
const RATIO = 0.68
const BLUE = new THREE.Color('#5271ff')
const PAPER = new THREE.Color('#efede8')
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => {
  const x = clamp01(t)
  return x * x * (3 - 2 * x)
}
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))
/** the shortest turn from angle a to angle b */
const turn = (a: number, b: number, t: number) => {
  let d = ((b - a + Math.PI) % TAU) - Math.PI
  if (d < -Math.PI) d += TAU
  return a + d * t
}

/** the protractor: two circles, a graduation every 2°, longer every 10°, blue every 30° */
function ringGeometry(R: number) {
  const pos: number[] = []
  const t: number[] = []
  const kind: number[] = []
  const seg = (a0: number, r0: number, a1: number, r1: number, k: number) => {
    pos.push(Math.cos(a0) * r0, 0, Math.sin(a0) * r0, Math.cos(a1) * r1, 0, Math.sin(a1) * r1)
    t.push(a0 / TAU, a1 / TAU)
    kind.push(k, k)
  }
  const S = 240
  for (let i = 0; i < S; i++) {
    const a0 = (i / S) * TAU
    const a1 = ((i + 1) / S) * TAU
    seg(a0, R, a1, R, 0)
    seg(a0, R * 0.955, a1, R * 0.955, 0)
  }
  for (let d = 0; d < 360; d += 2) {
    const a = (d / 360) * TAU
    const k = d % 30 === 0 ? 3 : d % 10 === 0 ? 2 : 1
    const len = k === 3 ? 0.08 : k === 2 ? 0.045 : 0.022
    seg(a, R, a, R * (1 - len), k)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aT', new THREE.Float32BufferAttribute(t, 1))
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1))
  return g
}

function glassMaterial(tone: string, plane: [number, number], reduced: boolean) {
  return new THREE.ShaderMaterial({
    vertexShader: glassVert,
    fragmentShader: glassFrag,
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      uTex: { value: null as THREE.Texture | null },
      uBack: { value: null as THREE.Texture | null },
      uRes: { value: new THREE.Vector2(1, 1) },
      uPlane: { value: new THREE.Vector2(...plane) },
      uTone: { value: new THREE.Color(tone) },
      uBlue: { value: BLUE },
      uPaper: { value: PAPER },
      uReveal: { value: reduced ? 1 : 0 },
      uLoaded: { value: 0 },
      uHover: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uDim: { value: 1 },
      uFade: { value: 0 },
      uTime: { value: 0 },
      uGlint: { value: 0 },
      uCurve: { value: 0 },
      uBend: { value: 0 },
    },
  })
}

interface Pane {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  src: string
  loading: boolean
  loadedAt: number
  hover: number
  /** where it is on the ring: 1 in front, -1 behind */
  front: number
  /** its box on the screen (px), for the link over it */
  box: [number, number, number, number]
}

export function Orbit({ tier, reduced }: { tier: Tier; reduced: boolean }) {
  const camera = useThree(s => s.camera)
  const gl = useThree(s => s.gl)
  const scene = useThree(s => s.scene)
  const root = useRef<THREE.Group>(null!)
  const head = useMemo(() => headWorld(), [])
  /** the ring hugs the head (as in the reference); a pane is half a head wide; the ring turns
   *  at the height of the middle of the head */
  const R0 = head.size * 0.95
  const CW = head.size * 0.5
  const CY = head.y

  // a pane is a strip of the cylinder: enough columns for a smooth curve
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, 18, 1), [])
  const ring = useMemo(() => {
    const g = ringGeometry(R0)
    const m = new THREE.ShaderMaterial({
      vertexShader: ringVert,
      fragmentShader: ringFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uR: { value: R0 },
        uDraw: { value: reduced ? 1 : 0 },
        uFade: { value: 0 },
        uBlue: { value: BLUE },
        uPaper: { value: PAPER },
      },
    })
    const mesh = new THREE.LineSegments(g, m)
    // after the photo: its back is hidden by the head, its front crosses the face
    mesh.renderOrder = -1
    mesh.frustumCulled = false
    // a holder in the world: on a phone it narrows the ring, in width only
    const holder = new THREE.Group()
    holder.add(mesh)
    return { mesh, holder }
  }, [R0, reduced])

  const panes = useMemo<Pane[]>(
    () =>
      PROJECTS.map(p => {
        const mesh = new THREE.Mesh(geo, glassMaterial(p.tone, [CW, CW * RATIO], reduced))
        mesh.scale.set(CW, CW * RATIO, 1)
        mesh.frustumCulled = false
        // before the colour of the photo: what goes behind the head is covered by it
        mesh.renderOrder = -4
        mesh.rotation.order = 'YXZ'
        return { mesh, src: `work/${p.slug}/orbit.webp`, loading: false, loadedAt: -1, hover: 0, front: 0, box: [0, 0, 0, 0] }
      }),
    [geo, CW, reduced],
  )

  const st = useRef({ spin: 0.6, speed: SPEED, busy: 0, uv: new THREE.Vector2(0.5, 0.5), els: [] as HTMLElement[], shown: [] as boolean[] })
  const tmp = useMemo(
    () => ({
      v: new THREE.Vector3(),
      e: new THREE.Euler(),
      res: new THREE.Vector2(),
      corners: [-0.5, 0.5].flatMap(x => [-0.5, 0.5].map(y => new THREE.Vector3(x, y, 0))),
    }),
    [],
  )

  useEffect(() => {
    const g = root.current
    g.add(ring.holder)
    panes.forEach(p => g.add(p.mesh))
    gl.compileAsync(g, camera, scene).catch(() => {})
    return () => {
      g.remove(ring.holder)
      ring.mesh.geometry.dispose()
      ring.mesh.material.dispose()
      panes.forEach(p => {
        g.remove(p.mesh)
        p.mesh.material.uniforms.uTex.value?.dispose()
        p.mesh.material.dispose()
      })
    }
  }, [ring, panes, gl, camera, scene])

  useEffect(() => () => geo.dispose(), [geo])

  // the links over the panes (in the page): the pointer on one stops the orbit
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.orbit__hot'))
    st.current.els = els
    st.current.shown = []
    const offs = els.map((el, i) => {
      const enter = () => (world.orbitHot = i)
      const leave = () => {
        if (world.orbitHot === i) world.orbitHot = -1
      }
      const move = (e: PointerEvent) => {
        const [x0, y0, w, h] = panes[i].box
        st.current.uv.set(clamp01((e.clientX - x0) / Math.max(1, w)), clamp01(1 - (e.clientY - y0) / Math.max(1, h)))
      }
      el.addEventListener('pointerenter', enter)
      el.addEventListener('pointerleave', leave)
      el.addEventListener('pointermove', move)
      return () => {
        el.removeEventListener('pointerenter', enter)
        el.removeEventListener('pointerleave', leave)
        el.removeEventListener('pointermove', move)
      }
    })
    return () => {
      offs.forEach(f => f())
      world.orbitHot = -1
    }
  }, [panes])

  /** the small pictures load two at a time, once the photo is there */
  const loadNext = (time: number) => {
    const s = st.current
    if (s.busy >= 2) return
    const p = panes.find(q => !q.loading)
    if (!p) return
    p.loading = true
    s.busy++
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      s.busy--
      p.mesh.material.uniforms.uTex.value = textureOf(img, tier === 'high' ? 512 : 400)
      p.loadedAt = time
    }
    img.onerror = () => {
      s.busy--
    }
    img.src = p.src
  }

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const time = state.clock.elapsedTime
    const s = st.current
    const sc = world.sceneE
    const dev = world.develop
    // the page leaves the hero: the panes are flung out, the ring opens and fades
    const out = smooth(sc / 0.5)
    const vis = (1 - out) * smooth(dev / 0.35)
    const g = root.current
    g.visible = vis > 0.003 && world.dev.orbit
    // the links are only touched when they change: a style written every frame costs a recalc
    const showLink = (i: number, on: boolean) => {
      if (s.shown[i] === on || !s.els[i]) return
      s.shown[i] = on
      s.els[i].style.visibility = on ? 'visible' : 'hidden'
      // a hidden link cannot be left: the orbit must not stay stopped on it
      if (!on && world.orbitHot === i) world.orbitHot = -1
    }
    if (!g.visible) {
      for (let i = 0; i < N; i++) showLink(i, false)
      return
    }
    if (dev > 0.25) loadNext(time)

    // the orbit: a minute a turn; the pointer on a pane stops it; the scroll spins it
    const hot = world.orbitHot
    const vel = reduced ? 0 : THREE.MathUtils.clamp(scroll.vel, -50, 50)
    const want = reduced ? 0 : (hot >= 0 ? 0 : SPEED) + vel * 0.006
    s.speed = damp(s.speed, want, hot >= 0 ? 7 : 1.8, dt)
    s.spin += s.speed * dt + (reduced ? 0 : out * dt * 1.4)

    // narrower on a phone (in width only), so the panes of the sides stay on the screen
    const { width, height } = state.size
    const narrow = width / height < 0.9
    const nx = narrow ? 0.76 : 1
    const R = R0 * (1 + 1.4 * out * out)
    // the pointer leans the ring a little
    const tilt = TILT + (reduced ? 0 : world.pointer.y * 0.05)
    ring.holder.position.set(head.x, CY, 0)
    ring.holder.scale.set(nx, 1, 1)
    ring.mesh.rotation.set(tilt, -s.spin * 0.3, 0)
    ring.mesh.scale.setScalar(R / R0)
    const ru = ring.mesh.material.uniforms
    ru.uDraw.value = reduced ? 1 : smooth((dev - 0.1) / 0.75)
    ru.uFade.value = vis

    tmp.e.set(tilt, 0, 0)
    gl.getDrawingBufferSize(tmp.res)
    const back = world.backTex
    // the panes hang just outside the ring: the ring shows between them, not through them
    const RP = R * 1.05
    panes.forEach((p, i) => {
      const th = s.spin + (i / N) * TAU
      const v = tmp.v.set(Math.cos(th) * RP, 0, Math.sin(th) * RP).applyEuler(tmp.e)
      v.x *= nx
      p.front = v.z / RP
      const m = p.mesh
      m.position.set(head.x + v.x, CY + v.y, v.z)
      // a pane faces out of the ring; the panes behind turn towards the camera so they read;
      // the one under the pointer faces it
      const outYaw = Math.atan2(v.x, v.z)
      const toCam = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z)
      const over = hot === i ? 1 : 0
      p.hover = damp(p.hover, over, 7, dt)
      const towards = 0.3 + 0.45 * (0.5 - 0.5 * p.front)
      const yaw = turn(outYaw, toCam, towards + (1 - towards) * p.hover)
      // and it leans with the ring: its top towards the head in front, less when pointed
      m.rotation.set(tilt * 0.55 * p.front * (1 - p.hover), yaw, 0)
      const depth = 0.5 + 0.5 * p.front
      const k = (0.86 + 0.14 * depth) * (1 + 0.18 * p.hover) * (1 - 0.3 * out) * (narrow ? 0.82 : 1)
      m.scale.set(CW * k, CW * RATIO * k, 1)

      const u = m.material.uniforms
      // the pane is a slice of the cylinder of the ring, hollow on the side of the head;
      // it flattens when it turns towards the pointer
      const nxz = Math.sin(yaw) * (head.x - m.position.x) + Math.cos(yaw) * -m.position.z
      const side = nxz < 0 ? 1 : -1
      const w = CW * k
      u.uCurve.value = ((w * w) / (2 * RP)) * side * (1 - 0.7 * p.hover)
      // revealed one after the other by the protractor needle, once the photo has developed
      u.uReveal.value = reduced ? 1 : ease(clamp01((dev - 0.4 - i * 0.04) / 0.45))
      u.uLoaded.value = p.loadedAt < 0 ? 0 : clamp01((time - p.loadedAt) / 0.5)
      // brighter in front, quieter behind; the others step back when one is pointed
      const seen = Math.min(1, 0.42 + 0.48 * depth + 0.25 * p.hover) * (hot >= 0 && !over ? 0.62 : 1)
      u.uDim.value = Math.pow(seen, 1.6)
      u.uFade.value = vis
      u.uHover.value = reduced ? 0 : p.hover
      if (over) u.uMouse.value.copy(s.uv)
      u.uGlint.value = Math.sin(turn(0, toCam - yaw, 1) * 2.4 + time * 0.15) * 0.95
      u.uTime.value = time
      u.uBend.value = vel * 0.0015
      u.uBack.value = back
      u.uRes.value.copy(tmp.res)

      // the link over the pane: only for the panes in front, once they are there
      const el = s.els[i]
      if (!el) return
      if (vis > 0.6 && u.uReveal.value > 0.7 && p.front > -0.3) {
        let x0 = Infinity
        let y0 = Infinity
        let x1 = -Infinity
        let y1 = -Infinity
        m.updateWorldMatrix(true, false)
        for (const c of tmp.corners) {
          const q = tmp.v.copy(c).applyMatrix4(m.matrixWorld).project(camera)
          const x = ((q.x + 1) / 2) * width
          const y = ((1 - q.y) / 2) * height
          x0 = Math.min(x0, x)
          y0 = Math.min(y0, y)
          x1 = Math.max(x1, x)
          y1 = Math.max(y1, y)
        }
        // a finger needs more room than the pane on a phone: the link reaches around it
        const pad = narrow ? 9 : 3
        x0 -= pad
        y0 -= pad
        x1 += pad
        y1 += pad
        p.box = [x0, y0, x1 - x0, y1 - y0]
        showLink(i, true)
        el.style.zIndex = String(10 + Math.round(depth * 20))
        el.style.transform = `translate3d(${x0.toFixed(1)}px, ${y0.toFixed(1)}px, 0) scale(${((x1 - x0) / 100).toFixed(3)}, ${((y1 - y0) / 100).toFixed(3)})`
      } else showLink(i, false)
    })
  })

  return <group ref={root} />
}
