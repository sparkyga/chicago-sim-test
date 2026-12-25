import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';
import { bodies, BODY as LOOKUP, bodyUniform, CABINS, CODE, LAMPS, WINTER } from '../../render/bodies';
import { cabin, CABIN_V, COACH, crew } from '../../render/cabin';
import { contactMaterial, quad } from '../../render/contact';
import { lambert, U } from '../../render/materials';
import { coarse } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { BUS, CYCLE, TAXI, type Car } from './traffic';
import type { Net } from './net';
import { Beacons } from './beacons';
import { AMBER_A, AMBER_B, BLUE_A, CABS, GREEN, JOBS, RED_B, RIG, rigGeometry, rigUniform, WORDS, words } from './rigs';

/** Alpha codes of the vertex colours in this file. */
const { PAINT, CAP, HEAD, TAIL, LEFT: BLINK_L, RIGHT: BLINK_R, GLASS, SIGN, SLAB } = CODE, ROUTE = 8, TOP = 10, LOW = 11, SKIN = 12, INSIDE = 13;
const TYRE = 0x2b2b2d, DARK = 0x1c2429, WHITE = 0xffffff;
/** Height of a row in the picture of the bus signs, in pixels, and the routes in the order of the rows. */
const ROW = 72;
const ROUTES: [number, string][] = [[8, 'Halsted'], [9, 'Ashland'], [11, 'Lincoln'], [22, 'Clark'], [36, 'Broadway'], [49, 'Western'], [50, 'Damen'], [56, 'Milwaukee'], [70, 'Division'], [72, 'North'], [73, 'Armitage'], [74, 'Fullerton'], [76, 'Diversey'], [77, 'Belmont'], [80, 'Irving Park'], [151, 'Sheridan'], [152, 'Addison'], [156, 'LaSalle']];

type Geo = { S: Shape; wheel: number[] };

/** City bus, 12 m long, in the colours of the one in the garage. */
function bus(): Geo & { uv: number[] } {
  const S = new Shape(), wheel: number[] = [], uv: number[] = [], L = 6, hw = 1.27, h = 2.98, PALE = 0xf2f3f1;
  const mark = (w: number, f: () => void) => { const a = S.v; f(); for (let i = a; i < S.v; i++) { wheel[i] = w; uv[i * 2] ??= 0; uv[i * 2 + 1] ??= 0; } };
  const z = (y: number) => hw - (0.05 * (y - 0.35)) / 2.63, prof = [[-L, 0.35], [L - 0.05, 0.35], [L + 0.08, 0.7], [L, 2.7], [L - 0.35, h], [-L + 0.15, h], [-L, 2.8]];
  mark(0, () => {
    for (let i = 0; i < prof.length; i++) { const [a, b] = [prof[i], prof[(i + 1) % prof.length]]; S.quad([a[0], a[1], z(a[1])], [a[0], a[1], -z(a[1])], [b[0], b[1], -z(b[1])], [b[0], b[1], z(b[1])], PALE, PAINT); }
    for (const s of [1, -1]) {
      for (let i = 0; i < prof.length; i++) { const [a, b] = [prof[i], prof[(i + 1) % prof.length]], p = [0, 1.6, s * z(1.6)], q = [a[0], a[1], s * z(a[1])], r = [b[0], b[1], s * z(b[1])]; if (s > 0) S.quad(p, q, r, p, PALE, PAINT); else S.quad(p, r, q, p, PALE, PAINT); }
      const q = (x0: number, x1: number, y0: number, y1: number, c: number, m: number, o = 0.014) => { const p = [[x0, y0, s * (z(y0) + o)], [x1, y0, s * (z(y0) + o)], [x1, y1, s * (z(y1) + o)], [x0, y1, s * (z(y1) + o)]]; if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], c, m); };
      q(-5.8, 5.75, 0.62, 0.86, 0x1f62a8, 0); q(-5.8, 5.75, 0.88, 0.95, 0xc8102e, 0);
      for (let i = 0; i < 7; i++) if (!(s > 0 && (i === 6 || i === 3))) q(-5.6 + i * 1.6, -4.12 + i * 1.6, 1.25, 2.35, DARK, GLASS);
      if (s > 0) for (const x of [4.05, -0.75]) q(x, x + 1.25, 0.42, 2.45, 0x5b5648, INSIDE, 0.012);
      for (const x of [3.35, -3.1]) for (let i = 0; i < 6; i++) { const e = (k: number): number[] => { const y = 0.48 + Math.sin((k / 6) * Math.PI) * 0.6; return [x + Math.cos((k / 6) * Math.PI) * 0.6, y, s * (z(y) + 0.01)]; }, p = [x, 0.48, s * (z(0.48) + 0.01)]; if (s > 0) S.quad(p, e(i), e(i + 1), p, 0x121314); else S.quad(p, e(i + 1), e(i), p, 0x121314); }
      S.quad(...([[L + 0.075, 0.55, s * 0.9 + 0.17], [L + 0.075, 0.55, s * 0.9 - 0.17], [L + 0.075, 0.76, s * 0.9 - 0.17], [L + 0.075, 0.76, s * 0.9 + 0.17]] as [number[], number[], number[], number[]]), 0xfff5dc, HEAD);
      S.quad(...([[-L - 0.02, 0.8, s * 1.05 - 0.08], [-L - 0.02, 0.8, s * 1.05 + 0.08], [-L - 0.02, 1.15, s * 1.05 + 0.08], [-L - 0.02, 1.15, s * 1.05 - 0.08]] as [number[], number[], number[], number[]]), 0xc31818, TAIL);
      S.box(L + 0.12, 2.1, s * 1.36, 0.1, 0.4, 0.18, 0x17191b);
    }
    S.quad([L + 0.082, 1.15, 1.13], [L + 0.082, 1.15, -1.13], [L + 0.036, 2.33, -1.12], [L + 0.036, 2.33, 1.12], DARK, GLASS);
    S.quad([-L - 0.012, 1.5, -1], [-L - 0.012, 1.5, 1], [-L - 0.012, 2.4, 1], [-L - 0.012, 2.4, -1], DARK, GLASS);
    S.box(-1.5, 3.08, 0, 3.4, 0.24, 1.8, 0xe5e6e3, 0, 'b'); S.box(L + 0.05, 0.45, 0, 0.16, 0.24, 2.4, 0x3a4045); S.box(-L - 0.04, 0.45, 0, 0.1, 0.24, 2.4, 0x3a4045);
  });
  // Two doors of two leaves each. In the shader 3 slides back and 4 slides on.
  for (const x of [4.05, -0.75]) for (const [k, a] of [[3, x], [4, x + 0.625]]) mark(k, () => { const f = (x0: number, x1: number, y0: number, y1: number, c: number, m: number, o: number) => S.quad([x0, y0, z(y0) + o], [x1, y0, z(y0) + o], [x1, y1, z(y1) + o], [x0, y1, z(y1) + o], c, m); f(a, a + 0.625, 0.42, 2.45, 0x55606a, 0, 0.02); f(a + 0.05, a + 0.575, 0.52, 2.38, DARK, GLASS, 0.028); });
  // Signs: route and street in front, the number at the door side, the driver side and behind.
  const sign = (a: number[], b: number[], c: number[], d: number[], u: number) => mark(0, () => { const v = S.v; S.quad(a, b, c, d, 0x101214, ROUTE); [[0, 0], [u, 0], [u, 1], [0, 1]].forEach(([p, q], i) => { uv[(v + i) * 2] = p; uv[(v + i) * 2 + 1] = q; }); });
  sign([L + 0.065, 2.4, 0.95], [L + 0.065, 2.4, -0.95], [L + 0.05, 2.67, -0.95], [L + 0.05, 2.67, 0.95], 1);
  sign([3.0, 2.42, z(2.4) + 0.02], [3.7, 2.42, z(2.4) + 0.02], [3.7, 2.66, z(2.6) + 0.02], [3.0, 2.66, z(2.6) + 0.02], 0.24);
  sign([3.7, 2.42, -z(2.4) - 0.02], [3.0, 2.42, -z(2.4) - 0.02], [3.0, 2.66, -z(2.6) - 0.02], [3.7, 2.66, -z(2.6) - 0.02], 0.24);
  sign([-L - 0.016, 2.45, -0.35], [-L - 0.016, 2.45, 0.35], [-L - 0.016, 2.69, 0.35], [-L - 0.016, 2.69, -0.35], 0.24);
  for (const [x, k] of [[-3.1, -1], [3.35, 1]]) for (const s of [1, -1]) mark(k, () => S.wheel(x, 0.48, s * 1.1, 0.48, 0.3, 14, TYRE, 0xc2c7ca));
  return { S, wheel, uv };
}

