import * as THREE from 'three';
import { M, PROP } from '../../game/art';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { clocks, dial } from './clock';
import { awning, blade, box, front, label, lamplight, marquee, railing, SERIF, warm, windows, write, type Draw, type Kit, type Place } from './kit';
import { fascia, ground } from './lakeview';
import { bar, flat, inset, pitched, roofed, square, walls, type XZ } from './roofs';
import { LIME } from './statues';
import { light, sash } from './windows';

const G = M.GLOSS;

export function biograph(k: Kit) {
  const p = k.wall(-12.6, -729.1, 20.9, -697), D = p.draw, brick = 0x9b5b48, cream = 0xe6dcc6, css = '#9b5b48', white = '#e6dcc6';
  // The theatre is one of several fronts in the block: red brick, cream trim, a gable over the middle.
  p.box(0.17, 6.3, 0, 0.36, 13, 16.4, brick, M.BRICK, 'bk');
  p.board(15.2, 4.6, windows(5, { wall: css, trim: white, arch: true, lit: 0.6, bars: 2, w: 0.6 }), 0.365, 8.9, 0, { px: 64 });
  for (const s of [1, -1]) for (let i = 0; i < 16; i++) D.box(0.38, 0.6 + i * 0.8, s * (7.9 - (i % 2 ? 0.1 : 0)), 0.1, 0.52, i % 2 ? 0.84 : 0.64, cream, M.CONCRETE, 'k');
  D.box(0.3, 12.4, 0, 0.9, 0.42, 17, cream, M.CONCRETE); D.box(0.3, 12.75, 0, 1.15, 0.26, 17.3, 0xf0e8d6);
  D.box(0.2, 13.5, 0, 0.4, 1.3, 6.4, cream, M.CONCRETE, 'b'); D.box(0.2, 14.2, 0, 0.62, 0.16, 6.8, 0xf0e8d6);
  D.quad([0.42, 14.28, 3.3], [0.42, 14.28, -3.3], [0.42, 15.6, 0], [0.42, 15.6, 0], cream, M.CONCRETE); D.quad([-0.02, 14.28, -3.3], [-0.02, 14.28, 3.3], [-0.02, 15.6, 0], [-0.02, 15.6, 0], cream, M.CONCRETE);
  for (const s of [1, -1]) bar(D, [0.2, 14.3, s * 3.45], [0.2, 15.72, 0], 0.3, 0xf0e8d6);
  p.board(5.2, 0.8, (c, W, H) => { box(c, 0, 0, W, H, white); write(c, 'BIOGRAPH', W / 2, H / 2, W * 0.9, H * 0.84, '#7c2f25', { font: SERIF, weight: 700 }); }, 0.415, 13.5, 0, { px: 100 });
  p.board(15.4, 3.6, front('pbddtddbp', { wall: white, frame: '#6b1f1c', base: '#7d7364', posters: ['#1f4f78', '#a63c2e', '#c79a35'] }), 0.365, 1.8, 0, { px: 64 });
  marquee(p, { w: 11.4, d: 3.5, y: 3.7, h: 2.5, name: 'BIOGRAPH', lines: ['NOW SHOWING', 'MANHATTAN MELODRAMA'], body: 0xa8231d, css: '#a8231d', face: '#ffd977' });
}

export function lincolnHall(k: Kit) {
  const p = k.wall(29.3, -661.1, 18.9, -671.1);
  ground(p, 0, 13.6, 4.5, 'wpddddpw', { wall: '#3b3a3c', frame: '#141414', base: '#242326', solid: 0x3b3a3c, posters: ['#d6a63a', '#8c2f3c', '#3f7d7a'] });
  marquee(p, { w: 8, d: 2.2, y: 3.6, h: 2, name: 'LINCOLN HALL', lines: ['TONIGHT  8 PM', 'ALL AGES'], body: 0x121212, css: '#121212', face: '#fdfaf0', gold: 0x8b8f91 });
  blade(p, 'LINCOLN', { z: 5.4, y: 4.9, h: 5.2, d: 1.1, body: 0x121212, css: '#121212', color: '#fdfaf0', edge: 0x8b8f91 });
}

