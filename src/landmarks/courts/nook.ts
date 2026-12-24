import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';
import type { Game } from '../../game/game';
import { decalMaterial } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import type { Solids } from '../../world/collision';
import type { Wall } from './ball';
import type { Court } from './data';
import type { Hands } from './look';
import { LAY, on, type Park } from './parks';

const { atan2, cos, sin, hypot, max, min } = Math;
const POLE = 0x3a413f, WOOD = 0x9c6f42, SLATE = '#262d2b', TILT = 0.2, WIDE = 0.6, TALL = 0.92, FENCE = 3;
/** Slats of old wood, no two alike. */
const SLATS = [0xa9794b, 0xa0713f, 0xb08253, 0xa57647, 0x9d6f42, 0xaa7c4e, 0xa27344];

/** What stands still beside one of the six courts: a bench with somebody's bottle on it, a folding board, chain-link toward the street. */
export interface Nook {
  /** Draws it along with the courts. */
  draw(h: Hands): void;
  /** The writing on the board, and where it is. */
  page: THREE.Mesh; solids: Solids;
  /** Chain-link, for balls. */
  walls: Wall[];
  /** Where a jacket hangs over the back of the bench, and how it is turned. */
  peg: [number, number, number, number];
  /** Write the board again. */
  redraw(): void;
  dispose(): void;
}

