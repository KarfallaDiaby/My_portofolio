// Every shader of the site. GLSL 1 syntax: three.js adapts it to WebGL 2.

/** 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT licence). */
const noise = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`

/**
 * The portrait tears apart along a map: d(uv) is the moment (0 to 1) when each place of the
 * photo lets go. The bottom goes first, the face last; the edge is torn by noise.
 * The map is worked out once, into a small texture (dissolveBakeFrag): the photo and the
 * points read the same texture, so a point leaves exactly when the piece of photo above it
 * disappears, and nobody pays for the noise every frame (80 000 points, two noise each,
 * cost the column 6 images a second on the Intel chip).
 */
export const dissolveBakeVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

export const dissolveBakeFrag = /* glsl */ `
uniform vec2 uFaceHead;
varying vec2 vUv;
${noise}
void main() {
  vec2 uv = vUv;
  float n = snoise(vec3(uv * 3.2, 1.7)) * 0.5 + snoise(vec3(uv * 9.0, 4.2)) * 0.18;
  vec2 h = (uv - uFaceHead) * vec2(1.0, 0.8);
  float head = 1.0 - smoothstep(0.0, 0.5, length(h));
  float d = clamp(0.06 + 0.55 * uv.y + 0.3 * head + 0.2 * n, 0.0, 1.0);
  // and a fine grain, for the crumbs of the torn edge
  float grain = snoise(vec3(uv * 46.0, 2.3)) * 0.5 + 0.5;
  gl_FragColor = vec4(d, grain, 0.0, 1.0);
}
`

const dissolve = /* glsl */ `
// r: when each place of the photo lets go; g: a grain
uniform sampler2D uDissolve;
// how fast the photo tears with the scroll: torn through at scene 1.0 / TEAR + a little
#define TEAR 1.6
float faceD(vec2 uv) {
  return texture2D(uDissolve, uv).r;
}
// how much of the photo still holds at a place: it develops at the arrival (develop goes
// from 0 to 1) and tears as the page scrolls (scene from 0 to about 0.6)
float faceHold(float d, float scene, float develop) {
  float out_ = smoothstep(-0.015, 0.015, d - scene * TEAR);
  float in_ = 1.0 - smoothstep(-0.015, 0.015, d - (develop * 1.3 - 0.15));
  return out_ * in_;
}
`

/* ---------------------------------------------------------------- points */

export const pointsVert = /* glsl */ `
uniform float uTime;
uniform float uScene;
uniform float uIntro;
uniform float uSize;
uniform float uPixelRatio;
uniform float uViewH;
uniform float uAspect;
uniform float uMotion;
uniform float uDial;
uniform vec2 uPointer;
uniform float uPointerOn;
uniform vec3 uPulse;
uniform sampler2D uTrail;
uniform float uTrailOn;
uniform vec3 uBlue;
uniform vec3 uPaper;
uniform vec3 uSienna;
uniform vec3 uDustC;
uniform vec3 uArcC;
// the graduated column
uniform float uActive;
uniform float uSweep;
uniform float uHot;
uniform float uMatch[16];
uniform vec2 uColSpan;
uniform float uTurns;
uniform float uRingR;
uniform float uTwist;
uniform float uShield;
// the largest a point may be on screen (CSS px): a bead brushing past the lens costs a lot
uniform float uMaxPoint;
// the portrait: 1 when it takes the place of the monogram at the start of the world
uniform float uFace;
uniform vec4 uFaceRect;
uniform float uDevelop;

attribute vec3 aDust;
attribute vec3 aCol;
attribute vec3 aArc;
attribute vec4 aRand;
attribute float aGroup;
attribute vec4 aKind;
attribute vec3 aFace;
attribute vec3 aFaceC;

varying vec3 vColor;
varying float vAlpha;
varying float vBead;

${noise}
${dissolve}

float ease(float t) { return t * t * (3.0 - 2.0 * t); }
// weight of the move from state i to i + 1, a little staggered for each point
float stage(float s, float i, float r) { return ease(clamp((s - i) * 1.3 - r * 0.3, 0.0, 1.0)); }

vec2 rot(vec2 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
}