export function kingston(k: Kit) {
  const p = k.wall(83.1, -956.7, 82.8, -971.2), D = p.draw, wood = 0x5a3f2c;
  // Old planks across both fronts, and a shed roof over the doors.
  D.box(0.05, 2.1, 0, 0.1, 4.6, 14.2, wood, M.BOARDS, 'kb');
  p.board(13, 2.9, front('wddwpddw', { wall: '#5a3f2c', frame: '#2a1c13', base: '#3b2a1d', posters: ['#1d3f6e', '#a63c2e'] }), 0.115, 1.6, 0);
  D.quad([0.05, 4.3, 7.1], [1.5, 3.45, 7.1], [1.5, 3.45, -7.1], [0.05, 4.3, -7.1], 0x6d5844, M.SHINGLE, true); D.box(1.5, 3.4, 0, 0.1, 0.16, 14.2, wood);
  for (const z of [-7, -2.4, 2.4, 7]) D.beam([0.08, 2.75, z], [1.42, 3.45, z], 0.1, wood, M.BOARDS);
  fascia(p, 'KINGSTON MINES', 0, 5.35, 12.4, 1.5, '#ffd23f', '#1b2347', { lit: true, out: 0.4, border: '#c0392b' });
  fascia(p, 'CHICAGO BLUES', 0, 6.65, 6.4, 0.7, '#fff2cf', '#1b2347', { lit: true, out: 0.3 });
  blade(p, 'BLUES', { z: -6.4, y: 4.7, h: 4, d: 1.05, body: 0x1b2347, css: '#1b2347', color: '#6fc3ff', edge: 0xc0392b });
}

export function steppenwolf(k: Kit) {
  const p = k.wall(128.1, 837, 127.4, 803.6), D = p.draw, steel = 0x3a3f42;
  ground(p, 0, 26, 4.6, 'wwwddddwww', { wall: '#54585a', frame: '#1f2224', base: '#3a3d3f', solid: 0x54585a });
  // A wall of glass over the doors.
  p.box(0.3, 10.4, 0, 0.6, 10.8, 12, steel, 0, 'k');
  p.board(11.6, 10.4, (c, W, H) => { box(c, 0, 0, W, H, '#3a3f42'); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) lamplight(c, (W * (i + 0.05)) / 6, (H * (j + 0.05)) / 5, (W * 0.9) / 6, (H * 0.9) / 5, (i + j) % 3 ? '#3f525c' : '#4a606b'); }, 0.615, 10.4, 0, { px: 48 });
  p.box(1.5, 4.35, 0, 3, 0.3, 14, 0x24282a); D.box(3.02, 4.35, 0, 0.08, 0.42, 14.1, 0xb9bcbd, G); for (const z of [-6, -2, 2, 6]) D.beam([0.1, 6.4, z], [2.7, 4.5, z], 0.07, steel);
  for (let i = 0; i < 6; i++) D.box(1.6, 4.18, -5.5 + i * 2.2, 0.3, 0.05, 0.3, 0xfff1cf, M.LAMP);
  p.board(12, 1.05, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'STEPPENWOLF', W / 2, H / 2, W * 0.98, H * 0.92, '#f4f1e8', { lit: true }); }, 2.9, 5.05, 0);
  D.box(2.86, 4.6, 0, 0.05, 0.1, 12, steel); D.box(2.84, 5.05, 0, 0.04, 1.2, 12.4, 0x24282a);
  blade(p, 'STEPPENWOLF', { z: 10.2, y: 5.4, h: 13, d: 1.7, gap: 0.4, body: 0xb3271f, css: '#b3271f', color: '#fff6e2', edge: 0x24282a });
}

