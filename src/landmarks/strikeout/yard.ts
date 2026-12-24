import * as THREE from 'three';
import { DISPLAY, M, paint, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import { decalMaterial, U } from '../../render/materials';
import { bodies, CABINS, parkedDepth, parkedMaterial } from '../../render/bodies';
import type { Room } from '../../render/rooms';
import { Shape } from '../../world/build/shape';
import type { World } from '../../world/world';
import { C } from '../../world/classes';
import { CARS } from '../../world/palette';
import { BOX, LINE, type Frame, type Yard } from './places';

/** The yard as one finds it: a bay whose windows were bricked up long ago, a box painted on it more than once, chalk on the asphalt, and somebody's cars. */
/** In the snow nobody chalks: somebody has dragged their heels. */
const CONCRETE = 0xb9b2a4, TROD = 0x55636f, css = (h: number) => `#${h.toString(16).padStart(6, '0')}`;
/** The bay, and the band above the box where the strikeouts are chalked: metres. */
const BAY = { half: 1.7, high: 2.6, out: 0.04 }, BAND = { w: 2.9, y0: 1.72, y1: 2.42 };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** A stroke of a brush or a piece of chalk: not quite straight, and thin in places. */
function stroke(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, color: string, rough: number) {
  const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 7));
  for (let i = 0; i < n; i++) {
    if (rnd() < rough * 0.5) continue;
    const a = i / n, b = (i + 1.15) / n, q = (k: number) => [x0 + (x1 - x0) * k + (rnd() - 0.5) * w * 0.18, y0 + (y1 - y0) * k + (rnd() - 0.5) * w * 0.18];
    c.globalAlpha = 1 - rough * rnd(); c.strokeStyle = color; c.lineWidth = w * (0.82 + 0.3 * rnd()); c.lineCap = 'butt'; c.beginPath(); c.moveTo(...(q(a) as [number, number])); c.lineTo(...(q(Math.min(1, b)) as [number, number])); c.stroke();
  }
  c.globalAlpha = 1;
}
/** Everything that is painted or chalked is one picture and one mesh: the box, the band of strikeouts above it, the names of the arcs. Places in it, in pixels, and the size of each in metres. */
const PX = 420, BOXES = [0, 0, 462, 462], SCORE = [0, 470, 870, 210], NAMES = [[470, 0, 256, 128], [470, 130, 256, 128], [470, 260, 256, 128]], SHEET = [880, 690];
/** The box with its X, over the ghosts of older ones. */
function boxes(c: CanvasRenderingContext2D) {
  const [x0, y0, W, H] = BOXES, X = (v: number) => x0 + W / 2 + v * PX, Y = (y: number) => y0 + H - (y - 0.25) * PX;
  const one = (dx: number, dy: number, half: number, lw: number, col: string, r: number, cross: boolean) => {
    const [a, b, lo, hi] = [X(dx - half), X(dx + half), Y(BOX.low + dy), Y(BOX.high + dy)];
    for (const q of [[a, lo, b, lo], [b, lo, b, hi], [b, hi, a, hi], [a, hi, a, lo], ...(cross ? [[a, lo, b, hi], [a, hi, b, lo]] : [])]) stroke(c, q[0], q[1], q[2], q[3], lw * PX, col, r);
  };
  seed = 7; one(0.05, 0.05, 0.25, 0.03, '#d9c35a', 0.85, false); one(-0.05, -0.05, 0.28, 0.034, '#c9d2d6', 0.8, false); one(0, 0, BOX.half, 0.042, '#f4f1e6', 0.30, true);
}
function names(c: CanvasRenderingContext2D, color: number) {
  NAMES.forEach(([x, y, w, h], i) => { c.clearRect(x, y, w, h); c.fillStyle = css(color); c.font = `700 ${h * 0.92}px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`${i + 1}B`, x + w / 2, y + h * 0.55); });
}

export interface Drawn { B: Builder; extra: THREE.Object3D[]; rooms: Room[]; /** Chalk the strikeouts and the runs onto the wall. */ chalk: (ks: readonly boolean[], runs: number) => void; /** Every frame: the lamp, and lines that can be seen in snow too. */ update: () => void }
export function draw(w: World, y: Yard, F: Frame): Drawn {
  const ox = y.box[0], oz = y.box[1], y0 = w.surface(F.x(1, 0), F.z(1, 0)).y, a = Math.PI / 2 - F.aim, B = new Builder(ox, y0, oz, a), D = B.draw, T = B.thin, g = (u: number, v: number) => w.surface(F.x(u, v), F.z(u, v)).y - y0;
  // Local +x runs out from the wall; local +z is to the left of whoever looks at it, so v is -z.
  const { half, high, out } = BAY;
  D.box(out / 2, high / 2, 0, out, high, half * 2, y.brick, M.BRICK); D.box(out / 2 + 0.03, high + 0.11, 0, out + 0.10, 0.22, half * 2 + 0.24, CONCRETE, M.CONCRETE); for (const s of [-1, 1]) D.box(out / 2 + 0.015, high / 2, s * (half + 0.05), out + 0.05, high, 0.12, CONCRETE, M.CONCRETE);
  // Windows that are still windows have mesh in front of them.
  for (const s of [-1, 1]) for (const k of [0, 1]) {
    const c = s * (half + 1.25 + k * 2.25), q = 1.0; T.quad([0.13, 0.95, c + q], [0.13, 0.95, c - q], [0.13, 2.75, c - q], [0.13, 2.75, c + q], 0x8b9094, M.CHAINLINK);
    for (const [p, r] of [[[0.95, -q], [0.95, q]], [[2.75, -q], [2.75, q]], [[0.95, -q], [2.75, -q]], [[0.95, q], [2.75, q]]]) D.beam([0.13, p[0], c + p[1]], [0.13, r[0], c + r[1]], 0.04, 0x5f6468);
  }
  // A lamp on a bent pipe over the bay, for the last game of the day, which is never the last one.
  D.tube([[0.02, 3.25, 0], [0.34, 3.62, 0], [0.72, 3.62, 0], [0.86, 3.44, 0]], [0.022, 0.022, 0.022, 0.022], 6, 0x3b4045); D.cyl(0.86, 0, 3.26, 3.44, 0.24, 0.05, 12, 0x2f5c4c); D.ball(0.86, 3.26, 0, 0.09, 0.07, 0.09, 8, 0xfff0cf, M.LAMP);
  const lamp: Room = { x: F.x(8, 0), z: F.z(8, 0), a, hx: 11, hz: 10, y0: y0 - 2, y1: y0 + 8, color: 0xffe3b4, level: 0, keep: 1, soft: 5 };
  /** Nobody chalks a lawn, or a wall. */
  const drawn = (u: number, v: number) => { const q = w.surface(F.x(u, v), F.z(u, v)); return q.cls !== C.LAWN && q.cls !== C.GRASS && !w.collision.blocked(F.x(u, v), F.z(u, v), q.y + 0.5, q.y + 1.5); };
  // Lines on the asphalt: one to pitch from, three arcs. The farther out, the wider, or nobody would see them from the wall.
  const lines = (color: number) => {
    const S = new Shape(), flat = (u: number, v: number) => [u, g(u, v) + 0.03, -v];
    S.quad(flat(LINE + 0.04, -0.45), flat(LINE + 0.04, 0.45), flat(LINE - 0.04, 0.45), flat(LINE - 0.04, -0.45), color, M.CONCRETE);
    for (const r of y.arcs) { const n = Math.round(r * 1.1), h = 0.05 + 0.002 * r; for (let i = 0; i < n; i++) { const at = (k: number, d: number) => { const e = -0.76 + (1.52 * k) / n; return [Math.cos(e) * (r + d), Math.sin(e) * (r + d)]; }, p = (k: number, d: number) => flat(at(k, d)[0], at(k, d)[1]), m = at(i + 0.5, 0); if (i % 9 !== 5 && drawn(m[0], m[1])) S.quad(p(i, h), p(i + 0.94, h), p(i + 0.94, -h), p(i, -h), color, M.CONCRETE); } }
    const m = solid(S), n = m.geometry.getAttribute('normal'); m.castShadow = false; m.name = 'lines';
    if (color === TROD) for (let i = 0; i < n.count; i++) n.setXYZ(i, 0.9, 0.435, 0); // snow only lies on what faces up
    return m;
  };
  const chalked = lines(y.chalk), trodden = lines(TROD); trodden.visible = false;
  // Somebody's cars. They are in the way, and off one of them is an out.
  const cars = new THREE.InstancedMesh(bodies(new THREE.BufferGeometry(), 0), parkedMaterial(), Math.max(1, y.cars.length)), m4 = new THREE.Matrix4(), col = new THREE.Color();
  y.cars.forEach(([u, v, turn], i) => {
    const e = Math.PI / 2 + turn, h = g(u, v); m4.makeRotationY(e).setPosition(u, h, -v); cars.setMatrixAt(i, m4); cars.setColorAt(i, col.set([0x7d1f22, 0xc4c8cb, 0x2f5f86][i % 3]));
    // Solid as those of the map are: the body, and the cabin on it.
    const c = Math.cos(e), s = Math.sin(e), { x: X, belt, roof, half } = CABINS[0], L = CARS[0][0] / 2, box = (x0: number, x1: number, w: number, y0: number, y1: number) => B.block([[x1, w], [x1, -w], [x0, -w], [x0, w]].map(([p, q]): [number, number] => [u + p * c + q * s, -v - p * s + q * c]), y0, y1);
    box(-L, L, half, h - 0.3, h + belt); box((X[0] + X[1]) / 2, (X[2] + X[3]) / 2, half - 0.1, h + belt, h + roof);
  });
  if (!y.cars.length) { cars.setColorAt(0, col); cars.visible = false; } // without a colour the shader of the bodies cannot be built, not even for nothing
  cars.count = y.cars.length; cars.castShadow = cars.receiveShadow = true; cars.customDepthMaterial = parkedDepth(); cars.frustumCulled = false; // its corners are numbers, not places
  // A milk crate beside the line.
  D.at(LINE + 0.55, g(LINE + 0.5, 1.3), -1.3, 0.3); for (const [x, z, sx, sz] of [[0.16, 0, 0.02, 0.34], [-0.16, 0, 0.02, 0.34], [0, 0.16, 0.34, 0.02], [0, -0.16, 0.34, 0.02]]) { for (const h of [0.03, 0.14, 0.25]) D.box(x, h, z, sx, 0.05, sz, 0x2c6a9c); } D.box(0, 0.015, 0, 0.32, 0.02, 0.32, 0x2c6a9c); D.at(0, 0, 0);
  B.post(LINE + 0.55, -1.3, 0.24, 0, 0.3);

  // ---- what is painted ----
  const P: number[] = [], N: number[] = [], Q: number[] = [], I: number[] = [];
  /** A piece of the sheet: its middle, where its right and its top point, its size. */
  const put = ([x, yy, W, H]: number[], at: number[], right: number[], up: number[], wide: number, tall: number) => {
    const o = P.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { for (let e = 0; e < 3; e++) P.push(at[e] + (right[e] * i * wide + up[e] * j * tall) / 2); N.push(right[1] * up[2] - right[2] * up[1], right[2] * up[0] - right[0] * up[2], right[0] * up[1] - right[1] * up[0]); Q.push((x + (W * (i + 1)) / 2) / SHEET[0], 1 - (yy + (H * (1 - j)) / 2) / SHEET[1]); }
    I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  put(BOXES, [out + 0.012, 0.25 + 0.55, 0], [0, 0, -1], [0, 1, 0], 1.1, 1.1); put(SCORE, [out + 0.014, (BAND.y0 + BAND.y1) / 2, 0], [0, 0, -1], [0, 1, 0], BAND.w, BAND.y1 - BAND.y0);
  // The names are read from the wall, where the ball comes from.
  y.arcs.forEach((r, i) => { const q = 1 + (r - y.arcs[0]) / 30; put(NAMES[i], [r + 0.95 * q, g(r + q, 0) + 0.035, 0], [0, 0, 1], [1, 0, 0], 2.2 * q, 1.1 * q); });
  let c!: CanvasRenderingContext2D, snow = false; const tex = paint(SHEET[0], SHEET[1], (q) => { c = q; boxes(q); names(q, y.chalk); }), e = new THREE.BufferGeometry();
  e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(Q, 2)); e.setIndex(I);
  const painted = new THREE.Mesh(e, decalMaterial(tex)); painted.material.userData.own = true; painted.receiveShadow = true; painted.name = 'painted';
  const chalk: Drawn['chalk'] = (ks, runs) => {
    const [X0, Y0, W, H] = SCORE, px = 300, s = 0.27 * px, white = '#f3f1ea'; c.clearRect(X0, Y0, W, H); seed = 91; c.save(); c.translate(X0, Y0);
    ks.slice(0, 20).forEach((looking, i) => {
      const x = 0.08 * px + (i % 10) * 0.235 * px, yy = 0.03 * px + Math.floor(i / 10) * (s + 0.05 * px), k = looking ? -1 : 1, cx = x + s * 0.3, X = (q: number) => cx + k * (q - 0.3) * s;
      stroke(c, X(0), yy, X(0.02), yy + s, 11, white, 0.28); stroke(c, X(0.55), yy, X(0.03), yy + s * 0.54, 11, white, 0.28); stroke(c, X(0.16), yy + s * 0.42, X(0.6), yy + s, 11, white, 0.28);
    });
    for (let i = 0; i < runs; i++) stroke(c, W - (0.12 + 0.09 * (2 - i)) * px, 0.06 * px, W - (0.13 + 0.09 * (2 - i)) * px, 0.06 * px + s * 0.9, 10, '#e9b9a6', 0.3);
    c.restore(); tex.needsUpdate = true;
  };
  const update = () => { lamp.level = 0.44 * U.uNight.value; if (U.uSnow.value > 0.3 !== snow) { snow = !snow; chalked.visible = !snow; trodden.visible = snow; names(c, snow ? TROD : y.chalk); tex.needsUpdate = true; } };
  return { B, extra: [painted, chalked, trodden, cars], rooms: [lamp], chalk, update };
}
