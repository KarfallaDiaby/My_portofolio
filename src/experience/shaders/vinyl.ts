// One material draws the record at every scale: from the whole disc to the inside of a groove.
// The groove is a real spiral; its walls carry a lateral modulation (the "music") plus a live
// wiggle driven by the bass of the soundtrack.

export const RIN = 12.0      // start of the grooves
export const ROUT = 29.4     // outer edge of the grooves
export const RLAB = 8.6      // paper label
export const PITCH = 0.06    // distance between two turns of the spiral
export const DEPTH = 0.022   // groove depth
export const GROOVES = Math.round((ROUT - RIN) / PITCH)

const common = /* glsl */ `
  #define PI 3.14159265359
  const float RIN = ${RIN.toFixed(3)};
  const float ROUT = ${ROUT.toFixed(3)};
  const float RLAB = ${RLAB.toFixed(3)};
  const float P = ${PITCH.toFixed(4)};
  const float DEPTH = ${DEPTH.toFixed(4)};
  uniform float uTime;
  uniform float uBass;

  // pixel footprint, set by the fragment shader so that fine wiggles fade out before they alias
  float gFw = 0.0;
  float lod(float freq) { return 1.0 - smoothstep(0.18, 0.5, gFw * freq * 0.159); }

  float modulation(float gi, float th, float r) {
    if (mod(gi, 64.0) < 2.0) return 0.0;               // silent band between two tracks
    float a = 0.06 + 0.05 * sin(gi * 0.37);
    float s = th * r;
    return a * (0.6 * sin(s * 38.0 + gi * 1.7) * lod(38.0) + 0.3 * sin(s * 91.0 + gi * 0.3) * lod(91.0) + 0.4 * sin(s * 17.0) * lod(17.0));
  }

  float hash(vec2 q) { vec3 p3 = fract(vec3(q.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float vnoise(vec2 q) {
    vec2 i = floor(q), f = fract(q);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
  }

  // region: 0 grooves, 1 dead wax and label, 2 outer rim
  float heightAt(vec2 p, out float region) {
    float r = length(p);
    if (r >= ROUT) { region = 2.0; return 0.0; }
    if (r <= RIN) { region = 1.0; return 0.0; }
    region = 0.0;
    float th = atan(p.y, p.x);
    float g = (r - RIN) / P + th / (2.0 * PI);
    float gi = floor(g);
    float v = fract(g) - 0.5;
    v += modulation(gi, th, r) + uBass * 0.06 * sin(th * r * 55.0 + uTime * 9.0) * lod(55.0);
    float w = mod(gi, 64.0) < 2.0 ? 0.26 : 0.4;
    float d = clamp(1.0 - abs(v) / w, 0.0, 1.0);
    float grain = (vnoise(p * 900.0) - 0.5) * lod(900.0 * 6.283) + (vnoise(p * 260.0) - 0.5) * 0.6 * lod(260.0 * 6.283);
    return -DEPTH * d + 0.00026 * grain;
  }
`

export const vinylVertex = /* glsl */ `
  ${common}
  uniform float uMode;     // 0 = flat disc, 1 = displaced patch around the needle
  uniform float uSpin;
  uniform float uDiscY;
  uniform vec2 uPatchC;    // (radius, angle) of the patch origin
  varying vec2 vRec;
  varying vec3 vWorld;

  void main() {
    vec2 rec;
    vec3 w;
    if (uMode < 0.5) {
      rec = position.xy;
      float c = cos(uSpin), s = sin(uSpin);
      vec2 wxz = vec2(c * rec.x - s * rec.y, s * rec.x + c * rec.y);
      w = vec3(wxz.x, uDiscY, wxz.y);
    } else {
      float r = uPatchC.x + position.x;
      float th = uPatchC.y + position.y / uPatchC.x;
      rec = vec2(r * cos(th), r * sin(th));
      float reg;
      w = vec3(rec.x, heightAt(rec, reg), rec.y);
    }
    vRec = rec;
    vWorld = w;
    gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
  }
`