/** Bicycle and rider. Legs are bent in the shader: `limb` is 1 for a thigh, 2 for a shin, with the side as its sign. */
function cycle(): Geo & { limb: number[] } {
  const S = new Shape(), wheel: number[] = [], limb: number[] = [], P = WHITE;
  const mark = (w: number, l: number, f: () => void) => { const a = S.v; f(); for (let i = a; i < S.v; i++) { wheel[i] = w; limb[i] = l; } };
  mark(0, 0, () => {
    S.tube([[-0.08, 0.31, 0], [0.37, 0.8, 0]], [0.022, 0.02], 5, P, PAINT); S.tube([[-0.2, 0.8, 0], [0.35, 0.86, 0]], [0.018, 0.018], 5, P, PAINT); S.tube([[-0.08, 0.3, 0], [-0.22, 0.92, 0]], [0.02, 0.016], 5, P, PAINT);
    S.tube([[-0.53, 0.34, 0], [-0.08, 0.31, 0]], [0.014, 0.014], 4, P, PAINT); S.tube([[-0.53, 0.34, 0], [-0.19, 0.8, 0]], [0.012, 0.012], 4, P, PAINT); S.tube([[0.53, 0.34, 0], [0.38, 0.98, 0]], [0.014, 0.018], 5, P, PAINT);
    S.tube([[0.34, 1.04, 0.24], [0.4, 1.02, 0], [0.34, 1.04, -0.24]], [0.013, 0.013, 0.013], 5, 0x22262a); S.box(-0.25, 0.95, 0, 0.26, 0.06, 0.13, 0x1a1c1e);
    S.box(0.47, 0.92, 0, 0.05, 0.07, 0.07, 0xfff5dc, HEAD); S.box(-0.4, 0.82, 0, 0.04, 0.07, 0.07, 0xc31818, TAIL);
    // Rider: back, arms, head and helmet.
    S.tube([[-0.26, 0.98, 0], [-0.2, 1.08, 0], [-0.06, 1.33, 0], [0.04, 1.47, 0]], [[0.13, 0.11], [0.15, 0.115], [0.18, 0.12], [0.12, 0.08]], 8, P, TOP);
    for (const s of [1, -1]) { S.tube([[0.02, 1.42, s * 0.18], [0.16, 1.22, s * 0.24], [0.33, 1.06, s * 0.22]], [0.05, 0.042, 0.03], 5, P, TOP); S.ball(0.35, 1.05, s * 0.22, 0.035, 0.03, 0.035, 5, P, SKIN); }
    S.tube([[0.03, 1.46, 0], [0.08, 1.55, 0]], [0.05, 0.047], 5, P, SKIN); S.ball(0.11, 1.63, 0, 0.1, 0.12, 0.085, 8, P, SKIN); S.ball(0.1, 1.68, 0, 0.135, 0.105, 0.1, 8, P, PAINT, 0, 1);
  });
  for (const s of [1, -1]) for (const k of [1, 2]) mark(0, k * s, () => { // along x from 0 to 1, bent into place later
    S.tube([[0, 0, 0], [1, 0, 0]], k === 1 ? [0.078, 0.055] : [0.055, 0.038], 6, P, k === 1 ? LOW : LOW, false);
    if (k === 2) S.box(1, -0.02, 0, 0.09, 0.1, 0.08, 0x2a2a2c);
  });
  for (const [x, k] of [[-0.53, -1], [0.53, 1]]) mark(k, 0, () => {
    const r = 0.34, n = 14;
    for (let i = 0; i < n; i++) { const p = (j: number, q: number, z: number) => [x + Math.cos((j / n) * 6.2832) * q, 0.34 + Math.sin((j / n) * 6.2832) * q, z]; S.quad(p(i, r, 0.02), p(i + 1, r, 0.02), p(i + 1, r - 0.045, 0.02), p(i, r - 0.045, 0.02), TYRE); S.quad(p(i + 1, r, -0.02), p(i, r, -0.02), p(i, r - 0.045, -0.02), p(i + 1, r - 0.045, -0.02), TYRE); S.quad(p(i, r, 0.02), p(i, r, -0.02), p(i + 1, r, -0.02), p(i + 1, r, 0.02), TYRE); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; S.beam([x, 0.34, 0], [x + Math.cos(a) * 0.3, 0.34 + Math.sin(a) * 0.3, 0], 0.012, 0xb9bdc0); }
  });
  return { S, wheel, limb };
}