// The graduated column. aKind: x part, z ring (or helix strand), w angle on the ring
// (or place along the helix, or a phase). Returns the position; colour, size and freedom
// (how far the point may vary in size: the drawing stays fine, the dust may not) go out.
vec3 column(float t, out vec3 c, out float sz, out float fr) {
  float part = aKind.x;
  float ring = aKind.z;
  float w = aKind.w;
  vec3 p = aCol;
  bool onRing = (part > 0.5 && part < 3.5) || (part > 4.5 && part < 5.5);
  float act = onRing ? exp(-pow(ring - uActive, 2.0) * 3.0) : 0.0;
  float match = onRing ? uMatch[int(clamp(ring, 0.0, 15.0) + 0.5)] : 1.0;
  float hot = onRing && abs(ring - uHot) < 0.5 ? 1.0 : 0.0;

  if (part > 0.5 && part < 3.5) {
    // the protractors turn slowly, one way then the other, and twist with the scroll
    float dir = mod(ring, 2.0) < 0.5 ? 1.0 : -1.0;
    p.xz = rot(p.xz, dir * (t * 0.05 + uTwist));
  } else if (part > 3.5 && part < 4.5) {
    // the double helix runs down through the rings
    float a = w * uTurns * 6.2831853 + ring * 3.14159265 + t * 0.3;
    float rad = uRingR * 0.42;
    p = vec3(cos(a) * rad + aCol.x, mix(uColSpan.x, uColSpan.y, w) + aCol.y, sin(a) * rad + aCol.z);
  } else if (part > 5.5 && part < 6.5) {
    // motes rise slowly around the column and start again from the bottom
    float span = uColSpan.x - uColSpan.y;
    p.y = uColSpan.y + mod(aCol.y - uColSpan.y + t * (0.35 + w * 0.7), span);
    p.xz = rot(p.xz, t * 0.02);
  }

  fr = 0.06;
  if (part < 0.5) {
    c = uBlue * 2.4;
    sz = 1.0;
  } else if (part < 1.5) {
    c = uPaper * (0.75 + 0.7 * act);
    sz = 0.9;
  } else if (part < 2.5) {
    // the protractor in front measures itself: its graduations light up in turn
    float lit = step(w, uSweep) * step(0.6, act);
    c = mix(uPaper * (0.6 + 0.5 * act), uBlue * 2.6, lit);
    sz = 0.85;
  } else if (part < 3.5) {
    c = uBlue * (1.4 + 1.3 * act);
    sz = 1.0;
  } else if (part < 4.5) {
    c = ring < 0.5 ? uBlue * 1.5 : uPaper * 0.95;
    sz = 0.95;
    fr = 0.35;
  } else if (part < 5.5) {
    c = uBlue * (0.7 + 1.6 * act);
    sz = 0.8;
  } else if (part < 6.5) {
    // beads in the three colours of the house: sienna, paper, and some KD blue
    c = aRand.z > 0.68 ? uBlue * 1.5 : mix(uSienna, uPaper, aRand.z / 0.68) * 0.75;
    sz = 1.1;
    fr = 1.0;
  } else {
    c = w > 0.5 ? uPaper * 0.8 : uSienna * 1.05;
    sz = 0.72;
  }
  // projects outside the chosen category step back; the one pointed in the index lights up
  c *= mix(0.2, 1.0, match);
  c += uBlue * hot * 1.4;
  return p;
}

