import * as THREE from 'three';
import { M } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import { C } from '../../world/classes';
import { Bay } from './bay';
import { face } from './faces';
import { Kit, PAINT, Signs, UP, readK, shade } from './kit';
import { GALLERY_Y, S_WALL, at, out, type P2 } from './plan';
import { MARQUEE_K, TERRACE_BAYS } from './ring';
import { bayWidth } from './seats';

/** The red marquee over the main gate and the building at the Gallagher Way gate. */

/** Outline of the marquee, metres from the middle of its foot, right half from the bottom up. */
const HALF: P2[] = [[4.85, 0], [4.85, 2.95], [4.62, 3.05], [4.5, 3.3], [4.62, 3.6], [4.5, 3.8], [4.4, 4.45], ...Array.from({ length: 9 }, (_, i): P2 => { const x = 4.1 * (1 - i / 8); return [x, 4.72 + 1.2 * Math.cos((x / 4.1) * Math.PI / 2) ** 0.9]; })];
const OUTLINE: P2[] = [...HALF, ...HALF.slice(0, -1).reverse().map(([x, y]): P2 => [-x, y])];
const FOOT = 11.95, OUT0 = S_WALL + 0.25, OUT1 = S_WALL + 1.55;

export function marquee(): { K: Kit; extra: THREE.Object3D[] } {
  const K = new Kit(), D = K.draw, k = MARQUEE_K, R = readK(k, true), [nx, nz] = out(k), P = (x: number, y: number, s: number) => { const p = K.p(k, s, FOOT + y); return [p[0] + R[0] * x, p[1], p[2] + R[2] * x]; }, red = 0xb3232a;
  for (let i = 0; i < OUTLINE.length; i++) { const a = OUTLINE[i], b = OUTLINE[(i + 1) % OUTLINE.length]; D.quad(P(a[0], a[1], OUT1), P(a[0], a[1], OUT0), P(b[0], b[1], OUT0), P(b[0], b[1], OUT1), red); }
  const mid = P(0, 2.5, OUT0); for (let i = 0; i < OUTLINE.length; i++) { const a = OUTLINE[i], b = OUTLINE[(i + 1) % OUTLINE.length]; D.quad(mid, P(b[0], b[1], OUT0), P(a[0], a[1], OUT0), P(a[0], a[1], OUT0), shade(red, 0.6)); }
  for (const x of [-3.6, 3.6]) for (const y of [0.5, 4.4]) K.bar(P(x, y, OUT0 + 0.1), P(x, y, S_WALL - 0.1), 0.16, PAINT.steel);
  K.block([[-4.85, OUT0], [4.85, OUT0], [4.85, OUT1], [-4.85, OUT1]].map(([x, s]): [number, number] => { const p = P(x, 0, s); return [p[0], p[2]]; }), FOOT, FOOT + 5.95);
  // Lamps along the foot.
  for (let i = 0; i < 13; i++) { const x = -4.5 + i * 0.75; D.quad(P(x - 0.09, -0.01, OUT1 - 0.55), P(x + 0.09, -0.01, OUT1 - 0.55), P(x + 0.09, -0.01, OUT1 - 0.73), P(x - 0.09, -0.01, OUT1 - 0.73), 0xffe2b0, M.LAMP, true); }
  // Front, drawn once on a sheet of its own.
  const w = 970, h = 595, e = document.createElement('canvas'); e.width = w; e.height = h;
  const c = e.getContext('2d')!, X = (x: number) => w / 2 + x * 100, Y = (y: number) => h - y * 100, path = (in_: number) => { c.beginPath(); OUTLINE.forEach(([x, y], i) => { const q: P2 = [X(x - Math.sign(x) * in_), Y(Math.min(5.95 - in_, Math.max(in_, y)))]; if (i) c.lineTo(...q); else c.moveTo(...q); }); c.closePath(); };
  c.fillStyle = '#bb252c'; c.fillRect(0, 0, w, h);
  c.lineJoin = 'round'; c.strokeStyle = '#f7f1e4'; c.lineWidth = 8; path(0.14); c.stroke(); c.lineWidth = 3; path(0.27); c.stroke();
  // Letters stand one by one on an arch: `bend` is how much lower its ends are than its middle.
  const line = (t: string, y: number, px: number, width: number, bend = 0, weight = 800) => {
    c.font = `${weight} ${px}px Overpass, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const l = [...t].map((q) => c.measureText(q).width + px * 0.05), k = width / l.reduce((a, b) => a + b, 0); let x = -width / 2;
    [...t].forEach((q, i) => { const m = x + (l[i] * k) / 2, f = m / (width / 2); x += l[i] * k; c.save(); c.translate(w / 2 + m, Y(y) + bend * f * f); c.rotate(Math.atan((2 * bend * f) / (width / 2))); c.scale(k, 1); c.strokeStyle = '#7d1218'; c.lineWidth = px * 0.1; c.strokeText(q, 0, px * 0.05); c.fillStyle = '#fbf6ea'; c.fillText(q, 0, px * 0.05); c.restore(); });
  };
  line('WRIGLEY FIELD', 4.85, 116, 790, 62); line('HOME OF', 3.62, 60, 270, 0, 700); line('CHICAGO CUBS', 2.52, 122, 850);
  c.fillStyle = '#16120e'; c.fillRect(X(-4.45), Y(1.42), 890, 104);
  const map = new THREE.CanvasTexture(e); map.anisotropy = 4;
  const shape = new THREE.Shape(OUTLINE.map(([x, y]) => new THREE.Vector2(x, y))), g = new THREE.ShapeGeometry(shape), uv = g.getAttribute('uv') as THREE.BufferAttribute, p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + (p.getX(i) * 100) / w, (p.getY(i) * 100) / h);
  const mat = decalMaterial(map, 0.95); mat.userData.own = true;
  const front = new THREE.Mesh(g, mat), strip = face('strip', 8.8, 0.88, 1.6), box = new THREE.Group(), o = P(0, 0, OUT1);
  strip.position.set(0, 0.9, 0.04); box.add(front, strip); box.position.set(o[0], o[1], o[2]); box.rotation.y = Math.atan2(nx, nz);
  return { K, extra: [box] };
}

/** Two storeys in front of the stands at the Gallagher Way gate, with a terrace on top that belongs to the gallery. */
export function annex(signs: Signs): Kit {
  const K = new Kit(), D = K.draw, cream = shade(PAINT.cream, 0.97), lo = 7.6, Y0 = 11.45, T = GALLERY_Y, P1 = 17.1, onWall = (z: number): P2 => { let a = 8, b = 18; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (at(m, S_WALL)[1] < z) a = m; else b = m; } return [at(a, S_WALL)[0] + 0.05, z]; }, W: P2[] = [onWall(-3151.4), [-556.95, -3151.6], [-557.18, -3138.2], [-557.32, -3129.3], [-556.6, -3116.2], onWall(-3116.25)], kinds = ['side', 'wall', 'gate', 'wall', 'side'];
  for (let i = 0; i < 5; i++) {
    const B = Bay.world(K, W[i], W[i + 1]), w = B.w, m = w / 2, gate = kinds[i] === 'gate', hw = 3.6, n = kinds[i] === 'side' ? 1 : 2, g = 8.2;
    if (gate) { B.wall(0, w, lo, Y0, -0.35, 0, PAINT.brick, M.BRICK, [[m - hw, m + hw, lo, 11.2]]); B.solid(0, m - hw, 7, P1, -0.35, 0.1).solid(m + hw, w, 7, P1, -0.35, 0.1).solid(m - hw, m + hw, 11.2, P1, -0.35, 0); } else {
      const cells: [number, number, number, number][] = Array.from({ length: n }, (_, j) => { const c = (w * (j + 0.5)) / n, h = Math.min(2, w / n / 2 - 0.7); return [c - h, c + h, g + 0.9, g + 2.75]; });
      B.skin(0, w, lo, Y0, 0, 0.2, PAINT.brick, M.BRICK, cells); for (const [a, b, y0, y1] of cells) { B.rect(a, b, y0, y1, -0.18, 0x2a3a3c, M.GLASS); for (let j = 0; j <= 4; j++) B.strip(a + ((b - a) * j) / 4, y0, a + ((b - a) * j) / 4, y1, -0.15, 0.07, PAINT.steel); B.strip(a, y0 + 1.2, b, y0 + 1.2, -0.145, 0.07, PAINT.steel); B.box(a - 0.1, b + 0.1, y0 - 0.15, y0, 0, 0.12, cream, M.CONCRETE); }
      B.solid(0, w, 7, P1, -0.35, 0.1);
    }
    for (const [u0, u1] of [[i ? -0.012 : 0, 0.5], [w - 0.5, i < 4 ? w + 0.012 : w]]) B.box(u0, u1, lo, T, 0, 0.18, cream, M.CONCRETE, 'kbt'); // the two halves overlap at the corners
    // Canopy, windows with grilles, parapet.
    { const d = 1.2, bend = 0.045, a = i === 1 || i === 4 ? -d : i === 3 ? -bend : 0, b = i === 0 || i === 3 ? w + d : i === 2 ? w + bend : w; // round the corners, and across the slight bend beside the gate
       D.quad(B.p(a, Y0 + 0.12, d), B.p(b, Y0 + 0.12, d), B.p(w, 12.2, 0), B.p(0, 12.2, 0), PAINT.tile, M.SHINGLE); B.rect(a, b, Y0 - 0.03, Y0 + 0.12, d, PAINT.steel); D.quad(B.p(0, Y0 - 0.03, 0), B.p(w, Y0 - 0.03, 0), B.p(b, Y0 - 0.03, d), B.p(a, Y0 - 0.03, d), cream, M.BOARDS); }
    const nn = Math.max(1, Math.round(w / 4.6)), holes: [number, number, number, number][] = Array.from({ length: nn }, (_, j) => { const c = (w * (j + 0.5)) / nn, h = w / nn / 2 - 0.65; return [c - h, c + h, 12.7, 15.3]; });
    B.rect(0, w, Y0, 12.2, 0, cream, M.CONCRETE).skin(0, w, 12.2, T - 0.3, 0, 0.3, cream, M.CONCRETE, holes); for (const [a, b, y0, y1] of holes) { B.rect(a, b, y0, y1, -0.28, 0x273636, M.GLASS).sunburst(a, b, y0, y1, 0.03, PAINT.grille); }
    B.box(-0.02, w + 0.02, T - 0.3, T + 0.05, 0, 0.26, cream, M.CONCRETE).wall(0, w, T + 0.05, P1, -0.24, 0, cream, M.CONCRETE).box(-0.05, w + 0.05, P1, P1 + 0.1, -0.3, 0.06, PAINT.steel, 0, '').back(0, w, T, T + 0.05, -0.24, cream);
    if (gate) { const wide = 7; B.box(m - wide / 2 - 0.1, m + wide / 2 + 0.1, T + 0.12, T + 1.32, 0.06, 0.2, PAINT.steel, 0, ''); signs.put(signs.text('GALLAGHER WAY', wide / 1.02, '#f4efe0', '#234a39', 100, { edge: '#5d8c75' }), B.p(m, T + 0.72, 0.23), B.right, UP, wide, 1.02, true); for (const u of [m - 2.2, m, m + 2.2]) B.level(u - 0.2, u + 0.2, 0.4, 0.8, Y0 - 0.05, 0xfff2d8, M.LAMP, true); }
  }
  // Passage: both walls and the ceiling. The floor is the pavement of the plaza.
  const wall = shade(PAINT.cream, 0.85);
  for (const [z, s] of [[-3140.7, 1], [-3127.8, -1]] as const) { const a: P2 = [-556.9, z], b: P2 = [-548.9, z], B = s > 0 ? Bay.world(K, a, b) : Bay.world(K, b, a); B.rect(0, B.w, lo, 11.3, 0, wall, M.BRICK).solid(0, B.w, 7, 11.4, -0.3, 0); }
  for (const [z0, z1] of [[-3140.7, -3138.1], [-3129.4, -3127.8]]) D.quad(K.w(-556.8, lo, z0), K.w(-556.8, lo, z1), K.w(-556.8, 11.3, z1), K.w(-556.8, 11.3, z0), wall, M.BRICK, true);
  for (const [z, x] of [[-3138.1, -556.86], [-3129.4, -557]]) D.quad(K.w(-556.8, lo, z), K.w(x, lo, z), K.w(x, 11.3, z), K.w(-556.8, 11.3, z), wall, M.BRICK, true); // up to the back of the front wall, which runs at a slight angle to them
  { const q = [K.w(-557.1, 11.28, -3140.7), K.w(-548.85, 11.28, -3140.7), K.w(-548.85, 11.28, -3127.8), K.w(-557.1, 11.28, -3127.8)]; D.quad(q[0], q[1], q[2], q[3], shade(PAINT.cream, 0.66), M.BOARDS); K.floors.flat(-557.1, -3140.7, -548.85, -3127.8, 11.5, 0.22, C.BUILDING); }
  for (const z of [-3136.6, -3131]) { const p = K.w(-553.4, 11.24, z); D.quad([p[0] - 0.16, p[1], p[2] - 0.7], [p[0] + 0.16, p[1], p[2] - 0.7], [p[0] + 0.16, p[1], p[2] + 0.7], [p[0] - 0.16, p[1], p[2] + 0.7], 0xfff2d8, M.LIT); }
  // Terrace.
  { const r = [W[0], W[1], W[2], W[3], W[4], W[5]], t = (p: P2) => K.w(p[0], T - 0.008, p[1]); for (let i = 1; i + 1 < r.length; i++) { D.quad(t(r[0]), t(r[i]), t(r[i + 1]), t(r[i + 1]), shade(PAINT.floor, 1.1), M.CONCRETE); K.floors.tri3([r[0][0], T, r[0][1]], [r[i][0], T, r[i][1]], [r[i + 1][0], T, r[i + 1][1]], 0.3, C.PAVED); } }
  for (const b of TERRACE_BAYS) { const e = 1.2 / bayWidth(b, S_WALL); K.sheet(b + 0.5 - e, b + 0.5 + e, 29.2, 29.75, T + 0.004, shade(PAINT.floor, 1.1), M.CONCRETE).walk(b + 0.5 - e, b + 0.5 + e, 29.2, 29.85, T, 0.3); }
  for (const z of [-3147, -3136, -3131.5, -3120.5]) { const x = -553.6; D.cyl(x - K.x, z - K.z, T, T + 0.74, 0.04, 0.04, 6, PAINT.steel); D.cyl(x - K.x, z - K.z, T + 0.74, T + 0.78, 0.5, 0.5, 14, PAINT.cream); D.cyl(x - K.x, z - K.z, T + 0.78, T + 2.2, 0.025, 0.025, 6, 0xd9d6cc); D.cyl(x - K.x, z - K.z, T + 2.1, T + 2.6, 1.35, 0.03, 8, z % 2 ? 0x24478f : 0xb9292f, M.FABRIC); for (let i = 0; i < 8; i += 2) { const q = (j: number) => [x - K.x + Math.cos((j / 8) * Math.PI * 2) * 1.35, T + 2.1, z - K.z + Math.sin((j / 8) * Math.PI * 2) * 1.35], m = [x - K.x, T + 2.58, z - K.z]; D.quad(m, q(i), q(i + 1), q(i + 2), shade(z % 2 ? 0x24478f : 0xb9292f, 0.7), M.FABRIC); } K.post(x - K.x, z - K.z, 0.5, T - 0.2, T + 0.8); for (const [a, c] of [[0.85, 0], [-0.85, 0]]) { D.box(x + a - K.x, T + 0.44, z + c - K.z, 0.4, 0.05, 0.4, PAINT.steel); D.box(x + a - K.x, T + 0.21, z + c - K.z, 0.3, 0.42, 0.3, shade(PAINT.steel, 0.8), 0, 'tb'); D.box(x + a * 1.2 - K.x, T + 0.7, z + c - K.z, 0.05, 0.46, 0.4, PAINT.steel); K.post(x + a * 1.05 - K.x, z + c - K.z, 0.2, T - 0.2, T + 0.92); } }
  // Gate beside the caretaker's house, so that nobody squeezes in behind it.
  { const [ex, ez] = at(3.42, S_WALL), B = Bay.world(K, [-547.2, ez], [ex, ez]); for (let i = 0; i <= 8; i++) K.bar(B.p((B.w * i) / 8, 7.9, 0), B.p((B.w * i) / 8, 10, 0), 0.05, PAINT.steel); for (const y of [8.1, 9.9]) K.bar(B.p(0, y, 0), B.p(B.w, y, 0), 0.06, PAINT.steel); B.solid(0, B.w, 7, 10.1, -0.05, 0.05); }
  return K;
}
