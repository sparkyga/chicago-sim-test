import * as THREE from 'three';
import { LIB } from '../../render/glsl';
import { U } from '../../render/materials';
import { HIGH, INNER, HALF, TURN } from './plan';

/** Light of the lamp room: a lamp that can be moved, the sun through eight panes, and whatever comes from the sky. Everything in the room counts in metres of the room, so it looks
 *  the same whether one stands in it or sees it through the glass of the lantern from outside. */
export const L = {
  /** The bulb, and how bright it is. */
  uLamp: { value: new THREE.Vector4(1.1, 1.5, -1.2, 1) },
  /** Light from the sky, all around. */
  uSky: { value: new THREE.Color(0.4, 0.45, 0.5) },
  uSunC: { value: new THREE.Color(0, 0, 0) },
  /** The hand over the table: where it is, and how dark it makes what is under it. */
  uHand: { value: new THREE.Vector4(0, 9, 0, 0) },
};

const rad = (n: number) => n.toFixed(5);
/** `roomLight(p, n)`: p in the room, n the way a surface looks. */
export const LIGHT = /* glsl */ `
uniform vec4 uLamp, uHand; uniform vec3 uSky, uSunC;
float lattice(vec3 p, vec3 d) {
  float t = 1e3, u = 0.0;
  for (int i = 0; i < 8; i++) { float a = ${rad(TURN)} + (float(i) + 0.5) * 0.785398; vec2 m = vec2(cos(a), sin(a)); float k = dot(d.xz, m); if (k < 1e-3) continue; float s = (${rad(INNER)} - dot(p.xz, m)) / k; if (s < t) { t = s; u = dot(p.xz + d.xz * s, vec2(-m.y, m.x)); } }
  float y = p.y + d.y * t, e = 0.012 + t * 0.006, b = smoothstep(0.0, e, ${rad(HALF)} - 0.075 - abs(u));
  b *= smoothstep(0.0, e, abs(y - 2.42) - 0.035) * smoothstep(0.0, e, abs(y - 5.2) - 0.035) * smoothstep(0.0, e, ${rad(HIGH)} - 0.1 - y) * smoothstep(0.0, e, y - 0.2);
  return b;
}
vec3 roomLight(vec3 p, vec3 n) {
  vec3 c = uSky * (0.62 + 0.38 * n.y);
  #ifndef PLAIN
  float s = dot(n, uSunDir);
  if (s > 0.0 && uSunC.r > 0.01) c += uSunC * s * lattice(p + n * 0.004, uSunDir);
  #endif
  vec3 d = uLamp.xyz - p; float l2 = dot(d, d), l = sqrt(l2), down = d.y / l;
  // Its shade throws the light down; a little comes back from the table.
  float cone = smoothstep(-0.05, 0.42, down);
  c += vec3(1.0, 0.76, 0.46) * uLamp.w * (cone * max(0.0, dot(n, d) / l * 0.9 + 0.1) * 2.3 / (0.55 + l2) + 0.12 / (1.0 + l2 * 0.35));
  if (uHand.w > 0.0 && p.y < uHand.y) { vec2 q = p.xz - uHand.xz; q -= (uLamp.xz - uHand.xz) * (p.y - uHand.y) / max(0.3, uLamp.y - uHand.y); c *= 1.0 - uHand.w * exp(-dot(q, q) * 190.0); }
  return c;
}
`;

/** What a corner colour's alpha code means in here. */
export const K = { PLAIN: 0, WOOD: 1, BRASS: 2, KNIT: 3, GLOW: 4, PAPER: 5, GLOSS: 6, IRON: 7, WOODZ: 8 };

