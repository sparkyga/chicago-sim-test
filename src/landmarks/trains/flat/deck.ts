import * as THREE from 'three';
import { M } from '../../../game/art';
import { propMaterial, U } from '../../../render/materials';
import { geometry } from '../../../render/models';
import { Shape } from '../../../world/build/shape';
import { DOOR, GAPE } from '../car';
import { FLOOR } from '../line';

/** Half length and half width of the planks, height of the railing and of the wire with the bulbs, above the planks. */
export const LONG = 7.05, WIDE = 1.35, RAIL = 1.1, WIRE = 2.36;
/** How far from the middle feet can be. */
export const EDGE_X = 6.72, EDGE_Z = 1.1;
const GREEN = 0x24483a, IRON = 0x31373a, BELLY = 0x35393b, PLANK = 0x9a7650, { sin, cos, PI } = Math;

/** The material of everything that rides along: snow lies on it as on any other, but its pattern goes with the car and does not run over it. And one for what people wear, without snow. */
export const RIDES = moving(false), RIDES2 = moving(true), CLEAN = moving(false, true);
function moving(both: boolean, clean = false) {
  const m = propMaterial(both), f = m.onBeforeCompile, was = 'weathered(c, n, w, k == 9 ? 0.3 : hold)';
  m.customProgramCacheKey = () => `flatcar-${both}${clean}`;
  m.onBeforeCompile = (s, r) => { f.call(m, s, r); if (clean) { s.fragmentShader = s.fragmentShader.replace('gDry = 1.0 - rm.a;', 'gDry = 1.0;'); return; } if (!s.fragmentShader.includes(was)) console.error('flatcar: the shader of props has changed'); s.fragmentShader = s.fragmentShader.replace(was, 'weathered(c, n, vOP.xz * 1.6 + 31.0, k == 9 ? 0.2 : hold * 0.78)'); };
  return m;
}
/** A mesh in the frame of the car. */
export function rides(S: Shape, both = false, clean = false) { const m = new THREE.Mesh(geometry(S.done()), clean ? CLEAN : both ? RIDES2 : RIDES); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; }

