import * as THREE from 'three';
import { U } from '../render/materials';
import { geometry } from '../render/models';
import { Shape } from '../world/build/shape';
import { DISPLAY, M, paint, PANE, panel, solid } from './art';
import type { Pose } from './avatar';
import { MID, SPAN, type Flight } from './flight';
import { blank, part, type Model } from './models';

/** What moves on the seaplane. */
export interface Air {
  /** Right and left, upper and lower. */
  ailerons: THREE.Object3D[]; elevator: THREE.Object3D; rudder: THREE.Object3D;
  stick: THREE.Object3D; lever: THREE.Object3D; pedals: THREE.Object3D[];
  prop: THREE.Object3D; blades: THREE.Object3D; blur: THREE.Mesh;
  /** Speed, height, climb. */
  needles: THREE.Object3D[];
}

const PAINT = M.SHOW, RED = 0xd31f36, WHITE = 0xf5f4ee, DARK = 0x2c3135, STEEL = 0xb9bec2, HIDE = 0x6b4630;
/** Upper and lower wing: height, hinge line, front edge, half span. The front one of the two seats is behind the upper wing. */
const TOP = { y: 3.16, back: 0.42, front: 1.32, s: SPAN }, LOW = { y: 1.5, back: -0.3, front: 0.6, s: 4.05 };
const FLAP = 0.3, FROM = 2.05, THICK = 0.085, ROUND = 0.6;
/** Where the hands are when nothing is pulled. */
const GRIP = [-1.2, 2.08], HINGE = [-1.2, 1.66], LEVER = [-1.12, 2.13, -0.27];
/** Behind the ends of the upper wing, where streaks begin. */
export const TIP: [number, number] = [0.55, TOP.y];

type P2 = [number, number];
/** A flat plate with a rim, from an outline that is convex and runs counter-clockwise seen from above (x, z), or from the right (x, y) when it stands. */
function plate(S: Shape, o: P2[], at: number, t: number, h: number, m = PAINT, upright = false) {
  const p = ([a, b]: P2, k: number) => (upright ? [a, b, at + k * t / 2] : [a, at + k * t / 2, b]), n = o.length;
  for (let i = 1; i + 1 < n; i++) { S.quad(p(o[0], 1), p(o[i], 1), p(o[i + 1], 1), p(o[0], 1), h, m); S.quad(p(o[0], -1), p(o[i + 1], -1), p(o[i], -1), p(o[0], -1), h, m); }
  for (let i = 0; i < n; i++) { const a = o[i], b = o[(i + 1) % n]; S.quad(p(a, -1), p(b, -1), p(b, 1), p(a, 1), h, m); }
}

