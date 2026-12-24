import * as THREE from 'three';
import { type Bending, lambert } from '../../../render/materials';
import { HUT } from './place';

/** Light behind the counter: two warm bulbs over the steel, and whatever comes in through the window. Wet things shine, steel mirrors the window, bread lets some light through,
 *  and the dog, the hands and whatever falls throw soft shadows, worked out from a few pills instead of a shadow map. */

/** Surfaces, as the last argument of the drawing calls. */
export const S = { STEEL: 40, PAN: 41, NEON: 42, WET: 43, PAPER: 44, BREAD: 45, SKIN: 46, PLASTIC: 47 } as const;
const BULBS = [[-1.3, 2.25, -8.95], [-1.3, 2.25, -7.31]] as const, w3 = (p: readonly number[]) => new THREE.Vector3(...HUT.world(p[0], p[1], p[2]));
export const PILLS = 5;
/** Ends of the pills in the world, with the radius in the first of each pair; none if that is 0. */
const pills = Array.from({ length: PILLS * 2 }, () => new THREE.Vector4());
export const LIGHT = {
  uBulb: { value: BULBS.map(w3) },
  /** Strength of the bulbs, how much of the light of the room is left, a red flash. */
  uGlow: { value: new THREE.Vector3(1, 1, 0) },
  uPill: { value: pills },
  uHut: { value: new THREE.Vector4(HUT.x, HUT.z, Math.cos(HUT.a), Math.sin(HUT.a)) }, uFloor: { value: HUT.y },
};
/** Something that throws a shadow, in the frame of the hut. */
export function pill(i: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number) {
  const [X, Y, Z] = HUT.world(ax, ay, az), [U, V, W] = HUT.world(bx, by, bz);
  pills[i * 2].set(X, Y, Z, r); pills[i * 2 + 1].set(U, V, W, 0);
}

