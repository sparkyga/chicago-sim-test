import * as THREE from 'three';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import { carMaterial } from '../../render/materials';
import { carGeometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import type { World } from '../../world/world';
import { ARCS, BOX, LINE, type Frame, type Yard } from './places';

/** The yard as one finds it: a bay whose windows were bricked up long ago, a box painted on it more than once, chalk on the asphalt, and somebody's cars. */
const CONCRETE = 0xb9b2a4, CHALK = 0xe9e7df;
/** The bay, and the band above the box where the strikeouts are chalked: metres. */
const BAY = { half: 1.7, high: 2.6, out: 0.04 }, BAND = { w: 3.3, y0: 1.72, y1: 2.42 };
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
/** The box with its X, over the ghosts of older ones. */
function boxes() {
  const w = 1.1, h = 1.1, px = 420, t = paint(Math.round(w * px), Math.round(h * px), (c, W, H) => {
    seed = 7; const X = (v: number) => W / 2 + v * px, Y = (y: number) => H - (y - 0.25) * px, one = (dx: number, dy: number, half: number, lw: number, col: string, r: number, cross: boolean) => {
      const [a, b, lo, hi] = [X(dx - half), X(dx + half), Y(BOX.low + dy), Y(BOX.high + dy)];
      for (const q of [[a, lo, b, lo], [b, lo, b, hi], [b, hi, a, hi], [a, hi, a, lo], ...(cross ? [[a, lo, b, hi], [a, hi, b, lo]] : [])]) stroke(c, q[0], q[1], q[2], q[3], lw * px, col, r);
    };
    one(0.05, 0.05, 0.25, 0.03, '#d9c35a', 0.85, false); one(-0.05, -0.05, 0.28, 0.034, '#c9d2d6', 0.8, false); one(0, 0, BOX.half, 0.042, '#f4f1e6', 0.30, true);
  });
  return panel(t, w, h);
}

export interface Drawn { B: Builder; extra: THREE.Object3D[]; /** Chalk the strikeouts and the runs onto the wall. */ chalk: (ks: readonly boolean[], runs: number) => void }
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
  // Chalk on the asphalt: a line to pitch from, three arcs with their names.
  const S = new Shape(), flat = (u: number, v: number) => [u, g(u, v) + 0.03, -v];
  S.quad(flat(LINE - 0.04, -0.45), flat(LINE - 0.04, 0.45), flat(LINE + 0.04, 0.45), flat(LINE + 0.04, -0.45), CHALK, M.CONCRETE);
  for (const r of ARCS) { const n = Math.round(r * 1.1), h = 0.045; for (let i = 0; i < n; i++) { const p = (k: number, d: number) => { const e = -0.76 + (1.52 * k) / n; return flat(Math.cos(e) * (r + d), Math.sin(e) * (r + d)); }; if (i % 9 !== 5) S.quad(p(i, -h), p(i + 0.94, -h), p(i + 0.94, h), p(i, h), CHALK, M.CONCRETE); } }
  const chalk_ = solid(S); chalk_.castShadow = false;
  const names = ARCS.map((r, i) => { const t = paint(256, 128, (c, W, H) => { c.fillStyle = '#e9e7df'; c.font = `700 ${H * 0.92}px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = 0.9; c.fillText(`${i + 1}B`, W / 2, H * 0.55); }), m = panel(t, 2.2, 1.1); m.rotation.set(0, 0, Math.PI / 2); m.position.set(r + 0.95, g(r + 1, 0) + 0.035, 0); return m; });
  // Somebody's cars. They are in the way, and off one of them is an out.
  const cars = new THREE.InstancedMesh(carGeometry(0, true), carMaterial(), Math.max(1, y.cars.length)), m4 = new THREE.Matrix4(), col = new THREE.Color();
  y.cars.forEach(([u, v, turn], i) => {
    const e = Math.PI / 2 + turn, h = g(u, v); m4.makeRotationY(e).setPosition(u, h, -v); cars.setMatrixAt(i, m4); cars.setColorAt(i, col.set([0x7d1f22, 0xc4c8cb, 0x2f5f86][i % 3]));
    const c = Math.cos(e), s = Math.sin(e); B.block(([[2.3, 0.91], [2.3, -0.91], [-2.3, -0.91], [-2.3, 0.91]] as const).map(([p, q]): [number, number] => [u + p * c + q * s, -v - p * s + q * c]), h - 0.3, h + 1.43);
  });
  cars.count = y.cars.length; cars.castShadow = cars.receiveShadow = true;
  // A milk crate beside the line.
  D.at(LINE + 0.55, g(LINE + 0.5, 1.3), -1.3, 0.3); for (const [x, z, sx, sz] of [[0.16, 0, 0.02, 0.34], [-0.16, 0, 0.02, 0.34], [0, 0.16, 0.34, 0.02], [0, -0.16, 0.34, 0.02]]) { for (const h of [0.03, 0.14, 0.25]) D.box(x, h, z, sx, 0.05, sz, 0x2c6a9c); } D.box(0, 0.015, 0, 0.32, 0.02, 0.32, 0x2c6a9c); D.at(0, 0, 0);
  B.post(LINE + 0.55, -1.3, 0.24, 0, 0.3);
  const target = boxes(); target.position.set(out + 0.012, 0.25 + 0.55, 0);
  // Everything that is chalked during a game is one picture.
  const px = 300, W = Math.round(BAND.w * px), H = Math.round((BAND.y1 - BAND.y0) * px); let ctx!: CanvasRenderingContext2D; const tex = paint(W, H, (c) => { ctx = c; }), band = panel(tex, BAND.w, BAND.y1 - BAND.y0); band.position.set(out + 0.014, (BAND.y0 + BAND.y1) / 2, 0);
  const chalk: Drawn['chalk'] = (ks, runs) => {
    ctx.clearRect(0, 0, W, H); seed = 91; const s = 0.29 * px, white = '#f3f1ea';
    ks.slice(0, 20).forEach((looking, i) => {
      const x = 0.10 * px + (i % 10) * 0.265 * px, yy = 0.03 * px + Math.floor(i / 10) * (s + 0.05 * px), k = looking ? -1 : 1, cx = x + s * 0.3, X = (q: number) => cx + k * (q - 0.3) * s;
      stroke(ctx, X(0), yy, X(0.02), yy + s, 11, white, 0.28); stroke(ctx, X(0.55), yy, X(0.03), yy + s * 0.54, 11, white, 0.28); stroke(ctx, X(0.16), yy + s * 0.42, X(0.6), yy + s, 11, white, 0.28);
    });
    for (let i = 0; i < runs; i++) stroke(ctx, W - (0.12 + 0.09 * (2 - i)) * px, 0.06 * px, W - (0.13 + 0.09 * (2 - i)) * px, 0.06 * px + s * 0.9, 10, '#e9b9a6', 0.3);
    tex.needsUpdate = true;
  };
  chalk([], 0);
  return { B, extra: [target, band, chalk_, ...names, cars], chalk };
}