/** One wing from tip to tip: rays from the middle on top, broad stripes below, so that one sees which way is up. */
function wing(S: Shape, w: typeof TOP) {
  const { s } = w, y1 = w.y + THICK / 2, y0 = w.y - THICK / 2, front = (z: number) => { const k = (Math.abs(z) - s + ROUND) / ROUND; return w.front - (k > 0 ? (1 - Math.sqrt(Math.max(0, 1 - k * k))) * (w.front - w.back) * 0.72 : 0); };
  const cuts = [0.22, 0.62, 1.08, 1.62, 2.28, 3.1], half = [...cuts, s - ROUND, s - ROUND * 0.6, s - ROUND * 0.3, s - ROUND * 0.1, s], zs = [...half].reverse().map((z) => -z).concat(half);
  // Seen from above, x forward and z right: from the left tip to the right one is clockwise, so the fan runs backwards.
  const top = (a: number[], b: number[], c: number[], h: number) => S.quad(a, b, c, a, h, PAINT);
  for (let i = 1; i < zs.length; i++) {
    const a = zs[i - 1], b = zs[i], m = Math.abs(a + b) / 2, ray = cuts.filter((c) => c < m).length;
    top([w.back, y1, 0], [front(b), y1, b], [front(a), y1, a], ray % 2 ? RED : WHITE);
  }
  for (const k of [1, -1]) { const t = [[w.back, y1, 0], [w.back, y1, k * s], [front(s), y1, k * s]]; if (k < 0) t.reverse(); top(t[0], t[1], t[2], WHITE); }
  // Below.
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = -s + (2 * s * i) / n, b = a + (2 * s) / n, h = (i % 2 === 0) === (i < n / 2) ? RED : WHITE, q = i === 0 || i === n - 1 ? 4 : 1;
    for (let j = 0; j < q; j++) { const c = a + ((b - a) * j) / q, d = a + ((b - a) * (j + 1)) / q; S.quad([w.back, y0, c], [front(c), y0, c], [front(d), y0, d], [w.back, y0, d], h, PAINT); }
  }
  // Rounded front edge, square tips, and the fixed part behind the hinge line.
  S.tube(zs.map((z) => [front(z), w.y, z]), zs.map(() => [THICK * 0.8, THICK / 2] as [number, number]), 8, RED, PAINT);
  for (const k of [1, -1]) { const q = [[w.back, y0, k * s], [front(s), y0, k * s], [front(s), y1, k * s], [w.back, y1, k * s]]; if (k < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], RED, PAINT); }
  flap(S, w.back, w.y, -FROM, FROM);
  for (const k of [1, -1]) S.quad([w.back, y1, k > 0 ? s : -FROM], [w.back, y1, k > 0 ? FROM : -s], [w.back, y0, k > 0 ? FROM : -s], [w.back, y0, k > 0 ? s : -FROM], DARK);
}
/** The tapering strip behind a hinge line, red on both sides. */
function flap(S: Shape, x: number, y: number, z0: number, z1: number, d = FLAP, t = THICK, h = RED) {
  const a = y + t / 2, b = y - t / 2, e = x - d;
  S.quad([e, y + 0.008, z1], [x, a, z1], [x, a, z0], [e, y + 0.008, z0], h, PAINT); S.quad([x, b, z1], [e, y - 0.008, z1], [e, y - 0.008, z0], [x, b, z0], h, PAINT);
  S.quad([e, y - 0.008, z1], [e, y + 0.008, z1], [e, y + 0.008, z0], [e, y - 0.008, z0], h, PAINT);
  S.quad([e, y - 0.008, z1], [x, b, z1], [x, a, z1], [e, y + 0.008, z1], h, PAINT); S.quad([x, b, z0], [e, y - 0.008, z0], [e, y + 0.008, z0], [x, a, z0], h, PAINT);
}