const GLSL = /* glsl */ `
attribute vec4 at;   // x, y, z, yaw
attribute vec4 mo;   // pitch, roll, distance rolled, size
attribute vec4 kd;   // body and 16 more for a taxi, brake, blinker (2 for both), angle of the front wheels. Bus: that angle, or 10 and how far the doors are open; ... ; row of the sign
attribute vec3 tint;
varying vec4 vCol;
varying vec3 vTint;
flat varying vec4 vKd;
vec3 raw;
void turnXY(vec2 o, float a) { float c = cos(a), s = sin(a); vec2 d = cp.xy - o; cp.xy = o + vec2(d.x * c - d.y * s, d.x * s + d.y * c); cn.xy = vec2(cn.x * c - cn.y * s, cn.x * s + cn.y * c); }
/** Front wheels: o is the hub, a the angle to the left. */
void steer(vec2 o, float a) { float c = cos(a), s = sin(a); vec2 d = cp.xz - o; cp.xz = o + vec2(d.x * c + d.y * s, d.y * c - d.x * s); cn.xz = vec2(cn.x * c + cn.z * s, cn.z * c - cn.x * s); }
void stand() {
  raw = cp; // before it is turned into the world
  cp *= mo.w;
  float c = cos(mo.y), s = sin(mo.y);
  cp.yz = vec2(cp.y * c - cp.z * s, cp.y * s + cp.z * c); cn.yz = vec2(cn.y * c - cn.z * s, cn.y * s + cn.z * c);
  turnXY(vec2(0.0), mo.x);
  float a = at.w + 1.5707963; c = cos(a); s = sin(a);
  cp = vec3(cp.x * c + cp.z * s, cp.y, -cp.x * s + cp.z * c) + at.xyz; cn = vec3(cn.x * c + cn.z * s, cn.y, -cn.x * s + cn.z * c);
}
`;
const OWN = 'attribute vec4 pcol;\nattribute float wh;\nvec3 cp, cn;\n';
const HEADER: Record<string, string> = { car: LOOKUP, bus: OWN, cycle: OWN, job: RIG };
const BODY: Record<string, string> = {
  car: `void body() {
      int k = int(kd.x + 0.5);
      part(k & 15);
      if (wh != 0.0 && position.y < 0.5) { turnXY(vec2(hub, hubY), -mo.z / hubY); if (abs(wh) < 5.0) steer(vec2(hub, wh), kd.w); }
      if (abs(pcol.a - ${SIGN}.0) < 0.5 && k < 16) cp = vec3(0.0, 1.0, 0.0);
      #ifdef CASTS
        cp.xz *= vec2(0.965, 0.94); // what throws the shadow is a hand smaller, or its own back would have stripes
      #endif
      stand();
    }`,
  job: `void body() {
      part(int(kd.x + 0.02)); float packs = fract(kd.x + 0.02) * 1.25;
      if (wh > 20.0) turnXY(vec2(-3.3, 2.28), -0.95 * packs); // the blade in the mouth of the garbage truck
      else if (wh != 0.0) { turnXY(vec2(hub, hubY), -mo.z / hubY); if (abs(wh) < 5.0) steer(vec2(hub, wh), kd.w); }
      stand();
    }`,
  bus: `attribute vec2 suv; varying vec2 vS;
    void body() {
      cp = position; cn = normal; vS = suv;
      if (wh > 2.5) { float o = max(0.0, kd.x - 10.0); cp.x += (wh < 3.5 ? -0.56 : 0.56) * o; cp.z += 0.07 * min(1.0, o * 4.0); }
      else if (wh != 0.0) { turnXY(vec2(wh < 0.0 ? -3.1 : 3.35, 0.48), -mo.z / 0.48); if (wh > 0.0 && kd.x < 5.0) steer(vec2(3.35, sign(cp.z) * 1.1), kd.x); }
      stand();
    }`,
  cycle: `attribute float limb;
    void body() {
      cp = position; cn = normal;
      if (wh != 0.0) turnXY(vec2(sign(wh) * 0.53, 0.34), -mo.z / 0.34);
      if (limb != 0.0) { // hip and pedal are given, the knee follows
        float sd = sign(limb), a = -mo.z / 0.95 + (sd > 0.0 ? 0.0 : 3.14159);
        vec2 H = vec2(-0.22, 0.98), F = vec2(-0.08 + cos(a) * 0.17, 0.33 + sin(a) * 0.17), d = F - H;
        float l = length(d), h = sqrt(max(0.0, 0.43 * 0.43 - l * l * 0.25));
        vec2 K = (H + F) * 0.5 + vec2(-d.y, d.x) / l * h, A = abs(limb) < 1.5 ? H : K, B = abs(limb) < 1.5 ? K : F, u = normalize(B - A), n = vec2(-u.y, u.x);
        cp = vec3(A + (B - A) * cp.x + n * cp.y, cp.z + sd * mix(0.09, 0.11, cp.x)); cn = vec3(u * cn.x + n * cn.y, cn.z);
      }
      stand();
    }`,
};

