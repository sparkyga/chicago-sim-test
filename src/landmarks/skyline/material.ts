import * as THREE from 'three';
import { SPRAWL } from '../../render/glsl';
import { lambert, U, WATER } from '../../render/materials';

/** Wall types. The numbers are written by pipeline/build_skyline.py. */
export const W = {
  PLAIN: 0, /** Masonry with single windows. */ PUNCHED: 1, /** Concrete frame, wide windows. */ FRAME: 2, GLASS: 3, /** Upright ribs. */ PIERS: 4,
  /** Bands of windows. */ RIBBON: 5, /** Black steel and dark glass. */ STEEL: 6, /** Balconies: pale edges, dark gaps. */ SLAB: 7,
  /** Pale by day, a lamp at night. */ LANTERN: 8, /** Tapering, with diagonal braces. */ BRACED: 9, /** Open parking floors. */ DECK: 10, METAL: 11,
} as const;

/** Share of wall that is glass across and up, window pitch and storey height, how much sky it mirrors and how dark the glass is. */
const TYPES = /* glsl */ `
void kindOf(int k, out vec4 P, out vec3 Q) {
  P = vec4(3.1, 0.44, 3.6, 0.55); Q = vec3(0.35, 0.07, 1.0);
  if (k == 2) { P = vec4(4.2, 0.80, 2.95, 0.62); Q = vec3(0.45, 0.09, 1.0); }
  else if (k == 3) { P = vec4(1.6, 0.93, 3.9, 0.80); Q = vec3(0.95, 0.30, 0.8); }
  else if (k == 4) { P = vec4(2.6, 0.46, 3.8, 0.74); Q = vec3(0.40, 0.06, 0.9); }
  else if (k == 5) { P = vec4(1.5, 0.97, 3.9, 0.47); Q = vec3(0.45, 0.08, 0.9); }
  else if (k == 6 || k == 9) { P = vec4(1.7, 0.80, 3.8, 0.74); Q = vec3(0.42, 0.045, 0.9); }
  else if (k == 7) { P = vec4(6.5, 0.94, 2.95, 0.66); Q = vec3(0.22, 0.10, 1.1); }
  else if (k == 10) { P = vec4(9.0, 0.92, 3.0, 0.56); Q = vec3(0.0, 0.05, 0.5); }
}`;