/** The board with the dials closes the front of the seat, below the leather edge: where it stands, and its size. The body is an ellipse there. */
const DASH = { x: -0.994, y: 2.245, w: 0.84, h: 0.42 }, FACE = { y: 1.95, rx: 0.436, ry: 0.496 };
/** Speed, height and climb: middle across and up, radius. The needles are separate. */
const DIALS = [{ x: 0, y: 2.325, r: 0.08 }, { x: -0.2, y: 2.236, r: 0.069 }, { x: 0.2, y: 2.236, r: 0.069 }];
const MPH = 200, FEET = 1200;
const board = () => paint(768, 384, (c, w) => {
  const s = w / DASH.w, X = (x: number) => w / 2 + x * s, Y = (y: number) => (DASH.y + DASH.h / 2 - y) * s;
  c.beginPath(); c.ellipse(X(0), Y(FACE.y), FACE.rx * s, FACE.ry * s, 0, 0, 7); c.clip();
  c.fillStyle = '#5b3c26'; c.fillRect(0, 0, w, w);
  c.lineWidth = 2; for (let i = 0; i < 16; i++) { c.strokeStyle = i % 3 ? '#6d4a30' : '#4b301d'; c.beginPath(); c.moveTo(0, i * 26 + 6); c.bezierCurveTo(w * 0.3, i * 26 - 6, w * 0.6, i * 26 + 20, w, i * 26 + 4); c.stroke(); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const screw = (x: number, y: number) => { c.fillStyle = '#d8d3c4'; c.beginPath(); c.arc(X(x), Y(y), 5, 0, 7); c.fill(); c.strokeStyle = '#6a6558'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(x) - 3, Y(y) - 3); c.lineTo(X(x) + 3, Y(y) + 3); c.stroke(); };
  DIALS.forEach((d, i) => {
    const x = X(d.x), y = Y(d.y), r = d.r * s;
    c.fillStyle = '#d4cfbf'; c.beginPath(); c.arc(x, y, r * 1.1, 0, 7); c.fill();
    c.fillStyle = '#11161a'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.strokeStyle = '#f2ecd8'; c.fillStyle = '#f2ecd8'; c.font = `650 ${r * 0.33}px ${DISPLAY}`;
    const say = [[0, 1, 2, 3, 4].map((k) => `${(k * MPH) / 4}`), [0, 1, 2, 3, 4].map((k) => `${(k * FEET) / 4}`), ['', 'down', '0', 'up', '']][i], a0 = -2.36 - Math.PI / 2;
    // Green is flying, red is falling asleep.
    if (!i) for (const [p, q, h] of [[24 * 2.237, 118, '#3fae5a'], [118, 156, '#e0a52a']] as const) { c.strokeStyle = h; c.lineWidth = r * 0.07; c.beginPath(); c.arc(x, y, r * 0.93, a0 + (4.71 * p) / MPH, a0 + (4.71 * q) / MPH); c.stroke(); }
    c.strokeStyle = '#f2ecd8';
    for (let k = 0; k <= 16; k++) { const a = a0 + (k / 16) * 4.71, q = k % 4 ? 0.86 : 0.78; c.lineWidth = k % 4 ? 2 : 4; c.beginPath(); c.moveTo(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q); c.lineTo(x + Math.cos(a) * r * 0.96, y + Math.sin(a) * r * 0.96); c.stroke(); if (k % 4 === 0) c.fillText(say[k / 4], x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); }
    c.font = `500 ${r * 0.27}px ${DISPLAY}`; c.fillText(['mph', 'ft', ''][i], x, y + r * 0.66);
  });
  for (const k of [1, -1]) { screw(k * 0.115, 2.385); screw(k * 0.3, 2.3); screw(k * 0.105, 2.19); }
  // Switches, and a plate with all the instruction there is.
  for (let i = 0; i < 3; i++) { const x = X(-0.045 + i * 0.045), y = Y(2.208); c.fillStyle = '#1b1f22'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.strokeStyle = '#dfe3e4'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (i - 1) * 2, y - 14); c.stroke(); }
  c.fillStyle = '#d8cfae'; c.fillRect(X(-0.15), Y(2.165), 0.3 * s, 30); c.fillStyle = '#2a2018'; c.font = `650 22px ${DISPLAY}`; c.fillText('BOTH FEET, ONE STICK', X(0), Y(2.165) + 16);
});

/** Lamps that shine after dark, each with a color, and whether it flashes. On the plane: red on the left, green on the right, white behind, and one on the fin that flashes. */
export function lamps(at: [number, number, number][], color: number[], flash: number[]) {
  const g = new THREE.BufferGeometry(), u = { uNight: U.uNight, uTime: U.uTime, uH: { value: 800 } }, size = new THREE.Vector2();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at.flat(), 3)); g.setAttribute('col', new THREE.Float32BufferAttribute(color.flatMap((c) => new THREE.Color(c).toArray()), 3)); g.setAttribute('flash', new THREE.Float32BufferAttribute(flash, 1));
  const m = new THREE.ShaderMaterial({
    name: 'planelamps', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: `attribute vec3 col; attribute float flash; uniform float uNight, uTime, uH; varying vec3 c; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); float d = max(0.5, -p.z), t = fract(uTime * 0.8), on = flash > 0.5 ? smoothstep(0.0, 0.02, t) * smoothstep(0.16, 0.03, t) * 1.7 : 1.0;
      c = col * on * smoothstep(0.15, 0.6, uNight); p.xyz -= normalize(p.xyz) * min(0.35, d * 0.3); gl_Position = projectionMatrix * p; gl_PointSize = d < 1.6 ? 0.0 : clamp(uH * projectionMatrix[1][1] * 0.42 / d, 6.0, 90.0); }`,
    fragmentShader: `varying vec3 c; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, a = 0.85 * pow(max(0.0, 1.0 - d), 2.2) + 0.9 * smoothstep(0.2, 0.08, d); if (a * (c.r + c.g + c.b) < 0.012) discard; gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
      gl_FragColor.rgb *= a; // after that line, or the rim would be a hard edge
    }`,
  });
  m.userData.own = true;
  const p = new THREE.Points(g, m);
  p.frustumCulled = false; p.renderOrder = 15;
  p.onBeforeRender = (r) => { u.uH.value = r.getDrawingBufferSize(size).y; };
  return p;
}

