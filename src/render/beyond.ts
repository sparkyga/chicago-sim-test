import * as THREE from 'three';
import type { Sheet } from '../world/build/beyond';
import { lambert, U, WATER } from './materials';

/** Materials of the city around the map: its ground, its houses and rows of houses, and the street lamps of the whole city from afar. */

/** The two coloured pictures of the ground, fine around the map and coarse to the horizon. Shared with the far ground of the map itself. */
export const PLAN = { uNear: { value: null as THREE.DataTexture | null }, uWide: { value: null as THREE.DataTexture | null }, uNearBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uWideBox: { value: new THREE.Vector4(0, 0, 1, 1) } };

export function setPlan(near: Sheet, wide: Sheet) {
  for (const [s, t, b] of [[near, PLAN.uNear, PLAN.uNearBox], [wide, PLAN.uWide, PLAN.uWideBox]] as const) {
    const q = new THREE.DataTexture(s.px, s.w, s.h, THREE.RGBAFormat);
    q.colorSpace = THREE.SRGBColorSpace;
    q.magFilter = THREE.LinearFilter; q.minFilter = THREE.LinearMipmapLinearFilter; q.generateMipmaps = true; q.anisotropy = 8;
    q.needsUpdate = true;
    t.value?.dispose();
    t.value = q; b.value.set(...s.box);
  }
}

const PLANS = /* glsl */ `
uniform sampler2D uNear, uWide;
uniform vec4 uNearBox, uWideBox;
/** Colour of the ground, and in w its kind: 0.39 water, 0.67 a road. */
vec4 planAt(vec2 w) {
  vec2 a = (w - uNearBox.xy) / uNearBox.zw, e = min(a, 1.0 - a) * uNearBox.zw;
  vec4 p = texture(uNear, a), q = texture(uWide, (w - uWideBox.xy) / uWideBox.zw);
  return mix(q, p, smoothstep(0.0, 160.0, min(e.x, e.y)));
}
`;

/** Land and water around the map. */
export function landMaterial() {
  return lambert({
    name: 'beyond-land',
    uniforms: PLAN,
    vHead: 'attribute float cls;\nflat varying float vCls;',
    vBegin: 'vCls = cls;',
    fHead: `flat varying float vCls;\nuniform vec3 uGrassTint;\nuniform vec2 uWind;\nuniform float uWaves;\nuniform vec3 uPal[48];\n${PLANS}\n${WATER}`,
    color: `vec4 q = planAt(w);
      int k = int(vCls + 0.5);
      if (k == 0 && q.a > 0.30 && q.a < 0.50) k = 29;
      if (k == 41) diffuseColor.rgb = weathered(vec3(0.42, 0.40, 0.37) * (0.85 + 0.3 * vnoise(vec2(w.x + w.y, vWP.y) * 0.4)), n, w, 0.8);
      else if (k == 17) diffuseColor.rgb = weathered(uPal[k] * (0.80 + 0.32 * h21(floor(w / 2.3))), n, w, 0.8);
      else if (k > 0) { vec3 c = uPal[k]; water(c, glow, k, w, V, length(cameraPosition - vWP)); diffuseColor.rgb = c; }
      else {
        vec3 c = q.rgb;
        float px = max(fwidth(w.x), fwidth(w.y)), green = smoothstep(0.02, 0.10, c.g - max(c.r, c.b)), road = 1.0 - smoothstep(0.08, 0.26, abs(q.a - 0.667));
        c = mix(c, c * uGrassTint, green) * (0.90 + 0.18 * vnoise(w * 0.03) + 0.08 * vnoise(w * 0.21));
        c *= 1.0 + 0.16 * (vnoise(w * 0.9) - 0.5) * (1.0 - smoothstep(0.3, 1.2, px)); // the picture has one spot for 4 m: up close it needs some grain
        diffuseColor.rgb = weathered(c, vec3(0.0, 1.0, 0.0), w, 0.9);
        glow += LAMP * uNight * (0.010 + road * (0.055 + 0.16 * smoothstep(0.42, 0.85, vnoise(w * 0.045))));
      }`,
    glow: '',
  });
}