void main() {
  float r = aRand.x;
  float t = uTime * uMotion;

  // the vortex of dust turns, faster near its centre
  vec3 dust = aDust - uDustC;
  dust.xz = rot(dust.xz, t * 0.05 * (10.0 / (length(dust.xz) + 6.0)));
  dust += uDustC;

  // the protractor turns a little as the index scrolls by
  vec3 arc = aArc - uArcC;
  arc.xy = rot(arc.xy, uDial);
  arc += uArcC;

  // the column only exists between the dust and the protractor (the same for every point,
  // so the branch costs nothing)
  vec3 cCol = vec3(0.0);
  float sCol = 1.0;
  float fCol = 0.06;
  vec3 col3 = aCol;
  if (uScene > 1.0 && uScene < 3.0) col3 = column(t, cCol, sCol, fCol);

  // the portrait: each point leaves when the piece of photo above it tears
  vec2 fuv = (aFace.xy - uFaceRect.xy) / uFaceRect.zw + 0.5;
  float fd = faceD(fuv);
  float lp = ease(clamp((uScene * TEAR - fd) / 0.4, 0.0, 1.0));

  float w1 = mix(stage(uScene, 0.0, r), lp, uFace);
  float w2 = stage(uScene, 1.0, r);
  float w3 = stage(uScene, 2.0, r);
  float w4 = stage(uScene, 3.0, r);
  // the start: the portrait (or the monogram), the end: the monogram
  vec3 p = mix(mix(position, aFace, uFace), dust, w1);
  p = mix(p, col3, w2);
  p = mix(p, arc, w3);
  p = mix(p, position, w4);
  // how much of the monogram there is (at the start and at the end)
  float mono = (1.0 - w1) + w4;

  // on arrival, the points come out of the dust and gather into the monogram
  float a = ease(clamp(uIntro * 1.45 - r * 0.45, 0.0, 1.0));
  p = mix(aDust * 1.35 + vec3(0.0, 0.0, 12.0), p, a);

  // they fly while they travel between two states
  float fly = 4.0 * max(max(w1 * (1.0 - w1), w2 * (1.0 - w2)), max(w3 * (1.0 - w3), w4 * (1.0 - w4)));
  fly += 4.0 * a * (1.0 - a);
  float loose = w1 * (1.0 - w2);
  float amp = 0.07 + 1.5 * loose + 2.4 * fly + (aGroup > 1.5 ? 0.9 * mono * (1.0 - uFace * (1.0 - w1)) : 0.0);
  vec3 q = p * 0.11 + vec3(0.0, 0.0, t * 0.05);
  p += vec3(snoise(q), snoise(q + vec3(31.4, -7.2, 4.1)), snoise(q + vec3(-11.7, 3.3, 17.9))) * amp * uMotion;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / max(clip.w, 0.001);
  float depth = -mv.z;

  // the pointer: a trail of velocity painted on the screen pushes the points
  vec3 tr = texture2D(uTrail, ndc * 0.5 + 0.5).rgb;
  vec2 vel = (tr.rg - 0.5) * 2.0;
  float ink = tr.b * uTrailOn;
  mv.xy += vel * uTrailOn * depth * 0.11;
  mv.z += ink * 2.0;

  // and a soft field around it
  vec2 d = ndc - uPointer;
  d.x *= uAspect;
  float f = exp(-dot(d, d) * 26.0) * uPointerOn;
  mv.xy += normalize(d + 1e-5) * f * depth * 0.022;

  // a press sends a ring through the points
  vec2 dp = ndc - uPulse.xy;
  dp.x *= uAspect;
  float dist = length(dp);
  float ring = exp(-pow((dist - uPulse.z * 1.5) * 6.0, 2.0)) * exp(-uPulse.z * 1.6);
  mv.xy += normalize(dp + 1e-5) * ring * depth * 0.05;
  mv.z += ring * 3.0;

  gl_Position = projectionMatrix * mv;

  // sizes: the points that draw (the monogram, the protractors, the helix) stay fine and even;
  // the free ones (dust, motes) range from specks to beads, most small, a few large
  float inCol = w2 * (1.0 - w3);
  float fMono = aGroup > 1.5 ? 1.0 : 0.1;
  // in the dust, only one point in four is free to grow, the others stay fine
  float fDust = (aGroup > 1.5 || aRand.w > 0.8) ? 1.0 : 0.22;
  // the points of the portrait are fine, a few of them a little larger
  float fFace = aRand.w > 0.9 ? 0.5 : 0.14;
  float free = mix(mix(fMono, fFace, uFace), fDust, w1);
  free = mix(free, fCol, w2);
  free = mix(free, 0.1, w3);
  free = mix(free, fMono, w4);
  float y = aRand.y;
  float fine = 0.55 + 0.6 * y;
  float varied = y < 0.74 ? 0.45 + 0.85 * y / 0.74
    : (y < 0.95 ? 1.3 + 1.1 * (y - 0.74) / 0.21 : 2.4 + 2.0 * (y - 0.95) / 0.05);
  float size = uSize * mix(fine, varied, free);
  size *= mix(1.0, sCol * 0.85, inCol);
  vBead = smoothstep(1.4, 2.8, varied) * free;
  gl_PointSize = min(size * uPixelRatio * uViewH * 0.055 / depth, uMaxPoint * uPixelRatio);

  // colour of each state
  vec3 cMote = aRand.z > 0.68 ? uBlue * 1.5 : mix(uSienna, uPaper, aRand.z / 0.68) * 0.8;
  vec3 cMono = aGroup < 0.5 ? uBlue * 1.9 : (aGroup < 1.5 ? uPaper : cMote);
  vec3 cDust = mix(uPaper * 0.7, uBlue * 1.8, step(0.6, aRand.z));
  cDust = mix(cDust, uSienna * 1.4, step(0.94, aRand.z));
  vec3 cArc = (aKind.y > 0.5 && aKind.y < 1.5) ? uBlue * 2.0 : uPaper * 0.9;
  vec3 col = mix(mix(cMono, aFaceC, uFace), cDust, w1);
  col = mix(col, cCol, w2);
  col = mix(col, cArc, w3);
  col = mix(col, cMono, w4);
  col *= 0.8 + 0.35 * sin(t * (0.8 + aRand.w * 2.6) + aRand.w * 40.0);
  col += uBlue * ink * 2.5;
  vColor = col;

  float alpha = 0.5 + 0.5 * aRand.y;
  // far points fade into the night; points brushing past the lens fade out before they blur
  alpha *= (1.0 - smoothstep(40.0, 150.0, depth)) * smoothstep(2.0, 8.0, depth);
  // on the column, the points step back behind the texts on the left of the screen
  vec2 sp = gl_Position.xy / max(gl_Position.w, 0.001);
  alpha *= mix(1.0, 0.4 + 0.6 * smoothstep(-0.95, -0.45, sp.x), inCol * uShield);
  // quieter behind the text of the page (the dust, the protractor), full for the column
  alpha *= mix(1.0, 0.58, w1 * (1.0 - w2)) * mix(1.0, 0.62, w3 * (1.0 - w4));
  // the large beads are quieter, so they give depth without covering the drawing
  alpha *= mix(1.0, 0.75, vBead);
  // under the photo, the points of the portrait hide; they show where it has torn, where the
  // pointer crumbles it and where a press goes through
  float reveal = clamp(ink * 2.4 + ring * 2.2, 0.0, 1.0);
  alpha *= 1.0 - uFace * faceHold(fd, uScene, uDevelop) * (1.0 - reveal);
  // and they shine as they leave
  alpha *= 1.0 + uFace * 1.2 * lp * (1.0 - lp) * 4.0 * (1.0 - w2);
  vAlpha = alpha * smoothstep(0.0, 0.25, uIntro);
  // a point nobody can see is not drawn at all: no pixels to fill
  if (vAlpha < 0.01) gl_PointSize = 0.0;
}
`

export const pointsFrag = /* glsl */ `
uniform float uGain;
uniform float uCrisp;
varying vec3 vColor;
varying float vAlpha;
varying float vBead;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  float d = sqrt(r2);
  // a fine point: a soft glow when the bloom is there to spread it, firmer when it is not
  float a = 1.0 - smoothstep(0.1, 1.0, d);
  a = mix(a * a, a, uCrisp);
  vec3 col = vColor;
  float alpha = a;
  // a large one: a little bead of glass, lit from the top left like everything in the
  // workshop, with a sharp highlight and a bright rim (only worked out for the beads:
  // the same for every pixel of a point, so the branch is cheap)
  if (vBead > 0.02) {
    vec3 n = vec3(c.x, -c.y, sqrt(1.0 - r2));
    vec3 L = normalize(vec3(-0.45, 0.6, 0.66));
    float diff = max(dot(n, L), 0.0);
    float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 20.0);
    float rim = pow(1.0 - n.z, 2.5);
    vec3 bead = vColor * (0.22 + 0.9 * diff + 0.5 * rim) + vec3(spec * 0.85);
    float beadA = 1.0 - smoothstep(0.82, 1.0, d);
    col = mix(vColor, bead, vBead);
    alpha = mix(a, beadA, vBead);
  }
  gl_FragColor = vec4(col * uGain, alpha * vAlpha);
  #include <colorspace_fragment>
}
`

/* ------------------------------------------------------- construction lines */

export const linesVert = /* glsl */ `
attribute float aProg;
attribute float aKind;
attribute float aDash;
varying float vProg;
varying float vKind;
varying float vDash;
void main() {
  vProg = aProg;
  vKind = aKind;
  vDash = aDash;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const linesFrag = /* glsl */ `
uniform float uDraw;
uniform float uFade;
uniform vec3 uPaper;
uniform vec3 uBlue;
varying float vProg;
varying float vKind;
varying float vDash;
void main() {
  float drawn = step(vProg, uDraw);
  float dash = vDash < 0.0 ? 1.0 : step(0.5, fract(vDash));
  // the pen: a bright point at the front of the line being drawn
  float pen = exp(-abs(uDraw - vProg) * 120.0) * step(vProg, uDraw + 0.003) * (1.0 - step(0.999, uDraw));
  vec3 col = vKind > 1.5 ? uBlue * 1.8 : uPaper;
  float a = vKind < 0.5 ? 0.16 : (vKind < 1.5 ? 0.36 : 0.75);
  gl_FragColor = vec4(col, (a * drawn * dash + pen) * uFade);
  #include <colorspace_fragment>
}
`

/* ------------------------------------------------------------ pointer trail */

export const quadVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

export const trailFrag = /* glsl */ `
uniform sampler2D uPrev;
uniform vec2 uPointer;
uniform vec2 uDelta;
uniform float uAspect;
uniform float uDecay;
uniform float uOn;
varying vec2 vUv;
void main() {
  vec2 v0 = (texture2D(uPrev, vUv).rg - 0.5) * 2.0;
  // the trail drifts along its own velocity, like ink in water
  vec4 prev = texture2D(uPrev, vUv - v0 * 0.01);
  vec2 v = (prev.rg - 0.5) * 2.0 * uDecay;
  float ink = prev.b * uDecay;
  vec2 d = vUv - uPointer;
  d.x *= uAspect;
  float brush = exp(-dot(d, d) * 700.0) * uOn;
  v += uDelta * brush * 14.0;
  ink += brush * min(1.0, length(uDelta) * 60.0);
  gl_FragColor = vec4(clamp(v, -1.0, 1.0) * 0.5 + 0.5, clamp(ink, 0.0, 1.0), 1.0);
}
`

/* ---------------------------------------------------------- project images */

export const planeVert = /* glsl */ `
uniform float uBend;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec3 p = position;
  // the sheet bends with the speed of the scroll
  p.y += sin(uv.x * 3.14159265) * uBend;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

export const planeFrag = /* glsl */ `
uniform sampler2D uTex;
uniform vec2 uPlane;
uniform vec2 uImage;
uniform float uContain;
uniform vec3 uTone;
uniform vec3 uBlue;
uniform vec3 uPaper;
uniform float uReveal;
uniform float uLoaded;
uniform float uHover;
uniform vec2 uMouse;
uniform float uShift;
uniform float uTime;
uniform float uDim;
// the acrylic plate: corner radius and width of its edge, in heights of the plate;
// where the streak of light crosses it; 1 for the back of the plate (no image)
uniform float uRadius;
uniform float uRim;
uniform float uGlint;
uniform float uSlab;
varying vec2 vUv;

vec2 fit(vec2 uv) {
  float pa = uPlane.x / uPlane.y;
  float ia = uImage.x / uImage.y;
  vec2 k = vec2(1.0);
  if (uContain < 0.5) {
    if (pa > ia) k.y = ia / pa; else k.x = pa / ia;
  } else {
    if (pa > ia) k.x = pa / ia; else k.y = ia / pa;
  }
  return (uv - 0.5) * k + 0.5;
}

// signed distance to a rounded box (negative inside), and the outward normal of its edge
float box(vec2 p, vec2 b, float r, out vec2 n) {
  vec2 q = abs(p) - b + r;
  if (q.x > 0.0 && q.y > 0.0) n = normalize(q) * sign(p);
  else n = q.x > q.y ? vec2(sign(p.x), 0.0) : vec2(0.0, sign(p.y));
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  float pa = uPlane.x / uPlane.y;
  vec2 p = (vUv - 0.5) * vec2(pa, 1.0);
  vec2 n;
  float d = box(p, vec2(pa * 0.5, 0.5), uRadius, n);
  float aa = max(fwidth(d), 1e-4);
  float shape = 1.0 - smoothstep(-aa, aa, d);
  // 1 at the outer edge of the acrylic, 0 once past its bevel
  float edge = 1.0 - clamp(-d / max(uRim, 1e-4), 0.0, 1.0);
  // the light comes from the top left, like the window of the workshop
  float lit = dot(n, normalize(vec2(-0.55, 0.85)));

  // the reveal: a protractor needle turns a quarter of a turn from the bottom left corner
  float ang = atan(vUv.y, vUv.x * pa) / 1.5707963;
  float front = uReveal * 1.25;
  float toneMask = 1.0 - smoothstep(front - 0.02, front, ang);
  float imgMask = 1.0 - smoothstep(front - 0.2, front - 0.12, ang);
  float needle = exp(-abs(ang - front) * 140.0) * step(0.001, uReveal) * (1.0 - smoothstep(0.86, 1.0, uReveal));

  // hover: a slight zoom, ripples around the pointer, the channels split
  vec2 uv = (vUv - 0.5) * (1.0 - 0.045 * uHover) + 0.5;
  // under the thick edge the image swells a little, as through a bevel
  uv -= n * pow(edge, 3.0) * 0.014 * vec2(1.0 / pa, 1.0);
  vec2 dm = (vUv - uMouse) * vec2(pa, 1.0);
  float dl = length(dm);
  uv += normalize(dm + 1e-5) * sin(dl * 38.0 - uTime * 5.0) * 0.0035 * uHover * exp(-dl * 3.5);
  // the split grows near the pointer and stays faint elsewhere, so the image stays readable
  vec2 dir = normalize(dm + 1e-5) * 0.0024 * uHover * exp(-dl * 2.0) + vec2(0.0, uShift);

  vec2 iuv = fit(uv);
  float r = texture2D(uTex, fit(uv + dir)).r;
  vec4 g = texture2D(uTex, iuv);
  float b = texture2D(uTex, fit(uv - dir)).b;
  float inside = step(0.0, iuv.x) * step(iuv.x, 1.0) * step(0.0, iuv.y) * step(iuv.y, 1.0);
  vec3 img = mix(uTone, vec3(r, g.g, b), inside * uLoaded);
  vec3 col = mix(uTone, img, imgMask);
  // the back of the plate: the colour of the identity, seen through dark acrylic
  if (uSlab > 0.5) col = uTone * 0.22 + vec3(0.012);
  col *= uDim;

  // the acrylic edge: a frosted band, a bevel lit on the side of the light and shaded on
  // the other, a thin line where the bevel meets the face, a faint shimmer of the KD colours
  float bevel = pow(edge, 5.0);
  col = mix(col, uPaper * 0.5 * uDim + 0.03, smoothstep(0.0, 1.0, edge) * 0.14);
  col += uPaper * bevel * (0.14 + 0.46 * max(lit, 0.0)) * (0.45 + 0.55 * uDim);
  col *= 1.0 - bevel * max(-lit, 0.0) * 0.4;
  float seam = 1.0 - smoothstep(aa * 0.6, aa * 1.8, abs(d + uRim));
  col = mix(col, col * 0.55, seam * 0.6);
  vec3 sheen = mix(uBlue * 1.3, vec3(0.92, 0.58, 0.38), 0.5 + 0.5 * sin(atan(p.y, p.x) * 2.0 + uTime * 0.5 + uGlint * 2.0));
  col += sheen * pow(edge, 3.0) * 0.12;
  // a soft streak of light that slides across the plate as it turns
  float streak = exp(-pow((p.x * 0.75 + p.y * 0.55 - uGlint) / 0.17, 2.0));
  col += uPaper * streak * 0.09 * (1.0 - uSlab);

  col = mix(col, uBlue * 1.4, needle);
  float alpha = max(toneMask, needle) * shape;
  // nothing is drawn where the plate is not revealed, not even in the depth buffer
  if (alpha < 0.02) discard;
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`

/* ------------------------------------------------------------ the portrait */

export const faceVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const faceFrag = /* glsl */ `
uniform sampler2D uMap;
uniform float uScene;
uniform float uFace;
uniform float uDevelop;
uniform float uTime;
uniform sampler2D uTrail;
uniform float uTrailOn;
uniform vec2 uRes;
uniform vec3 uPulse;
uniform float uAspect;
uniform vec3 uBlue;
uniform vec3 uSienna;
varying vec2 vUv;

${dissolve}

void main() {
#ifdef DEPTH_PREPASS
  // only the head and the neck: nothing of the orbit passes behind the rest of the body
  if (vUv.y < 0.55) discard;
#endif
  vec4 tex = texture2D(uMap, vUv);
  if (tex.a < 0.01) discard;
  float d = faceD(vUv);
  float hold = faceHold(d, uScene, uDevelop);

  // the pointer crumbles it, a press goes through it (the same trail and ring as the points)
  vec2 suv = gl_FragCoord.xy / uRes;
  float ink = texture2D(uTrail, suv).b * uTrailOn;
  vec2 dp = suv * 2.0 - 1.0 - uPulse.xy;
  dp.x *= uAspect;
  float ring = exp(-pow((length(dp) - uPulse.z * 1.5) * 6.0, 2.0)) * exp(-uPulse.z * 1.6);
  float grain = texture2D(uDissolve, vUv + vec2(uTime * 0.013, uTime * 0.007)).g;
  hold *= 1.0 - smoothstep(0.2, 0.55, ink * 1.8 + ring * 1.6 - grain * 0.3);

  // the torn edge: a thin line of light where the photo comes apart (or develops)
  float dev = uDevelop * 1.3 - 0.15;
  float edge = (1.0 - smoothstep(0.0, 0.022, abs(d - uScene * TEAR))) * step(0.004, uScene);
  edge = max(edge, (1.0 - smoothstep(0.0, 0.022, abs(d - dev))) * (1.0 - step(1.12, dev)));
  // KD blue, with a rare spark of sienna
  vec3 glow = mix(uBlue * 1.7, uSienna * 2.0, smoothstep(0.78, 0.9, grain));

  float a = tex.a * hold;
#ifdef DEPTH_PREPASS
  // the depth of the photo, where it is solid: what turns behind the head is hidden there
  if (a * uFace < 0.5) discard;
  gl_FragColor = vec4(0.0);
#else
  vec3 col = tex.rgb + glow * edge;
  a = max(a, edge * tex.a * 0.95);
  gl_FragColor = vec4(col, a * uFace);
  #include <colorspace_fragment>
#endif
}
`

/* ----------------------------------------------------------- the orbit ring */

// The halo of the hero: a 360° protractor (two circles, a graduation every 2°, longer every
// 10°, blue every 30°), tilted around the head. It draws itself on arrival; its back is
// quieter than its front.
export const ringVert = /* glsl */ `
attribute float aT;
attribute float aKind;
uniform float uR;
varying float vT;
varying float vKind;
varying float vFront;
void main() {
  vT = aT;
  vKind = aKind;
  vFront = position.z / uR;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const ringFrag = /* glsl */ `
uniform float uDraw;
uniform float uFade;
uniform vec3 uBlue;
uniform vec3 uPaper;
varying float vT;
varying float vKind;
varying float vFront;
void main() {
  if (vT > uDraw) discard;
  bool major = vKind > 2.5;
  vec3 c = major ? uBlue * 2.0 : uPaper;
  float a = vKind < 0.5 ? 0.42 : (vKind < 1.5 ? 0.32 : (vKind < 2.5 ? 0.55 : 0.95));
  // the front of the ring is lit, its back is in the shade of the head
  a *= 0.35 + 0.65 * smoothstep(-1.0, 0.7, vFront);
  // the tip of the needle that draws it
  a += exp(-abs(vT - uDraw) * 90.0) * step(uDraw, 0.999) * 0.8;
  gl_FragColor = vec4(c, a * uFade);
  #include <colorspace_fragment>
}
`

/* ---------------------------------------------------------- the glass panes */

// The projects of the orbit, as panes of frosted glass curved around the head (a slice of a
// cylinder, like the cards of the reference). Through the glass: what is behind it (the
// portrait and the night, rendered small each frame and blurred by its mipmaps), bent at the
// thick rim. In the glass: the project, set in like a photo, with rounded corners.
export const glassVert = /* glsl */ `
uniform float uCurve;
uniform float uBend;
varying vec2 vUv;
varying vec3 vN;
void main() {
  vUv = uv;
  vec3 p = position;
  // the pane wraps around the head: uCurve = width² / (2 × radius), signed so it is always
  // hollow on the side of the head
  p.z -= uCurve * p.x * p.x;
  p.y += sin(uv.x * 3.14159265) * uBend;
  vN = normalize(normalMatrix * vec3(2.0 * uCurve * p.x, 0.0, 1.0));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

export const glassFrag = /* glsl */ `
uniform sampler2D uTex;
uniform sampler2D uBack;
uniform vec2 uRes;
uniform vec2 uPlane;
uniform vec3 uTone;
uniform vec3 uBlue;
uniform vec3 uPaper;
uniform float uReveal;
uniform float uLoaded;
uniform float uHover;
uniform vec2 uMouse;
uniform float uDim;
uniform float uFade;
uniform float uTime;
uniform float uGlint;
varying vec2 vUv;
varying vec3 vN;

// signed distance to a rounded box (negative inside), and the outward normal of its edge
float box(vec2 p, vec2 b, float r, out vec2 n) {
  vec2 q = abs(p) - b + r;
  if (q.x > 0.0 && q.y > 0.0) n = normalize(q) * sign(p);
  else n = q.x > q.y ? vec2(sign(p.x), 0.0) : vec2(0.0, sign(p.y));
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// what is behind the glass, frosted: three taps on a small mip of the captured background
vec3 frost(vec2 suv) {
  vec2 k = vec2(1.0, uRes.x / uRes.y) * 0.01;
  vec3 c = texture2D(uBack, suv, 1.6).rgb * 0.4;
  c += texture2D(uBack, suv + vec2(0.87, 0.5) * k, 1.6).rgb * 0.3;
  c += texture2D(uBack, suv + vec2(-0.87, -0.5) * k, 1.6).rgb * 0.3;
  return c;
}

void main() {
  vec2 uv = vUv;
  vec3 N = normalize(vN);
  // seen from behind, the glass shows the project the other way round, like real glass
  if (!gl_FrontFacing) {
    uv.x = 1.0 - uv.x;
    N = -N;
  }
  float pa = uPlane.x / uPlane.y;
  vec2 p = (uv - 0.5) * vec2(pa, 1.0);
  vec2 n2;
  float d = box(p, vec2(pa * 0.5, 0.5), 0.13, n2);
  float aa = max(fwidth(d), 1e-4);
  float shape = 1.0 - smoothstep(-aa, aa, d);

  // the reveal: a protractor needle turns from the bottom left corner, as on the plates
  float ang = atan(uv.y, uv.x * pa) / 1.5707963;
  float front = uReveal * 1.25;
  float shown = 1.0 - smoothstep(front - 0.02, front, ang);
  float needle = exp(-abs(ang - front) * 140.0) * step(0.001, uReveal) * (1.0 - smoothstep(0.86, 1.0, uReveal));
  float alpha = max(shown, needle) * shape * uFade;
  if (alpha < 0.01) discard;

  // the glass: the background, frosted, bent by the thickness at the rim and by the curve
  float rim = 1.0 - clamp(-d / 0.1, 0.0, 1.0);
  vec2 suv = gl_FragCoord.xy / uRes;
  suv += n2 * pow(rim, 2.0) * vec2(1.0, uRes.x / uRes.y) * 0.018 + N.xy * 0.012;
  // frosted glass: the background, a little lighter, with a milky veil that thickens towards
  // the bottom, and the colour of the identity in the glass
  vec3 col = frost(suv) * 1.1 + uPaper * (0.05 + 0.05 * (0.5 - p.y)) + uTone * 0.07;

  // the project, set into the glass with a margin
  float m = 0.1;
  vec2 ib = vec2(pa * 0.5 - m, 0.5 - m);
  vec2 n3;
  float di = box(p, ib, 0.075, n3);
  float inImg = 1.0 - smoothstep(-aa, aa, di);
  vec2 iuv = p / (ib * 2.0) + 0.5;
  // the 16:9 picture covers the inset
  float ia = ib.x / ib.y;
  vec2 k = vec2(1.0);
  if (ia > 1.7778) k.y = 1.7778 / ia;
  else k.x = ia / 1.7778;
  vec2 tuv = (iuv - 0.5) * k * (1.0 - 0.05 * uHover) + 0.5;
  // under the pointer, the picture ripples a little
  vec2 dm = (uv - uMouse) * vec2(pa, 1.0);
  float dl = length(dm);
  tuv += normalize(dm + 1e-5) * sin(dl * 34.0 - uTime * 5.0) * 0.003 * uHover * exp(-dl * 3.0);
  vec3 img = mix(uTone, texture2D(uTex, tuv).rgb, uLoaded);
  // a soft shadow of the picture on the glass under it
  col *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.06, di)) * (1.0 - inImg);
  col = mix(col, img, inImg * 0.96);
  // quieter behind the head, brighter in front and under the pointer
  col *= uDim;
  // the sheen of the glass: lighter at the top, as if lit from above
  col += uPaper * 0.07 * smoothstep(0.1, 0.5, p.y) * (1.0 - inImg * 0.6);

  // the light on the glass: the rim lit from the top left, a glow on the panes seen at an
  // angle, a soft streak sliding across, a thin bright seam around the picture, a hint of
  // KD blue in the thickness
  float lit = dot(n2, normalize(vec2(-0.55, 0.85)));
  col += uPaper * pow(rim, 4.0) * (0.18 + 0.5 * max(lit, 0.0));
  col += uPaper * pow(1.0 - abs(N.z), 3.0) * 0.22;
  float streak = exp(-pow((p.x * 0.75 + p.y * 0.55 - uGlint) / 0.2, 2.0));
  col += uPaper * streak * (0.07 + 0.08 * uHover);
  col += uPaper * (1.0 - smoothstep(0.0, aa * 2.0, abs(di))) * 0.22;
  col += uBlue * pow(rim, 3.0) * 0.16;
  col = mix(col, uBlue * 1.4, needle);
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`

