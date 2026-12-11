'use client'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { DepthOfField, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { Scene, type SceneProps } from './Scene'

export default function HeroCanvas({ active, ...props }: SceneProps & { active: boolean }) {
  const high = props.tier === 'high'
  return (
    <Canvas
      className="hero__canvas"
      aria-hidden
      frameloop={active ? 'always' : 'never'}
      dpr={high ? [1, 1.75] : [1, 1.5]}
      flat={high}
      gl={{ antialias: !high, alpha: false, stencil: false, powerPreference: 'high-performance' }}
      camera={{ fov: 24, near: 2, far: 600, position: [0, 70, 28] }}
      onCreated={({ gl }) => {
        if (!high) {
          gl.toneMapping = THREE.NeutralToneMapping
          gl.toneMappingExposure = 1
        }
      }}
    >
      <Scene {...props} />
      {high && (
        <EffectComposer multisampling={4} enableNormalPass={false}>
          <DepthOfField target={[0, 0.3, 0]} worldFocusRange={48} bokehScale={2.2} />
          <ToneMapping mode={ToneMappingMode.NEUTRAL} />
          <Vignette offset={0.3} darkness={0.3} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