/** Tall and wide buildings, and blocks that stand for rows of houses: those get lots of their own colour, gaps between them, and roofs that differ. */
export function blockMaterial() {
  return lambert({
    name: 'beyond-blocks',
    vHead: 'attribute vec4 pcol;\nattribute vec2 fst;\nvarying vec3 vCol;\nflat varying vec3 vSt;',
    vBegin: 'vCol = pcol.rgb;\nvSt = vec3(fst, pcol.a * 3.14159 * 255.0 / 256.0);',
    fHead: 'varying vec3 vCol;\nflat varying vec3 vSt;',
    color: `vec3 c = pow(vCol, vec3(2.2));
      float st = vSt.x, sd = vSt.y, gap = 0.0;
      bool row = st > 63.5;
      if (row) {
        st -= 64.0;
        float a = dot(w, vec2(cos(vSt.z), -sin(vSt.z))) / 7.62 + sd * 0.37, e = fwidth(a), k = floor(a), h = h21(vec2(k, sd)), h2 = h21(vec2(k + 31.0, sd));
        vec3 other = h < 0.40 ? c : h < 0.56 ? c * vec3(1.35, 1.32, 1.25) : h < 0.70 ? c * 0.68 : h < 0.84 ? vec3(0.50, 0.46, 0.38) : n.y > 0.5 ? vec3(0.16, 0.155, 0.155) : vec3(0.31, 0.14, 0.09);
        c = mix(other, c * 1.02, smoothstep(0.5, 1.6, e));
        if (abs(dot(n.xz, vec2(cos(vSt.z), -sin(vSt.z)))) < 0.5) gap = band(fract(a), -0.5, 0.13, e) + band(fract(a), 0.985, 1.5, e); // not on the end walls
        c *= 1.0 - 0.55 * min(gap, 1.0);
      }
      if (n.y < 0.5) {
        bool glass = st > 11.5 && st < 12.5;
        float cw = glass ? 1.6 : 3.1, u = dot(w, vec2(-n.z, n.x)) / cw, v = vWP.y / 3.25;
        float px = max(fwidth(u), fwidth(v)), on = st < 0.5 || st > 13.5 ? 0.0 : 1.0 - min(gap, 1.0);
        vec2 id = floor(vec2(u, v));
        float b = band(fract(u), 0.24, 0.76, fwidth(u)) * band(fract(v), 0.25, 0.8, fwidth(v)), k = smoothstep(0.35, 1.0, px);
        float fr = 0.12 + 0.6 * pow(1.0 - max(dot(n, V), 0.0), 3.0);
        vec3 gl = mix(vec3(0.07, 0.085, 0.10), skyAt(reflect(-V, n)), glass ? 0.55 : fr);
        c = mix(c, gl, mix(b, 0.29, k) * on * 0.9);
        float sc = exp2(ceil(log2(max(px, 0.02) * 1.4))), lit = step(1.0 - uLitP, h21(id + sd)), lit2 = step(1.0 - uLitP * 0.42, h21(floor(vec2(u, v) / max(sc, 1.0)) + sd * 1.7));
        glow = vec3(1.0, 0.74, 0.44) * uNight * on * mix(b * lit, mix(0.16 * uLitP, 0.62 * lit2, 0.8), k) * 0.8;
        glow += c * LAMP * uNight * 0.22; // light of the street on the walls
      } else c *= 0.92 + 0.13 * vnoise(w * 0.12);
      diffuseColor.rgb = weathered(c, n, w, 1.0);`,
    glow: '',
  });
}

/** Bridges and raised tracks around the map. */
export function spanMaterial() {
  return lambert({
    name: 'beyond-spans',
    vHead: 'attribute float cls;\nflat varying float vCls;',
    vBegin: 'vCls = cls;',
    fHead: 'flat varying float vCls;\nuniform vec3 uPal[48];',
    // 44: the steel sides of the river bridges and of the L.
    color: 'int k = int(vCls + 0.5);\nvec3 c = k == 44 ? vec3(0.13, 0.055, 0.045) : uPal[k];\ndiffuseColor.rgb = weathered(c * (0.93 + 0.12 * vnoise(w * 0.2)), n, w, 0.8);\nglow += LAMP * uNight * (k == 1 || k == 2 ? 0.05 : 0.0);',
    glow: '',
  }, { side: THREE.DoubleSide });
}

/** The street lamps of the whole city as points of light. Close by, where the real ones stand, they are not drawn. */
export function lampPoints() {
  return new THREE.ShaderMaterial({
    name: 'beyond-lamps', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uNight: U.uNight, uFog: U.uFog, uScale: { value: 800 }, uFrom: { value: 560 } },
    vertexShader: `uniform float uNight, uScale, uFrom; uniform vec2 uFog; varying float vA;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0), p = viewMatrix * w;
        float r = length(p.xyz), f = 1.0 - exp(-pow(max(r - uFog.x, 0.0) * uFog.y, 1.2)) * (1.0 - smoothstep(9000.0, 16000.0, r)), px = uScale * 1.35 / r; // 1.35 m of glow, in pixels
        vA = uNight * (1.0 - f) * smoothstep(uFrom, uFrom + 260.0, r) * min(1.0, px * px / 3.2 + 0.10);
        gl_Position = projectionMatrix * p;
        gl_PointSize = vA < 0.004 ? 0.0 : clamp(px, 1.8, 7.0);
      }`,
    fragmentShader: 'varying float vA; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.70, 0.40) * vA * smoothstep(1.0, 0.25, d), 1.0); }',
  });
}