/** Bodies without a back seat: pickup and delivery van. */
const ALONE = new Set([3, 5]);

function material(name: 'car' | 'bus' | 'cycle' | 'job', signs?: THREE.Texture) {
  const inside = name !== 'cycle', look = name === 'car' || name === 'job';
  const m = lambert({
    name: `street-${name}`,
    vHead: `${HEADER[name]}${GLSL}${BODY[name]}${inside ? CABIN_V : ''}`,
    vNormal: `body();${inside ? ' vIn = raw; vEye = homeward(cameraPosition, at, mo.x, mo.y, mo.w); vWho = who;' : ''}\nvec3 objectNormal = cn;`,
    vBegin: 'transformed = cp;\nvCol = pcol; vTint = tint; vKd = kd;',
    uniforms: { ...(signs ? { uSigns: { value: signs } } : {}), ...(name === 'car' ? { uBody: bodyUniform } : name === 'job' ? { uRigs: rigUniform } : {}) },
    fHead: `varying vec4 vCol;\nvarying vec3 vTint;\nflat varying vec4 vKd;\n${signs ? 'uniform sampler2D uSigns;\nvarying vec2 vS;' : ''}${name === 'cycle' ? 'uniform float uNone;' : ''}${inside ? `uniform float uGreen;${WINTER}${cabin(name === 'job' ? CABS : CABINS)}` : ''}${name === 'bus' ? COACH : ''}`,
    color: `int k = int(vCol.a${look ? '' : ' * 255.0'} + 0.5);
      vec3 c = pow(vCol.rgb, vec3(2.2));
      float blink = step(0.5, fract(uTime * 1.35));
      if (k == ${PAINT} || k == ${CAP}) { c *= vTint; float f = 0.05 + 0.7 * pow(1.0 - max(dot(n, V), 0.0), 4.0); glow = skyAt(reflect(-V, n)) * f * 0.55; }
      else if (k == ${SLAB}) glow = skyAt(reflect(-V, n)) * (0.05 + 0.6 * pow(1.0 - max(dot(n, V), 0.0), 4.0));
      else if (k == ${GLASS}) { float f = 0.05 + 0.6 * pow(1.0 - max(dot(n, V), 0.0), 4.0); glow = skyAt(reflect(-V, n)) * f; ${look ? `int b = int(vKd.x + ${name === 'job' ? '0.02' : '0.5'}); vec4 q = cabin(b % 16, distance(vWP, cameraPosition));` : name === 'bus' ? 'vec4 q = coach(distance(vWP, cameraPosition));' : 'vec4 q = vec4(0.0);'} c *= 1.0 - q.a; glow += q.rgb * q.a * (1.0 - f) * vec3(0.86, 0.9, 0.88); }
      else if (k == ${HEAD}) glow = vec3(1.0, 0.95, 0.84) * (0.06 + 3.0 * uNight);
      else if (k == ${TAIL}) glow = c * (0.05 + 1.5 * uNight + 2.4 * ${name === 'job' ? 'mod(vKd.y, 2.0)' : 'vKd.y'});
      else if (k == ${BLINK_L}) glow = c * 2.6 * step(0.5, max(-vKd.z, vKd.z - 1.0)) * blink;
      else if (k == ${BLINK_R}) glow = c * 2.6 * step(0.5, vKd.z) * blink;
      else if (k == ${SIGN}) glow = c * (0.25 + 1.3 * uNight);
      ${name === 'job' ? `else if (k == ${WORDS}) { if (texture2D(uSigns, vS).r < 0.5) discard; }
      else if (k >= ${BLUE_A} && k <= ${GREEN}) { // lamps that flash: twice in a row on one side, then on the other; amber ones once
        float u = fract(uTime * (k >= ${AMBER_A} ? 1.1 : 1.6) + ((k - ${BLUE_A}) % 2 == 1 ? 0.5 : 0.0)), on = step(1.5, vKd.y) * (k >= ${AMBER_A} && k <= ${AMBER_B} ? step(u, 0.3) : step(u, 0.14) + step(0.22, u) * step(u, 0.36));
        if (k == ${RED_B}) c = mix(c, vec3(0.9), on * step(0.5, fract(uTime * 0.8))); glow = c * (0.08 + 5.0 * on); c *= 0.6; }` : ''}
      ${name === 'bus' ? `else if (k == ${ROUTE}) { vec3 t = texture2D(uSigns, vec2(vS.x, 1.0 - (vKd.w + 1.0 - vS.y) / ${ROUTES.length}.0)).rgb; c = t * 0.15 + 0.004; glow = t * 1.15; }` : ''}
      ${name === 'bus' ? `else if (k == ${INSIDE}) glow = c * (0.25 + 0.9 * uNight);` : ''}
      ${name === 'cycle' ? `else if (k == ${TOP}) c = tintOf(vKd.x); else if (k == ${LOW}) c = vec3(0.045, 0.055, 0.075); else if (k == ${SKIN}) c = tintOf(vKd.w);` : ''}
      diffuseColor.rgb = ${inside ? `wintry(c, n, vec4(vIn, abs(vWho.x)), ${name === 'bus' ? `k == ${GLASS} ? -1.0 : step(2.9, vIn.y)` : `k == ${CAP} || k == ${SLAB} ? 1.0 : k == ${GLASS} ? -1.0 : 0.0`}, true, glow)` : 'weathered(c, n, w, 0.95)'};`,
  });
  m.shadowSide = THREE.DoubleSide; // the roof throws the shadow: the underside is too close to the road
  return m;
}