const WALL = /* glsl */ `
${TYPES}
/** Share of a repeating stripe that this pixel sees; the mean once the stripe is finer than the pixels. */
float stripe(float x, float share, float px) { return mix(band(fract(x), 0.5 - share * 0.5, 0.5 + share * 0.5, px), share, smoothstep(0.35, 1.0, px)); }
void tower(inout vec3 c, inout vec3 glow, int k, float sd, vec4 F, vec3 n, vec3 V) {
  vec4 P; vec3 Q;
  kindOf(k, P, Q);
  float cells = k == 9 ? 26.0 : max(1.0, floor(F.z / P.x + 0.5)), u = (k == 9 ? F.x * 0.5 + 0.5 : F.x / F.z) * cells, v = F.y / P.z, pu = fwidth(u), pv = fwidth(v), px = max(pu, pv);
  float gu = stripe(u, P.y, pu), up = P.w;
  if (k == 7) up += 0.16 * sin(F.x * 0.21 + F.y * 0.055 + sd * 20.0) * sin(F.y * 0.043 - F.x * 0.08); // balconies that swell and shrink
  float gv = stripe(v, up, pv), top = F.w - F.y, on = step(3.2, top) * step(1.0, F.y);
  // Plant floors: a dark belt now and then on the taller ones.
  float belt = F.w > 105.0 && (k == 2 || k > 2 && k < 7) && fract(sd * 7.3) > 0.45 ? band(mod(F.y + sd * 31.0, 104.0), 0.0, 6.0, fwidth(F.y)) * step(60.0, F.y) : 0.0;
  float g = gu * gv * on * (1.0 - belt);
  float fr = pow(1.0 - max(dot(n, V), 0.0), 3.0);
  vec3 sky = skyAt(reflect(-V, n)), dark = k == 3 ? c * Q.y : vec3(Q.y * 0.9, Q.y, Q.y * 1.15), wall = k == 3 ? c * 0.80 : c;
  float tone = h21(vec2(floor(u / 3.0), floor(v / 2.0)) + sd * 90.0) * (1.0 - smoothstep(0.1, 0.5, px));
  // Glass mirrors the city low down and the sky higher up.
  float high = smoothstep(-30.0, 150.0, F.y + 70.0 * (vnoise(vec2(F.x * 0.035 + sd * 50.0, F.y * 0.018)) - 0.5));
  sky = mix(sky * vec3(0.50, 0.52, 0.56), mix(sky, uSkyMid * 1.05, 0.45), high);
  vec3 glass = mix(dark, sky * (k == 3 ? mix(vec3(1.0), c * 1.6, 0.55) : vec3(1.0)), clamp(Q.x * (0.30 + 0.62 * fr) + (k == 3 ? 0.22 : 0.0) + 0.10 * (tone - 0.5), 0.0, 1.0));
  wall *= 1.0 - 0.28 * belt;
  wall *= 0.93 + 0.12 * vnoise(vec2(F.x * 0.05 + sd * 40.0, F.y * 0.02)) - 0.10 * smoothstep(40.0, 0.0, F.y);
  if (k == 9) { // braces, corner to corner every eighteen storeys; F.x runs from -1 to 1 across the face, F.z is its width here
    float t = F.y / 62.5, w = F.z * 0.5, a = abs(abs(F.x) - abs(1.0 - 2.0 * fract(t))) * w * 0.78, e = fwidth(F.y);
    float bar = 1.0 - smoothstep(1.3, 1.3 + e * 1.4, a), tie = 1.0 - smoothstep(0.8, 0.8 + e, abs(fract(t + 0.5) - 0.5) * 62.5), edge = 1.0 - smoothstep(1.4, 1.4 + e, (1.0 - abs(F.x)) * w);
    float col = 1.0 - smoothstep(0.5, 0.5 + e, abs(fract(F.x * 2.0) - 0.5) * w * 0.5);
    bar = max(bar, max(tie, max(edge, col * 0.6))) * step(F.y, 332.0);
    c = mix(mix(wall, glass, g), wall * 2.1, bar);
    g *= 1.0 - bar;
  } else c = mix(wall, glass, g);
  // Lit windows. Finer than the pixels they turn into fewer, brighter points with the same light in all.
  float sc = max(1.0, exp2(ceil(log2(max(px, 0.02) * 1.3)))), kf = smoothstep(0.35, 0.9, px), share = uLitP * (0.6 + 0.8 * fract(sd * 13.7));
  vec2 id = floor(vec2(u, v)), far = floor(vec2(u, v) / sc) + sc * 3.0;
  float lit = mix(step(1.0 - share, h21(id + sd * 71.0)) * gu * gv, step(1.0 - share * P.y * up * 1.15, h21(far + sd * 71.0)), kf) * on * (1.0 - belt), hue = h21((kf > 0.5 ? far : id) + 3.7);
  vec3 lamp = hue < 0.55 ? vec3(1.0, 0.74, 0.44) : hue < 0.82 ? vec3(1.0, 0.85, 0.62) : vec3(0.80, 0.88, 1.0) * 0.9;
  glow += lamp * uNight * lit * Q.z * (0.55 + 0.6 * h21(id + 9.1));
  glow += c * LAMP * uNight * 0.30 * exp(-max(F.y, 0.0) / 13.0); // street light on the lowest storeys
  if (k == 9) glow += vec3(1.2, 1.2, 1.25) * uNight * band(F.y, 330.0, 335.5, fwidth(F.y)); // the crown of the Hancock
}`;

/** All towers and plain boxes. Colour and wall type in `pcol`; metres along and up the wall, its length and height in `suv`. */
export function towerMaterial() {
  return lambert({
    name: 'skyline',
    vHead: 'attribute vec4 pcol;\nattribute vec4 suv;\nvarying vec3 vCol;\nvarying vec4 vF;\nflat varying vec2 vK;',
    vBegin: 'vCol = pcol.rgb;\nvF = suv;\nvK = vec2(pcol.a * 255.0, fract(suv.w));',
    fHead: `varying vec3 vCol;\nvarying vec4 vF;\nflat varying vec2 vK;\n${WALL}`,
    color: `vec3 c = pow(vCol, vec3(2.2));
      int k = int(vK.x + 0.5);
      if (k == 8) glow = c * (0.12 + 1.25 * uNight);
      else if (k == 11) c *= 0.95 + 0.1 * vnoise(vWP.xy * 0.3);
      else if (n.y < 0.5 && k > 0) tower(c, glow, k, vK.y, vF, n, V);
      else c *= 0.92 + 0.13 * vnoise(w * 0.12) - 0.06 * step(0.8, vnoise(w * 0.35 + 20.0));
      diffuseColor.rgb = weathered(c, n, w, 1.0);`,
    glow: '',
  });
}