let plain = false;
/** Phones leave the bars of the windows out of the sunlight. Call it before anything is made. */
export const simple = (on: boolean) => { plain = on; };
/** A material of the lamp room. `vertex` sets `P` (place in the room), `N` and what else the fragment needs; `color` sets `c` and may add to `glow` and `gloss`. */
export function cosy(name: string, o: { vHead?: string; vertex: string; fHead?: string; color: string; uniforms?: Record<string, { value: unknown }>; flat?: boolean; both?: boolean; after?: string; clear?: boolean }) {
  const m = new THREE.ShaderMaterial({
    name: `lantern-${name}`, defines: plain ? { PLAIN: 1 } : {}, uniforms: { ...U, ...L, uTo: { value: new THREE.Matrix4() }, ...o.uniforms }, side: o.both ? THREE.DoubleSide : THREE.FrontSide, transparent: !!o.clear,
    vertexShader: /* glsl */ `uniform mat4 uTo;\nuniform float uTime;\nvarying vec3 vP, vNo, vW;\n${o.vHead ?? ''}\nvoid main() { vec3 P = position, N = normal;\n${o.vertex}\nvP = (uTo * vec4(P, 1.0)).xyz; vNo = mat3(uTo) * N; vW = (modelMatrix * vec4(P, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vP, vNo, vW;\n${LIB}\n${LIGHT}\n${o.fHead ?? ''}\nvoid main() {
      vec3 p = vP, n = ${o.flat ? 'normalize(cross(dFdx(vP), dFdy(vP)))' : 'normalize(vNo)'}, V = normalize(cameraPosition - vW), c = vec3(0.7), glow = vec3(0.0); float gloss = 0.0, alpha = 1.0;
      ${o.both ? 'if (!gl_FrontFacing) n = -n;' : ''}
      ${o.color}
      vec3 l = roomLight(p, n), o = c * l + glow;
      if (gloss > 0.0) { vec3 h = normalize(uLamp.xyz - p); float f = pow(1.0 - max(dot(n, V), 0.0), 4.0), s = max(dot(reflect(-V, n), h), 0.0); o += gloss * (uSky * (0.10 + 0.8 * f) + vec3(1.0, 0.8, 0.55) * uLamp.w * (pow(s, 90.0) * 1.6 + pow(s, 12.0) * 0.10)); }
      ${o.after ?? ''}
      gl_FragColor = vec4(o, alpha);
      #include <colorspace_fragment>
    }`,
  });
  m.userData.own = true;
  return m;
}

const inv = new THREE.Matrix4();
/** Something in the room that moves: its light follows. Its material has to be its own. */
export function moves<T extends THREE.Object3D>(o: T, room: THREE.Object3D): T {
  o.traverse((m) => { if (m instanceof THREE.Mesh && m.material instanceof THREE.ShaderMaterial && m.material.uniforms.uTo) { const to = m.material.uniforms.uTo.value as THREE.Matrix4; m.onBeforeRender = () => { to.multiplyMatrices(inv.copy(room.matrixWorld).invert(), m.matrixWorld); m.material.uniformsNeedUpdate = true; }; } });
  return o;
}

/** Everything in the room that is drawn with a Shape: wood, brass, wool, paper. */
export const furnish = (both = false) => cosy(both ? 'room2' : 'room', {
  both, vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;', vertex: 'vCol = pcol;', fHead: 'varying vec4 vCol;',
  color: /* glsl */ `int k = int(vCol.a * 255.0 + 0.5); c = pow(vCol.rgb, vec3(2.2));
    if (k == ${K.WOOD} || k == ${K.WOODZ}) { vec3 q = k == ${K.WOOD} ? p.xyz : p.zyx; float g = vnoise(vec2(q.x * 3.0, (q.z + q.y) * 60.0)) * 0.6 + vnoise(vec2(q.x * 14.0, (q.z + q.y) * 210.0)) * 0.4; c *= 0.80 + 0.36 * g; gloss = 0.12; }
    else if (k == ${K.BRASS}) { c *= 0.5; gloss = 1.0; }
    else if (k == ${K.KNIT}) { vec2 q = vec2(p.x + p.z, p.y) * 95.0; float f = max(fwidth(q.x), fwidth(q.y)); c *= mix(0.72 + 0.4 * abs(sin(q.x + 0.8 * abs(fract(q.y * 0.5) - 0.5))), 0.95, smoothstep(0.4, 1.4, f)); }
    else if (k == ${K.GLOW}) { glow = c * (0.5 + 1.3 * uLamp.w); }
    else if (k == ${K.GLOSS}) gloss = 0.55;
    else if (k == ${K.IRON}) { c *= 0.85 + 0.2 * vnoise(p.xy * 9.0 + p.z * 7.0); gloss = 0.2; }`,
});
