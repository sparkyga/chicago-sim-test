import * as THREE from 'three';
import { M, paint } from '../../game/art';
import type { Builder } from '../../game/builder';
import { decalMaterial } from '../../render/materials';
import { C as GROUND } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import { dice, Face, type Prints, rod, tone, words } from '../shows/kit';
import { CHAIRS, CRATE, CRATES, CURTAIN, IN, RIG, SHOP, WINDOW } from './plan';
import { D0, D1 } from './front';

const CREAM = 0xd9cda9, TEAL = 0x4f8078, RED = 0x9c2b26, CHROME = 0xd5dbde, WHITE = 0xefeadc, WOOD = 0x6b4329, BRICK = 0x7a4a3a, W = SHOP.wide;
/** One of three chairs, all iron, porcelain and red leather. It looks along +x here. */
function chair(S: Shape, x: number, z: number, a: number) {
  S.at(x, 0, z, a);
  S.cyl(0, 0, 0, 0.05, 0.33, 0.3, 20, CHROME, M.METAL); S.cyl(0, 0, 0.05, 0.36, 0.09, 0.075, 14, WHITE); S.cyl(0, 0, 0.34, 0.4, 0.2, 0.24, 16, WHITE);
  S.box(0, 0.47, 0, 0.5, 0.13, 0.5, RED); for (const s of [-1, 1]) { S.box(0, 0.6, s * 0.29, 0.44, 0.3, 0.05, WHITE); S.box(0.0, 0.77, s * 0.29, 0.46, 0.05, 0.09, RED); S.ball(0.23, 0.77, s * 0.29, 0.035, 0.035, 0.05, 8, CHROME, M.METAL); }
  S.quad([-0.2, 0.53, -0.24], [-0.2, 0.53, 0.24], [-0.33, 1.08, 0.24], [-0.33, 1.08, -0.24], RED, 0, true); S.quad([-0.27, 0.53, 0.25], [-0.27, 0.53, -0.25], [-0.4, 1.09, -0.25], [-0.4, 1.09, 0.25], WHITE); for (const s of [-1, 1]) S.quad([-0.2, 0.53, s * 0.25], [-0.27, 0.53, s * 0.25], [-0.4, 1.09, s * 0.25], [-0.33, 1.08, s * 0.25], WHITE, 0, true); S.quad([-0.33, 1.08, -0.25], [-0.33, 1.08, 0.25], [-0.4, 1.09, 0.25], [-0.4, 1.09, -0.25], WHITE, 0, true);
  rod(S, [[-0.36, 1.05, 0], [-0.39, 1.2, 0]], 0.02, CHROME); S.box(-0.37, 1.24, 0, 0.07, 0.13, 0.27, RED);
  for (const s of [-1, 1]) rod(S, [[0.22, 0.42, s * 0.17], [0.5, 0.2, s * 0.17]], 0.016, CHROME); S.box(0.52, 0.19, 0, 0.16, 0.025, 0.4, CHROME, M.METAL); S.beam([0.02, 0.36, 0.2], [0.1, 0.6, 0.4], 0.02, CHROME);
  S.at(0, 0, 0, 0);
}
const crate = (S: Shape, x: number, z: number, a: number, h = CRATE) => { S.at(x, 0, z, a); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { S.box(0, 0.05 + (i * (h - 0.08)) / 2, s * 0.17, 0.36, 0.075, 0.015, 0xa8804e, M.BOARDS); S.box(s * 0.17, 0.05 + (i * (h - 0.08)) / 2, 0, 0.015, 0.075, 0.34, 0x9a7344, M.PLANKS); } for (const t of [-1, 1]) S.box(s * 0.155, h / 2, t * 0.155, 0.025, h, 0.025, 0x7c5a34); } for (let i = 0; i < 4; i++) S.box(-0.135 + i * 0.09, h - 0.01, 0, 0.078, 0.018, 0.36, 0xb58c58, M.PLANKS); S.at(0, 0, 0, 0); };