/** Colours of the ground map, by class. Water has the colour of paving, so the shore has no dark fringe when the map is smoothed. */
const GROUND = [0x000000, 0xb3ada2, 0x66676f, 0x86ab63, 0xb9b4aa, 0x94877b, 0xa09890, 0xb9b4aa, 0xf0ddab, 0xb9b4aa];
/** What the map's alpha says: open lake, river, street, anything else. */
const ALPHA = [255, 255, 170, 255, 0, 255, 255, 255, 255, 50];

/** The land under downtown: a small coloured map, with the same water as everywhere else around it. */
export function groundMaterial(classes: Uint8Array, m: Record<string, number>) {
  const px = new Uint8Array(classes.length * 4);
  classes.forEach((k, i) => {
    const c = GROUND[k], j = k === 6 ? 0.86 + 0.28 * (((i * 7919) >> 5) & 15) / 15 : 1, o = i * 4;
    px[o] = Math.min(255, ((c >> 16) & 255) * j); px[o + 1] = Math.min(255, ((c >> 8) & 255) * j); px[o + 2] = Math.min(255, (c & 255) * j); px[o + 3] = ALPHA[k];
  });
  const t = new THREE.DataTexture(px, m.gw, m.gh, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
  t.needsUpdate = true;
  return lambert({
    name: 'skyground',
    uniforms: { uPlan: { value: t }, uPlanBox: { value: new THREE.Vector4(m.gx, m.gz, m.gw * m.gres, m.gh * m.gres) } },
    vHead: 'attribute float cls;\nflat varying float vCls;',
    vBegin: 'vCls = cls;',
    fHead: `flat varying float vCls;\nuniform sampler2D uPlan;\nuniform vec4 uPlanBox;\nuniform vec3 uGrassTint;\nuniform vec2 uWind;\nuniform float uWaves;\nuniform vec3 uPal[48];\n${SPRAWL}\n${WATER}`,
    color: `vec4 q = texture(uPlan, (w - uPlanBox.xy) / uPlanBox.zw);
      int k = int(vCls + 0.5);
      if (k == 27 || k == 0 && q.a < 0.4) k = q.a > 0.1 ? 28 : 27;
      if (k == 41) diffuseColor.rgb = weathered(vec3(0.42, 0.40, 0.37) * (0.85 + 0.3 * vnoise(vec2(w.x + w.y, vWP.y) * 0.4)), n, w, 0.8);
      else if (k > 0) { vec3 c = uPal[k]; water(c, glow, k, w + vec2(9000.0, 0.0), V, length(cameraPosition - vWP)); diffuseColor.rgb = c; } // shifted past the map's edge, where it counts as open lake
      else {
        vec3 c = q.rgb;
        float green = smoothstep(0.02, 0.10, c.g - max(c.r, c.b)), road = 1.0 - smoothstep(0.10, 0.30, abs(q.a - 0.667));
        c = mix(c, c * uGrassTint, green) * (0.90 + 0.18 * vnoise(w * 0.03) + 0.08 * vnoise(w * 0.21));
        diffuseColor.rgb = weathered(c, vec3(0.0, 1.0, 0.0), w, 0.9);
        glow += LAMP * uNight * (0.012 + road * 0.20 * smoothstep(0.42, 0.85, vnoise(w * 0.045)) + 0.045 * road);
      }`,
    glow: '',
  }, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -8 });
}

/** Red lamps on the tallest roofs and masts, blinking in turn. `lamp` is phase and size; a phase below 0 burns steadily. */
export function lampMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: U.uTime, uNight: U.uNight, uFog: U.uFog, uScale: { value: 800 } },
    vertexShader: `attribute vec2 lamp; uniform float uTime, uNight, uScale; uniform vec2 uFog; varying float vA;
      void main() {
        vec4 p = viewMatrix * vec4(position, 1.0);
        float r = length(p.xyz), f = 1.0 - exp(-pow(max(r - uFog.x, 0.0) * uFog.y, 1.2)), b = lamp.x < 0.0 ? 0.75 : pow(max(0.0, sin(uTime * 2.1 + lamp.x)), 3.0);
        vA = b * (1.0 - f) * smoothstep(0.12, 0.6, uNight);
        gl_Position = projectionMatrix * p;
        gl_PointSize = vA < 0.01 ? 0.0 : clamp(uScale * 9.0 * lamp.y / r, 2.5, 26.0);
      }`,
    fragmentShader: `varying float vA; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.10, 0.05) * vA * (smoothstep(1.0, 0.0, d) * 0.7 + smoothstep(0.45, 0.2, d)), 1.0); }`,
  });
}
