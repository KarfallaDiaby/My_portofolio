'use client'
// Desktop only: light effects (bloom, chromatic aberration) and the project images drawn
// by WebGL on top of their place in the page. Loaded as one chunk, after the world.
import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Bloom, ChromaticAberration, EffectComposer } from '@react-three/postprocessing'
import type { ChromaticAberrationEffect } from 'postprocessing'
import { scroll } from '@/lib/scroll'
import { planeFrag, planeVert } from './shaders'
import { world } from './state'
import { textureOf } from './texture'

const BLUE = new THREE.Color('#5271ff')
const PAPER = new THREE.Color('#efede8')
const REVEAL = 1.6
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export default function HighTier({ reduced }: { reduced: boolean }) {
  return (
    <>
      <Effects reduced={reduced} />
      <Planes reduced={reduced} />
    </>
  )
}

/* ----------------------------------------------------------------- effects */

function Effects({ reduced }: { reduced: boolean }) {
  const ca = useRef<ChromaticAberrationEffect>(null)
  const offset = useMemo(() => new THREE.Vector2(0.0004, 0.0002), [])
  useFrame((_, dt) => {
    // the colours split a little more when the page moves fast
    const v = reduced ? 0 : Math.min(1, Math.abs(scroll.vel) / 45)
    const x = offset.x + (0.00035 + v * 0.003 - offset.x) * Math.min(1, dt * 8)
    offset.set(x, x * 0.45)
    ca.current?.offset.copy(offset)
  })
  // 8-bit buffers: half-float ones cost four times the frame time on integrated GPUs
  // (measured on an Intel UHD: 13 fps against 53), for a difference nobody sees here
  return (
    <EffectComposer multisampling={0} enableNormalPass={false} frameBufferType={THREE.UnsignedByteType} renderPriority={1}>
      {/* above the brightest project plate (0.82), so only the light of the points blooms */}
      <Bloom mipmapBlur intensity={1.3} luminanceThreshold={0.84} luminanceSmoothing={0.12} radius={0.72} />
      <ChromaticAberration ref={ca} offset={offset} radialModulation modulationOffset={0.25} />
    </EffectComposer>
  )
}

/* ------------------------------------------------------------------ planes */

interface Item {
  el: HTMLElement
  img: HTMLImageElement
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  /** position in the document, in CSS pixels */
  top: number
  left: number
  w: number
  h: number
  start: number
  loadedAt: number
  hover: number
}