/** Shadows need the same bending of the shape. */
function shade(name: 'car' | 'bus' | 'cycle' | 'job') {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.customProgramCacheKey = () => `street-${name}-depth`;
  m.onBeforeCompile = (s) => { s.uniforms.uTime = U.uTime; if (name === 'job') s.uniforms.uRigs = rigUniform; else s.uniforms.uBody = bodyUniform; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n#define CASTS\nuniform float uTime;\n${HEADER[name]}${GLSL}${BODY[name]}`).replace('#include <begin_vertex>', 'body();\nvec3 transformed = cp;'); };
  return m;
}

const FIELDS: [string, number][] = [['at', 4], ['mo', 4], ['kd', 4], ['who', 4], ['tint', 3]];
class Batch {
  readonly mesh: THREE.Mesh;
  private a: Record<string, THREE.InstancedBufferAttribute> = {};
  private box = new THREE.Box3(); private at = new THREE.Vector3();
  n = 0;
  constructor(readonly max: number, g: THREE.InstancedBufferGeometry, mat: THREE.Material, depth: THREE.Material) {
    for (const [k, s] of FIELDS) { const b = (this.a[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s)); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); }
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.customDepthMaterial = depth;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    g.boundingSphere = new THREE.Sphere();
  }
  start() { this.n = 0; this.box.makeEmpty(); }
  put(c: Car, size: number, body: number, blink: number, last: number) {
    if (this.n >= this.max) return;
    const i = this.n++, A = this.a;
    A.at.setXYZW(i, c.x, c.y, c.z, c.yaw); A.mo.setXYZW(i, c.pitch, c.roll, c.spin, size); A.kd.setXYZW(i, body, c.brake + (c.flash ? 2 : 0), blink, last);
    attend(c); const [seed, also] = crew(c.id, c.kind === TAXI); A.who.setXYZW(i, seed, c.eyes.turn, c.eyes.fore, c.job > 1 || (c.kind !== BUS && ALONE.has(body & 15)) ? also & 1 : also);
    tint.setHex(c.tint, THREE.SRGBColorSpace); A.tint.setXYZ(i, tint.r, tint.g, tint.b);
    this.box.expandByPoint(this.at.set(c.x, c.y, c.z));
  }
  /** Not in the far half of the shadows: too small for it, or too few. */
  small = false;
  /** Hand on where all of them are, for the shade under them: `long` and `wide` are half its size. */
  copy(o: Shades, long: number, wide: number) { o.add(this.a.at.array as Float32Array, this.a.mo.array as Float32Array, this.n, long, wide); }
  /** The same, each with a shade of its own size. */
  each(o: Shades, half: (i: number) => [number, number]) { const at = this.a.at.array as Float32Array, mo = this.a.mo.array as Float32Array; for (let i = 0; i < this.n; i++) o.add(at.subarray(i * 4), mo.subarray(i * 4), 1, ...half(i)); }
  /** Of those put in, all throw a shadow and the first `seen` are drawn. */
  end(seen = this.n) {
    const g = this.mesh.geometry as THREE.InstancedBufferGeometry;
    g.instanceCount = seen;
    this.mesh.visible = this.n > 0;
    const all = this.n; this.mesh.onBeforeShadow = (_r, _o, _c, sun) => { g.instanceCount = this.small && coarse(sun) ? 0 : all; }; this.mesh.onAfterShadow = () => { g.instanceCount = seen; };
    if (this.n) { this.box.getBoundingSphere(g.boundingSphere!); g.boundingSphere!.radius += 7; } // so that nobody draws what is out of sight
    if (this.n) for (const [k, s] of FIELDS) { const b = this.a[k]; b.clearUpdateRanges(); b.addUpdateRange(0, this.n * s); b.needsUpdate = true; }
  }
}
const tint = new THREE.Color();
/** Hands and head of the driver go with the bend the car is in. */
function attend(c: Car) {
  const e = c.eyes, now = U.uTime.value, dt = now - e.t;
  if (dt <= 0) return;
  if (dt < 0.4) { const w = Math.atan2(Math.sin(c.yaw - e.yaw), Math.cos(c.yaw - e.yaw)) / dt, k = 1 - Math.exp(-6 * dt); if (c.v > 0.6) e.turn += (Math.max(-1, Math.min(1, (6 * w) / Math.max(2, c.v))) - e.turn) * k; e.fore += (Math.max(-0.05, Math.min(0.09, -((c.v - e.v) / dt) * 0.014)) - e.fore) * k * 0.7; }
  e.t = now; e.yaw = c.yaw; e.v = c.v;
}

