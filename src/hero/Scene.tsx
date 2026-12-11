'use client'
// The desk: a sheet of millimetre paper, the two acrylic pieces of the KD monogram
// and a pencil, lit like a product shot. Everything is in centimetres.
import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Environment, Lightformer, MeshTransmissionMaterial } from '@react-three/drei'
import { LOGO_CM, overlaps, pieces, placed, S, THICK } from './geometry'
import { fibreTile, gridTile, pencilBody, scrimTile, pencilShadow, printOf, shadowOf, SHADOW_CM, sketch, SKETCH_CM, woodTile } from './textures'
import { hero, type PieceId } from './state'
import { sound } from '@/lib/sound'
import type { Tier } from '@/lib/env'

export interface SceneProps {
  tier: Tier
  reduced: boolean
  interactive: boolean
}

/** where the light comes from, projected on the paper: shadows fall the other way */
const SHADOW_DIR = new THREE.Vector2(0.5, 0.62).normalize()
const INTRO = 2.1
const deg = THREE.MathUtils.degToRad
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3)
const smooth = (t: number) => {
  const x = clamp01(t)
  return x * x * (3 - 2 * x)
}

/** time since the scene is on screen, shared by every part */
const clock = { start: -1, now: 0 }
function introT() {
  return clock.start < 0 ? 0 : clamp01((clock.now - clock.start) / INTRO)
}

function layout(width: number, height: number) {
  const portrait = width / height < 0.9
  return {
    portrait,
    // where the monogram sits on screen (fractions of the canvas)
    sx: portrait ? 0.5 : 0.715,
    sy: portrait ? 0.34 : 0.45,
    // how big it is: share of the height, and at most this share of the width
    kH: portrait ? 0.36 : 0.52,
    kW: portrait ? 0.8 : 0.37,
    tilt: portrait ? 15 : 22,
  }
}

/* ------------------------------------------------------------------ camera */

function CameraRig({ reduced }: { reduced: boolean }) {
  const { camera, size, scene } = useThree()
  const s = useRef({ x: 0, y: 0, p: 0 })
  useFrame((state, dt) => {
    clock.now = state.clock.elapsedTime
    const cam = camera as THREE.PerspectiveCamera
    const k = 1 - Math.exp(-dt * 3.2)
    s.current.x += (hero.pointer.x - s.current.x) * k
    s.current.y += (hero.pointer.y - s.current.y) * k
    s.current.p += (hero.progress - s.current.p) * (1 - Math.exp(-dt * 6))
    const L = layout(size.width, size.height)
    const t = Math.tan(deg(cam.fov / 2))
    const aspect = size.width / size.height
    const d0 = Math.max(LOGO_CM / (L.kH * 2 * t), LOGO_CM / (L.kW * aspect * 2 * t))
    const intro = reduced ? 1 : easeOut(introT())
    const p = reduced ? 0 : smooth(s.current.p)
    const dist = d0 * (1 + 0.1 * p + 0.16 * (1 - intro))
    const tilt = deg(L.tilt - 7 * p + 9 * (1 - intro) + s.current.y * 1.4)
    const az = deg(s.current.x * 2.4 - 3 * (1 - intro))
    cam.position.set(Math.sin(az) * Math.sin(tilt) * dist, Math.cos(tilt) * dist, Math.cos(az) * Math.sin(tilt) * dist)
    cam.up.set(0, 1, 0)
    cam.lookAt(0, 0, 0)
    cam.setViewOffset(size.width, size.height, (0.5 - L.sx) * size.width, (0.5 - L.sy) * size.height, size.width, size.height)
    // the studio light turns a little with the pointer: reflections move like in a real room
    scene.environmentRotation.set(0, s.current.x * 0.45, 0)
  })
  return null
}

/* ------------------------------------------------------------------ lights */