const faces = /* glsl */ `
  uniform float uWipe;
  uniform float uWipeFrom;
  uniform float uWipeTo;
  uniform vec2 uRes;
  uniform vec3 uBgA;
  uniform vec3 uBgB;

  // 0 = face A, 1 = face B, plus a thin ring of light on the edge of the flip wipe
  vec2 faceAt(vec2 frag) {
    vec2 uv = frag / uRes;
    float d = length((uv - 0.5) * vec2(uRes.x / uRes.y, 1.0));
    float R = uWipe * 1.3;
    float f = d < R ? uWipeTo : uWipeFrom;
    float ring = (uWipe > 0.001 && uWipe < 0.999) ? exp(-abs(d - R) * 70.0) : 0.0;
    return vec2(f, ring);
  }
`

export const vinylFragment = /* glsl */ `
  ${common}
  ${faces}
  uniform float uSpin;
  uniform vec3 uLight;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform sampler2D uLabel;
  uniform sampler2D uEtch;
  varying vec2 vRec;
  varying vec3 vWorld;

  vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }

  void main() {
    vec2 p = vRec;
    float r = length(p);
    if (r > ROUT + 0.3) discard;
    float th = atan(p.y, p.x);

    float fw = max(fwidth(p.x), fwidth(p.y));
    gFw = fw;
    float reg;
    float h = heightAt(p, reg);
    float eps = clamp(fw * 0.5, 0.0005, 0.02);
    float r2;
    float hx = heightAt(p + vec2(eps, 0.0), r2);
    float hz = heightAt(p + vec2(0.0, eps), r2);
    vec3 nRec = normalize(vec3(-(hx - h) / eps, 1.0, -(hz - h) / eps));
    float detail = 1.0 - smoothstep(0.12, 0.55, fw / P);
    nRec = normalize(mix(vec3(0.0, 1.0, 0.0), nRec, detail));

    // record frame to world frame
    vec2 nxz = rot(nRec.xz, uSpin);
    vec3 n = normalize(vec3(nxz.x, nRec.y, nxz.y));
    vec2 txz = rot(vec2(-sin(th), cos(th)), uSpin);
    vec3 T = normalize(vec3(txz.x, 0.0, txz.y));

    vec3 V = normalize(cameraPosition - vWorld);
    vec3 L = normalize(uLight);
    vec3 H = normalize(L + V);
    float slope = 1.0 - n.y;
    float ao = 1.0 + h / DEPTH * 0.45;           // darker at the bottom of the groove
    float tH = dot(T, H);
    float aniso = pow(sqrt(max(0.0, 1.0 - tH * tH)), 160.0);
    float spec = pow(max(dot(n, H), 0.0), 60.0);
    float diff = max(dot(n, L), 0.0);

    // face B: glossy black vinyl. What you see is the reflection of a warm studio,
    // strongest at grazing angles (Fresnel), so the walls of the groove catch gold edges.
    vec3 gold = vec3(0.86, 0.50, 0.17);   // linear
    vec3 R = reflect(-V, n);
    float F = 0.04 + 0.96 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
    float key = pow(max(dot(R, L), 0.0), 220.0) * 7.0;
    float strip = exp(-pow(dot(R, vec3(0.88, 0.0, 0.47)), 2.0) * 420.0) * smoothstep(0.05, 0.45, R.y) * 1.6
                + exp(-pow(dot(R, vec3(-0.3, 0.0, 0.954)), 2.0) * 700.0) * smoothstep(0.1, 0.6, R.y) * 0.8;
    float dome = smoothstep(-0.05, 0.9, R.y) * 0.006 + exp(-abs(R.y - 0.04) * 40.0) * 0.025;
    vec3 env = gold * (key + strip) + vec3(0.95, 0.85, 0.7) * dome;
    float specS = pow(max(dot(n, H), 0.0), 140.0);
    vec3 colB = vec3(0.0022, 0.0020, 0.0018)
      + F * env * (0.35 + 1.8 * detail)
      + gold * (specS * 2.0 * detail + aniso * 0.75 * (1.0 - detail * 0.7));
    colB *= mix(1.0, ao, 0.7);
    // face A: white label, read like an electron micrograph (edges glow)
    float sem = 0.22 + 0.22 * diff + 1.1 * pow(slope, 0.75) * detail;
    vec3 colA = vec3(sem) * vec3(0.97, 0.955, 0.93) * mix(1.0, ao, 0.9) + aniso * 0.18 * (1.0 - detail);

    // dead wax and paper label
    if (reg > 0.5 && reg < 1.5) {
      if (r < RLAB) {
        vec2 uv = vec2(p.x, -p.y) / (2.0 * RLAB) + 0.5;
        vec4 lab = texture2D(uLabel, uv);
        float paper = 0.75 + 0.25 * diff;
        colA = lab.rgb * paper;
        colB = lab.rgb * paper * vec3(0.78, 0.47, 0.18);
        if (r < 0.25) { colA = vec3(0.05); colB = vec3(0.0); }
      } else {
        vec2 uv = vec2(fract(th / (2.0 * PI) + 0.5), (r - RLAB) / (RIN - RLAB));
        float etch = texture2D(uEtch, uv).r;
        colB = vec3(0.004) + gold * (aniso * 0.25 + spec * 0.4) + gold * etch * 0.3;
        colA = vec3(0.62, 0.6, 0.57) - etch * 0.3 + aniso * 0.1;
      }
    }
    if (reg > 1.5) {                                  // rounded rim
      float e = smoothstep(ROUT, ROUT + 0.3, r);
      colB = vec3(0.005) + gold * 0.3 * e;
      colA = vec3(0.6) * (1.0 - 0.3 * e);
    }

    vec2 f = faceAt(gl_FragCoord.xy);
    vec3 col = mix(colA, colB, f.x);
    vec3 bg = mix(uBgA, uBgB, f.x);
    float fog = smoothstep(uFogNear, uFogFar, length(vWorld - cameraPosition));
    col = mix(col, bg, fog);
    col += f.y * vec3(1.0, 0.82, 0.55) * 0.9;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

export const bgVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }
`