function geometry(g: Geo, more: Record<string, [ArrayLike<number>, number]> = {}) {
  const s = g.S.done(), I = new THREE.InstancedBufferGeometry();
  I.setAttribute('position', new THREE.BufferAttribute(s.pos, 3)); I.setAttribute('normal', new THREE.BufferAttribute(s.nrm, 4, true)); I.setAttribute('pcol', new THREE.BufferAttribute(s.col, 4, true));
  I.setIndex(new THREE.BufferAttribute(s.idx, 1));
  I.setAttribute('wh', new THREE.BufferAttribute(new Float32Array(g.wheel), 1));
  for (const [k, [a, n]] of Object.entries(more)) I.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
  return I;
}
const SKINS = [0xf3cfb3, 0xc78a5f, 0x9a6038, 0x4b2c1c], SHIRTS = [0x8a4a46, 0x4b5f7d, 0x5f7a64, 0x9a8a55, 0x6b6f76, 0xb7b1a4];
/** Palette of the riders: shirts first, then skins. */
export const RIDER = { shirts: SHIRTS.length, skins: SKINS.length };

const SHADE = contactMaterial('car', 'float a = at.w + 1.5707963, c = cos(a), s = sin(a); vec2 k = q * size * mo.w; p = vec3(k.x * c + k.y * s, 0.05 + k.x * sin(mo.x), k.y * c - k.x * s) + at.xyz;', 'attribute vec4 at, mo; attribute vec2 size;');
/** What lies in the dark under all of them, in one call. */
class Shades {
  readonly mesh: THREE.Mesh; private n = 0; private a: [THREE.InstancedBufferAttribute, number][] = [];
  constructor(readonly max: number) {
    const g = new THREE.InstancedBufferGeometry(), q = quad(); g.setAttribute('position', q.getAttribute('position')); g.setIndex(q.getIndex()); g.instanceCount = 0;
    for (const [k, s] of [['at', 4], ['mo', 4], ['size', 2]] as const) { const b = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); this.a.push([b, s]); }
    this.mesh = new THREE.Mesh(g, SHADE); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; this.mesh.visible = false;
  }
  start() { this.n = 0; }
  add(at: Float32Array, mo: Float32Array, n: number, long: number, wide: number) {
    const [[A], [M], [S]] = this.a, a = A.array, m = M.array, s = S.array; n = Math.min(n, this.max - this.n);
    for (let i = 0, o = this.n * 4; i < n * 4; i++, o++) { a[o] = at[i]; m[o] = mo[i]; }
    for (let i = 0, o = this.n * 2; i < n; i++) { s[o++] = long; s[o++] = wide; }
    this.n += n;
  }
  end() { (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n; this.mesh.visible = this.n > 0; if (this.n) for (const [b, s] of this.a) { b.clearUpdateRanges(); b.addUpdateRange(0, this.n * s); b.needsUpdate = true; } }
}
/** Draws all vehicles: four meshes, a fifth while somebody is there who works in the street, one for the shade under them, and one for the light they throw at night. */
export class Fleet {
  readonly root = new THREE.Group();
  private near: Batch; private far: Batch; private buses: Batch; private bikes: Batch; /** Who works in the street: see rigs.ts. */ private jobs: Batch; readonly beacons = new Beacons(); private atWork: Car[] = [];
  private glow: Glow;
  private close: Car[] = [];
  private shades = new Shades(428);
  /** Drawn in the last frame, for tests. */
  drawn = { near: 0, far: 0, bus: 0, bike: 0, job: 0 };