function Lights() {
  const scrim = useMemo(() => scrimTile(), [])
  return (
    <>
      <Environment resolution={512} frames={1}>
        <color attach="background" args={['#9d9d9b']} />
        {/* strip softbox above and behind, right where the camera sees its mirror image:
            the soft diagonal sheen that runs across the flat faces of the acrylic */}
        <Lightformer form="rect" intensity={3.2} color="#ffffff" map={scrim} position={[-2, 36.5, -16.3]} scale={[40, 14, 1]} target={[0, 0, 0]} />
        {/* window, top left: the key light */}
        <Lightformer form="rect" intensity={4} color="#fffcf6" position={[-30, 30, -10]} scale={[30, 22, 1]} target={[0, 0, 0]} />
        {/* bounce from the right */}
        <Lightformer form="rect" intensity={1.2} color="#f4f6ff" position={[34, 16, 22]} scale={[26, 12, 1]} target={[0, 0, 0]} />
        {/* thin strips for crisp highlights on the bevels */}
        <Lightformer form="rect" intensity={10} color="#ffffff" position={[-6, 30, 22]} scale={[1.2, 40, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={6} color="#ffffff" position={[24, 26, -16]} scale={[22, 1, 1]} target={[0, 0, 0]} />
        {/* dark floor and walls keep contrast in the acrylic */}
        <Lightformer form="rect" intensity={1} color="#101010" position={[0, -30, 0]} rotation-x={-Math.PI / 2} scale={[90, 90, 1]} />
      </Environment>
      <directionalLight position={[-22, 40, -16]} intensity={1.12} color="#fffcf7" />
      {/* a soft pool of light: brighter top left, falling off to the bottom right */}
      <spotLight position={[-34, 72, -30]} angle={0.4} penumbra={1} intensity={0.75} decay={0} color="#fffdf8" />
      <ambientLight intensity={0.06} />
    </>
  )
}

/* ------------------------------------------------------------------ paper */

function Paper() {
  const gl = useThree(s => s.gl)
  const { grid, fibre, drawing } = useMemo(() => {
    const grid = gridTile(1024)
    grid.repeat.set(24, 24)
    grid.anisotropy = gl.capabilities.getMaxAnisotropy()
    const fibre = fibreTile(512)
    fibre.repeat.set(60, 60)
    const drawing = sketch(2048)
    drawing.anisotropy = gl.capabilities.getMaxAnisotropy()
    return { grid, fibre, drawing }
  }, [gl])
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial map={grid} bumpMap={fibre} bumpScale={0.6} roughness={0.93} metalness={0} envMapIntensity={0.6} />
      </mesh>
      {/* pencil construction of the monogram */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.004}>
        <planeGeometry args={[SKETCH_CM, SKETCH_CM]} />
        <meshStandardMaterial map={drawing} transparent depthWrite={false} roughness={0.55} metalness={0.25} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------- instruments */

interface Motion {
  x: number
  z: number
  r: number
  y: number
  vy: number
  /** height of the surface the piece rests on */
  floor: number
  tx: number
  tz: number
  dragging: boolean
  grab: THREE.Vector2
  vx: number
  landed: boolean
}

const motions: Record<PieceId, Motion> = {} as Record<PieceId, Motion>

function restOf(id: PieceId) {
  const p = pieces()[id]
  return { x: p.rest.x, z: p.rest.z }
}

/** offsets of the pieces while the intro plays and when the hero is scrolled */
const SPLIT: Record<PieceId, { x: number; z: number; r: number }> = {
  K: { x: -3.4, z: -1.6, r: -0.17 },
  D: { x: 3.8, z: 1.9, r: 0.15 },
}
const ARRIVE: Record<PieceId, { x: number; z: number; r: number }> = {
  K: { x: -2.6, z: -1.8, r: -0.22 },
  D: { x: 3.0, z: 2.2, r: 0.26 },
}

function Instrument({ id, tier, reduced, interactive }: { id: PieceId } & SceneProps) {
  const piece = pieces()[id]
  const group = useRef<THREE.Group>(null!)
  const soft = useRef<THREE.Group>(null!)
  const contact = useRef<THREE.Group>(null!)
  const softMat = useRef<THREE.MeshBasicMaterial>(null!)
  const contactMat = useRef<THREE.MeshBasicMaterial>(null!)
  const camera = useThree(s => s.camera)
  const size = useThree(s => s.size)
  const tex = useMemo(
    () => ({ print: printOf(id), soft: shadowOf(id, 0.55), contact: shadowOf(id, 0.08) }),
    [id],
  )
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), [])
  const hit = useMemo(() => new THREE.Vector3(), [])
  const anchor = useMemo(() => {
    // where the HTML label points, in piece coordinates
    const a = id === 'K' ? { x: 150, y: 640 } : { x: 760, y: 1960 }
    return new THREE.Vector3((a.x - piece.center.x) * S, THICK, (a.y - piece.center.y) * S)
  }, [id, piece])
  const v = useMemo(() => new THREE.Vector3(), [])

  if (!motions[id]) {
    const r = restOf(id)
    motions[id] = { x: r.x, z: r.z, r: 0, y: 0, vy: 0, floor: 0, tx: r.x, tz: r.z, dragging: false, grab: new THREE.Vector2(), vx: 0, landed: reduced }
  }

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30)
    const m = motions[id]
    // follow the pointer while dragged
    const follow = 1 - Math.exp(-dt * 18)
    const px = m.x
    m.x += (m.tx - m.x) * follow
    m.z += (m.tz - m.z) * follow
    m.vx = (m.x - px) / Math.max(dt, 1e-4)
    if (m.dragging) m.r += -m.vx * 0.0009 * dt * 60
    // lift and fall, with a small bounce on landing
    const target = m.floor + (m.dragging ? 1.2 : 0)
    m.vy += (target - m.y) * 220 * dt
    m.vy *= Math.exp(-dt * (m.dragging ? 22 : 9))
    if (!m.dragging) m.vy -= 40 * dt
    m.y += m.vy * dt
    if (m.y < m.floor) {
      if (m.vy < -3) {
        sound.clack(Math.min(1, -m.vy / 18))
        m.vy = -m.vy * 0.22
      } else m.vy = 0
      m.y = m.floor
    }

    const intro = reduced ? 1 : easeOut(introT())
    const p = reduced ? 0 : smooth(hero.progress)
    const split = SPLIT[id]
    const arrive = ARRIVE[id]
    const a = 1 - intro
    const x = m.x + split.x * p + arrive.x * a
    const z = m.z + split.z * p + arrive.z * a
    const r = m.r + split.r * p + arrive.r * a
    // during the intro the pieces glide in slightly lifted, then settle on the paper
    const it = introT()
    const introLift = reduced ? 0 : 1.1 * (1 - smooth(it * 1.18))
    if (!reduced && !m.landed && it * 1.18 >= 1) {
      m.landed = true
      sound.clack(0.55)
    }
    const y = m.y + introLift
    group.current.position.set(x, y, z)
    group.current.rotation.y = r

    // shadows: sharp and dark at contact, softer and further as the piece rises
    const h = y
    contact.current.position.set(x, 0.012, z)
    contact.current.rotation.y = r
    // clear acrylic lets most of the light through: its shadows are lighter, and tinted
    contactMat.current.opacity = (id === 'K' ? 0.5 : 0.66) * Math.max(0, 1 - h * 2.2)
    const off = 0.42 + h * 0.85
    soft.current.position.set(x + SHADOW_DIR.x * off, 0.02, z + SHADOW_DIR.y * off)
    soft.current.rotation.y = r
    soft.current.scale.setScalar(1 + h * 0.05)
    softMat.current.opacity = (id === 'K' ? 0.26 : 0.32) * (1 - Math.min(0.55, h * 0.3))

    // the HTML label follows the piece
    const el = hero.callouts[id]
    if (el) {
      v.copy(anchor)
      group.current.updateMatrixWorld()
      v.applyMatrix4(group.current.matrixWorld).project(camera)
      const sx = ((v.x + 1) / 2) * size.width
      const sy = ((1 - v.y) / 2) * size.height
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`
      el.style.opacity = String(intro * (1 - smooth(hero.progress * 2.2)) * (hero.dragging && hero.dragging !== id ? 0.35 : 1))
    }
  })

  const drag = interactive
    ? {
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation()
          hero.hovered = id
          document.body.style.cursor = 'grab'
        },
        onPointerOut: () => {
          if (hero.hovered === id) hero.hovered = null
          if (!hero.dragging) document.body.style.cursor = ''
        },
        onPointerDown: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation()
          const m = motions[id]
          ;(e.target as unknown as Element).setPointerCapture?.(e.pointerId)
          if (!e.ray.intersectPlane(plane, hit)) return
          m.grab.set(m.x - hit.x, m.z - hit.z)
          m.dragging = true
          // a piece that is picked up comes on top
          motions[id === 'K' ? 'D' : 'K'].floor = 0
          m.floor = 0
          hero.dragging = id
          document.body.style.cursor = 'grabbing'
          sound.tick()
          if (!hero.dragged) {
            hero.dragged = true
            hero.onFirstDrag?.()
          }
        },
        onPointerMove: (e: ThreeEvent<PointerEvent>) => {
          const m = motions[id]
          if (!m.dragging || !e.ray.intersectPlane(plane, hit)) return
          m.tx = THREE.MathUtils.clamp(hit.x + m.grab.x, -30, 30)
          m.tz = THREE.MathUtils.clamp(hit.z + m.grab.y, -20, 22)
        },
        onPointerUp: (e: ThreeEvent<PointerEvent>) => {
          const m = motions[id]
          if (!m.dragging) return
          ;(e.target as unknown as Element).releasePointerCapture?.(e.pointerId)
          m.dragging = false
          hero.dragging = null
          document.body.style.cursor = hero.hovered ? 'grab' : ''
          // dropped onto the other piece? then it rests on top of it
          const other = id === 'K' ? 'D' : 'K'
          const o = motions[other]
          const pa = placed(piece, m.tx, m.tz, m.r)
          const pb = placed(pieces()[other], o.x, o.z, o.r)
          m.floor = overlaps(pa, pb) ? THICK + o.floor : 0
        },
      }
    : {}

  const isK = id === 'K'
  return (
    <>
      <group ref={group}>
        <mesh geometry={piece.geometry} {...drag}>
          {tier === 'high' ? (
            // K: clear blue acrylic, sampled from a full-resolution copy of the scene so the
            // grid and the pencil lines read through it. D: satin white acrylic, part diffuse.
            <MeshTransmissionMaterial
              samples={isK ? 8 : 6}
              resolution={isK ? undefined : 1024}
              backsideResolution={4}
              thickness={THICK}
              transmission={isK ? 1 : 0.4}
              roughness={isK ? 0.02 : 0.55}
              ior={1.49}
              chromaticAberration={isK ? 0.04 : 0.01}
              anisotropicBlur={isK ? 0.02 : 0.4}
              distortion={0}
              color={isK ? '#eef1ff' : '#ffffff'}
              attenuationColor={isK ? '#4d6cff' : '#eef2f8'}
              attenuationDistance={isK ? 0.7 : 3}
              clearcoat={1}
              clearcoatRoughness={isK ? 0.02 : 0.25}
              envMapIntensity={1.2}
            />
          ) : (
            <MeshTransmissionMaterial
              transmissionSampler
              samples={3}
              resolution={512}
              thickness={THICK}
              transmission={isK ? 1 : 0.62}
              roughness={isK ? 0.04 : 0.5}
              ior={1.49}
              chromaticAberration={isK ? 0.03 : 0.01}
              anisotropicBlur={isK ? 0.03 : 0.35}
              distortion={0}
              color={isK ? '#eef1ff' : '#ffffff'}
              attenuationColor={isK ? '#4d6cff' : '#eef2f8'}
              attenuationDistance={isK ? 0.4 : 3}
              clearcoat={1}
              clearcoatRoughness={0.1}
            />
          )}
        </mesh>
        {/* printed graduations, in the frame of the whole monogram */}
        <mesh rotation-x={-Math.PI / 2} position={[-piece.rest.x, THICK + 0.003, -piece.rest.z]} raycast={() => null}>
          <planeGeometry args={[LOGO_CM, LOGO_CM]} />
          <meshStandardMaterial map={tex.print} transparent depthWrite={false} roughness={0.45} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      </group>
      <group ref={contact}>
        <mesh rotation-x={-Math.PI / 2} raycast={() => null}>
          <planeGeometry args={[SHADOW_CM, SHADOW_CM]} />
          <meshBasicMaterial ref={contactMat} map={tex.contact} color={isK ? '#111a48' : '#1c1a17'} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <group ref={soft}>
        <mesh rotation-x={-Math.PI / 2} raycast={() => null}>
          <planeGeometry args={[SHADOW_CM, SHADOW_CM]} />
          <meshBasicMaterial ref={softMat} map={tex.soft} color={isK ? '#3554f2' : '#24221e'} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}

/* ------------------------------------------------------------------ pencil */

const AP = 0.36 // half the width across flats
const RC = AP / Math.cos(Math.PI / 6) // to a corner
const BODY = 14.4
const CONE = 1.7
const LEAD = 0.5

function Pencil({ reduced }: { reduced: boolean }) {
  const outer = useRef<THREE.Group>(null!)
  const roll = useRef<THREE.Group>(null!)
  const sh = useRef<THREE.Group>(null!)
  const shMat = useRef<THREE.MeshBasicMaterial>(null!)
  const size = useThree(s => s.size)
  const tex = useMemo(() => ({ body: pencilBody(4), wood: woodTile(), shadow: pencilShadow(0.32) }), [])
  const geo = useMemo(() => {
    const body = new THREE.CylinderGeometry(RC, RC, BODY, 6, 1)
    body.rotateZ(-Math.PI / 2)
    const cone = new THREE.CylinderGeometry(0.105, RC * 0.97, CONE, 48, 1, true)
    cone.rotateZ(-Math.PI / 2)
    cone.translate(BODY / 2 + CONE / 2, 0, 0)
    const lead = new THREE.ConeGeometry(0.105, LEAD, 32)
    lead.rotateZ(-Math.PI / 2)
    lead.translate(BODY / 2 + CONE + LEAD / 2, 0, 0)
    const ferrule = new THREE.CylinderGeometry(RC * 1.0, RC * 1.0, 1.05, 48)
    ferrule.rotateZ(-Math.PI / 2)
    ferrule.translate(-BODY / 2 - 0.525, 0, 0)
    const rings = [0.12, 0.93].map(o => {
      const g = new THREE.TorusGeometry(RC * 1.0, 0.035, 10, 48)
      g.rotateY(Math.PI / 2)
      g.translate(-BODY / 2 - o, 0, 0)
      return g
    })
    const eraser = new THREE.CylinderGeometry(RC * 0.93, RC * 0.93, 0.6, 48)
    eraser.rotateZ(-Math.PI / 2)
    eraser.translate(-BODY / 2 - 1.05 - 0.3, 0, 0)
    return { body, cone, lead, ferrule, rings, eraser }
  }, [])

  useFrame(() => {
    const L = layout(size.width, size.height)
    // on a phone the pencil has no free spot on the sheet: it would cross the header
    outer.current.visible = sh.current.visible = !L.portrait
    if (L.portrait) return
    const base = { x: 1.8, z: 12.6, r: 0.2 }
    const intro = reduced ? 1 : easeOut((introT() - 0.15) / 0.85)
    const p = reduced ? 0 : smooth(hero.progress)
    // rolls on its faces as the page scrolls (and when it arrives)
    const phi = p * 4 * (Math.PI / 3) - (1 - intro) * 2 * (Math.PI / 3)
    const step = ((phi % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3)
    const h = RC * Math.cos(step - Math.PI / 6)
    const travel = phi * ((3 * RC) / Math.PI)
    const c = Math.cos(base.r)
    const s = Math.sin(base.r)
    // local +z of the pencil after its yaw
    const x = base.x + s * travel
    const z = base.z + c * travel
    outer.current.position.set(x, h, z)
    outer.current.rotation.y = base.r
    roll.current.rotation.x = phi
    sh.current.position.set(x + SHADOW_DIR.x * 0.35, 0.016, z + SHADOW_DIR.y * 0.35)
    sh.current.rotation.y = base.r
    shMat.current.opacity = 0.42
  })

  return (
    <>
      <group ref={outer}>
        <group ref={roll}>
          <mesh geometry={geo.body}>
            <meshPhysicalMaterial map={tex.body} roughness={0.36} clearcoat={1} clearcoatRoughness={0.16} metalness={0} />
          </mesh>
          <mesh geometry={geo.cone}>
            <meshStandardMaterial map={tex.wood} roughness={0.82} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={geo.lead}>
            <meshStandardMaterial color="#2a2a2d" roughness={0.38} metalness={0.45} />
          </mesh>
          <mesh geometry={geo.ferrule}>
            <meshStandardMaterial color="#c9a45c" roughness={0.28} metalness={1} />
          </mesh>
          {geo.rings.map((g, i) => (
            <mesh key={i} geometry={g}>
              <meshStandardMaterial color="#b8924c" roughness={0.3} metalness={1} />
            </mesh>
          ))}
          <mesh geometry={geo.eraser}>
            <meshStandardMaterial color="#1d1d1f" roughness={0.92} />
          </mesh>
        </group>
      </group>
      <group ref={sh}>
        <mesh rotation-x={-Math.PI / 2} raycast={() => null}>
          <planeGeometry args={[20, 4]} />
          <meshBasicMaterial ref={shMat} map={tex.shadow} color="#1e1c19" transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}

/* ------------------------------------------------------------------- scene */

export function Scene(props: SceneProps) {
  const gl = useThree(s => s.gl)
  const scene = useThree(s => s.scene)
  const camera = useThree(s => s.camera)
  const frames = useRef(0)

  useEffect(() => {
    clock.start = -1
  }, [])

  useFrame(state => {
    frames.current++
    // start the intro once the first frames are out (shaders compiled)
    if (frames.current === 3) {
      clock.start = state.clock.elapsedTime + 0.15
      hero.onReady?.()
    }
  })

  useEffect(() => {
    // compile every material before the first frame is shown
    gl.compile(scene, camera)
  }, [gl, scene, camera])

  return (
    <>
      <color attach="background" args={['#e7e3da']} />
      <Lights />
      <CameraRig reduced={props.reduced} />
      <Paper />
      <Instrument id="K" {...props} />
      <Instrument id="D" {...props} />
      <Pencil reduced={props.reduced} />
    </>
  )
}