function Planes({ reduced }: { reduced: boolean }) {
  const gl = useThree(s => s.gl)
  const scene = useMemo(() => new THREE.Scene(), [])
  const cam = useMemo(() => new THREE.OrthographicCamera(0, 1, 0, -1, -10, 10), [])
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, 24, 1), [])
  const items = useRef<Item[]>([])
  const clock = useRef(0)

  useEffect(() => {
    const list: Item[] = []
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-gl]'))
    for (const el of els) {
      const img = el.querySelector('img')
      if (!img) continue
      const tone = getComputedStyle(el).getPropertyValue('--tone').trim() || '#18181a'
      const mat = new THREE.ShaderMaterial({
        vertexShader: planeVert,
        fragmentShader: planeFrag,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uTex: { value: null },
          uPlane: { value: new THREE.Vector2(1, 1) },
          uImage: { value: new THREE.Vector2(Number(img.getAttribute('width')) || 16, Number(img.getAttribute('height')) || 9) },
          uContain: { value: el.classList.contains('frame--contain') ? 1 : 0 },
          uTone: { value: new THREE.Color(tone) },
          uBlue: { value: BLUE },
          uReveal: { value: reduced ? 1 : 0 },
          uLoaded: { value: 0 },
          uHover: { value: 0 },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
          uShift: { value: 0 },
          uTime: { value: 0 },
          uBend: { value: 0 },
          uDim: { value: 1 },
          uPaper: { value: PAPER },
          uRadius: { value: 0.03 },
          uRim: { value: 0.02 },
          uGlint: { value: -1.5 },
          uSlab: { value: 0 },
        },
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.visible = false
      mesh.frustumCulled = false
      scene.add(mesh)
      const item: Item = { el, img, mesh, top: 0, left: 0, w: 0, h: 0, start: reduced ? 0 : -1, loadedAt: -1, hover: 0 }
      const load = () => {
        if (!img.naturalWidth || mat.uniforms.uTex.value) return
        mat.uniforms.uTex.value = textureOf(img)
        mat.uniforms.uImage.value.set(img.naturalWidth, img.naturalHeight)
        item.loadedAt = clock.current
      }
      if (img.complete) load()
      else img.addEventListener('load', load, { once: true })
      // the HTML image steps aside: WebGL draws it now
      el.setAttribute('data-gl-on', '')
      list.push(item)
    }
    items.current = list

    const measure = () => {
      const y = window.scrollY
      for (const it of list) {
        const r = it.el.getBoundingClientRect()
        it.top = r.top + y
        it.left = r.left
        it.w = r.width
        it.h = r.height
      }
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)

    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
      for (const it of list) {
        it.el.removeAttribute('data-gl-on')
        ;(it.mesh.material.uniforms.uTex.value as THREE.Texture | null)?.dispose()
        it.mesh.material.dispose()
        scene.remove(it.mesh)
      }
      items.current = []
    }
  }, [scene, geo, reduced])

  useEffect(() => () => geo.dispose(), [geo])

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const time = state.clock.elapsedTime
    clock.current = time
    const { width: W, height: H } = state.size
    if (cam.right !== W || cam.bottom !== -H) {
      cam.left = 0
      cam.right = W
      cam.top = 0
      cam.bottom = -H
      cam.updateProjectionMatrix()
    }
    const y = window.scrollY
    const mx = ((world.pointer.x + 1) / 2) * W
    const my = ((1 - world.pointer.y) / 2) * H
    const vel = reduced ? 0 : THREE.MathUtils.clamp(scroll.vel, -60, 60)

    for (const it of items.current) {
      const top = it.top - y
      const on = top < H + 40 && top + it.h > -40 && it.w > 0
      it.mesh.visible = on
      if (!on) continue
      const u = it.mesh.material.uniforms
      if (it.start < 0 && top < H * 0.88 && top + it.h > H * 0.05) it.start = time
      if (it.start >= 0 && !reduced) u.uReveal.value = ease(Math.min(1, (time - it.start) / REVEAL))
      u.uLoaded.value = it.loadedAt < 0 ? 0 : Math.min(1, (time - it.loadedAt) / 0.5)
      const inside = world.pointer.on && mx >= it.left && mx <= it.left + it.w && my >= top && my <= top + it.h
      it.hover += ((inside ? 1 : 0) - it.hover) * Math.min(1, dt * 6)
      if (inside) u.uMouse.value.set((mx - it.left) / it.w, 1 - (my - top) / it.h)
      u.uHover.value = reduced ? 0 : it.hover
      u.uPlane.value.set(it.w, it.h)
      // the same acrylic plate as on the column: 14 px corners, a 9 px bevel
      u.uRadius.value = 14 / Math.max(it.h, 1)
      u.uRim.value = 9 / Math.max(it.h, 1)
      // the streak of light follows the pointer across the plate
      u.uGlint.value += ((inside ? (u.uMouse.value.x - 0.5) * 1.2 : -1.5) - u.uGlint.value) * Math.min(1, dt * 3)
      u.uShift.value = vel * 0.00012
      u.uBend.value = (vel * 0.7) / Math.max(it.h, 1)
      u.uTime.value = time
      it.mesh.position.set(it.left + it.w / 2, -(top + it.h / 2), 0)
      it.mesh.scale.set(it.w, it.h, 1)
    }

    // drawn on top of the world, after the effects, so the images stay crisp
    gl.autoClear = false
    gl.setRenderTarget(null)
    gl.clearDepth()
    gl.render(scene, cam)
  }, 2)

  return null
}