type Station = [number, number, number, number];
/** A piece of the body from one station to another: x, height of the middle, half width, half height. The rings stand upright and the light runs on over the ends, so that pieces meet without a gap or an edge. */
function body(S: Shape, at: Station[], i: number, j: number, ring: number[], h: number, m: number, k = 1) {
  const o = S.v, w = ring.length;
  for (let q = i; q <= j; q++) {
    const [x, y, rz, ry] = at[q], a = at[Math.max(0, q - 1)], b = at[Math.min(at.length - 1, q + 1)], d = b[0] - a[0];
    for (let e = 0; e < w; e++) {
      const t = ring[e], c = Math.cos(t), s = Math.sin(t), nx = -(ry * c * ((b[2] - a[2]) / d) * c + rz * s * ((b[1] - a[1]) / d + ((b[3] - a[3]) / d) * s)), l = Math.hypot(nx, rz * s, ry * c) || 1;
      S.put(x, y + ry * k * s, rz * k * c, nx / l, (rz * s) / l, (ry * c) / l, h, m);
      if (q > i && e) { const u = o + (q - i) * w + e, v = u - w; S.idx.push(v - 1, u - 1, u, v - 1, u, v); }
    }
  }
}

let disc: THREE.Texture | null = null;
/** Aerobatic biplane on floats: two open seats, the pilot in the rear one. */
export function plane(): Model {
  const m = blank(), S = new Shape(), D = new Shape();
  // Body, open on top at the two seats.
  const at: Station[] = [[-3.95, 2.14, 0.03, 0.1], [-3.3, 2.11, 0.16, 0.26], [-2.5, 2.05, 0.29, 0.38], [-1.88, 2, 0.39, 0.46], [-0.98, 1.95, 0.45, 0.51], [-0.7, 1.94, 0.46, 0.52], [0.12, 1.92, 0.47, 0.53], [0.55, 1.91, 0.48, 0.53], [1.25, 1.9, 0.5, 0.54], [1.72, 1.9, 0.52, 0.54]];
  const arc = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, e) => ((a + ((b - a) * e) / n) / 180) * Math.PI), OPEN = arc(142, 398, 20), ALL = [...arc(38, 142, 8), ...OPEN.slice(1)];
  for (const [i, j, open] of [[0, 3, false], [3, 4, true], [4, 5, false], [5, 6, true], [6, 9, false]] as const) { body(S, at, i, j, open ? OPEN : ALL, RED, PAINT); if (open) body(D, at, i, j, OPEN, 0x4a3b30, 0, 0.955); }
  for (const [i, j] of [[3, 4], [5, 6]]) {
    // Leather round the edge, a floor and a seat.
    const rim: number[][] = [], a = 38 / 57.3, e = (p: typeof at[0], k: number) => [p[0], p[1] + p[3] * Math.sin(k), p[2] * Math.cos(k)];
    for (let k = 0; k <= 8; k++) rim.push(e(at[i], a + ((Math.PI - 2 * a) * k) / 8));
    for (let k = 0; k <= 8; k++) rim.push(e(at[j], Math.PI - a - ((Math.PI - 2 * a) * k) / 8));
    rim.push(rim[0]);
    S.tube(rim, rim.map(() => 0.032), 6, HIDE, 0, false);
    const x = (at[i][0] + at[j][0]) / 2, w = at[j][0] - at[i][0];
    S.box(x, 1.6, 0, w, 0.04, 1.8 * Math.min(...[at[i], at[j]].map(([, y, rz, ry]) => rz * Math.sqrt(1 - ((y - 1.58) / ry) ** 2))), 0x55483c, M.BOARDS); S.box(at[i][0] + 0.24, 1.8, 0, 0.42, 0.14, 0.5, HIDE); S.box(at[i][0] + 0.05, 2.06, 0, 0.09, 0.5, 0.5, HIDE);
    for (const p of [at[i], at[j]]) D.tube([[p[0] - 0.006, p[1], 0], [p[0] + 0.006, p[1], 0]], [[p[2] * 0.97, p[3] * 0.97], [p[2] * 0.97, p[3] * 0.97]], 20, 0x4a3b30);
  }
  // A rest for the pilot's head, fading into the back.
  S.tube([[-1.9, 2.4, 0], [-2.2, 2.39, 0], [-2.7, 2.3, 0], [-3.3, 2.16, 0]], [[0.17, 0.18], [0.155, 0.16], [0.1, 0.12], [0.03, 0.05]], 14, RED, PAINT, true); S.ball(-1.89, 2.47, 0, 0.035, 0.075, 0.12, 10, HIDE);
  // Stripe along the sides, engine cover, cylinders behind the opening, exhausts.
  for (const k of [1, -1]) { const p = at.slice(1, 9).map((q) => [q[0], q[1] + 0.03, k * (q[2] + 0.008)]); for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], t = 0.035 + i * 0.006, q = [[a[0], a[1] - t, a[2]], [b[0], b[1] - t, b[2]], [b[0], b[1] + t, b[2]], [a[0], a[1] + t, a[2]]]; if (k < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], WHITE, PAINT); } S.tube([[1.75, 1.52, k * 0.42], [1.25, 1.43, k * 0.42], [0.95, 1.4, k * 0.44]], [0.05, 0.05, 0.055], 8, 0x6e5d50); }
  S.tube([[1.7, 1.9, 0], [1.78, 1.9, 0], [2.3, 1.9, 0], [2.48, 1.9, 0], [2.52, 1.9, 0]], [0.55, 0.62, 0.62, 0.56, 0.49], 26, RED, PAINT, false); S.tube([[2.52, 1.9, 0], [2.4, 1.9, 0]], [0.49, 0.45], 26, 0x8f1424, 0, false); S.disc(2.3, 1.9, 0, 0.5, 22, 0x15181a);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.2; S.tube([[2.38, 1.9 + Math.sin(a) * 0.16, Math.cos(a) * 0.16], [2.38, 1.9 + Math.sin(a) * 0.42, Math.cos(a) * 0.42]], [0.085, 0.085], 8, 0x82898d, PAINT); }
  S.tube([[2.3, 1.9, 0], [2.56, 1.9, 0]], [0.17, 0.12], 12, 0x4a5054, PAINT);
  wing(S, TOP); wing(S, LOW);
  // Struts and wires.
  for (const k of [1, -1]) {
    const strut = (a: number[], b: number[], r: [number, number], h = WHITE) => S.tube([a, b], [r, r], 7, h, PAINT, false);
    for (const x of [0, 1]) { strut([x ? 0.45 : -0.15, LOW.y, k * 2.95], [x ? 1.15 : 0.56, TOP.y, k * 3.1], [0.045, 0.02]); strut([x ? 0.98 : 0.28, 2.3, k * 0.28], [x ? 1.15 : 0.56, TOP.y, k * 0.62], [0.038, 0.018]); }
    strut([-0.12, LOW.y, k * 2.95], [1.12, TOP.y, k * 3.1], [0.03, 0.016]);
    for (const x of [0.15, 0.55]) { S.beam([x - 0.1, LOW.y + 0.04, k * 0.5], [x + 0.35, TOP.y - 0.04, k * 3.05], 0.008, STEEL); S.beam([x - 0.1, LOW.y + 0.04, k * 2.92], [x + 0.35, TOP.y - 0.04, k * 0.66], 0.008, STEEL); }
    // Float, its struts, small wheels for dry land.
    const z = k * 1.16;
    S.tube([[-2.55, 0.44, z], [-2.2, 0.41, z], [-1.4, 0.33, z], [-0.32, 0.27, z]], [[0.04, 0.05], [0.16, 0.13], [0.26, 0.22], [0.3, 0.25]], 14, WHITE, PAINT, false);
    S.tube([[-0.32, 0.25, z], [0.6, 0.27, z], [1.6, 0.3, z], [2.3, 0.37, z], [2.8, 0.47, z], [3.02, 0.54, z]], [[0.31, 0.28], [0.33, 0.29], [0.31, 0.27], [0.24, 0.21], [0.12, 0.12], [0.03, 0.03]], 14, WHITE, PAINT);
    S.box(0.3, 0.548, z, 3.2, 0.03, 0.3, DARK, M.CHECKER); S.ball(2.96, 0.53, z, 0.09, 0.075, 0.09, 8, RED, PAINT);
    for (const x of [-1.3, 0.9]) S.wheel(x, 0.075, z, 0.12, 0.1, 10, 0x1c1c1e, 0x9aa0a4);
    strut([1.35, 0.52, z], [1.3, 1.5, k * 0.36], [0.055, 0.025]); strut([-0.75, 0.5, z], [-0.5, 1.5, k * 0.36], [0.055, 0.025]); strut([-0.7, 0.5, z], [1.22, 1.45, k * 0.36], [0.035, 0.018]);
    S.ball(TOP.back + 0.34, TOP.y, k * (SPAN + 0.02), 0.09, 0.045, 0.05, 8, k < 0 ? 0xff2020 : 0x30ff70, M.LIT);
  }
  for (const x of [1.3, -0.7]) S.tube([[x, 0.42, -1], [x, 0.42, 1]], [[0.045, 0.022], [0.045, 0.022]], 7, WHITE, PAINT, false);
  // Tail.
  plate(S, [[-3.56, -1.35], [-3.56, 1.35], [-3.42, 1.38], [-3.12, 1.15], [-2.82, 0.2], [-2.82, -0.2], [-3.12, -1.15], [-3.42, -1.38]], 2.22, 0.06, WHITE);
  plate(S, [[-3.62, 2.2], [-2.75, 2.35], [-3.2, 2.86], [-3.45, 3.02], [-3.62, 3.06]], 0, 0.06, RED, PAINT, true);
  for (const k of [1, -1]) { S.beam([-3.35, 2.24, k * 0.95], [-3.4, 2.75, 0], 0.012, STEEL); S.beam([-3.35, 2.2, k * 0.95], [-3.4, 1.9, 0], 0.012, STEEL); }
  S.ball(-3.98, 2.14, 0, 0.045, 0.045, 0.045, 8, 0xffffff, M.LIT);
  m.root.add(solid(S)); { const lining = solid(D, true); lining.castShadow = false; m.root.add(lining); }

  const parts: Air = {} as Air;
  parts.ailerons = [];
  for (const w of [TOP, LOW]) for (const k of [1, -1]) { const A = new Shape(); flap(A, 0, 0, k > 0 ? FROM + 0.02 : -w.s + 0.06, k > 0 ? w.s - 0.06 : -FROM - 0.02, FLAP, THICK * 0.9); parts.ailerons.push(part(m.root, A, w.back - 0.012, w.y)); }
  const E = new Shape(); flap(E, 0, 0, 0.12, 1.32, 0.34, 0.055); flap(E, 0, 0, -1.32, -0.12, 0.34, 0.055); parts.elevator = part(m.root, E, -3.57, 2.22);
  const R = new Shape(); plate(R, [[-0.42, 0.02], [0, -0.16], [0, 0.83], [-0.2, 0.86], [-0.4, 0.68]], 0, 0.05, WHITE, PAINT, true); plate(R, [[-0.42, 0.2], [0, 0.2], [0, 0.34], [-0.42, 0.34]], 0, 0.056, RED, PAINT, true); parts.rudder = part(m.root, R, -3.63, 2.22);
  for (const k of [1, -1]) { const w = new Shape(); w.box(-0.08, -0.12, 0, 0.18, 0.34, 0.025, STEEL, PAINT); m.steer.push(part(m.root, w, -2.52, 0.4, k * 1.16)); }

  // Propeller: blades while it is slow, a shimmer when it is not.
  parts.prop = new THREE.Group(); parts.prop.position.set(2.66, 1.9, 0); m.root.add(parts.prop);
  const N = new Shape(); N.tube([[-0.1, 0, 0], [0.02, 0, 0], [0.16, 0, 0], [0.26, 0, 0]], [0.17, 0.165, 0.1, 0.015], 14, WHITE, PAINT); part(parts.prop, N);
  const B = new Shape();
  for (const k of [1, -1]) { const w = [[0.1, 0.07, 0.07], [0.45, 0.11, 0.045], [0.85, 0.1, 0.025], [1.14, 0.05, 0.012]]; for (let i = 1; i < w.length; i++) { const [a, b] = [w[i - 1], w[i]], f = i > 2 ? 0xf3c10f : 0x3a2a1e; B.quad([a[2], k * a[0], k * a[1]], [-a[2], k * a[0], -k * a[1]], [-b[2], k * b[0], -k * b[1]], [b[2], k * b[0], k * b[1]], f, PAINT, true); } }
  parts.blades = part(parts.prop, B);
  disc ??= paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 8, 64, 64, 63); g.addColorStop(0, 'rgba(40,34,30,0.55)'); g.addColorStop(0.5, 'rgba(60,54,48,0.26)'); g.addColorStop(0.86, 'rgba(70,64,56,0.2)'); g.addColorStop(0.9, 'rgba(243,193,15,0.22)'); g.addColorStop(0.985, 'rgba(243,193,15,0.16)'); g.addColorStop(1, 'rgba(243,193,15,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const veil = new THREE.MeshLambertMaterial({ map: disc, transparent: true, depthWrite: false, side: THREE.DoubleSide }); veil.userData.own = true;
  parts.blur = new THREE.Mesh(new THREE.CircleGeometry(1.16, 40).rotateY(Math.PI / 2), veil); parts.blur.visible = false; parts.blur.renderOrder = 3; parts.prop.add(parts.blur);

  // What the pilot has in front: dials, stick, throttle, pedals, a windscreen.
  const face = panel(board(), DASH.w, DASH.h, 0.3); face.position.set(DASH.x, DASH.y, 0); face.rotation.y = Math.PI; m.root.add(face);
  parts.needles = DIALS.map((d) => { const Q = new Shape(); Q.quad([0, -d.r * 0.2, 0.0045], [0, -d.r * 0.2, -0.0045], [0, d.r * 0.84, -0.0015], [0, d.r * 0.84, 0.0015], 0xffb52a, M.LIT, true); return part(m.root, Q, DASH.x - 0.006, d.y, d.x); });
  const K = new Shape(); K.tube([[0, 0, 0], [0, GRIP[1] - HINGE[1] - 0.07, 0]], [0.012, 0.012], 7, STEEL, PAINT); K.tube([[0, GRIP[1] - HINGE[1] - 0.08, 0], [0.01, GRIP[1] - HINGE[1] + 0.05, 0]], [0.02, 0.024], 8, 0x17191b); parts.stick = part(m.root, K, HINGE[0], HINGE[1]);
  const L = new Shape(); L.tube([[0, 0, 0], [0, 0.17, 0]], [0.008, 0.008], 6, STEEL); L.ball(0, 0.19, 0, 0.028, 0.028, 0.028, 8, RED, PAINT); parts.lever = part(m.root, L, LEVER[0], LEVER[1] - 0.17, LEVER[2] - 0.02);
  parts.pedals = [1, -1].map((k) => { const Q = new Shape(); Q.box(0, 0, 0, 0.03, 0.16, 0.1, STEEL); return part(m.root, Q, -0.72, 1.74, k * 0.14); });
  // Low screens with a steel edge: one looks over them, and the wind goes over one's head.
  const G = new Shape(), F = new Shape();
  for (const [x, y, w] of [[-0.95, 1.95, 0.455], [0.17, 1.92, 0.475]]) {
    const a = [0.32, 0.17, 0, -0.17, -0.32].map((z) => [x + 0.13 - 1.27 * z * z, y + 0.515 * Math.sqrt(1 - (z / w) ** 2), z]), b = a.map(([p, q, z]) => [p - 0.1, q + 0.17, z * 0.9]);
    for (let i = 1; i < a.length; i++) G.quad(a[i - 1], a[i], b[i], b[i - 1], 0xffffff, 0, true);
    F.tube([a[0], ...b, a[4]], [0.007, 0.007, 0.007, 0.007, 0.007, 0.007, 0.007], 6, STEEL, M.GLOSS);
  }
  { const edge = solid(F); edge.castShadow = false; m.root.add(edge); }
  const glass = new THREE.Mesh(geometry(G.done()), PANE); glass.renderOrder = 4; m.root.add(glass);
  m.root.add(lamps([[TOP.back + 0.34, TOP.y, -SPAN - 0.06], [TOP.back + 0.34, TOP.y, SPAN + 0.06], [-4.03, 2.14, 0], [-3.5, 3.1, 0]], [0xff2a20, 0x28ff70, 0x9a9384, 0xff3a28], [0, 0, 0, 1]));
  m.air = parts;
  // Nobody misses the shadow of a needle, and each one is drawn twice more.
  for (const o of [parts.stick, parts.lever, ...parts.pedals, ...parts.needles]) o.traverse((q) => { q.castShadow = false; });
  return m;
}