/** An acoustic guitar standing on end, 3.6 m tall, seen from both sides. In the frame of the caller: face along z. */
function guitar(p: Place, x: number, y: number, z: number) {
  const D = p.draw, top = 0xd69a4e, side = 0x7a4a26, neck = 0x3b271a, oval = (cy: number, rx: number, ry: number, t: number, c: number) => D.tube([[x, y + cy, z - t], [x, y + cy, z + t]], [[rx, ry], [rx, ry]], 22, c, G);
  oval(0.62, 0.7, 0.6, 0.15, side); oval(1.5, 0.52, 0.46, 0.15, side); oval(1.06, 0.4, 0.5, 0.15, side);
  oval(0.62, 0.64, 0.54, 0.17, top); oval(1.5, 0.46, 0.4, 0.17, top); oval(1.06, 0.34, 0.46, 0.172, top);
  oval(1.22, 0.19, 0.19, 0.18, neck); D.box(x, y + 0.56, z, 0.44, 0.09, 0.4, neck);
  D.box(x, y + 2.35, z, 0.17, 1.55, 0.24, neck); D.box(x, y + 3.35, z, 0.28, 0.5, 0.16, top); for (let i = 0; i < 3; i++) D.box(x, y + 3.2 + i * 0.15, z, 0.42, 0.05, 0.06, 0xd8d2c2, G);
  for (let i = 0; i < 4; i++) for (const s of [1, -1]) D.box(x - 0.045 + i * 0.03, y + 1.9, z + s * 0.19, 0.008, 2.7, 0.008, 0xf4efe2, G);
}
export function oldTownSchool(k: Kit) {
  const p = k.wall(-111.1, 216.7, -126, 217.1), D = p.draw;
  // A round bay stands out from the middle of the front, so the name goes left of it, across it and right of it.
  ground(p, 4.9, 4.9, 4, 'www', { wall: '#7a3a2c', frame: '#2b1a14', base: '#4a2a20', solid: 0x7a3a2c }); ground(p, -4.5, 5.7, 4, 'wdw', { wall: '#7a3a2c', frame: '#2b1a14', base: '#4a2a20', solid: 0x7a3a2c });
  for (const [t, z, w, x] of [['OLD TOWN SCHOOL', 4.92, 5, 0], ['OF', 0.52, 2.5, 0.86], ['FOLK MUSIC', -4.52, 5.8, 0]] as [string, number, number, number][]) {
    D.box(x + 0.14, 4.65, z, 0.3, 1.2, w, 0x1f4a3a); D.box(x + 0.16, 5.3, z, 0.44, 0.12, w + 0.1, 0xd8b65a);
    p.board(w - 0.15, 1.05, label(t, '#fbf0cf', '#1f4a3a', { lit: true }), x + 0.305, 4.65, z, { px: 90 });
  }
  guitar(p, 1.15, 5.9, -5.6); D.beam([0, 6.5, -5.6], [0.6, 6.5, -5.6], 0.08, 0x24282a); D.beam([0, 8.3, -5.6], [1.1, 8.3, -5.6], 0.08, 0x24282a);
}

export function pequods(k: Kit) {
  const p = k.wall(-1206.2, -204.9, -1200.9, -200);
  ground(p, 0, 7, 3.6, 'wdw', { wall: '#1d1c1c', frame: '#0c0c0c', base: '#2c2a29', solid: 0x1d1c1c });
  fascia(p, 'PEQUOD’S PIZZA', 0, 4.35, 6.6, 1.25, '#ffffff', '#161616', { lit: true, out: 0.35, border: '#b3271f' });
  awning(p, 0, 6.4, 2.7, 1.2, 0x181818);
  blade(p, 'PIZZA', { z: 2.9, y: 5.3, h: 3.2, d: 0.95, body: 0xb3271f, css: '#b3271f', color: '#fff6e2', edge: 0x161616 });
  // The bar's other door, on the street behind.
  const q = k.wall(-1175.7, -226.5, -1180.7, -231.4);
  fascia(q, 'PEQUOD’S', 0, 3.7, 4.6, 0.8, '#ffffff', '#161616', { lit: true, out: 0.2 });
}

/** Low brick wall with the name of the campus. */
export function depaul(k: Kit) {
  const p = k.at(-83.5, -500, Math.PI), D = p.draw;
  p.box(0, 0.6, 0, 0.5, 1.5, 6, 0x9b5b48, M.BRICK, 'b'); D.box(0, 1.4, 0, 0.66, 0.14, 6.2, 0xd8d0bd, M.CONCRETE);
  for (const a of [0, Math.PI]) p.board(5.2, 0.86, label('DEPAUL UNIVERSITY', '#ffffff', '#1f4f9c', { border: '#d8d0bd' }), a ? -0.265 : 0.265, 0.78, 0, { a, key: 'dep', px: 96 });
}

