import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { write, type Draw, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { course, CUT, mass, sheet } from './northcenter-parts';
import { ironFence } from './parts';
import { flagpole } from './parts/schools';

const B = M.BRICK, RED = 0xc4221c, STEEL = 0x2f3a40;
/** Rolling door in red panels, two rows of small windows, the word on it. */
function gate(S: Shape, z: number, w: number, h: number, x = 0.04) { // somebody is always there: the panes are lit at night
  sheet(S, x, 0, h, z - w / 2, z + w / 2, RED); for (let i = 1; i < 5; i++) sheet(S, x + 0.02, (h * i) / 5 - 0.02, (h * i) / 5 + 0.02, z - w / 2, z + w / 2, 0x951813);
  for (const y of [0.42, 0.62]) for (const s of [-1.2, -0.4, 0.4, 1.2]) sheet(S, x + 0.03, h * y, h * (y + 0.12), z + (s - 0.24) * (w / 3.7), z + (s + 0.24) * (w / 3.7), STEEL, M.WINDOW);
}
const word = (t: string): Draw => (c, w, h) => { c.clearRect(0, 0, w, h); write(c, t, w / 2, h / 2, w * 0.98, h * 0.9, '#f3d9a0', { weight: 800 }); };

/** Engine Company 57, 1244 N Western Avenue, 1973, after a photo of 2022: two low floors of dark brown brick under a ribbed concrete band, two red doors toward the yard and two behind, a red picnic table, two flags. */
export function engine57(k: Kit) {
  const ring: XZ[] = [[-3118.5, 1700], [-3117.9, 1727.9], [-3095.5, 1727.4], [-3096.1, 1699.4]], H = 5.85, brick = 0x64503f, y = 6.14;
  mass(k, ring, y, H, brick, (S, l, i, p) => {
    S.box(0.18, H - 0.72, 0, 0.36, 1.44, l + 0.72, 0x9b9282, M.BOARDS, 'k'); S.box(0.16, H + 0.03, 0, 0.5, 0.12, l + 0.8, 0x77705f, CUT, 'k');
    if (i === 1 || i === 3) { // to the yard, and the way in from Potomac Avenue
      const s = i === 1 ? 1 : -1; for (const [n, z] of [[0, 8.35], [1, 3.35]] as const) { gate(S, s * z, 4.1, 3.7); if (s > 0) p.board(3.5, 0.42, word(n ? 'ENGINE 57' : 'AMBULANCE 57'), 0.09, 1.25, z, { on: true, cut: true, px: 90, key: `e57${n}` }); }
      for (const z of [10.85, 5.85, 0.85]) { S.box(0.2, 2.2, s * z, 0.4, 4.4, 0.62, brick, B, 'kb'); S.box(0.5, 3.75, s * z, 0.22, 0.34, 0.3, 0xf4e6c0, M.LAMP); }
      if (s > 0) { sheet(S, 0.04, 0.05, 2.25, -1.15, -0.2, RED); sheet(S, 0.04, 2.4, 3.6, -1.15, -0.2, STEEL, M.GLASS); win(S, 0.02, 2.75, -2.3, 1.1, 1.0, { cols: 1, rows: 1, sill: false }); S.box(0.12, 2.6, -8.2, 0.24, 0.5, 0.34, 0xf4e6c0, M.LAMP); }
    } else if (i === 2) { // on Western Avenue: five bays between piers, windows of two floors one over the other
      const n = 6, c = l / n; for (let j = 0; j <= n; j++) S.box(0.16, 2.2, l / 2 - Math.min(l - 0.4, Math.max(0.4, j * c)), 0.32, 4.4, 0.8, brick, B, 'kb');
      for (let j = 0; j < n; j++) { const z = l / 2 - (j + 0.5) * c; win(S, 0.02, 0.45, z, c - 1.7, 1.25, { cols: 2, rows: 1, sill: false, lit: j % 3 !== 1, glass: j % 2 ? 0x8f9694 : undefined }); win(S, 0.02, 2.95, z, c - 1.7, 1.2, { cols: 2, rows: 1, sill: false, lit: j === 2 || j === 3 }); sheet(S, 0.03, 1.8, 2.85, z - c / 2 + 0.8, z + c / 2 - 0.8, 0x54432f, B); }
    }
  }, { low: 0.35, roof: 0xe6e5df });
  { const p = k.at(-3105.5, 1712.6, 0, y + H - 0.35), S = p.draw; S.box(0, 0.75, 0, 2.2, 1.5, 4.4, 0xb9bcba, M.LOUVER, 'b'); p.block([[-1.1, -2.2], [1.1, -2.2], [1.1, 2.2], [-1.1, 2.2]], 0, 1.5); }
  for (const [x, z, f] of [[-3101.3, 1736.4, 'us'], [-3098.9, 1736.2, 'city']] as const) flagpole(k.at(x, z), { h: 10.5, flag: f, pole: 0x6d6f70 });
  for (const [x, z] of [[-3103.4, 1737.5], [-3101.4, 1738.3], [-3098.6, 1739.4], [-3096, 1739.8]]) { const p = k.at(x, z); p.draw.cyl(0, 0, -0.05, 0.85, 0.36, 0.55, 10, RED, M.GLOSS); p.draw.cyl(0, 0, 0.8, 0.86, 0.48, 0.48, 10, 0x4b3a2c, 0); p.post(0, 0, 0.5, 0, 0.85); }
  for (const x of [-3118.4, -3112.6, -3106.6]) { const p = k.at(x, 1729.1); p.draw.cyl(0, 0, -0.1, 1.15, 0.09, 0.09, 7, 0xf0c21a, 0); p.post(0, 0, 0.1, 0, 1.15); }
  { const p = k.at(-3100.2, 1730.4, 0.05), S = p.draw; S.box(0, 0.74, 0, 0.8, 0.06, 2.3, RED); for (const s of [-1, 1]) { S.box(s * 0.68, 0.44, 0, 0.28, 0.05, 2.3, RED); S.beam([s * 0.72, 0, 0.8 * s], [-s * 0.3, 0.72, 0.8 * s], 0.05, 0x3a3f42); S.beam([-s * 0.72, 0, 0.8 * s], [s * 0.3, 0.72, 0.8 * s], 0.05, 0x3a3f42); } p.block([[-0.82, -1.15], [0.82, -1.15], [0.82, 1.15], [-0.82, 1.15]], 0, 0.76); }
  ironFence(k, [[-3097.6, 1735.6], [-3092.6, 1735.4], [-3093.2, 1698]], { h: 1.25, gates: false });
}

/** The old fire house at 1732 W Byron Street, later the ambulances of the north side: narrow and deep, red brown brick, a cornice of pale stone. The outline, the cornice and the chimneys are from the county's pictures from
 *  the air, the front is that of its brothers of 1900 to 1910. */
export function byron(k: Kit) {
  const ring: XZ[] = [[-1892.8, -3634.9], [-1892.7, -3630], [-1891, -3630.2], [-1890.7, -3614.3], [-1883.4, -3614.5], [-1884.1, -3641.8], [-1891.3, -3641.6], [-1891.2, -3634.9]], H = 8.9, brick = 0x8a4f3f, st = 0xcfc4ab;
  mass(k, ring, 6.92, H, brick, (S, l, i) => {
    if (i === 3) { // Byron Street
      sheet(S, 0.05, 0.02, 3.55, -1.95, 1.95, 0x7c211b); for (let j = 1; j < 5; j++) sheet(S, 0.07, j * 0.71 - 0.02, j * 0.71 + 0.02, -1.95, 1.95, 0x5a1612); for (const z of [-1.35, -0.45, 0.45, 1.35]) sheet(S, 0.08, 1.72, 2.2, z - 0.33, z + 0.33, STEEL, M.GLASS);
      for (const s of [-1, 1]) { S.box(0.09, 1.75, s * 2.15, 0.18, 3.6, 0.4, st, CUT, 'kb'); S.box(0.18, 2.75, s * 2.85, 0.24, 0.42, 0.24, 0xf4e6c0, M.LAMP); } sheet(S, 0.05, 0.1, 2.35, 2.55, 3.35, 0x3a2620); win(S, 0.02, 1.05, -2.98, 0.75, 1.5, { cols: 1, rows: 2, trim: st, head: 0.2 });
      S.box(0.1, 3.75, 0, 0.2, 0.42, l - 0.5, st, CUT, 'k'); for (const z of [-2.3, 0, 2.3]) win(S, 0.02, 4.85, z, 1.15, 1.85, { cols: 1, rows: 2, trim: st, head: 0.26, frame: 0xe8e4d8 }); course(S, 4.7, l, 0.16, 0.12, st); S.box(0.06, 7.45, 0, 0.12, 0.5, 2.6, st, CUT, 'k');
      S.box(0.28, H - 0.28, 0, 0.56, 0.46, l + 0.8, st, CUT, 'k'); S.box(0.3, H + 0.02, 0, 0.7, 0.14, l + 0.9, 0x7fa79a, 0, 'k'); for (let z = -3.4; z < 3.5; z += 0.68) S.box(0.16, H - 0.66, z, 0.3, 0.26, 0.2, st, CUT, 'k');
    } else if (i === 4 || i === 6) { const n = Math.max(1, Math.round(l / 3.9)), c = l / n; for (let j = 0; j < n; j++) for (const y of [1.3, 5.0]) { if (i === 6 && j) continue; win(S, 0.02, y, l / 2 - (j + 0.5) * c, 1.0, 1.75, { cols: 1, rows: 2, trim: st, frame: 0xe8e4d8, lit: (j * 7 + (y > 2 ? 3 : 0)) % 5 === 0 }); } }
    else if (i === 2) for (const z of [-5, -1.2, 2.6]) win(S, 0.02, 5.0, z, 0.95, 1.7, { cols: 1, rows: 2, trim: st, frame: 0xe8e4d8 });
    if (i !== 3) S.box(0.05, H + 0.02, 0, 0.3, 0.12, l + 0.1, 0xa9a294, CUT, 'k');
  }, { low: 0.45, roof: 0xb7b4ac });
  for (const z of [-3628.2, -3619.6]) { const p = k.at(-1891.1, z, 0, 6.92); p.draw.box(0, 5, 0, 0.8, 12.2, 0.9, brick, B, 'b'); p.draw.box(0, 11.1, 0, 0.96, 0.2, 1.06, st, CUT); p.block([[-0.4, -0.45], [0.4, -0.45], [0.4, 0.45], [-0.4, 0.45]], -1, 11); }
}
