'use client'
// The WebGL canvas behind the whole page. It renders inside the site's single animation
// loop (see lib/scroll), right after the scroll has moved.
import * as THREE from 'three'
import { lazy, Suspense, useEffect } from 'react'
import { advance, Canvas } from '@react-three/fiber'
import type { Tier } from '@/lib/env'
import { onTick } from '@/lib/scroll'
import { progress, world } from './state'
import { World } from './World'
import { Column } from './Column'
import { Orbit } from './Orbit'

const HighTier = lazy(() => import('./HighTier'))
const NIGHT = '#0b0b0c'

function Driver() {
  useEffect(
    () =>
      onTick(t => {
        if (!world.paused) advance(t)
      }),
    [],
  )
  return null
}

export default function Stage({ tier, reduced }: { tier: Tier; reduced: boolean }) {
  const high = tier === 'high'
  return (
    <Canvas
      className="stage"
      frameloop="never"
      flat
      dpr={high ? [1, 1.5] : [1, 1.25]}
      gl={{ antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' }}
      camera={{ fov: 30, near: 0.5, far: 400, position: [0, 0, 60] }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor(NIGHT, 1)
        scene.background = new THREE.Color(NIGHT)
        progress(0.55)
      }}
    >
      <Driver />
      <World tier={tier} reduced={reduced} />
      <Column tier={tier} reduced={reduced} />
      <Orbit tier={tier} reduced={reduced} />
      {high && (
        <Suspense fallback={null}>
          <HighTier reduced={reduced} />
        </Suspense>
      )}
    </Canvas>
  )
}