  /** `road` is the height of the pavement at a place, not higher than the third number. */
  constructor(private net: Net, private road: (x: number, z: number, high: number) => number) {
    const map = paint(512, ROW * ROUTES.length, (c, w, h) => {
      c.fillStyle = '#08090a'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffb22e'; c.textBaseline = 'middle';
      ROUTES.forEach(([n, name], i) => { c.font = `700 60px ${DISPLAY}`; c.textAlign = 'center'; c.fillText(String(n), w * 0.12, (i + 0.54) * ROW, w * 0.2); c.textAlign = 'left'; c.fillText(name, w * 0.28, (i + 0.54) * ROW, w * 0.68); });
    });
    map.colorSpace = THREE.SRGBColorSpace;
    const pals = [...SHIRTS, ...SKINS].map((h) => { const c = new THREE.Color().setHex(h, THREE.SRGBColorSpace); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; });
    const rider = material('cycle'), base = rider.onBeforeCompile;
    rider.onBeforeCompile = (s, r) => { base.call(rider, s, r); s.fragmentShader = s.fragmentShader.replace('uniform float uNone;', `const vec3 PAL[${pals.length}] = vec3[](${pals.join(', ')});\nvec3 tintOf(float i) { return PAL[int(i + 0.5)]; }`); };
    const paintJob = material('car'), dark = shade('car');
    this.near = new Batch(48, bodies(new THREE.InstancedBufferGeometry(), 0), paintJob, dark);
    this.near.mesh.castShadow = false; // the simple cars do that for them
    this.far = new Batch(420, bodies(new THREE.InstancedBufferGeometry(), 1), paintJob, dark);
    const b = bus(), y = cycle();
    this.buses = new Batch(8, geometry(b, { suv: [b.uv, 2] }), material('bus', map), shade('bus'));
    this.bikes = new Batch(16, geometry(y, { limb: [y.limb, 1] }), rider, shade('cycle'));
    this.jobs = new Batch(8, rigGeometry(new THREE.InstancedBufferGeometry()), material('job', words()), shade('job'));
    this.glow = new Glow();
    this.root.add(this.near.mesh, this.far.mesh, this.buses.mesh, this.bikes.mesh, this.jobs.mesh, this.glow.mesh, this.beacons.mesh);
    this.root.add(this.shades.mesh); this.bikes.small = this.buses.small = this.jobs.small = true;
  }

  /** What is seldom there, to be made ready before it is wanted. */
  get rare() { return [this.jobs.mesh, this.beacons.mesh]; }

  /** Send everyone to the graphics card. `fade` gives the size of a car from its distance to the middle of the scene. */
  draw(list: Car[], cam: THREE.PerspectiveCamera, fade: (c: Car) => number) {
    const { near, far, buses, bikes, jobs, glow, beacons, net: N } = this, night = U.uNight.value > 0.12, p = cam.position, e = cam.matrixWorld.elements, fx = -e[8], fy = -e[9], fz = -e[10];
    for (const b of [near, far, buses, bikes, jobs]) b.start();
    beacons.start(); this.atWork.length = 0;
    glow.n = 0;
    this.close.length = 0;
    let bus = 1e9, bike = 1e9, job = 1e9;
    for (const c of list) {
      const dx = c.x - p.x, dy = c.y - p.y, dz = c.z - p.z, d2 = dx * dx + dy * dy + dz * dz;
      if (dx * fx + dy * fy + dz * fz < -16) continue; // behind the camera
      const size = fade(c);
      if (size < 0.02) continue;
      const side = c.lamps(N), body = c.kind === TAXI ? 16 : c.body;
      if (c.job) { if (jobs.n < jobs.max) { jobs.put(c, size, c.job - 1 + Math.min(0.96, 0.8 * c.packs), side, c.steer); this.atWork.push(c); if (c.flash) beacons.put(c, size); } job = Math.min(job, d2); }
      else if (c.kind === BUS) { buses.put(c, size, c.doors > 0 ? 10 + c.doors : c.steer, side, Math.max(0, ROUTES.findIndex((r) => r[0] === c.route))); bus = Math.min(bus, d2); }
      else if (c.kind === CYCLE) { bikes.put(c, size, c.bodyTint, 0, c.skin); bike = Math.min(bike, d2); }
      else if (d2 < 46 * 46 && near.n < near.max) { near.put(c, size, body, side, c.steer); this.close.push(c); } else far.put(c, size, body, side, 0);
      if (night && d2 < 260 * 260) glow.put(c, size, this.road);
    }
    const seen = far.n;
    for (const c of this.close) far.put(c, fade(c), c.kind === TAXI ? 16 : c.body, 0, 0);
    near.end(); far.end(seen); buses.end(); bikes.end(); jobs.end(); glow.end(); beacons.end();
    // The simple cars have the near ones among them, for the shadow and for the shade. That of a bus is gone at 130 m.
    const S = this.shades; S.start(); far.copy(S, 2.62, 1.28); if (bus < 140 * 140) buses.copy(S, 6.5, 1.75); jobs.each(S, (i) => [this.atWork[i].len / 2 + 0.28, this.atWork[i].hw + 0.36]); S.end();
    // Shadows cost as much as the things themselves: only for what is close, and not for everything at once.
    buses.mesh.castShadow = bus < 118 * 118; // as far as the near half of the shadows goes
    bikes.mesh.castShadow = bike < 60 * 60 && !(buses.mesh.castShadow && buses.n);
    jobs.mesh.castShadow = job < 118 * 118;
    this.drawn = { near: near.n, far: seen, bus: buses.n, bike: bikes.n, job: jobs.n };
  }

