// The acrylic plate of a project, shared by the column and the orbit of the hero:
// rounded corners, a bevel that catches the light, a back that gives it thickness, a streak
// of light that slides across it as it turns, and the protractor needle that reveals it.
import * as THREE from 'three'
import { planeFrag, planeVert } from './shaders'

const BLUE = new THREE.Color('#5271ff')
const PAPER = new THREE.Color('#efede8')

/**
 * The material of one side of a plate.
 * plane: its size (world units, only the ratio matters); image: the size of its picture;
 * contain: show the picture whole on the tone instead of filling the plate; slab: the back.
 */
export function cardMaterial(
  tone: string,
  plane: [number, number],
  image: [number, number],
  contain: boolean,
  reduced: boolean,
  slab: boolean,
) {
  return new THREE.ShaderMaterial({
    vertexShader: planeVert,
    fragmentShader: planeFrag,
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTex: { value: null as THREE.Texture | null },
      uPlane: { value: new THREE.Vector2(...plane) },
      uImage: { value: new THREE.Vector2(...image) },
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