/** The bare car: frame, wheels, planks, posts and railings. y is measured from the rails, as in the matrix of a car. `hole` is a round opening in the planks: x, z, radius. */
export function deck(hole?: readonly [number, number, number]) {
  const S = new Shape(), y = FLOOR;
  // Planks lie across. Around a hole they are cut off at the ring.
  const n = 47, w = (2 * LONG) / n;
  for (let i = 0; i < n; i++) {
    const a = -LONG + i * w + 0.006, b = a + w - 0.012, tone = [PLANK, 0x8f6c48, 0xa5815a, 0x957250][(i * 7 + (i >> 2)) % 4], strip = (z0: number, z1: number) => { S.quad([a, y, z1], [b, y, z1], [b, y, z0], [a, y, z0], tone, M.PLANKS); };
    if (hole && b > hole[0] - hole[2] && a < hole[0] + hole[2]) { const at = (x: number) => Math.sqrt(Math.max(0, hole[2] ** 2 - (x - hole[0]) ** 2)), [p, q] = [at(a), at(b)], z = hole[1]; S.quad([a, y, z - p], [b, y, z - q], [b, y, -WIDE], [a, y, -WIDE], tone, M.PLANKS); S.quad([a, y, WIDE], [b, y, WIDE], [b, y, z + q], [a, y, z + p], tone, M.PLANKS); } else strip(-WIDE, WIDE);
  }
  if (hole) { const [x, z, r] = hole, N = 28; for (let i = 0; i < N; i++) { const p = (k: number, h: number, q = r) => [x + cos((k / N) * 2 * PI) * q, y + h, z + sin((k / N) * 2 * PI) * q]; S.quad(p(i, -0.07), p(i + 1, -0.07), p(i + 1, 0.002), p(i, 0.002), 0xd8b98a, 0, true); } }
  // The frame under them, open where the hole is.
  const under = (x0: number, x1: number) => { S.box((x0 + x1) / 2, y - 0.045, 0, x1 - x0, 0.07, 2 * WIDE - 0.06, 0x5d4a35, 0, 't'); };
  if (hole) { under(-LONG, hole[0] - hole[2] - 0.05); under(hole[0] + hole[2] + 0.05, LONG); } else under(-LONG, LONG);
  for (const z of [WIDE + 0.03, -WIDE - 0.03]) { S.box(0, y - 0.11, z, 2 * LONG + 0.1, 0.26, 0.07, GREEN, M.STEEL); for (let i = 0; i < 12; i++) S.box(-6.6 + i * 1.2, y - 0.11, z + Math.sign(z) * 0.045, 0.1, 0.18, 0.03, IRON); }
  for (const x of [LONG + 0.03, -LONG - 0.03]) { S.box(x, y - 0.11, 0, 0.07, 0.26, 2 * WIDE + 0.12, GREEN, M.STEEL); S.box(x + Math.sign(x) * 0.18, 0.72, 0, 0.36, 0.26, 0.34, BELLY); }
  for (const z of [0.62, -0.62]) S.box(0, y - 0.2, z, 13.6, 0.24, 0.14, BELLY, 0, 't');
  for (const b of [5.1, -5.1]) {
    for (const z of [0.98, -0.98]) S.box(b, 0.46, z, 2.7, 0.2, 0.12, BELLY);
    S.box(b, 0.6, 0, 0.5, 0.42, 1.9, BELLY, 0, 'b');
    for (const w of [0.99, -0.99]) for (const z of [0.76, -0.76]) S.tube([[b + w, 0.36, z - 0.06], [b + w, 0.36, z + 0.06]], [0.36, 0.36], 10, 0x4d5153);
  }
  // Railings: posts, two rails and a board to put one's elbows on. The gates are drawn by themselves.
  const post = (x: number, z: number, h: number, t = 0.055) => S.box(x, y + h / 2, z, t, h, t, GREEN, 0, 'b'), Z = WIDE - 0.04;
  for (const s of [1, -1]) {
    for (const [a, b] of [[-LONG + 0.05, -DOOR - GAPE], [-DOOR + GAPE, DOOR - GAPE], [DOOR + GAPE, LONG - 0.05]]) {
      const k = Math.max(1, Math.round((b - a) / 0.98)); for (let i = 0; i <= k; i++) post(a + ((b - a) * i) / k, Z * s, RAIL - 0.02);
      for (const h of [0.14, 0.58]) S.box((a + b) / 2, y + h, Z * s, b - a, 0.035, 0.03, GREEN);
      S.box((a + b) / 2, y + RAIL, Z * s, b - a + 0.06, 0.04, 0.11, 0xb98f5e, M.BOARDS);
    }
    for (const x of [LONG * s - 0.05 * s]) { for (let i = 0; i <= 3; i++) post(x, -Z + (2 * Z * i) / 3, RAIL - 0.02); for (const h of [0.14, 0.58]) S.box(x, y + h, 0, 0.03, 0.035, 2 * Z, GREEN); S.box(x, y + RAIL, 0, 0.11, 0.04, 2 * Z, 0xb98f5e, M.PLANKS); }
    for (const x of MASTS) { post(x, Z * s, WIRE + 0.05, 0.045); S.ball(x, y + WIRE + 0.08, Z * s, 0.045, 0.045, 0.045, 6, 0xc9a24a); }
    // A yellow edge where one steps over.
    for (const d of [DOOR, -DOOR]) S.box(d, y + 0.003, s * (WIDE - 0.04), 2 * GAPE, 0.012, 0.1, 0xe6b933, 0, 'b');
  }
  // The wire with the bulbs.
  const p = (i: number) => wire(i / 72); for (let i = 0; i < 72; i++) S.beam(p(i), p(i + 1), 0.011, 0x15181a);
  return S;
}
const MASTS = [-LONG + 0.05, -DOOR + GAPE, DOOR - GAPE, LONG - 0.05];
/** The upper string runs once around the car from mast to mast and hangs through between them. `u` from 0 to 1. */
const LOOP: number[][] = [...MASTS.map((x) => [x, 1]), ...[...MASTS].reverse().map((x) => [x, -1])];
const LENGTHS = LOOP.map((a, i) => { const b = LOOP[(i + 1) % 8]; return Math.hypot(a[0] - b[0], (a[1] - b[1]) * (WIDE - 0.04)); }), ROUND = LENGTHS.reduce((a, b) => a + b);
export function wire(u: number): number[] {
  let d = (((u % 1) + 1) % 1) * ROUND, i = 0; while (d > LENGTHS[i] && i < 7) d -= LENGTHS[i++];
  const a = LOOP[i], b = LOOP[(i + 1) % 8], k = d / LENGTHS[i], sag = LENGTHS[i] * 0.05 * 4 * k * (1 - k);
  return [a[0] + (b[0] - a[0]) * k, FLOOR + WIRE + 0.02 - sag, (a[1] + (b[1] - a[1]) * k) * (WIDE - 0.04)];
}