  dispose() { for (const m of this.root.children as THREE.Mesh[]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}

const GLOWS = 260;
/** Light on the road in front of each car, and a halo around its lamps. The light goes along with the road, not with the nose of the car, which dips when it brakes: else its far end would be cut off by the pavement. */
class Glow {
  readonly mesh: THREE.Mesh;
  private at = new THREE.InstancedBufferAttribute(new Float32Array(GLOWS * 4), 4); /** Pitch, length, half the width, and 1 for a bicycle, 2 for a bus, or less than 0: the height of the headlights in centimetres, and after the point a tenth of that of the tail lights in metres. */ private mo = new THREE.InstancedBufferAttribute(new Float32Array(GLOWS * 4), 4);
  /** How much higher the road is at the end of the light than under the car. */ private up = new THREE.InstancedBufferAttribute(new Float32Array(GLOWS), 1);
  n = 0;
  constructor() {
    const g = new THREE.InstancedBufferGeometry(), pos: number[] = [], kind: number[] = [], idx: number[] = [];
    // One quad on the road, two halos in front, two behind. The third number of a halo is its side.
    for (let q = 0; q < 5; q++) { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, q % 2 ? 1 : -1); kind.push(q === 0 ? 0 : q < 3 ? 1 : 2); } const b = q * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1)); g.setIndex(idx);
    for (const b of [this.at, this.mo, this.up]) b.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('at', this.at); g.setAttribute('mo', this.mo); g.setAttribute('up', this.up);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { uNight: U.uNight },
      vertexShader: `attribute float kind, up; attribute vec4 at, mo; varying vec2 q; varying float vK, vA;
        void main() {
          q = position.xy; vK = kind; vA = 1.0;
          float a = at.w + 1.5707963, c = cos(a), s = sin(a); vec3 f = vec3(c, sin(mo.x), -s), r = vec3(s, 0.0, c), p;
          float len = mo.y, hw = mo.z;
          bool bike = mo.w > 0.5 && mo.w < 1.5, bus = mo.w > 1.5;
          if (kind < 0.5) { float d = len * 0.5 + 6.4 + position.x * 6.4; p = at.xyz + vec3(f.x, 0.0, f.z) * d + r * position.y * (bike ? 0.8 : 2.6) + vec3(0.0, 0.065 + 0.015 * position.x + up * d / (len * 0.5 + 12.8), 0.0); vA = bike ? 0.35 : 1.0; }
          else {
            float front = kind < 1.5 ? 1.0 : -1.0;
            vec3 o = at.xyz + f * front * (len * 0.5 + 0.06) * (bike ? 0.5 : 1.0) + r * position.z * (bike ? 0.0 : bus ? (kind < 1.5 ? 0.9 : 1.05) : hw - 0.28) + vec3(0.0, bike ? (kind < 1.5 ? 0.92 : 0.82) : bus ? (kind > 1.5 ? 0.98 : 0.66) : kind < 1.5 ? floor(-mo.w) * 0.01 : fract(-mo.w) * 10.0, 0.0), v = cameraPosition - o;
            float d = length(v), face = dot(v / d, f) * front;
            vA = smoothstep(0.05, 0.5, face) * (bike ? 0.4 : 1.0);
            vec3 R = normalize(cross(vec3(0.0, 1.0, 0.0), v)), T = cross(v / d, R);
            float w = (kind < 1.5 ? 0.36 : 0.24) * (bike ? 0.5 : 1.0) * (1.0 + d * 0.014);
            p = o + (R * position.x + T * position.y) * w + v / d * 0.15;
          }
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `uniform float uNight; varying vec2 q; varying float vK, vA;
        void main() {
          vec3 c; float a;
          if (vK < 0.5) { float u = q.x * 0.5 + 0.5; a = smoothstep(0.0, 0.2, u) * pow(1.0 - u, 1.6) * smoothstep(1.0, 0.0, abs(q.y) / (0.4 + 0.6 * u)) * 0.17 * vA; c = vec3(1.0, 0.93, 0.78); }
          else { float d = length(q); a = pow(max(0.0, 1.0 - d), 2.4) * vA * (vK < 1.5 ? 0.8 : 0.55); c = vK < 1.5 ? vec3(1.0, 0.95, 0.84) : vec3(1.0, 0.10, 0.06); }
          gl_FragColor = vec4(c * a * smoothstep(0.1, 0.7, uNight), 1.0);
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 6;
    this.mesh.visible = false;
  }
  put(c: Car, size: number, road: (x: number, z: number, high: number) => number) {
    if (this.n >= GLOWS || size < 0.6) return;
    const i = this.n++, d = c.len / 2 + 12.8, up = road(c.x + c.hx * d, c.z + c.hz * d, c.y + 0.8) - c.y; // hoods are higher than that
    const lamps = c.job ? JOBS[c.job]!.lamps : LAMPS[c.body];
    this.up.setX(i, Math.abs(up) < 1.3 ? up : Math.sin(c.pitch) * d); // or it is the river under a bridge
    this.at.setXYZW(i, c.x, c.y, c.z, c.yaw); this.mo.setXYZW(i, c.pitch, c.len, c.hw, c.kind === CYCLE ? 1 : c.kind === BUS ? 2 : -(Math.round(lamps[0] * 100) + lamps[1] / 10));
  }
  end() {
    (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.n) for (const b of [this.at, this.mo, this.up]) { b.clearUpdateRanges(); b.addUpdateRange(0, this.n * b.itemSize); b.needsUpdate = true; }
  }
}