/** The garage is gone. What is left is a lawn behind a fence. */
export function massacre(k: Kit) {
  const p = k.at(1009.6, -107.2, Math.atan2(0.41, 0.91)), D = p.draw;
  railing(p, [[0, 19.5], [0, -17.5]], 1.4);
  for (const z of [20, -18]) { p.box(0, 0.75, z, 0.7, 2, 0.7, 0x9b5b48, M.BRICK, 'b'); D.box(0, 1.8, z, 0.86, 0.14, 0.86, 0xcfc4ab, M.CONCRETE); }
}

/** White pedal boat in the shape of a swan. Bow towards +x. */
function swan() {
  const S = new Shape(), w = 0xf6f4ee;
  S.tube([[-1.25, 0.1, 0], [-0.9, 0.12, 0], [0, 0.1, 0], [0.8, 0.14, 0], [1.25, 0.22, 0]], [[0.35, 0.2], [0.66, 0.32], [0.78, 0.36], [0.6, 0.32], [0.2, 0.16]], 14, w, G);
  for (const s of [1, -1]) S.tube([[-1.35, 0.72, s * 0.52], [-0.8, 0.62, s * 0.78], [0, 0.45, s * 0.8], [0.65, 0.3, s * 0.6]], [[0.03, 0.08], [0.09, 0.26], [0.1, 0.24], [0.03, 0.08]], 8, w, G);
  S.tube([[0.95, 0.25, 0], [1.25, 0.65, 0], [1.2, 1.15, 0], [1.02, 1.5, 0], [1.12, 1.78, 0], [1.34, 1.8, 0]], [0.2, 0.14, 0.11, 0.1, 0.13, 0.1], 10, w, G);
  S.tube([[1.4, 1.79, 0], [1.68, 1.7, 0]], [0.08, 0.02], 8, 0xe08a2c); S.ball(1.36, 1.83, 0, 0.07, 0.06, 0.12, 8, 0x1c1c1c);
  S.box(-0.35, 0.52, 0, 0.5, 0.1, 1.0, 0x9a7a52, M.BOARDS); S.box(-0.62, 0.78, 0, 0.08, 0.5, 1.0, 0x9a7a52, M.BOARDS);
  return S;
}
/** The refectory by the pond: a great hall under a green tile roof, with a lower wing and a pavilion on either side. */
export function brauer(k: Kit) {
  const y = k.ground(1318, 95), p = k.at(1331.6, 97.4, Math.atan2(-0.244, 0.97), y), D = p.draw, tile = 0x55745f, brick = 0x9b6a55, st = 0xcfc4ab, B = M.BRICK, low = 7.8, high = 10.8, e = high + 0.05;
  const own = (R: XZ[]) => R.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
  const all = own([[1314.7, 104.2], [1323.7, 106.5], [1322.9, 110.7], [1328.8, 112.3], [1329.1, 118.5], [1330.8, 123.4], [1328.2, 125.1], [1333.9, 134.5], [1346, 127.3], [1340.5, 118.4], [1337.5, 119.5], [1336.7, 114.6], [1343.8, 110.4], [1348.1, 92.4], [1344.2, 84.6], [1347, 80.4], [1349.1, 83.5], [1358.1, 78.7], [1351.4, 65.9], [1341.9, 71], [1343.2, 74.4], [1339.2, 77.2], [1336.1, 82.7], [1330.4, 81.5], [1329.1, 85.7], [1319.9, 83.5]]);
  const hall = own([[1314.7, 104.2], [1323.7, 106.5], [1322.9, 110.7], [1328.8, 112.3], [1336.7, 114.6], [1343.8, 110.4], [1348.1, 92.4], [1344.2, 84.6], [1336.1, 82.7], [1330.4, 81.5], [1329.1, 85.7], [1319.9, 83.5]]);
  walls(D, all, -1.2, low, brick, B); flat(D, all, low, 0x77766f); walls(D, hall, low - 0.1, high, brick, B); p.block(all, -1, low); p.block(hall, low - 0.2, high); p.block(inset(all, -0.15), -1, 1.6);
  const along = (R: XZ[], f: (l: number) => void) => { R.forEach((a, i) => { const b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); f(l); }); p.frame(); };
  along(all, (l) => {
    D.box(0.07, 0.1, 0, 0.14, 2, l + 0.1, st, M.STONE, 'kb'); D.box(0.12, low - 0.15, 0, 0.34, 0.4, l + 0.2, st, M.CONCRETE); D.box(0.06, 5.6, 0, 0.12, 0.3, l, tile, M.TILE, 'k');
    if (l > 3.4) for (let i = 0, n = Math.round(l / 3.3); i < n; i++) light(D, 0, 1.3, -l / 2 + (l * (i + 0.5)) / n, Math.min(2.2, l / n - 0.8), 4, { trim: st, plain: 0x2b343b });
  });
  along(hall, (l) => { D.box(0.1, high - 0.2, 0, 0.3, 0.4, l + 0.2, st, M.CONCRETE); if (l > 3.4) for (let i = 0, n = Math.round(l / 2.2); i < n; i++) sash(D, 0, 8.4, -l / 2 + (l * (i + 0.5)) / n, 1.2, 1.5, st, i % 3 === 0); });
  // Where the walls step back under the eaves they go on up to the roof.
  const roof = ([x, z]: XZ) => Math.max(high, e - 0.04 + 5 * Math.min(1, 1 - Math.abs(x) / 14.9, (15.1 - Math.abs(z)) / 10.5));
  hall.forEach((a, i) => { const b = hall[(i + 1) % hall.length], at = (t: number): XZ => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let j = 0; j < 6; j++) { const q = at(j / 6), r = at((j + 1) / 6), h = roof(q), g = roof(r); if (h + g > high * 2) D.quad([q[0], high, q[1]], [r[0], high, r[1]], [r[0], g, r[1]], [q[0], h, q[1]], brick, B); } });
  // Hipped roofs, a lantern along the ridge of the hall, and two chimneys.
  roofed(p, [0, -15.1], [0, 15.1], 14.9, e, e + 5, tile, M.TILE, { hipA: 10.5, hipB: 10.5, over: 1 });
  D.box(0, e + 5, 0, 3, 0.9, 7.6, 0x98654c, B, 'b'); pitched(D, [0, -4], [0, 4], 1.7, e + 5.45, e + 6.4, tile, M.TILE, { hipA: 1.3, hipB: 1.3, over: 0.35 });
  for (const [a, b, h] of [[[1331.05, 129.8], [1343.25, 122.85], 5.6], [[1353.6, 81.1], [1346.65, 68.45], 5.3]] as [XZ, XZ, number][]) { const [A, C] = own([a, b]); roofed(p, A, C, h, low, low + 3, tile, M.TILE, { hipA: 4.4, hipB: 4.4, over: 0.8 }); }
  for (const s of [1, -1]) { D.box(-6.8, e + 3.1, s * 8.4, 1.1, 5.6, 1.6, 0x98654c, B, 'b'); D.box(-6.8, e + 5.95, s * 8.4, 1.4, 0.18, 1.9, st, M.CONCRETE); }
  fascia(k.wall(1319.9, 83.5, 1314.7, 104.2), 'CAFE BRAUER', 0, 6.6, 8, 0.8, '#f1e6c4', '#3d5a48', { font: SERIF, weight: 700, lit: true, out: 0.15 });
  if (!warm()) return;
  // Swan boats tied up at the terrace, May to October.
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), W = k.g.world, put: THREE.Matrix4[] = [];
  for (let i = 0; i < 40 && put.length < 7; i++) { const t = 72 + i * 1.9; for (let x = 1352; x < 1378; x += 0.5) if (W.classAt(x, t) === W.classAt(1400, 160) && W.classAt(x + 1.2, t) === W.classAt(1400, 160)) { const X = x + 2.1, a = 0.25 + ((i * 37) % 7) * 0.05; put.push(m.compose(new THREE.Vector3(X - k.x, W.surface(X, t).y - k.y, t - k.z), q.setFromAxisAngle(up, a), new THREE.Vector3(1, 1, 1)).clone()); k.solids.posts.push({ x: X, z: t, r: 0.85, y0: 0, y1: W.surface(X, t).y + 1 }); break; } }
  if (!put.length) return;
  const o = new THREE.InstancedMesh(geometry(swan().done()), PROP, put.length);
  put.forEach((e2, i) => o.setMatrixAt(i, e2)); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); k.extra.push(o);
}

