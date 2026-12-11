'use client'
import { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Noise, Vignette, ChromaticAberration } from '@react-three/postprocessing'
import { BlendFunction, ChromaticAberrationEffect } from 'postprocessing'
import { vinylVertex, vinylFragment, bgVertex, bgFragment, dustVertex, dustFragment, ROUT, PITCH, RIN } from './shaders/vinyl'
import { thetaAt, grooveRadius, sway, BASE_SPEED } from './groove'
import { live, useStore } from '@/state/store'
import { engine } from '@/audio/engine'

const UP = new THREE.Vector3(0, 1, 0)

function patchGeometry(nx: number, nz: number) {
  // across: -0.65..0.65 ; along: -0.4..6.6 with dense rows near the needle
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3)
  let k = 0
  for (let j = 0; j <= nz; j++) {
    const t = j / nz
    const z = -0.4 + 7.0 * t * t
    for (let i = 0; i <= nx; i++) {
      pos[k++] = -0.65 + (1.3 * i) / nx
      pos[k++] = z
      pos[k++] = 0
    }
  }
  const idx: number[] = []
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1
    idx.push(a, c, b, b, c, d)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setIndex(idx)
  return g
}

export interface WorldProps { label: THREE.Texture; etch: THREE.Texture; wide: boolean; low: boolean }