/** The shop and what is behind its curtain, without the machine and without anybody in it. */
export function rooms(B: Builder, art: Prints) {
  const S = B.draw, { x0, z0, z1, part, back, x1, top } = IN, r = dice(7), c0 = CURTAIN.z - CURTAIN.w / 2, c1 = CURTAIN.z + CURTAIN.w / 2;
  // ---- the shop: tiles, wainscot, plaster
  B.floors.quad(B.world(x0 - 0.02, 0, 0), B.world(x1, 0, 0), B.world(x1, 0, W), B.world(x0 - 0.02, 0, W), 0.4, GROUND.PAVED);
  for (let i = 0; i < 20; i++) for (let j = 0; j < 17; j++) { const a = x0 + (i * (part - x0)) / 20, b = x0 + ((i + 1) * (part - x0)) / 20, c = z0 + (j * (z1 - z0)) / 17, d = z0 + ((j + 1) * (z1 - z0)) / 17; S.quad([a, 0, d], [b, 0, d], [b, 0, c], [a, 0, c], (i + j) % 2 ? 0x2c3230 : 0xd8d1be); }
  const inn = new Face(S, x0, 0, W, 0, -1), east = new Face(S, 0, 0, z0, 1, 0), west = new Face(S, part, 0, z1, -1, 0), south = new Face(S, part, 0, 0, 0, 1), u = (z: number) => W - z, wv = WINDOW, hole = { u0: c0, u1: c1, v0: 0, v1: CURTAIN.h };
  inn.wall(W - z1, 0, W - z0, 1.05, 0, [{ u0: u(D1), u1: u(D0), v0: 0, v1: 1.05 }, { u0: u(wv.z1), u1: u(wv.z0), v0: wv.v0, v1: 1.05 }], TEAL, M.BOARDS); inn.wall(W - z1, 1.05, W - z0, top, 0, [{ u0: u(D1), u1: u(D0), v0: 1.05, v1: 2.12 }, { u0: u(wv.z1), u1: u(wv.z0), v0: 1.05, v1: wv.v1 }], CREAM);
  for (const [F, a, b] of [[east, x0, part], [west, 0, part - x0]] as const) { F.rect(a, 0, b, 1.05, 0, TEAL, M.BOARDS); F.rect(a, 1.05, b, top, 0, CREAM); F.bar(a, 1.03, b, 1.09, 0, 0.03, tone(TEAL, 1.25)); F.bar(a, 0, b, 0.12, 0, 0.02, tone(TEAL, 0.7)); }
  south.wall(z0, 0, z1, 1.05, 0, [{ ...hole, v1: 1.05 }], TEAL, M.BOARDS, 0.14, WOOD); south.wall(z0, 1.05, z1, top, 0, [{ ...hole, v0: 1.05 }], CREAM, 0, 0.14, WOOD); S.quad([x0, top, z0], [part, top, z0], [part, top, z1], [x0, top, z1], 0xb9b096);
  for (const [a, b, c, d] of [[c0 - 0.09, 0, c0, CURTAIN.h + 0.09], [c1, 0, c1 + 0.09, CURTAIN.h + 0.09], [c0, CURTAIN.h, c1, CURTAIN.h + 0.09]]) south.bar(a, b, c, d, 0, 0.03, WOOD); rod(S, [[part - 0.09, CURTAIN.h + 0.02, c0 - 0.12], [part - 0.09, CURTAIN.h + 0.02, c1 + 0.12]], 0.014, 0xc9a24a, M.METAL);
  // Mirror as long as the three chairs, a shelf of marble with bottles, a basin at each chair.
  { const F = west, a = part - 7.4, b = part - 1.1; F.bar(a, 1.12, b, 2.35, 0, 0.03, WOOD); F.rect(a + 0.07, 1.19, b - 0.07, 2.28, 0.034, 0x9fb0b2, M.GLASS); for (const k of [1, 2]) { const m = a + ((b - a) * k) / 3; F.bar(m - 0.04, 1.12, m + 0.04, 2.35, 0.03, 0.05, WOOD); }
    F.bar(a - 0.1, 0.86, b + 0.1, 0.92, 0, 0.46, 0xcfcbc0); F.bar(a - 0.06, 0.1, b + 0.06, 0.86, 0, 0.36, tone(WOOD, 1.1), M.BOARDS); for (let i = 0; i < 12; i++) { const m = a + 0.1 + (i * (b - a - 0.2)) / 12; F.bar(m, 0.16, m + 0.44, 0.8, 0.36, 0.375, tone(WOOD, 1.35)); S.ball(...(F.p(m + 0.22, 0.62, 0.39) as [number, number, number]), 0.014, 0.014, 0.014, 6, 0xc9a24a, M.METAL); }
    for (const q of CHAIRS) { const m = part - q.x, [bx, , bz] = F.p(m, 0, 0.24); S.cyl(bx, bz, 0.88, 0.935, 0.2, 0.22, 18, WHITE); S.cyl(bx, bz, 0.936, 0.938, 0.17, 0.17, 18, 0x9aa19f); const [tx, , tz] = F.p(m, 0, 0.07); rod(S, [[tx, 0.92, tz], [tx, 1.1, tz], [tx, 1.12, tz - 0.12]], 0.013, CHROME, M.METAL);
      // Blue water with combs in it, tonics, talc, a brush.
      const jar = F.p(m + 0.42, 0, 0.16); S.cyl(jar[0], jar[2], 0.92, 1.1, 0.042, 0.042, 12, 0x2f7fd0); S.cyl(jar[0], jar[2], 1.1, 1.125, 0.045, 0.03, 12, CHROME, M.METAL); for (const k of [-1, 0, 1]) S.box(jar[0] + k * 0.014, 1.14, jar[2], 0.006, 0.1, 0.022, 0x1a1a1a);
      for (let i = 0; i < 6; i++) { const p = F.p(m - 0.38 - i * 0.075, 0, 0.12 + (i % 2) * 0.07), h = 0.14 + r() * 0.1, col = [0xc98a2a, 0x2f6b48, 0xb33a2e, 0xe7dcc0, 0x7a4a86, 0xd9b24a][Math.floor(r() * 6)]; S.cyl(p[0], p[2], 0.92, 0.92 + h, 0.027, 0.027, 10, col); S.cyl(p[0], p[2], 0.92 + h, 0.97 + h, 0.011, 0.009, 8, 0xe9e2cf); } }
    B.block([[x0, z1 - 0.46], [part - 0.9, z1 - 0.46], [part - 0.9, z1], [x0 + 0.5, z1]], 0, 1.1); }
  for (const q of CHAIRS) { chair(S, q.x, q.z, 2.0); B.post(q.x, q.z, 0.36, 0, 1.2); }
  // Chairs to wait on, a hat stand, prices and advice.
  for (let i = 0; i < 4; i++) { const x = 3.4 + i * 0.62; S.box(x, 0.44, z0 + 0.32, 0.46, 0.05, 0.44, WOOD, M.BOARDS); S.box(x, 0.76, z0 + 0.1, 0.44, 0.34, 0.03, WOOD, M.BOARDS); for (const a of [-0.19, 0.19]) for (const b of [0.14, 0.5]) S.beam([x + a, 0, z0 + b], [x + a, b < 0.3 ? 0.9 : 0.43, z0 + (b < 0.3 ? 0.1 : b)], 0.03, tone(WOOD, 0.7)); } B.block([[3.1, z0], [5.6, z0], [5.6, z0 + 0.55], [3.1, z0 + 0.55]], 0, 0.5);
  { const x = 6.3, z = z0 + 0.35; S.cyl(x, z, 0, 0.04, 0.22, 0.2, 14, WOOD); rod(S, [[x, 0.02, z], [x, 1.8, z]], 0.024, WOOD); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; rod(S, [[x, 1.6, z], [x + Math.cos(a) * 0.17, 1.72, z + Math.sin(a) * 0.17]], 0.012, 0xc9a24a, M.METAL); } S.cyl(x + 0.16, z + 0.07, 1.74, 1.755, 0.17, 0.17, 16, 0x5a5046); S.cyl(x + 0.16, z + 0.07, 1.75, 1.86, 0.1, 0.085, 14, 0x5a5046); B.post(x, z, 0.2, 0, 1.8); }
  const poster = (F: Face, p: (c: CanvasRenderingContext2D, w: number, h: number) => void, a: number, v: number, w: number, h: number, res = 200) => { F.bar(a - 0.03, v - 0.03, a + w + 0.03, v + h + 0.03, 0, 0.016, tone(WOOD, 0.8)); art.on(F, art.paint(Math.round(w * res), Math.round(h * res), p), a, v, a + w, v + h, 0.02); };
  const card = (lines: [string, number][], bg: string, fg: string) => (c: CanvasRenderingContext2D, w: number, h: number) => { c.fillStyle = bg; c.fillRect(-4, -4, w + 8, h + 8); c.strokeStyle = fg; c.lineWidth = 2; c.strokeRect(6, 6, w - 12, h - 12); const all = lines.reduce((a, l) => a + l[1], 0); let y = 12; for (const [t, k] of lines) { const q = ((h - 24) * k) / all; words(c, t, w / 2, y + q / 2, w * 0.84, q * 0.8, fg, 800); y += q; } };
  poster(east, card([['SHAVE  25¢', 1], ['HAIRCUT  75¢', 1], ['ADVICE  FREE', 1], ['GOOD ADVICE  $1', 1]], '#efe4c6', '#7a2520'), 1.9, 1.35, 1.1, 0.85); poster(east, card([['THE 1953', 1], ['FLAT TOP', 1.7], ['STANDS UP TO WIND', 0.8]], '#24433c', '#ecd9a0'), 3.9, 1.4, 0.8, 1.0, 230);
  poster(south, card([['NO', 1], ['MACHINES', 1.1], ['IN THE BACK', 0.8]], '#efe4c6', '#23304f'), 3.4, 1.35, 0.95, 0.75);
  // Lamps: two milk-glass balls, out at night.
  for (const x of [2.6, 5.8]) { rod(S, [[x, top, 3.2], [x, top - 0.4, 3.2]], 0.012, 0xc9a24a); S.ball(x, top - 0.52, 3.2, 0.16, 0.15, 0.16, 16, 0xf6efd8); }

  // ---- the back room: bricks, boards, one lamp
  const n = new Face(S, back, 0, W, 0, -1), e = new Face(S, 0, 0, z0, 1, 0), w = new Face(S, x1, 0, z1, -1, 0), s = new Face(S, x1, 0, 0, 0, 1);
  n.wall(W - z1, 0, W - z0, top, 0, [{ u0: W - c1, u1: W - c0, v0: 0, v1: CURTAIN.h }], tone(BRICK, 1.1), M.BRICK); e.rect(back, 0, x1, top, 0, BRICK, M.BRICK); w.rect(0, 0, x1 - back, top, 0, BRICK, M.BRICK); s.rect(z0, 0, z1, top, 0, tone(BRICK, 0.95), M.BRICK);
  S.quad([back - 0.15, 0.001, z1], [x1, 0.001, z1], [x1, 0.001, z0], [back - 0.15, 0.001, z0], 0x6e5138, M.BOARDS); S.quad([back, top, z0], [x1, top, z0], [x1, top, z1], [back, top, z1], 0x3b322a, M.BOARDS); for (let i = 0; i < 6; i++) S.box(9.2 + i * 1.4, top - 0.1, W / 2, 0.12, 0.2, z1 - z0, 0x4b3826, 0, 't');
  for (const [a, b, c, d] of [[part, z0, back, c0], [part, c1, back, z1]]) B.block([[a, b], [c, b], [c, d], [a, d]], 0, top); B.block([[part, c0], [back, c0], [back, c1], [part, c1]], CURTAIN.h, top);
  // Shelves on the east side: tonic, towels, boxes that say what they are.
  for (let k = 0; k < 4; k++) S.box(11.2, 0.4 + k * 0.52, z0 + 0.2, 3.2, 0.03, 0.36, WOOD, M.BOARDS); for (const x of [9.62, 11.2, 12.78]) for (const z of [z0 + 0.04, z0 + 0.36]) S.box(x, 1.05, z, 0.05, 2.1, 0.05, tone(WOOD, 0.8));
  for (let k = 0; k < 4; k++) { let x = 9.75; const y = 0.415 + k * 0.52; while (x < 12.6) { const t = r(); if (t < 0.4) { for (let i = 0; i < 4 && x < 12.6; i++) { S.cyl(x, z0 + 0.2 + (r() - 0.5) * 0.1, y, y + 0.24, 0.035, 0.035, 9, [0xc98a2a, 0x2f6b48, 0x7a4a86, 0xb33a2e][Math.floor(r() * 4)]); x += 0.09; } x += 0.05; } else if (t < 0.7) { for (let i = 0; i < 4; i++) S.box(x + 0.16, y + 0.03 + i * 0.055, z0 + 0.2, 0.3, 0.05, 0.28, i % 2 ? 0xe9e4d6 : 0xd6cdb8, M.FABRIC); x += 0.38; } else { const bw = 0.3 + r() * 0.16; S.box(x + bw / 2, y + 0.15, z0 + 0.2, bw, 0.3, 0.3, 0xa98a5f); x += bw + 0.06; } } } B.block([[9.6, z0], [12.8, z0], [12.8, z0 + 0.4], [9.6, z0 + 0.4]], 0, 2.2);
  // On the west: a sink, crates of empties, a broom, a door to the alley that has not been opened for a while.
  for (let i = 0; i < 5; i++) { const x = 9.0 + (i % 3) * 0.44, y = i > 2 ? 0.3 : 0; S.box(x, y + 0.15, z1 - 0.24, 0.4, 0.28, 0.38, [0x8a3a2c, 0xb08a4e, 0x2f5a48][i % 3], M.BOARDS); for (let k = 0; k < 6; k++) S.cyl(x - 0.12 + (k % 3) * 0.12, z1 - 0.32 + Math.floor(k / 3) * 0.15, y + 0.2, y + 0.34, 0.026, 0.012, 7, 0x5a3a1c); } B.block([[8.7, z1 - 0.5], [10.2, z1 - 0.5], [10.2, z1], [8.7, z1]], 0, 0.7);
  rod(S, [[10.7, 0.05, z1 - 0.34], [10.62, 1.5, z1 - 0.04]], 0.013, 0xb08a4e); S.box(10.7, 0.1, z1 - 0.34, 0.3, 0.2, 0.06, 0xc9a65a, M.FABRIC);
  { const a = x1 - 13.6; w.bar(a, 0, a + 0.95, 2.05, 0, 0.05, 0x4b3a30, M.BOARDS); for (const v of [0.5, 1.1, 1.7]) w.bar(a - 0.1, v, a + 1.05, v + 0.09, 0.05, 0.09, 0x2c2c2e); }
  // A radio, a calendar that nobody has turned since, and a bare table of rules.
  w.bar(x1 - 15.6, 1.36, x1 - 14.7, 1.4, 0, 0.26, WOOD); { const [rx, , rz] = w.p(x1 - 15.15, 0, 0.13); S.box(rx, 1.53, rz, 0.42, 0.26, 0.2, 0x7a4a26); S.box(rx - 0.07, 1.54, rz - 0.103, 0.22, 0.18, 0.008, 0xc9b07a, M.FABRIC); S.cyl(rx + 0.13, rz - 0.1, 1.5, 1.56, 0.03, 0.03, 10, 0xe9dcae, M.LIT); }
  poster(e, card([['JUNE 1953', 0.7], ['14', 2.4], ['SUNDAY. CLOSED.', 0.6]], '#efe4c6', '#7a2520'), 13.4, 1.4, 0.55, 0.75, 220); poster(n, card([['IF YOU HEAR A WHISTLE', 1], ['YOU ARE HERE', 1.3], ['FOR A HAIRCUT', 1.3]], '#e9dec0', '#23304f'), W - 5.6, 1.35, 1.2, 0.7);
  // The lamp over the machine, on a wire.
  rod(S, [[RIG.x + 0.5, top, RIG.z], [RIG.x + 0.5, 2.5, RIG.z]], 0.008, 0x1a1a1a); S.tube([[RIG.x + 0.5, 2.52, RIG.z], [RIG.x + 0.5, 2.46, RIG.z], [RIG.x + 0.5, 2.36, RIG.z]], [0.04, 0.1, 0.25], 20, 0x2f5a48, 0, false);
  for (const [i, q] of CRATES.entries()) { crate(S, q.x, q.z, 0.25 * (i % 2 ? 1 : -1)); }
  crate(S, 13.2, 6.5, 0.3, 0.3);
}
/** The bulb in that lamp, and the light it throws on the floor: both go out in a raid. */
export function lamp() {
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: paint(128, 128, (c, w) => { const q = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); q.addColorStop(0, '#6b4d2c'); q.addColorStop(0.35, '#38281a'); q.addColorStop(1, '#000000'); c.fillStyle = q; c.fillRect(0, 0, w, w); }), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
  pool.position.set(RIG.x + 0.35, 0.012, RIG.z); pool.renderOrder = 2;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffe7b4 })); bulb.position.set(RIG.x + 0.5, 2.37, RIG.z);
  for (const m of [pool, bulb]) (m.material as THREE.Material).userData.own = true;
  return { pool, bulb };
}

