import * as THREE from 'three';
import { M, PROP } from '../../game/art';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { portal } from './churches';
import { along, own, pane, skin } from './house';
import { box, lamplight, SERIF, warm, write, type Kit, type Place } from './kit';
import { fascia } from './lakeview';
import { hoops } from './outdoors';
import { flat, pitched, roofed, type XZ } from './roofs';

const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS;

export const MUSEUM: XZ[] = [[1487.7, 864.2], [1521.3, 936.9], [1523, 939.1], [1525.6, 940.7], [1527.5, 941.3], [1530.3, 941.2], [1532.7, 940.1], [1534.7, 938.3], [1536.1, 935.9], [1536.6, 932.6], [1535.9, 930], [1545, 926], [1540.2, 916.2], [1547.8, 913], [1551.5, 920.9], [1561.3, 916.3], [1564.9, 917.4], [1567.8, 916.2], [1569.3, 912.6], [1578.6, 908.4], [1575.4, 901.5], [1573.9, 902.1], [1563.5, 879.5], [1568, 877.4], [1563.1, 866.9], [1559.2, 868.7], [1549, 846.8], [1550.8, 846], [1546.9, 837.6], [1518.2, 850.8], [1522.2, 859.5], [1516.2, 862.3], [1511.9, 853]];
/** Edges of the house from 1932. The others belong to the part that was put in front of it on Clark Street in 1988. */
const OLD = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29], NEW = MUSEUM.map((_, i) => i).filter((i) => !OLD.includes(i));

/** Awning of dark cloth over a window: from the wall at `y1` out to `out` metres at `y0`, facing +x. */
function awning(p: Place, x: number, z: number, w: number, y0: number, y1: number, out: number, color: number) {
  const T = p.thin, a = [x, y1], b = [x + out, y0], l = z - w / 2, r = z + w / 2;
  T.quad([a[0], a[1], r], [b[0], b[1], r], [b[0], b[1], l], [a[0], a[1], l], color); T.quad([b[0], b[1] - 0.16, r], [b[0], b[1] - 0.16, l], [b[0], b[1], l], [b[0], b[1], r], color);
  for (const s of [l, r]) T.quad([a[0], y0 - 0.16, s], [b[0], y0 - 0.16, s], [b[0], b[1], s], [a[0], a[1], s], color);
}

/** Chicago History Museum: toward the park red brick with limestone trim and balustrades from 1932, on Clark Street brown brick from 1988 with
 *  shops below, small square windows above, a gable of steel over the entrance and a round corner of glass. */