/** Two leaves of a gate, in the frame of the car, for the side where z is above 0. They fold inward against the railing. */
export function leaf() {
  const S = new Shape(), w = GAPE - 0.03;
  for (const h of [0.14, 0.58]) S.box(w / 2, FLOOR + h, 0, w, 0.035, 0.03, 0xb9872f);
  S.box(w / 2, FLOOR + RAIL, 0, w, 0.045, 0.06, 0xd9a63c);
  for (const x of [0.03, w - 0.03]) S.box(x, FLOOR + 0.6, 0, 0.05, 1.0, 0.045, 0xb9872f);
  S.beam([0.04, FLOOR + 0.16, 0], [w - 0.04, FLOOR + 0.56, 0], 0.025, 0xb9872f);
  return S;
}
/** Eight leaves that swing: two for each gate. `open` is right and left. */
export class Gates {
  readonly mesh = new THREE.InstancedMesh(rides(leaf()).geometry, RIDES, 8);
  private m = new THREE.Matrix4(); private shown = '';
  constructor() { this.mesh.frustumCulled = false; this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.set(0, 0); }
  set(right: number, left: number) {
    const k = `${right.toFixed(3)}${left.toFixed(3)}`; if (k === this.shown) return; this.shown = k;
    let i = 0;
    for (const s of [1, -1]) { const o = s > 0 ? right : left, a = (o * o * (3 - 2 * o) * PI) / 2; for (const d of [DOOR, -DOOR]) for (const e of [1, -1]) this.mesh.setMatrixAt(i++, this.m.makeRotationY(e > 0 ? PI + a * -s : a * s).setPosition(d + e * (GAPE - 0.01), 0, s * (WIDE - 0.04))); }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// ------------------------------------------------------------------- bulbs --
/** One light: where it is in the frame of the car, which colour of the palette it has, how large its halo is, and its turn when they go out, 0 to 1 from the front to the back. */
export interface Bulb { at: number[]; tone: number; size?: number; turn?: number; /** How much it swings with the wire. */ hang?: number }
/** The 220 on the two strings. */
export function strings(): Bulb[] {
  const l: Bulb[] = [];
  for (let i = 0; i < 136; i++) { const p = wire(i / 136); l.push({ at: [p[0], p[1] - 0.05, p[2]], tone: i % 5, hang: 1 }); }
  for (const s of [1, -1]) for (let i = 0; i < 42; i++) { const x = -LONG + 0.12 + (i / 41) * (2 * LONG - 0.24); l.push({ at: [x, FLOOR + 0.86 + 0.04 * Math.abs(sin(i * 0.75)), s * (WIDE + 0.005)], tone: (i * 3 + (s > 0 ? 0 : 2)) % 5, size: 0.8 }); }
  return l;
}

/** Small lamps with a halo, in one draw call. They are points, so from far away a string stays a string. */
export class Bulbs {
  readonly points: THREE.Points;
  readonly u = { uTime: U.uTime, uNight: U.uNight, uH: { value: 800 }, /** From 0 all on to 1 all out, one after another. */ uOut: { value: 0 }, /** The wire swings to the right, in metres. */ uSwing: { value: 0 }, uTone: { value: [0, 1, 2, 3, 4, 5, 6].map(() => new THREE.Color()) }, uFog: U.uFog, /** How they blink: 0 not at all, 1 a wave along the car. */ uWave: { value: 0.35 }, /** Larger halos, for something that has to be seen from far off. */ uBig: { value: 1 } };
  constructor(list: Bulb[]) {
    const g = new THREE.BufferGeometry(), f = (n: number, v: (b: Bulb, i: number) => number[]) => new THREE.Float32BufferAttribute(list.flatMap(v), n);
    g.setAttribute('position', f(3, (b) => b.at)); g.setAttribute('kind', f(4, (b, i) => [b.tone, b.size ?? 1, b.turn ?? 0.5 - b.at[0] / (2 * LONG + 0.4) + 0.012 * sin(i * 9.1), b.hang ?? 0]));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u, name: 'flatcar-bulbs',
      vertexShader: `attribute vec4 kind; uniform float uTime, uNight, uH, uOut, uSwing, uWave, uBig; uniform vec3 uTone[7]; uniform vec2 uFog; varying vec3 c; varying float vCore, vHalo;
        void main() {
          vec3 q = position; q.z += uSwing * kind.w; vec4 p = modelViewMatrix * vec4(q, 1.0); float d = max(0.2, -p.z);
          p.xyz *= 1.0 - min(0.06 / d, 0.3); gl_Position = projectionMatrix * p;
          float on = 1.0 - smoothstep(kind.z * 0.94, kind.z * 0.94 + 0.012, uOut), blink = 1.0 - uWave * (0.5 + 0.5 * sin(q.x * 1.7 - uTime * 2.6 + kind.x * 1.3));
          float r = uH * projectionMatrix[1][1] * 0.5 / d, want = min(r * 0.5, uH * 0.11) * kind.y * uBig, px = clamp(want, 3.0, uH * 0.4);
          gl_PointSize = on < 0.01 ? 0.0 : px; vCore = clamp(r * 0.021 * uBig / px * 2.0, 0.085, 0.5);
          vHalo = mix(1.0, 0.4, smoothstep(5.0, 14.0, d) * (1.0 - smoothstep(30.0, 70.0, d)) * step(uBig, 1.01)); // a string seen along its wire would run together to a white line
          float far = 1.0 - exp(-pow(max(d - uFog.x, 0.0) * uFog.y, 1.2));
          c = uTone[int(kind.x + 0.5)] * on * blink * mix(0.35, 1.0, uNight) * (1.0 - far) * mix(1.0, 0.75, smoothstep(40.0, 400.0, d)); }`,
      fragmentShader: `varying vec3 c; varying float vCore, vHalo;
        void main() { float d = length(gl_PointCoord - 0.5) * 2.0, core = 1.0 - smoothstep(vCore * 0.7, vCore * 1.25, d), a = pow(max(0.0, 1.0 - d), 2.8) * 0.42;
          gl_FragColor = vec4(mix(c, vec3(1.0, 0.97, 0.9) * max(c.r, max(c.g, c.b)), 0.34), 1.0);
          #include <colorspace_fragment>
          vec3 heart = gl_FragColor.rgb; gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
          gl_FragColor.rgb = gl_FragColor.rgb * a * vHalo * (1.0 - core) + heart * core; }`,
    }));
    this.points.frustumCulled = false; this.points.renderOrder = 12;
  }
  /** Five colours for the strings; 5 is red and 6 white, for single lamps. */
  tones(hex: readonly number[]) { [...hex.slice(0, 5), 0xff2a18, 0xffe3b0].forEach((h, i) => this.u.uTone.value[i].setHex(h, THREE.SRGBColorSpace)); }
  dispose() { this.points.geometry.dispose(); (this.points.material as THREE.Material).dispose(); }
}