/** Half of the curtain: folds that hang from the rail and are pushed aside. `k` 0 shut, 1 open. */
export class Curtain {
  readonly mesh: THREE.Mesh; private pos: THREE.BufferAttribute; private n = 25; private was = -1;
  constructor(private side: 1 | -1) {
    const n = this.n, g = new THREE.BufferGeometry(), nrm = new Float32Array(n * 6), uv = new Float32Array(n * 4), idx: number[] = [];
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 6), 3); g.setAttribute('position', this.pos); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    for (let i = 0; i < n; i++) { uv.set([i / (n - 1), 0, i / (n - 1), 1], i * 4); if (i) idx.push(i * 2 - 2, i * 2, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2 - 1); }
    g.setIndex(idx);
    const m = decalMaterial(paint(256, 32, (c, w, h) => { for (let i = 0; i < w; i++) { const k = 0.62 + 0.38 * Math.cos((i / w) * Math.PI * 12); c.fillStyle = `rgb(${Math.round(150 * k)},${Math.round(34 * k)},${Math.round(30 * k)})`; c.fillRect(i, 0, 1, h); } c.fillStyle = 'rgba(210,170,80,0.7)'; c.fillRect(0, h - 3, w, 2); }), 0, true); m.userData.own = true;
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.set(0);
  }
  set(k: number, sway = 0) {
    if (Math.abs(k + sway - this.was) < 1e-4) return; this.was = k + sway;
    const { n, side } = this, p = this.pos.array as Float32Array, N = this.mesh.geometry.getAttribute('normal') as THREE.BufferAttribute, half = CURTAIN.w / 2 + 0.05, w = half * (1 - 0.74 * k), deep = 0.026 + 0.045 * k, x = IN.part - 0.09;
    for (let i = 0; i < n; i++) { const f = i / (n - 1), fold = Math.cos(f * Math.PI * 12), z = CURTAIN.z + side * (half - w * f), low = sway * f; p.set([x + fold * deep + low * 0.12, 0.03, z + side * low * 0.1, x + fold * deep * 0.8, CURTAIN.h, z], i * 6); N.setXYZ(i * 2, -1, 0, 0); N.setXYZ(i * 2 + 1, -1, 0, 0); }
    this.pos.needsUpdate = N.needsUpdate = true;
  }
}
/** What is written in soap on the mirror: the best of those who play here, and the player among them. */
export function chalk(best: number | undefined) {
  const list: [string, number][] = [['A. K.', 71200], ['J. J.', 52900], ['W. W.', 38400], ['M. B.', 19700]]; if (best) list.push(['YOU', best]); list.sort((a, b) => b[1] - a[1]);
  return (c: CanvasRenderingContext2D, w: number, h: number) => { c.clearRect(0, 0, w, h); c.save(); c.translate(w / 2, 0); c.rotate(-0.012); words(c, 'NORTH SIDE', 0, h * 0.1, w * 0.8, h * 0.13, '#eef4f1', 700, "'Comic Sans MS', 'Marker Felt', 'Segoe Print', cursive, sans-serif"); list.slice(0, 5).forEach(([n, v], i) => { const y = h * (0.29 + i * 0.155), me = n === 'YOU', col = me ? '#ffd27a' : '#eef4f1', F = "'Comic Sans MS', 'Marker Felt', 'Segoe Print', cursive, sans-serif"; words(c, n, -w * 0.27, y, w * 0.3, h * 0.12, col, 700, F); words(c, v.toLocaleString('en-US'), w * 0.2, y, w * 0.46, h * 0.12, col, 700, F); }); c.restore(); };
}