export default function World({ label, etch, wide, low }: WorldProps) {
  const { camera, size, gl } = useThree()
  const cam = camera as THREE.PerspectiveCamera
  const patch = useRef<THREE.Mesh>(null)
  const chroma = useRef<ChromaticAberrationEffect>(null)
  const swayR = useRef(0)
  const base = useRef(0)

  // uniforms shared by every material: time, sound, face wipe
  const U = useMemo(() => ({
    uTime: { value: 0 }, uBass: { value: 0 }, uLevel: { value: 0 },
    uWipe: { value: 0 }, uWipeFrom: { value: 1 }, uWipeTo: { value: 1 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uBgA: { value: new THREE.Color('#E8E5DF') }, uBgB: { value: new THREE.Color('#070605') },
  }), [])

  const discMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vinylVertex, fragmentShader: vinylFragment, side: THREE.DoubleSide,
    uniforms: {
      ...U, uMode: { value: 0 }, uSpin: { value: 0 }, uDiscY: { value: 0 }, uPatchC: { value: new THREE.Vector2(22, 0) },
      uLight: { value: new THREE.Vector3(-0.6, 0.55, -0.4) }, uFogNear: { value: 1e4 }, uFogFar: { value: 2e4 },
      uLabel: { value: label }, uEtch: { value: etch },
    },
  }), [U, label, etch])
  const patchMat = useMemo(() => {
    const m = discMat.clone()
    m.uniforms = { ...discMat.uniforms, ...U, uMode: { value: 1 }, uSpin: { value: 0 }, uDiscY: { value: 0 }, uPatchC: { value: new THREE.Vector2(22, 0) } }
    m.side = THREE.DoubleSide
    return m
  }, [discMat, U])
  const bgMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: bgVertex, fragmentShader: bgFragment, uniforms: U, depthWrite: false, depthTest: false }), [U])
  const dust = useMemo(() => {
    const n = low ? 700 : 1600
    const p = new Float32Array(n * 3), s = new Float32Array(n)
    let x = 7
    const r = () => (x = (x * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < n; i++) { p[i * 3] = r() * 2 - 1; p[i * 3 + 1] = r() * 2 - 1; p[i * 3 + 2] = r() * 2 - 1; s[i] = r() }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(s, 1))
    const m = new THREE.ShaderMaterial({
      vertexShader: dustVertex, fragmentShader: dustFragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { ...U, uScale: { value: 1 }, uSize: { value: 0.0035 } },
    })
    return { g, m }
  }, [U, low])
  const discGeo = useMemo(() => new THREE.CircleGeometry(ROUT + 0.3, low ? 160 : 256), [low])
  const patchGeo = useMemo(() => patchGeometry(low ? 160 : 256, low ? 320 : 512), [low])

  useEffect(() => { cam.fov = wide ? 35 : 50; cam.updateProjectionMatrix() }, [wide, cam])
  useEffect(() => { gl.setClearColor('#070605') }, [gl])

  const macro = useMemo(() => wide
    ? { look: new THREE.Vector3(-13, 0, 3), dir: new THREE.Vector3(0, 1, 0.8).normalize(), dist: 92 }
    : { look: new THREE.Vector3(0, 0, -10), dir: new THREE.Vector3(0, 1, 0.55).normalize(), dist: 150 }, [wide])

  const v = useMemo(() => ({ gp: new THREE.Vector3(), tan: new THREE.Vector3(), target: new THREE.Vector3(), dir: new THREE.Vector3(), end: new THREE.Vector3(), look: new THREE.Vector3(), pos: new THREE.Vector3() }), [])

  useFrame((state, raw) => {
    const dt = Math.min(raw, 0.05)
    const t = state.clock.elapsedTime
    const phase = useStore.getState().phase
    engine.sample()
    if (!engine.on) { live.level += (Math.abs(live.rate) * 0.05 - live.level) * 0.1; live.bass = live.level * 0.6 }

    // ---- motion along the record
    base.current += ((live.playing ? 1 : 0) - base.current) * Math.min(1, dt * (live.playing ? 1.2 : 2.2))
    if (phase === 'groove' || phase === 'surfacing') {
      let speed: number
      if (live.scratching) speed = live.scratch * BASE_SPEED
      else { live.vel *= Math.pow(0.15, dt); speed = base.current * BASE_SPEED + live.vel }
      live.s += speed * dt
      if (live.s < 0) { live.s = 0; live.vel = Math.max(0, live.vel); speed = Math.max(0, speed) }
      live.rate = Math.max(-4, Math.min(4, speed / BASE_SPEED))
    } else {
      live.rate = live.scratching ? Math.max(-4, Math.min(4, live.scratch)) : base.current
      if (phase !== 'diving') live.spin += live.rate * 3.49 * dt
    }

    // ---- camera choreography: log-scale dive from the whole record into one groove
    const d = live.dive
    const e = d < 0.5 ? 4 * d * d * d : 1 - Math.pow(-2 * d + 2, 3) / 2
    const H = Math.exp(THREE.MathUtils.lerp(Math.log(macro.dist), Math.log(0.02), e))
    const th = thetaAt(live.s)
    const r0 = grooveRadius(th)
    swayR.current += (sway(th, r0) - swayR.current) * Math.min(1, dt * 6)
    const r = r0 + swayR.current
    v.gp.set(r * Math.cos(th), -0.022, r * Math.sin(th))
    v.tan.set(-Math.sin(th), 0, Math.cos(th)).normalize()
    const sm = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b)
    const s1 = sm(0, 0.8, d), s2 = sm(0.3, 1, d), s3 = sm(0.55, 1, d)
    v.target.copy(macro.look).lerp(v.gp, s1)
    v.end.copy(UP).addScaledVector(v.tan, -0.25).normalize()
    v.dir.copy(macro.dir).lerp(v.end, s2).normalize()
    v.pos.copy(v.target).addScaledVector(v.dir, H)
    const par = (1 - s2) * H * 0.04
    v.pos.x += live.pointer.x * par
    v.pos.y -= live.pointer.y * par * 0.5
    v.look.copy(v.target).addScaledVector(v.tan, H * 14 * s3).addScaledVector(UP, H * 0.2 * s3)
    // tiny head-bob on the beat once inside the groove
    v.pos.y += s3 * live.bass * 0.0012 * Math.sin(t * 12)
    cam.position.copy(v.pos)
    cam.lookAt(v.look)
    cam.near = THREE.MathUtils.clamp(H * 0.02, 0.0004, 1)
    cam.far = H * 400 + 60
    cam.updateProjectionMatrix()
    live.zoom = macro.dist / H
    live.radius = r0
    live.groove = Math.round((r0 - RIN) / PITCH)

    // ---- uniforms
    U.uTime.value = t
    U.uBass.value = live.bass
    U.uLevel.value = live.level
    U.uRes.value.set(size.width * state.viewport.dpr, size.height * state.viewport.dpr)
    U.uWipe.value = live.wipe
    U.uWipeFrom.value = live.wipeFrom
    U.uWipeTo.value = live.wipeTo
    discMat.uniforms.uSpin.value = live.spin
    const near = H < 3
    discMat.uniforms.uDiscY.value = near ? -0.012 : 0
    const fogN = Math.max(H * 8, 0.12), fogF = H * 110
    discMat.uniforms.uFogNear.value = fogN
    discMat.uniforms.uFogFar.value = fogF
    patchMat.uniforms.uFogNear.value = fogN
    patchMat.uniforms.uFogFar.value = fogF
    if (patch.current) {
      patch.current.visible = near
      const qr = 1.3 / (low ? 160 : 256), rc = Math.round(r0 / qr) * qr
      const qt = 0.0065 / rc, tc = Math.round(th / qt) * qt
      patchMat.uniforms.uPatchC.value.set(rc, tc)
    }
    dust.m.uniforms.uScale.value = Math.max(0.12, H * 1.1)
    if (chroma.current) {
      const k = Math.min(0.006, Math.abs(live.rate - base.current) * 0.0012 + live.bass * 0.0008)
      chroma.current.offset.set(k, k * 0.6)
    }
  })

  return (
    <>
      <mesh geometry={useMemo(() => new THREE.PlaneGeometry(2, 2), [])} material={bgMat} frustumCulled={false} renderOrder={-1} />
      <mesh geometry={discGeo} material={discMat} frustumCulled={false} />
      <mesh ref={patch} geometry={patchGeo} material={patchMat} frustumCulled={false} visible={false} />
      <points geometry={dust.g} material={dust.m} frustumCulled={false} />
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom intensity={low ? 0 : 0.55} luminanceThreshold={0.62} luminanceSmoothing={0.25} mipmapBlur />
        <ChromaticAberration ref={chroma} offset={new THREE.Vector2(0.0005, 0.0003)} radialModulation={false} modulationOffset={0} />
        <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.12} />
        <Vignette offset={0.28} darkness={0.62} />
      </EffectComposer>
    </>
  )
}