/** Way into the lily pool: layered stone, and a low wooden roof with wide eaves. */
export function lilyGate(k: Kit) {
  const p = k.at(1385.7, -471.5, 0.1), D = p.draw, st = 0xb7ab93, wood = 0x6b5138, dark = 0x4d3a28;
  for (const s of [1, -1]) {
    for (let i = 0; i < 9; i++) { const o = ((i * 5) % 4) * 0.05; D.box(0.02 * (i % 3) - 0.02, 0.12 + i * 0.27, s * (2.05 + o / 2), 1.5 - o, 0.25, 1.25 - o, i % 3 === 1 ? 0xa89b83 : i % 3 ? 0xc3b8a1 : st, M.ROCK, i === 8 ? '' : 'b'); }
    p.block([[-0.75, s * 2.05 - 0.62], [0.75, s * 2.05 - 0.62], [0.75, s * 2.05 + 0.62], [-0.75, s * 2.05 + 0.62]], -0.3, 2.5);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const z = s * (2.95 + j * 1.35), h = p.under(0, z); D.box((j % 2) * 0.05 + (i % 2) * 0.02, h + 0.05 + i * 0.27, z + s * (i % 2) * 0.2, 0.62, 0.26, 1.42, (i * 3 + j) % 3 ? st : 0xa89b83, M.ROCK, i === 3 ? '' : 'b'); }
    for (let j = 0; j < 5; j++) { const z = s * (2.95 + j * 1.35), h = p.under(0, z); p.block([[-0.32, z - s * 0.8], [0.36, z - s * 0.8], [0.36, z + s * 0.93], [-0.32, z + s * 0.93]], h - 0.5, h + 1.02); }
    for (const x of [-0.55, 0.55]) D.box(x, 2.62, s * 1.95, 0.16, 0.5, 0.16, wood, M.BOARDS);
    // One leaf of the gate, standing open.
    p.frame(-0.1, 0, s * 1.38, s * 1.35); for (let i = 0; i < 7; i++) D.box(0, 0.25 + i * 0.27, s * -0.62, 0.05, 0.12, 1.2, wood, M.BOARDS); for (const z of [0.06, 1.18]) D.box(0, 1.05, s * -z, 0.08, 1.9, 0.09, dark, M.BOARDS); p.bump(-0.05, 0.05, s > 0 ? -1.22 : 0, s > 0 ? 0 : 1.22, 0, 2.1); p.frame();
  }
  for (const x of [-0.55, 0.55]) D.box(x, 2.92, 0, 0.18, 0.2, 6.4, dark, M.BOARDS);
  p.box(0, 3.12, 0, 3.2, 0.12, 7.4, wood, M.BOARDS); D.box(0, 3.24, 0, 3.5, 0.14, 7.8, dark, M.BOARDS); D.box(0, 3.4, 0, 2.2, 0.18, 6.2, wood, M.SHINGLE);
  D.box(0, 2.62, 0, 0.26, 0.4, 0.26, 0xffe2a6, M.LAMP); D.box(0, 2.85, 0, 0.36, 0.06, 0.36, dark);
  p.board(1.0, 0.5, (c, W, H) => { box(c, 0, 0, W, H, '#5a4a2c'); write(c, 'LILY POOL', W / 2, H * 0.42, W * 0.84, H * 0.36, '#e9d9a8', { font: SERIF, weight: 700 }); write(c, 'DESIGNED 1936', W / 2, H * 0.76, W * 0.6, H * 0.18, '#e9d9a8', { font: SERIF }); }, 0.79, 1.6, -2.05, { px: 150 });
}