/** A bench with a back, two metres long, its front toward +x. */
function bench(S: Shape) {
  [-0.16, -0.045, 0.07, 0.185].forEach((k, i) => S.box(k, 0.445, 0, 0.1, 0.032, 1.9, SLATS[i]));
  [[-0.262, 0.6], [-0.296, 0.72], [-0.33, 0.84]].forEach(([x, y], i) => S.box(x, y, 0, 0.03, 0.095, 1.9, SLATS[4 + i]));
  for (const s of [-0.7, 0.7]) {
    S.beam([0.18, 0, s], [0.15, 0.43, s], 0.05, POLE); S.beam([-0.24, 0, s], [-0.2, 0.43, s], 0.05, POLE); S.beam([-0.2, 0.42, s], [0.22, 0.42, s], 0.045, POLE); S.beam([-0.23, 0.42, s], [-0.352, 0.9, s], 0.045, POLE);
  }
}
/** A plain jacket laid over the back of it. */
export function jacket(color: number) {
  const dark = [16, 8, 0].reduce((o, s) => o | (Math.round(((color >> s) & 255) * 0.8) << s), 0);
  return (S: Shape) => {
    // Over the edge, down the front and longer down the back, a little wider at the hem.
    const over: [number, number][] = [[0.052, -0.4], [0.05, -0.2], [0.034, -0.03], [0, 0.022], [-0.04, -0.02], [-0.062, -0.2], [-0.075, -0.52]], w = (i: number) => 0.2 + 0.02 * Math.abs(i - 3);
    for (let i = 0; i + 1 < over.length; i++) { const [x, y] = over[i], [u, v] = over[i + 1]; S.quad([x, y, w(i)], [x, y, -w(i)], [u, v, -w(i + 1)], [u, v, w(i + 1)], i === 2 || i === 3 ? dark : color, 0, true); }
    for (const s of [1, -1]) S.tube([[0.01, 0.0, s * 0.17], [0.045, -0.06, s * 0.235], [0.05, -0.26, s * 0.25], [0.045, -0.47, s * 0.235]], [0.045, 0.055, 0.05, 0.044], 7, color);
    S.box(0.055, -0.21, 0, 0.004, 0.34, 0.012, 0xd8d5cb); // the zip
  };
}
/** An A of two boards, the slates empty: what is written on them lies on top. */
function easel(S: Shape) {
  for (const s of [1, -1]) {
    const p = (u: number, v: number, k = 0) => [s * (0.225 - v * sin(TILT) + k * cos(TILT)), v * cos(TILT) + k * sin(TILT), s * u];
    const plank = (u0: number, v0: number, u1: number, v1: number, h: number, f = 0.018, b = -0.012) => { const q = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as const, F = q.map(([u, v]) => p(-u, v, f)), K = q.map(([u, v]) => p(-u, v, b)); S.quad(F[0], F[1], F[2], F[3], h); S.quad(K[1], K[0], K[3], K[2], 0x6f4e2e); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(K[i], K[j], F[j], F[i], h); } };
    plank(-WIDE / 2, 0, -WIDE / 2 + 0.045, TALL, WOOD); plank(WIDE / 2 - 0.045, 0, WIDE / 2, TALL, WOOD); plank(-WIDE / 2 + 0.045, TALL - 0.05, WIDE / 2 - 0.045, TALL, WOOD); plank(-WIDE / 2 + 0.045, 0.1, WIDE / 2 - 0.045, 0.15, WOOD);
    plank(-WIDE / 2 + 0.045, 0.15, WIDE / 2 - 0.045, TALL - 0.05, 0x262d2b, 0.004, -0.006);
  }
  for (const k of [1, -1]) S.beam([0.14, 0.42, k * 0.27], [-0.14, 0.42, k * 0.27], 0.008, 0x8d9294);
}
/** The writing on both sides, in one piece. */
function sheet(map: THREE.Texture) {
  const w = (WIDE - 0.092) / 2, h = (TALL - 0.21) / 2, pos: number[] = [], nrm: number[] = [], uv: number[] = [];
  for (const s of [1, -1]) {
    const v = 0.155 + h, x = 0.2325 - v * sin(TILT), y = v * cos(TILT);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(s * (x - b * h * sin(TILT)), y + b * h * cos(TILT), -s * a * w); nrm.push(s * cos(TILT), sin(TILT), 0); uv.push((a + 1) / 2, (b + 1) / 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const m = new THREE.Mesh(g, decalMaterial(map, 0.12));
  m.material.userData.own = true; m.receiveShadow = true;
  return m;
}

type Ctx = CanvasRenderingContext2D;
/** A crate with balls, or a ring, in chalk. */
function icon(c: Ctx, x: number, y: number, crates: boolean) {
  const line = (color: string, w: number) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; }, ball = (bx: number, by: number, r: number) => { line('#e79a63', 5); c.beginPath(); c.arc(bx, by, r, 0, 7); c.moveTo(bx - r, by); c.lineTo(bx + r, by); c.moveTo(bx, by - r); c.lineTo(bx, by + r); c.stroke(); };
  if (crates) {
    ball(x - 30, y - 22, 21); ball(x + 28, y - 20, 21); ball(x, y - 46, 21);
    c.fillStyle = SLATE; c.fillRect(x - 60, y - 8, 120, 62); line('#f6f3e6', 6); c.strokeRect(x - 60, y - 8, 120, 60);
    line('#f6f3e6', 3.5); c.beginPath(); for (const k of [-36, -12, 12, 36]) { c.moveTo(x + k, y - 8); c.lineTo(x + k, y + 52); } c.moveTo(x - 60, y + 22); c.lineTo(x + 60, y + 22); c.stroke();
  } else {
    line('#f6f3e6', 6); c.strokeRect(x - 62, y - 52, 124, 78); c.strokeRect(x - 20, y - 24, 40, 32); line('#e79a63', 6); c.beginPath(); c.ellipse(x, y + 26, 27, 7, 0, 0, 7); c.stroke();
    line('#f6f3e6', 3); c.beginPath(); for (const k of [-22, -8, 8, 22]) { c.moveTo(x + k, y + 30); c.lineTo(x + k * 0.55, y + 62); } c.stroke();
  }
}

/** What the board says: a title, two plain lines, and one in yellow. */
export interface Words { title: string; plain: string[]; best: string }

/** Plan it for one park. */
export function nook(g: Game, p: Park, c: Court, words: () => Words): Nook {
  const W = g.world, solids: Solids = { prisms: [], segs: [], posts: [] }, walls: Wall[] = [], top = c.y(0, 0), high = (x: number, z: number, up = 0.7) => (c.off(x, z) === 0 ? c.at(x, z) : W.floor(x, z, top + up).y);
  const place = (u: number, v: number): [number, number, number] => { const [x, z] = c.world(...on(p, u, v)); return [x, high(x, z), z]; };
  /** Turned so that +x looks in this direction of the court. */
  const turn = (u: number, v: number) => { const [dx, dz] = c.dir(...on(p, u, v)); return atan2(-dz, dx); };
  const post = (x: number, y: number, z: number, r: number, h: number) => solids.posts.push({ x, z, r, y0: y - 0.3, y1: y + h });

  // The bench looks at the court, the board at whoever comes from the ball.
  const [bx, by, bz] = place(...LAY.bench(p, c)), ba = turn(0, -1), side = (k: number, out: number): [number, number] => [bx + sin(ba) * k + cos(ba) * out, bz + cos(ba) * k - sin(ba) * out], [jx, jz] = side(-0.5, -0.344);
  for (const k of [-0.66, -0.22, 0.22, 0.66]) { const [x, z] = side(k, -0.05); post(x, by, z, 0.24, 0.85); }
  const [sx, sy, sz] = place(...LAY.board(p, c)), [px, pz] = c.world(...on(p, ...LAY.ball(p, c))), sa = atan2(-(pz - sz), px - sx);
  post(sx, sy, sz, 0.27, 0.9);

  // Chain-link: posts every three metres, a rail at the top, gates that are open. One list to draw, one for people, one for balls.
  const poles: [number, number, number, boolean][] = [], spans: { a: number[]; b: number[]; at: number; open: boolean }[] = [];
  for (const line of p.fence ?? []) line.at.slice(1).forEach((to, n) => {
    const gates = n ? [] : line.gates ?? [], [ax, , az] = place(...line.at[n]), [cx, , cz] = place(...to), l = hypot(cx - ax, cz - az), ux = (cx - ax) / l, uz = (cz - az) / l, P = (d: number) => { const x = ax + ux * d, z = az + uz * d; return [x, high(x, z, 0.9), z]; };
    const stop = [0, ...gates.flat(), l], cuts = [...stop];
    for (let i = 0; i + 1 < stop.length; i += 2) { const m = max(1, Math.round((stop[i + 1] - stop[i]) / 3)); for (let k = 1; k < m; k++) cuts.push(stop[i] + ((stop[i + 1] - stop[i]) * k) / m); }
    cuts.sort((q, r) => q - r).forEach((d, i) => {
      const a = P(d);
      if (n === 0 || i) poles.push([a[0], a[1], a[2], stop.includes(d)]);
      if (i === cuts.length - 1) return;
      const e = cuts[i + 1], b = P(e), open = gates.some(([f]) => f === d);
      spans.push({ a, b, at: d, open });
      if (open) { for (const q of [a, b]) post(q[0], q[1], q[2], 0.05, FENCE); return; }
      solids.segs.push({ ax: a[0], az: a[2], bx: b[0], bz: b[2], y0: min(a[1], b[1]) - 0.3, y1: max(a[1], b[1]) + FENCE, minX: min(a[0], b[0]), maxX: max(a[0], b[0]), minZ: min(a[2], b[2]), maxZ: max(a[2], b[2]) });
      walls.push({ x: a[0], z: a[2], ux, uz, l: e - d, top: min(a[1], b[1]) + FENCE });
    });
  });

  const write = (q: Ctx, w: number, h: number) => {
    const { title, plain, best } = words();
    let s = 7, y = 64; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    q.fillStyle = SLATE; q.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { q.fillStyle = `rgba(235,238,230,${0.01 + r() * 0.022})`; q.beginPath(); q.ellipse(r() * w, r() * h, 30 + r() * 90, 8 + r() * 22, r() * 3, 0, 7); q.fill(); }
    q.textAlign = 'center'; q.textBaseline = 'middle';
    const line = (t: string, size: number, weight: number, color: string) => { q.fillStyle = color; q.font = `${weight} ${size}px ${DISPLAY}`; const f = size * min(1, (w - 38) / q.measureText(t).width); q.font = `${weight} ${f}px ${DISPLAY}`; q.fillText(t, w / 2, y); return f; };
    y += line(title, 92, 800, '#f6f3e6') * 0.98;
    icon(q, w / 2, y + 44, p.crates); y += 146;
    for (const t of plain) y += max(52, line(t, 58, 650, '#dfe6df') * 1.08);
    y += 6; if (best) line(best, 66, 700, '#ffd98a');
    q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { q.fillStyle = `rgba(0,0,0,${r() * 0.35})`; q.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } q.globalCompositeOperation = 'destination-over'; q.fillStyle = SLATE; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over';
  };
  const tex = paint(384, 540, write), page = sheet(tex);
  page.position.set(sx, sy, sz); page.rotation.y = sa;

  return {
    page, solids, walls, peg: [jx, by + 0.892, jz, ba],
    draw({ S, D, ox, oz, block, link }) {
      block(bx, bz, by, 1.1, 1, () => {
        S.at(bx - ox, by, bz - oz, ba); bench(S);
        // A bottle, and a towel.
        S.cyl(0.02, 0.62, 0.462, 0.64, 0.035, 0.035, 10, 0x4aa5d8, 10); S.cyl(0.02, 0.62, 0.64, 0.655, 0.035, 0.02, 10, 0x4aa5d8, 10); S.cyl(0.02, 0.62, 0.655, 0.685, 0.021, 0.019, 8, 0xf3f1ea);
        S.box(0.04, 0.474, 0.2, 0.24, 0.024, 0.32, 0xe9e5d9); S.box(0.04, 0.488, 0.2, 0.242, 0.004, 0.05, 0x4d86a8);
      });
      block(sx, sz, sy, 0.6, 1, () => { S.at(sx - ox, sy, sz - oz, sa); easel(S); });
      D.at(0, 0, 0);
      for (const [x, y, z, end] of poles) { const r = end ? 0.04 : 0.028; D.cyl(x - ox, z - oz, y - 0.15, y + FENCE, r, r, 6, POLE); if (end) D.ball(x - ox, y + FENCE, z - oz, 0.05, 0.04, 0.05, 6, POLE, 0, 0, 1); }
      for (const { a, b, at, open } of spans) {
        const A = [a[0] - ox, a[1], a[2] - oz], B = [b[0] - ox, b[1], b[2] - oz], lo = open ? 2.25 : 0.05;
        link(A, B, lo, FENCE, at);
        for (const k of open ? [lo, FENCE] : [FENCE]) D.beam([A[0], A[1] + k, A[2]], [B[0], B[1] + k, B[2]], 0.036, POLE);
      }
    },
    redraw() { write((tex.image as HTMLCanvasElement).getContext('2d')!, 384, 540); tex.needsUpdate = true; }, dispose() { tex.dispose(); },
  };
}