const q1 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), arm = new THREE.Vector3(), ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** The picture of the plane follows how it flies: it turns about its middle, the nose points where the wings need it, and rudders, propeller and needles move.
 *  The root already has the position and the attitude of the path. */
export function animate(m: Model, f: Flight, v: { y: number; grounded: boolean; live: boolean; throttle: number; steer: number }, dt: number) {
  const A = m.air!, R = m.root, S = f.stick;
  f.turnOver += ((v.grounded ? 0 : 1) - f.turnOver) * (dt ? ease(6, dt) : 1);
  R.quaternion.multiply(q1.setFromAxisAngle(Z, f.nose)).multiply(q1.setFromAxisAngle(Y, f.slip));
  arm.set(0, MID, 0).applyQuaternion(R.quaternion);
  const k = f.turnOver;
  R.position.x -= arm.x * k; R.position.y += (MID - arm.y) * k; R.position.z -= arm.z * k;
  // Afloat it sits in the water, and rises out of it with speed.
  const deep = v.grounded && f.wet ? 0.36 - 0.27 * Math.min(1, Math.abs(f.v) / 20) : 0;
  f.draft += (deep - f.draft) * (dt ? ease(5, dt) : 1);
  R.position.y -= f.draft;
  if (!dt) return;
  A.ailerons.forEach((o, i) => { o.rotation.z = (i % 2 ? 1 : -1) * S.roll * 0.42; });
  A.elevator.rotation.z = -S.pull * 0.45; A.rudder.rotation.y = -S.yaw * 0.5;
  for (const w of m.steer) { w.rotation.y = -S.yaw * 0.6; w.rotation.z = v.grounded ? 0 : -1.3; }
  A.stick.rotation.set(S.roll * 0.3, 0, S.pull * 0.3); A.lever.rotation.z = 0.45 - v.throttle * 0.95;
  A.pedals.forEach((o, i) => { o.position.x = -0.72 + (i ? -1 : 1) * S.yaw * -0.05; });
  const want = v.live ? 0.35 + v.throttle * 0.65 : 0;
  f.rev += (want - f.rev) * ease(v.live ? 2.4 : 0.9, dt);
  A.prop.rotation.x += Math.min(1.1, f.rev * 100 * dt); // never so fast that it seems to turn back
  const fast = f.rev > 0.24; A.blades.visible = !fast; A.blur.visible = fast;
  const [s, h, c] = A.needles, turn = (o: THREE.Object3D, a: number) => { const to = -2.36 + 4.71 * Math.max(0, Math.min(1, a)); o.rotation.x += (to - o.rotation.x) * ease(6, dt); };
  turn(s, (Math.abs(f.v) * 2.237) / MPH); turn(h, (v.y * 3.281) / FEET); turn(c, 0.5 + (v.grounded ? 0 : f.rise / 50));
}