export const bgFragment = /* glsl */ `
  ${faces}
  uniform float uLevel;
  varying vec2 vUv;
  void main() {
    vec2 f = faceAt(gl_FragCoord.xy);
    vec2 q = (vUv - vec2(0.38, 0.62)) * vec2(uRes.x / uRes.y, 1.0);
    float g = exp(-dot(q, q) * 1.6);
    vec3 b = mix(uBgB * 0.6, vec3(0.030, 0.020, 0.011), g * (0.8 + uLevel * 0.8));
    vec3 a = mix(uBgA * 0.93, uBgA * 1.03, g);
    vec3 col = mix(a, b, f.x) + f.y * vec3(1.0, 0.82, 0.55) * 0.9;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

export const dustVertex = /* glsl */ `
  uniform float uScale;
  uniform float uSize;
  uniform float uLevel;
  uniform float uTime;
  attribute float aSeed;
  varying float vA;
  void main() {
    vec3 c = cameraPosition;
    vec3 base = position * uScale;
    base.y += uTime * uScale * 0.02 * (0.3 + aSeed);
    vec3 w = c + (fract((base - c) / (2.0 * uScale) + 0.5) - 0.5) * 2.0 * uScale;
    vec4 mv = viewMatrix * vec4(w, 1.0);
    gl_Position = projectionMatrix * mv;
    float d = -mv.z;
    gl_PointSize = clamp(uSize * uScale * (1.0 + uLevel * 2.5) * (0.4 + aSeed) / d * 600.0, 0.0, 48.0);
    vA = smoothstep(uScale * 1.0, uScale * 0.1, d) * (0.35 + 0.65 * aSeed);
  }
`

export const dustFragment = /* glsl */ `
  ${faces}
  varying float vA;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float a = smoothstep(0.5, 0.0, length(c)) * vA;
    vec2 f = faceAt(gl_FragCoord.xy);
    vec3 col = mix(vec3(0.12, 0.09, 0.07), vec3(1.0, 0.7, 0.35), f.x);
    gl_FragColor = vec4(col, a * mix(0.55, 0.8, f.x));
  }
`