const HEAD = /* glsl */ `
uniform vec3 uBulb[2]; uniform vec3 uGlow; uniform vec4 uPill[${PILLS * 2}]; uniform vec4 uHut; uniform float uFloor; uniform int uSkip;
vec3 hut(vec3 v) { return vec3(v.x * uHut.z - v.z * uHut.w, v.y, v.x * uHut.w + v.z * uHut.z); }
/** How much of a bulb is seen from here past the pills. */
float veil(vec3 p, vec3 L) {
  float s = 1.0;
  for (int i = 0; i < ${PILLS}; i++) {
    float r = uPill[i * 2].w;
    if (r <= 0.0 || ((uSkip >> i) & 1) == 1) continue;
    vec3 a = uPill[i * 2].xyz, ba = uPill[i * 2 + 1].xyz - a, oa = p - a;
    float u = dot(oa, L), d = dot(L, ba), bb = max(dot(ba, ba), 1e-6), ob = dot(oa, ba), k = clamp((ob - u * d) / max(bb - d * d, 1e-5), 0.0, 1.0);
    vec3 q = a + ba * k - p;
    float t = dot(q, L);
    if (t < -r) continue;
    float e = length(q - L * max(t, 0.0)) - r, soft = 0.006 + 0.20 * max(t, 0.0);
    s *= 1.0 - (1.0 - smoothstep(-soft, soft, e)) * 0.86 * smoothstep(-r, r * 0.4, t);
  }
  return s;
}
/** What a mirror sees from a place behind the counter: the window with the street in it, tiles, the ceiling. \`b\` is how blurred, up and down and sideways. */
vec3 around(vec3 p, vec3 R, vec2 b) {
  vec3 tile = vec3(0.62, 0.56, 0.45) * (0.34 + 0.5 * uGlow.x * smoothstep(2.4, 0.6, abs(p.z + 8.1))), o = tile * 0.55;
  if (R.x > 0.02) {
    float t = (-0.25 - p.x) / R.x; vec2 h = vec2(p.y + R.y * t, p.z + R.z * t); b *= 0.12 + t;
    float win = smoothstep(1.06 - b.x, 1.06 + b.x, h.x) * smoothstep(2.12 + b.x, 2.12 - b.x, h.x) * smoothstep(-9.3 - b.y, -9.3 + b.y, h.y) * smoothstep(-6.65 + b.y, -6.65 - b.y, h.y);
    vec3 street = mix(uSkyMid * 0.95, vec3(0.05, 0.055, 0.085) + LAMP * 0.10 * smoothstep(0.4, 1.0, vnoise(h * vec2(1.4, 3.1))), uNight);
    o = mix(mix(tile, vec3(0.75, 0.72, 0.65) * uGlow.x, smoothstep(2.5 - b.x, 2.5 + b.x, h.x)), street, win);
  }
  return o;
}`;
const COLOR = /* glsl */ `
  int k = int(vCol.a * 255.0 + 0.5);
  vec3 c = pow(vCol.rgb, vec3(2.2)), P = vec3(0.0), N = hut(n), E = hut(V), sum = vec3(0.0), shine = vec3(0.0);
  { vec3 q = vWP - vec3(uHut.x, uFloor, uHut.y); P = hut(q); }
  float gloss = 0.0, hard = 40.0, soft = 0.0, room = 0.40;
  if (k == 10) { gloss = 0.22; hard = 60.0; } else if (k == ${S.WET}) { gloss = 0.75; hard = 110.0; soft = 0.22; room = 0.52; } else if (k == ${S.NEON}) { gloss = 0.6; hard = 90.0; soft = 0.35; }
  else if (k == ${S.BREAD}) { soft = 0.30; gloss = 0.06; hard = 14.0; } else if (k == ${S.PAPER}) soft = 0.25; else if (k == ${S.SKIN}) { soft = 0.22; gloss = 0.05; hard = 18.0; } else if (k == ${S.PLASTIC}) { gloss = 0.9; hard = 160.0; soft = 0.2; }
  vec3 T = vec3(0.0, 0.0, 1.0); // scratches run along the counter
  if (k == ${S.STEEL}) {
    float a = h21(vec2(floor(P.x * 620.0), floor(P.z * 2.2 + h11(floor(P.x * 620.0)) * 7.0))), b = vnoise(vec2(P.x * 210.0, P.z * 3.0)), wear = vnoise(P.xz * vec2(9.0, 5.0));
    float fine = 1.0 - smoothstep(0.001, 0.004, fwidth(P.x));
    c *= 0.86 + 0.10 * mix(0.5, a, fine) + 0.10 * b * fine + 0.10 * wear;
    // A few deeper ones, any which way.
    vec2 g = P.xz * mat2(0.94, 0.34, -0.34, 0.94); float l = vnoise(vec2(g.x * 160.0, g.y * 2.0)); c *= 1.0 + 0.30 * smoothstep(0.86, 0.98, l) * fine;
    N = normalize(N + vec3((mix(0.5, a, fine) - 0.5) * 0.10, 0.0, 0.0));
  }
  for (int i = 0; i < 2; i++) {
    vec3 L = hut(uBulb[i] - vWP); float d2 = dot(L, L); L *= inversesqrt(d2);
    float f = 1.55 / (0.55 + d2), nl = dot(N, L), s = nl > -0.4 ? veil(vWP, normalize(uBulb[i] - vWP)) : 1.0;
    sum += vec3(1.0, 0.80, 0.56) * f * s * max((nl + soft) / (1.0 + soft), 0.0);
    vec3 H = normalize(L + E);
    if (k == ${S.STEEL}) { float th = dot(T, H); shine += vec3(1.0, 0.84, 0.62) * f * s * (0.55 * pow(max(1.0 - th * th, 0.0), 260.0) + 0.16 * pow(max(1.0 - th * th, 0.0), 40.0)) * smoothstep(0.0, 0.5, dot(N, H)); }
    else if (gloss > 0.0) shine += vec3(1.0, 0.90, 0.74) * f * s * gloss * pow(max(dot(N, H), 0.0), hard);
  }
  // The window: a wide cool light from the front.
  sum += mix(uSkyMid, vec3(0.055, 0.065, 0.11), uNight) * 0.75 * max((dot(N, vec3(0.80, 0.60, 0.0)) + 0.25) / 1.25, 0.0);
  sum *= vec3(uGlow.x); shine *= uGlow.x;
  if (k == ${S.STEEL} || k == ${S.PAN}) { float fr = 0.55 + 0.4 * pow(1.0 - max(dot(N, E), 0.0), 3.0); vec3 R = reflect(-E, N); glow += c * around(P, R, k == ${S.STEEL} ? vec2(0.55, 0.07) : vec2(0.2)) * fr * 1.15; room = 0.10; sum *= 0.34; if (k == ${S.PAN}) shine += around(P, R, vec2(0.1)) * 0.25; }
  else if (gloss > 0.3) shine += around(P, reflect(-E, N), vec2(0.08)) * gloss * (0.05 + 0.5 * pow(1.0 - max(dot(N, E), 0.0), 4.0));
  if (k == ${S.NEON}) glow += c * vec3(0.55, 0.75, 0.55) * 0.5;
  if (k == 12) { glow += c * 1.4 * uGlow.x; room = 0.2; }
  c = mix(c, c * vec3(1.6, 0.5, 0.45), uGlow.z * 0.5);
  glow += c * sum * 0.92 + shine;
  diffuseColor.rgb = c * room * uGlow.y;`;

/** `skip`: a bit for each pill that throws no shadow on this. */
export function food(name = 'food', o: { skip?: number; bend?: Bending; both?: boolean } = {}) {
  const { bend } = o, m = lambert({
    name: `rush${o.both ? '2' : ''}${bend ? `-${bend.name}` : ''}`,
    uniforms: { ...LIGHT, uSkip: { value: o.skip ?? 0 }, ...bend?.uniforms },
    ...(bend ? { vNormal: `${bend.call}\nvec3 objectNormal = nv;` } : {}),
    vHead: `${bend?.head ?? ''}\nattribute vec4 pcol;\nvarying vec4 vCol;`, vBegin: `${bend ? 'transformed = pv;\n' : ''}vCol = pcol;`,
    fHead: `varying vec4 vCol;\n${HEAD}`, color: COLOR, glow: '',
  }, o.both ? { side: THREE.DoubleSide } : {});
  m.userData.own = true; m.userData.kind = name;
  return m;
}