/** Hands closed around the stick and the knob of the throttle, feet on the pedals. The head looks into the turn and stays level as far as it can. */
export function pilot(f: Flight, throttle: number, roll = 0): Pose {
  const S = f.stick, r = S.roll * 0.3, p = S.pull * 0.3, l = GRIP[1] - HINGE[1] + 0.015, a = 0.45 - throttle * 0.95, lean = Math.max(-0.35, Math.min(0.35, Math.atan2(Math.sin(roll), Math.cos(roll)) * 0.35));
  const up: [number, number, number] = [-Math.sin(p), Math.cos(p) * Math.cos(r), Math.cos(p) * Math.sin(r)];
  return {
    seat: true, hip: [-1.71, 1.93, 0], // so far back that the neck is behind the eyes: whoever looks down sees hands and knees
    lean: 0.02 + S.pull * 0.03 - f.load * 0.03, look: -0.05 - f.load * 0.06, face: -S.roll * 0.22, tilt: -lean, chest: [0, 0, -lean * 0.4],
    hands: [[HINGE[0] + up[0] * l, HINGE[1] + up[1] * l, up[2] * l], [LEVER[0] - Math.sin(a) * 0.19, LEVER[1] - 0.17 + Math.cos(a) * 0.19, LEVER[2] - 0.02]], bar: [up, [0, 0, 1]], bend: [[-0.45, -0.88, 0.05], [-0.45, -0.88, 0.05]],
    feet: [[-0.8 - S.yaw * 0.05, 1.72, 0.14], [-0.8 + S.yaw * 0.05, 1.72, -0.14]], toe: [0.5, 0.5],
  };
}
/** The pilot's eyes. */
export const EYE: [number, number, number] = [-1.62, 2.7, 0];