/** The Wolford tower at the golf course: clock faces, belfry arches, battlements. */
export function clockTower(k: Kit) {
  const y = k.ground(724, -3552), p = k.at(730, -3547.4, 0.261, y), D = p.draw, st = LIME, css = '#d2c8b2', top = 27 - y, X = 2.94, x0 = -3.07, Z = 2.6, z0 = -2.47, cx = (X + x0) / 2, cz = (Z + z0) / 2, w = X - x0, d = Z - z0;
  // String courses, corner stones, and a parapet with teeth and four pinnacles.
  for (const [e, h, o] of [[top - 7.6, 0.3, 0.12], [top - 3.9, 0.22, 0.1], [top - 0.5, 0.5, 0.22]]) D.box(cx, e, cz, w + o * 2, h, d + o * 2, st, M.CONCRETE);
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const x = cx + (sx * w) / 2, z = cz + (sz * d) / 2;
    D.box(x - sx * 0.25, top - 7.2, z - sz * 0.25, 0.86, 13.4, 0.86, 0x985c4a, M.BRICK, 'tb'); D.box(x - sx * 0.25, top + 0.5, z - sz * 0.25, 1, 1.9, 1, st, M.CONCRETE, 'b');
    square(D, x - sx * 0.25, z - sz * 0.25, top + 1.45, top + 3.1, 0.5, 0.02, st, M.CONCRETE); D.ball(x - sx * 0.25, top + 3.15, z - sz * 0.25, 0.13, 0.16, 0.13, 7, st);
  }
  for (const s of [1, -1]) { for (let i = 0; i < 3; i++) { D.box(cx + (s * w) / 2 - s * 0.1, top + 0.45, cz - 1.25 + i * 1.25, 0.3, 1, 0.62, st, M.CONCRETE, 'b'); D.box(cx - 1.5 + i * 1.5, top + 0.45, cz + (s * d) / 2 - s * 0.1, 0.72, 1, 0.3, st, M.CONCRETE, 'b'); } D.box(cx + (s * w) / 2 - s * 0.1, top + 0.15, cz, 0.24, 0.5, d, st, M.CONCRETE, 'b'); D.box(cx, top + 0.15, cz + (s * d) / 2 - s * 0.1, w, 0.5, 0.24, st, M.CONCRETE, 'b'); }
  square(D, cx, cz, top, top + 2.1, 2.1, 0.05, 0x5f6d63, M.SHINGLE); D.beam([cx, top + 1.8, cz], [cx, top + 4.4, cz], 0.07, 0x2b2f31); D.box(cx, top + 3.9, cz, 0.9, 0.05, 0.05, 0x2b2f31); D.box(cx + 0.35, top + 3.98, cz, 0.36, 0.2, 0.03, 0x2b2f31);
  // A pair of pointed openings and a clock on each side.
  const arch: Draw = (c, W, H) => { box(c, 0, 0, W, H, css); for (const e of [0.27, 0.73]) { const u = W * e, r = W * 0.17; c.fillStyle = '#2b2a28'; c.beginPath(); c.moveTo(u - r, H * 0.94); c.lineTo(u - r, H * 0.42); c.quadraticCurveTo(u - r, H * 0.2, u, H * 0.08); c.quadraticCurveTo(u + r, H * 0.2, u + r, H * 0.42); c.lineTo(u + r, H * 0.94); c.fill(); for (let i = 0; i < 9; i++) box(c, u - r, H * (0.34 + i * 0.066), r * 2, H * 0.02, '#8f8573'); } };
  const face = [[X, cz, 0], [x0, cz, Math.PI], [cx, Z, -Math.PI / 2], [cx, z0, Math.PI / 2]].map(([x, z, a]) => { const ox = Math.cos(a), oz = -Math.sin(a); p.board(2.3, 2.7, arch, x + ox * 0.03, top - 2.25, z + oz * 0.03, { a, key: 'belfry', px: 80 }); p.board(2.3, 2.3, dial(), x + ox * 0.04, top - 5.75, z + oz * 0.04, { a, key: 'dial', cut: false, px: 130 }); const [wx, wy, wz] = p.world(x + ox * 0.04, top - 5.75, z + oz * 0.04); return { x: wx, y: wy, z: wz, a: p.a + a, r: 1.15 }; });
  clocks(k, face);
}
