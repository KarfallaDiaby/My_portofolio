// The pointer paints a small field of velocity on the GPU (two textures used in turn).
// Each frame it fades and drifts along itself, like ink in water. The points read it.
import * as THREE from 'three'
import { quadVert, trailFrag } from './shaders'

export class Trail {
  private a: THREE.WebGLRenderTarget
  private b: THREE.WebGLRenderTarget
  private scene = new THREE.Scene()
  private camera = new THREE.Camera()
  private mat: THREE.ShaderMaterial
  private last = new THREE.Vector2(0.5, 0.5)
  private has = false
  private cleared = false

  constructor(size: number) {
    const opts = {
      type: THREE.UnsignedByteType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
      generateMipmaps: false,
    }
    this.a = new THREE.WebGLRenderTarget(size, size, opts)
    this.b = new THREE.WebGLRenderTarget(size, size, opts)
    this.mat = new THREE.ShaderMaterial({
      vertexShader: quadVert,
      fragmentShader: trailFrag,
      uniforms: {
        uPrev: { value: this.a.texture },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uDelta: { value: new THREE.Vector2() },
        uAspect: { value: 1 },
        uDecay: { value: 0.95 },
        uOn: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
    })
    // one triangle that covers the whole target
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2))
    const mesh = new THREE.Mesh(geo, this.mat)
    mesh.frustumCulled = false
    this.scene.add(mesh)
  }

  get texture() {
    return this.a.texture
  }

  private clear(gl: THREE.WebGLRenderer) {
    const prev = gl.getClearColor(new THREE.Color())
    const alpha = gl.getClearAlpha()
    gl.setClearColor(new THREE.Color(0.5, 0.5, 0), 1)
    for (const t of [this.a, this.b]) {
      gl.setRenderTarget(t)
      gl.clear(true, false, false)
    }
    gl.setRenderTarget(null)
    gl.setClearColor(prev, alpha)
    this.cleared = true
  }

  /** x, y: pointer in [0, 1]; on: whether the pointer is over the page */
  update(gl: THREE.WebGLRenderer, dt: number, x: number, y: number, aspect: number, on: boolean) {
    if (!this.cleared) this.clear(gl)
    const u = this.mat.uniforms
    if (!this.has) {
      this.last.set(x, y)
      this.has = true
    }
    // speed in screen units per 60 fps frame, so the brush is the same at any frame rate
    const k = 1 / Math.max(dt * 60, 0.25)
    u.uDelta.value.set((x - this.last.x) * k, (y - this.last.y) * k)
    if (u.uDelta.value.length() > 0.2) u.uDelta.value.setLength(0.2)
    this.last.set(x, y)
    u.uPrev.value = this.a.texture
    u.uPointer.value.set(x, y)
    u.uAspect.value = aspect
    u.uDecay.value = Math.pow(0.95, dt * 60)
    u.uOn.value = on ? 1 : 0
    gl.setRenderTarget(this.b)
    gl.render(this.scene, this.camera)
    gl.setRenderTarget(null)
    const t = this.a
    this.a = this.b
    this.b = t
  }

  dispose() {
    this.a.dispose()
    this.b.dispose()
    this.mat.dispose()
  }
}