export function history(k: Kit) {
  const c = k.wall(1487.7, 864.2, 1521.3, 936.9), y = c.y, st = 0xe4ddcd, st2 = 0xd5ccba, brick = 0x8a4d3d, H = 14.3, W = 0xf3f1ea;
  const b = k.at(1534, 890, 0, y), R = own(b, MUSEUM), D = b.draw;
  skin(b, R, {
    h: H, wall: brick, base: [2.2, st2, 0.16], roof: 0x807e78, bare: NEW, bands: [[6.7, 0.2, 0.08, st], [11.15, 0.85, 0.12, st], [12.0, 0.22, 0.5, st], [12.22, 0.2, 0.7, st], [14.05, 0.28, 0.16, st]],
    rows: [
      { y: 0.6, w: 1.2, h: 1.0, step: 4.1, trim: W, grid: [3, 2], lintel: st2 },
      { y: 3.0, w: 1.6, h: 3.1, step: 4.1, trim: W, grid: [3, 5], lintel: st, key: true },
      { y: 7.7, w: 1.6, h: 2.6, step: 4.1, trim: W, grid: [3, 4], lintel: st, key: true },
    ],
  });
  // Over the cornice piers of brick, and between them stone balusters in front of the wall.
  along(b, R, (l, i) => {
    if (!OLD.includes(i) || l < 2.4) return;
    const n = Math.max(1, Math.round(l / 4.4)), u = l / n;
    for (let j = 0; j < n; j++) { const z = -l / 2 + u * (j + 0.5), w = u - 1.5; if (w < 0.8) continue; D.box(0.03, 13.25, z, 0.06, 1.25, w, 0x5d5148, 0, 'k'); D.box(0.09, 12.72, z, 0.16, 0.14, w, st, 0, 'k'); D.box(0.09, 13.82, z, 0.16, 0.16, w, st, 0, 'k'); for (let q = 0, m = Math.round(w / 0.32); q < m; q++) D.box(0.09, 13.25, z - w / 2 + (w * (q + 0.5)) / m, 0.12, 0.95, 0.15, st, 0, 'tbk'); }
  });
  for (const [x, z, s] of [[-14, -14, 5], [2, 18, 6], [4, -28, 4]]) b.box(x, H + 1.1, z, s, 2.2, s * 1.3, 0xa09b91, CUT, 'b');
  // The front in the park: six columns under a gable, up a few steps.
  const p = k.wall(1573.9, 902.1, 1563.4, 879.5), E = p.draw, X = 4.6;
  p.floor(0, -7.4, X + 0.6, 7.4, 1.02, st, CUT, 1.2); p.stairs(X + 2.6, 0, 0, X + 0.6, 1.02, 0, 14.4, st, CUT);
  for (const z of [-6.6, -4, -1.4, 1.4, 4, 6.6]) { p.column(X, z, 1, 9.6, 0.46, st, CUT, 16); E.box(X, 1.12, z, 1.15, 0.3, 1.15, st); E.box(X, 9.7, z, 1.15, 0.3, 1.15, st); } for (const s of [1, -1]) E.box(0.12, 5.4, s * 6.6, 0.3, 8.8, 0.9, st, CUT, 'kb');
  p.box(X / 2 + 0.2, 10.5, 0, X + 1.2, 1.4, 14.8, st, CUT); pitched(E, [X + 0.8, 0], [-0.4, 0], 7.6, 11.2, 14.2, 0x6c7468, M.SHINGLE, { wall: st, wallCode: CUT, over: 0.3 }); E.disc(X + 0.84, 12.3, 0, 0.7, 18, 0xcdbf9f);
  p.board(10, 0.62, (q, w, h) => { box(q, 0, 0, w, h, '#e4ddcd'); q.fillStyle = '#5f5646'; q.font = `700 ${h * 0.72}px ${SERIF}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('CHICAGO HISTORICAL SOCIETY', w / 2, h * 0.55, w * 0.96); }, X + 0.82, 10.5, 0, { px: 90 });
  p.frame(0, 1.02, 0); portal(p, 0, 0, 2.4, 5.2, st, { d: 0.35 }); p.frame();
  clark(c, b, R);
}

/** The newer half of the museum. `c` is the frame of its wall on Clark Street: south, where it ends in the round corner, is -z. */
function clark(c: Place, b: Place, R: XZ[]) {
  const D = c.draw, L = 40.05, LIME = 0xcfc8b8, BROWN = 0x93705b, DARK = 0x634a3d, METAL = 0x534e58, CLOTH = 0x3b434c, FRAME = 0xe6ebec, G0 = 3.7, H = 14.3, C = 2.2, HALF = 5.6;
  c.frame(); c.block([[0, -40], [0.16, -40], [0.16, 40], [0, 40]], -0.4, 3.6);
  // Brick over a floor of limestone, on every side that belongs to this half, with a dark rim on top.
  along(b, R, (l, i) => {
    if (OLD.includes(i) || (i > 0 && i < 10)) return;
    const d = b.draw, side = (z0: number, z1: number) => { const z = (z0 + z1) / 2, w = z1 - z0; d.box(0.07, (G0 - 1.2) / 2, z, 0.14, G0 + 1.2, w, LIME, M.STONE, 'k'); d.quad([0.045, G0, z1], [0.045, G0, z0], [0.045, H, z0], [0.045, H, z1], BROWN, B); for (const [h, t] of [[G0 + 0.06, 0.16], [8.75, 0.08], [11.75, 0.08]]) d.box(0.06, h, z, 0.05, t, w, DARK, 0, 'k'); d.box(0.1, H + 0.1, z, 0.5, 0.22, w + 0.1, METAL); };
    if (i) side(-l / 2, l / 2); else { side(-l / 2, C - HALF); side(C + HALF, l / 2); }
    d.beam([0.42, H + 0.32, -l / 2], [0.42, H + 0.32, l / 2], 0.12, METAL); for (let j = 0, n = Math.round(l / 3.5); j <= n; j++) d.beam([0.1, H + 0.12, -l / 2 + (l * j) / n], [0.42, H + 0.32, -l / 2 + (l * j) / n], 0.07, METAL);
  });
  c.frame();
  // Ten bays south of the entrance with shops, eight north of it with plain openings.
  for (let i = 0; i < 18; i++) {
    const south = i < 10, z = south ? -L + 2.45 + i * 3.55 : C + HALF + 2.2 + (i - 10) * 3.6;
    pane(D, 0.05, 9.5, z, { w: 1.35, h: 1.45, trim: FRAME, lintel: DARK, grid: [2, 2], on: i % 3 === 0 });
    if (i) { pane(D, 0.13, 0.35, z, { w: south ? 2.35 : 2.0, h: south ? 2.2 : 2.45, trim: FRAME, lintel: LIME, grid: [3, 3], on: south || i % 2 === 0 }); if (south) awning(c, 0.14, z, 2.7, 2.42, 2.95, 0.85, CLOTH); }
    else { D.box(0.16, 1.2, z, 0.1, 2.5, 1.7, 0x2f353a, 0, 'k'); D.quad([0.225, 0.15, z + 0.62], [0.225, 0.15, z - 0.62], [0.225, 2.3, z - 0.62], [0.225, 2.3, z + 0.62], 0x3a4c52, M.WINDOW); awning(c, 0.14, z, 2.9, 2.35, 3.35, 1.5, CLOTH); }
  }
  c.board(14.6, 1.75, (q, w, h) => { box(q, 0, 0, w, h, 'rgba(251,250,245,.02)'); q.globalAlpha = 0.76; write(q, 'Chicago History Museum', w / 2, h / 2, w * 0.985, h * 0.8, '#fbfaf5', { font: SERIF, weight: 700 }); q.globalAlpha = 1; }, 0.16, 12.85, -L + 12.6, { px: 80 });
  // The entrance: a wall of glass in a white grid between frames of steel, and over it the gable, open to the sky.
  c.board(HALF * 2 - 0.5, H - 4.6, (q, w, h) => { box(q, 0, 0, w, h, '#dfe5e6'); const n = 11, m = 10; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = (w * (i + 0.05)) / n, v = (h * (j + 0.05)) / m; if ((i * 3 + j * 5) % 7 < 3) lamplight(q, u, v, (w * 0.9) / n, (h * 0.9) / m, '#4c5d66'); else box(q, u, v, (w * 0.9) / n, (h * 0.9) / m, (i + j) % 2 ? '#5d7682' : '#6b8794'); } }, 0.09, (H + 4.6) / 2, C, { px: 40 });
  c.board(HALF * 2 - 1.4, 3.1, (q, w, h) => { box(q, 0, 0, w, h, '#3b3a3d'); for (let i = 0; i < 6; i++) lamplight(q, w * (0.015 + i * 0.165), h * 0.05, w * 0.15, h * 0.93, '#66593f'); }, 0.09, 1.55, C, { px: 60 });
  for (const s of [1, -1]) { D.box(0.3, 7, C + s * HALF, 0.6, 14.9, 0.34, METAL, 0, 'kb'); D.box(0.3, 1.8, C + s * (HALF - 0.55), 0.7, 3.8, 0.8, LIME, M.STONE, 'kb'); }
  D.box(0.8, 4.15, C, 1.7, 0.7, HALF * 2, METAL); D.quad([0.1, 3.79, C - HALF], [1.62, 3.79, C - HALF], [1.62, 3.79, C + HALF], [0.1, 3.79, C + HALF], 0xffdf9f, M.LAMP); for (let i = 0; i <= 10; i++) D.box(1.66, 4.75, C - HALF + (HALF * 2 * i) / 10, 0.06, 0.55, 0.06, METAL); D.box(1.66, 5.05, C, 0.08, 0.08, HALF * 2, METAL);
  const gable = (x: number) => { const top = 18.1, foot = 14.0, P = (z: number, y: number) => [x, y, C + z], beam = (a: number[], b: number[], w = 0.2) => D.beam(a, b, w, METAL); beam(P(-HALF, foot), P(HALF, foot), 0.3); beam(P(-HALF, foot), P(0, top), 0.3); beam(P(HALF, foot), P(0, top), 0.3); beam(P(0, foot), P(0, top)); for (const s of [1, -1]) { const q = (t: number) => P(s * HALF * t, top - (top - foot) * t); beam(P(s * HALF * 0.34, foot), q(0.34), 0.16); beam(P(s * HALF * 0.67, foot), q(0.67), 0.16); beam(P(0, foot), q(0.34), 0.13); beam(P(s * HALF * 0.34, foot), q(0.67), 0.13); beam(P(0, foot + (top - foot) * 0.5), q(0.34), 0.13); } };
  for (const x of [1.35, -1.2, -3.8]) gable(x); for (const [z, y] of [[0, 18.1], [HALF, 14], [-HALF, 14], [HALF * 0.5, 16.05], [-HALF * 0.5, 16.05]]) D.beam([1.35, y, C + z], [-3.8, y, C + z], 0.2, METAL); for (const s of [1, -1]) D.beam([1.35, 14, C + s * HALF], [0.3, 13.2, C + s * HALF], 0.16, METAL);
  // Two banners in front of the glass.
  for (const [z, w, col, lines] of [[-2.9, 3.6, '#7b4062', ['1871', 'Everything', 'burned.']], [1.0, 3.0, '#2f6b59', ['1872', 'Started', 'collecting', 'again.']]] as const) { D.box(0.75, 13.0, C + z, 0.08, 0.08, w + 0.3, METAL); c.board(w, 6.6, (q, u, h) => { box(q, 0, 0, u, h, col); box(q, 0, h * 0.5, u, h * 0.5, 'rgba(0,0,0,.12)'); write(q, lines[0], u / 2, h * 0.2, u * 0.78, h * 0.15, '#f2e6c8', { weight: 800 }); lines.slice(1).forEach((t, i) => write(q, t, u / 2, h * (0.62 + i * 0.12), u * 0.8, h * 0.075, '#f4efe2', { font: SERIF, weight: 700 })); }, 0.76, 9.65, C + z, { px: 34, both: true }); }
  corner(b, R);
  // Racks for bikes, and low shrubs in front of the shops.
  hoops(c, 3.4, 5.6, 3.4, 9.6, 1.3, 0x4b5057); for (const z of [-33.4, -26.3, -19.2]) for (const e of [-0.5, 0.5]) { const g = c.under(0.75, z + e); D.ball(0.75, g + 0.18, z + e, 0.36, 0.42, 0.36, 7, 0x4d7a3c, M.FOLIAGE, -0.4, 1); }
}

/** The round corner: a floor of limestone with a cafe in it, and two storeys of glass between bands of dark metal. */
function corner(b: Place, R: XZ[]) {
  const D = b.draw, LIME = 0xcfc8b8, METAL = 0x534e58, CLOTH = 0x3b434c;
  along(b, R, (l, i) => {
    if (i < 1 || i > 9) return;
    D.box(0.05, 1.2, 0, 0.1, 5, l + 0.04, LIME, M.STONE, 'k'); for (const [y0, y1, d] of [[3.7, 4.65, 0.22], [9.0, 9.55, 0.16], [13.85, 14.75, 0.26], [14.75, 14.95, 0.5]]) D.box(d / 2, (y0 + y1) / 2, 0, d, y1 - y0, l + d * 0.75, y0 > 14 ? 0x6b6670 : METAL, 0, 'k');
    D.box(-0.6, 14.94, 0, 1.4, 0.02, l + 0.4, 0x6b6670); // the rim seen from above
    const [cx, cz] = [(R[i][0] + R[(i + 1) % R.length][0]) / 2, (R[i][1] + R[(i + 1) % R.length][1]) / 2], a = Math.atan2(-(R[(i + 1) % R.length][0] - R[i][0]), -(R[(i + 1) % R.length][1] - R[i][1])), n = Math.max(2, Math.round(l / 0.74)), at = (d: number): [number, number] => [cx + Math.cos(a) * d, cz - Math.sin(a) * d];
    for (const y of [6.83, 11.7]) b.board(l, 4.36, (q, w, h) => { box(q, 0, 0, w, h, '#dde5e8'); for (let e = 0; e < n; e++) for (let j = 0; j < 6; j++) { const u = (w * (e + 0.05)) / n, v = (h * (j + 0.05)) / 6, a = (w * 0.9) / n, t = (h * 0.9) / 6, c = (e * 5 + j * 3 + i) % 3; if ((e * 7 + j * 11 + i * 5) % 8 < 2) lamplight(q, u, v, a, t, '#5b6a70'); else { box(q, u, v, a, t, ['#6d8898', '#7f9aa8', '#5f7a8a'][c]); box(q, u, v, a * 0.45, t, 'rgba(226,236,240,.22)'); } } }, at(0.05)[0], y, at(0.05)[1], { a, px: 34 });
    if (l < 1.9) return;
    pane(D, 0.1, 0.4, 0, { w: l - 0.75, h: 2.1, trim: 0xe6ebec, lintel: LIME, grid: [3, 3], on: true }); awning(b.frame(cx, 0, cz, a), 0.1, 0, l - 0.35, 2.3, 3.55, 1.05, CLOTH);
    const m = at(0.66); if (i % 2 === 0) b.board(1.3, 0.46, (q, w, h) => { box(q, 0, 0, w, h, '#e9ecec'); box(q, w * 0.03, h * 0.07, w * 0.94, h * 0.86, '#3b434c'); write(q, 'CAFE', w / 2, h / 2, w * 0.8, h * 0.62, '#eef0f0', { weight: 700 }); }, m[0], 2.95, m[1], { a, lean: 0.7, px: 110, key: 'cafe' });
  });
  b.frame();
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

const REFECTORY: XZ[] = [[1314.7, 104.2], [1323.7, 106.5], [1322.9, 110.7], [1328.8, 112.3], [1329.1, 118.5], [1330.8, 123.4], [1328.2, 125.1], [1333.9, 134.5], [1346, 127.3], [1340.5, 118.4], [1337.5, 119.5], [1336.7, 114.6], [1343.8, 110.4], [1348.1, 92.4], [1344.2, 84.6], [1347, 80.4], [1349.1, 83.5], [1358.1, 78.7], [1351.4, 65.9], [1341.9, 71], [1343.2, 74.4], [1339.2, 77.2], [1336.1, 82.7], [1330.4, 81.5], [1329.1, 85.7], [1319.9, 83.5]];

/** Café Brauer, 1908, by Dwight Perkins: a broad hall under a green tile roof with a skylight along its ridge, and two arms with
 *  open upper floors that reach round the terrace on the pond. */
export function brauer(k: Kit) {
  const y = k.ground(1318, 95), p = k.at(1331.6, 97.4, Math.atan2(-0.244, 0.97), y), D = p.draw, tile = 0x66785f, brick = 0x8c4a3b, dim = 0x7a4236, st = 0xcdbfa6, wood = 0x6f7862, high = 10.8, low = 7.6, floor = 4.0;
  const all = own(p, REFECTORY), pick = (...a: number[]) => a.map((i) => all[i]), hall = pick(0, 1, 2, 3, 11, 12, 13, 14, 22, 23, 24, 25), wingA = pick(3, 4, 5, 6, 7, 8, 9, 10, 11), wingB = pick(14, 15, 16, 17, 18, 19, 20, 21, 22);
  p.block(all, -1.2, 1.2);
  skin(p, hall, { h: high, wall: brick, base: [0.55, 0xb3a68f, 0.1], roof: 0x77766f, bands: [[4.15, 0.3, 0.16, st], [8.75, 0.18, 0.12, 0xb0694f], [10.6, 0.25, 0.14, wood]] });
  // Upper windows in threes with a transom, between pilasters; doors and broad windows below.
  along(p, hall, (l, i) => {
    if (i === 3 || i === 7 || l < 3) return;
    const n = Math.max(1, Math.round(l / 5.2)), u = l / n;
    for (let j = 0; j < n; j++) {
      const z = -l / 2 + u * (j + 0.5), w = Math.min(3.7, u - 1.2), on = (i + j) % 3 !== 1;
      for (const [q, e] of [[-0.35, 0.24], [0, 0.4], [0.35, 0.24]]) if (w > 2.4 || !q) pane(D, 0.02, 5.0, z + q * w, { w: w > 2.4 ? w * e : w, h: 3.2, trim: wood, lintel: wood, grid: [w > 2.4 && q ? 2 : 3, 4], on });
      D.box(0.12, 4.75, z, 0.26, 0.24, w + 0.7, st, CUT, 'k');
      pane(D, 0.02, 0.75, z, { w: Math.min(2.7, w), h: 2.7, trim: wood, lintel: st, grid: [4, 3], on: true });
      if (j) D.box(0.14, 4.7, z - u / 2, 0.28, 8.2, 0.75, brick, B, 'kbt');
    }
    // Brick pattern under the eaves: dark courses, with a tile set into a square every few metres.
    D.box(0.05, 9.75, 0, 0.1, 1.5, l, 0x6d3b30, B, 'k');
    for (let j = 0, m = Math.max(1, Math.round(l / 2.6)); j < m; j++) { const z = -l / 2 + (l * (j + 0.5)) / m; D.box(0.12, 9.75, z, 0.06, 0.9, 0.9, 0xa65f48, 0, 'k'); D.box(0.15, 9.75, z, 0.05, 0.5, 0.5, 0x6d3b30, 0, 'k'); D.box(0.18, 9.75, z, 0.05, 0.24, 0.24, 0x4f9a83, M.GLOSS, 'k'); D.box(0.1, 9.75, z + l / m / 2, 0.06, 0.7, 0.12, 0xa65f48, 0, 'k'); }
  });
  // Where the walls step back under the eaves they go on up to the roof.
  const e = high + 0.05, roof = ([x, z]: XZ) => Math.max(high, e - 0.04 + 5 * Math.min(1, 1 - Math.abs(x) / 14.9, (15.1 - Math.abs(z)) / 10.5));
  hall.forEach((a, i) => { const b = hall[(i + 1) % hall.length], at = (t: number): XZ => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let j = 0; j < 6; j++) { const q = at(j / 6), r = at((j + 1) / 6), h = roof(q), g = roof(r); if (h + g > high * 2) D.quad([q[0], high, q[1]], [r[0], high, r[1]], [r[0], g, r[1]], [q[0], h, q[1]], brick, B); } });
  // The roof, a band of glass on its ridge.
  roofed(p, [0, -15.1], [0, 15.1], 14.9, e, e + 5, tile, M.TILE, { hipA: 10.5, hipB: 10.5, over: 1.3 });
  D.box(0, e + 4.95, 0, 3.6, 0.5, 9.6, 0x55705f, 0, 'b'); pitched(D, [0, -4.9], [0, 4.9], 1.95, e + 5.18, e + 6.3, 0x9cc7bd, M.WINDOW, { hipA: 1.5, hipB: 1.5, over: 0.2 });
  for (let i = -4; i <= 4; i++) for (const s of [1, -1]) D.beam([s * 2.1, e + 5.1, i * 1.05], [0, e + 6.33, i * (Math.abs(i) > 3 ? 0.8 : 1.05)], 0.07, 0x4c6a5b); D.beam([0, e + 6.33, -3.4], [0, e + 6.33, 3.4], 0.14, 0x4c6a5b);
  // The arms: brick below, above it a gallery open on all sides between brick piers.
  for (const [R, a, b, half] of [[wingA, [1331.05, 129.8], [1343.25, 122.85], 5.6], [wingB, [1353.6, 81.1], [1346.65, 68.45], 5.3]] as [XZ[], XZ, XZ, number][]) {
    const inner = R.length - 1;
    skin(p, R, { h: floor, wall: brick, base: [0.55, 0xb3a68f, 0.1], roof: 0xa79d8b, bare: [inner], bands: [[floor - 0.3, 0.32, 0.16, st]], rows: [{ y: 1.1, w: 1.5, h: 2.1, step: 3.4, trim: wood, lintel: st, grid: [3, 3], off: [inner] }] });
    const core = R.map((q, i): XZ => { const g = R[(i + R.length - 1) % R.length], h = R[(i + 1) % R.length], mx = (g[0] + h[0]) / 2 - q[0], mz = (g[1] + h[1]) / 2 - q[1], l = Math.hypot(mx, mz) || 1; return i === 0 || i === inner ? q : [q[0] + (mx / l) * 0.4, q[1] + (mz / l) * 0.4]; });
    flat(D, core, floor + 0.03, 0x9a5c48, M.TILE);
    along(p, R, (l, i) => {
      if (i === inner) return;
      const n = Math.max(1, Math.round(l / 3)); for (let j = 0; j <= n; j++) if (j < n || i === inner - 1) D.box(-0.25, (floor + low) / 2, -l / 2 + (l * j) / n + (j === 0 ? 0.25 : j === n ? -0.25 : 0), 0.6, low - floor, 0.62, brick, B, 'tb');
      D.box(-0.2, floor + 0.55, 0, 0.3, 1.1, l, dim, B, 'b'); D.box(-0.2, floor + 1.13, 0, 0.42, 0.12, l, st, CUT); D.box(-0.25, low - 0.25, 0, 0.44, 0.55, l + 0.2, wood, M.BOARDS);
      D.ball(-0.9, low - 0.7, 0, 0.16, 0.2, 0.16, 7, 0xffe6b4, M.LAMP); D.beam([-0.9, low - 0.5, 0], [-0.9, low, 0], 0.03, 0x33302a);
    });
    p.block(R, floor - 0.1, low);
    // Beams of the ceiling, seen from the terrace, and the roof.
    flat(D, [...R].reverse(), low, 0x8d8468, M.BOARDS);
    const [A, C] = own(p, [a, b]); roofed(p, A, C, half, low, low + 2.7, tile, M.TILE, { hipA: 4.4, hipB: 4.4, over: 1.1 });
    // Low roof over the link to the hall.
    const [u, v] = [R[0], R[inner]], [s, t] = [R[R === wingA ? 2 : 1], R[R === wingA ? 7 : 6]], lift = (q: XZ, h: number) => [q[0], h, q[1]], m0: XZ = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], m1: XZ = [(s[0] + t[0]) / 2, (s[1] + t[1]) / 2];
    D.quad(lift(u, low + 0.05), lift(s, low + 0.05), lift(m1, low + 1.5), lift(m0, low + 1.5), tile, M.TILE, true); D.quad(lift(t, low + 0.05), lift(v, low + 0.05), lift(m0, low + 1.5), lift(m1, low + 1.5), tile, M.TILE, true);
  }
  const [cx, cz] = own(p, [[1336.5, 131.6]])[0]; D.box(cx, 6.6, cz, 1.3, 9.2, 1.7, dim, B, 'b'); D.box(cx, 11.3, cz, 1.6, 0.22, 2, st, CUT);
  // Name over the doors on the street side, a green awning and tables towards the pond.
  fascia(k.wall(1319.9, 83.5, 1314.7, 104.2, y), 'CAFE BRAUER', 0, 4.32, 7, 0.62, '#f1e6c4', '#3d5a48', { font: SERIF, weight: 700, lit: true, out: 0.3 });
  const t = k.wall(1343.8, 110.4, 1348.1, 92.4, y), T = t.draw, g0 = t.under(1.5, 0);
  for (let i = 0; i < 12; i++) { const z = -8.4 + i * 1.4; t.thin.quad([0.1, 3.7, z + 1.4], [3.2, 2.95, z + 1.4], [3.2, 2.95, z], [0.1, 3.7, z], i % 2 ? 0x2f5a45 : 0x2a513e, M.FABRIC); t.thin.quad([3.2, 2.65, z + 1.4], [3.2, 2.65, z], [3.2, 2.95, z], [3.2, 2.95, z + 1.4], 0x2f5a45, M.FABRIC); }
  for (const z of [-8.2, -4.1, 0, 4.1, 8.2]) { T.beam([0.1, 3.65, z], [3.2, 2.92, z], 0.06, 0x33403a); T.beam([3.1, t.under(3.1, z) - 0.1, z], [3.1, 2.95, z], 0.06, 0x33403a); t.post(3.1, z, 0.06, g0 - 0.3, 3); }
  if (!warm()) return;
  for (const z of [-6.6, -3.2, 2.2, 6]) { const h = t.under(1.75, z); t.column(1.75, z, h, h + 0.72, 0.05, 0x33403a, 0, 6); T.cyl(1.75, z, h + 0.7, h + 0.75, 0.45, 0.45, 12, 0xd9d3c4); for (const s of [1, -1]) { T.box(1.75, h + 0.44, z + s * 0.8, 0.42, 0.05, 0.42, 0x3f6b55); T.box(1.75, h + 0.7, z + s * 1.0, 0.42, 0.5, 0.05, 0x3f6b55); for (const [u, v] of [[0.18, 0.18], [-0.18, 0.18], [0.18, -0.18], [-0.18, -0.18]]) T.beam([1.75 + u, h, z + s * 0.8 + v], [1.75 + u, h + 0.43, z + s * 0.8 + v], 0.03, 0x33403a); } }
  // Swan boats tied up at the terrace, May to October.
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), W = k.g.world, put: THREE.Matrix4[] = [];
  for (let i = 0; i < 40 && put.length < 7; i++) { const s = 72 + i * 1.9; for (let x = 1352; x < 1378; x += 0.5) if (W.classAt(x, s) === W.classAt(1400, 160) && W.classAt(x + 1.2, s) === W.classAt(1400, 160)) { const X = x + 2.1, a = 0.25 + ((i * 37) % 7) * 0.05; put.push(m.compose(new THREE.Vector3(X - k.x, W.surface(X, s).y - k.y, s - k.z), q.setFromAxisAngle(up, a), new THREE.Vector3(1, 1, 1)).clone()); k.solids.posts.push({ x: X, z: s, r: 0.85, y0: 0, y1: W.surface(X, s).y + 1 }); break; } }
  if (!put.length) return;
  const o = new THREE.InstancedMesh(geometry(swan().done()), PROP, put.length);
  put.forEach((e2, i) => o.setMatrixAt(i, e2)); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); k.extra.push(o);
}
