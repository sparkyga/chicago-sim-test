import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { glaze } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import { bar, flat, pitched, type XZ } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';
import { B, block, CUT, parts, sheet, strip, whole } from './nearnorth-kit';

/** What has been built on the Near North Side since 2023, from photos of 2025 and 2026. */
const WHITE = 0xf5f4f0, JOINT = 0xc9c8c3, STONE = 0x9b9a96, SLAB = 0x86857f, TAUPE = 0x978570, COAL = 0x55565a, YELLOW = 0xe3aa2e, ORANGE = 0xd65a30, DARK = 0x2c2f32, GLASS = 0x3b4a53;
const box = (x0: number, z0: number, x1: number, z1: number): XZ[] => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];

/** 520 W Hobbie, Landon Bone Baker, 2026: white panels over two floors of grey concrete, windows wide and narrow that change places from floor to floor, yellow and orange reveals
 *  at the foot, and steps down to both streets. */
export function hobbie(k: Kit) {
  const F0 = 3.9, fh = 3.2, y = 4.9, top = (n: number) => F0 + fh * (n - 1) + 0.9;
  const tier = (ring: XZ[], floors: number, from = 0) => whole(k, { ring, y, h: top(floors), wall: WHITE, coping: 0xdad9d4, parapet: 0.8, roof: 0xd4d2ca }, (S, l, i) => {
    const L = l / 2, H = top(floors), y2 = F0 + fh, south = i === 1, n = Math.max(1, Math.round(l / 3)), w = l / n;
    sheet(S, -L, L, -1, y2, STONE, CUT); sheet(S, -L, L, y2, H, WHITE, CUT);
    for (let f = Math.max(2, from); f < floors; f++) sheet(S, -L, L, F0 + fh * (f - 1) - 0.03, F0 + fh * (f - 1) + 0.03, JOINT, 0, 0.015);
    for (let j = 0; j < n; j++) {
      const z = -L + w * (j + 0.5);
      for (let f = Math.max(2, from); f < floors; f++) {
        const v = F0 + fh * (f - 1) + 0.75, t = (j * 2 + f * 3 + i) % 5, s = (f + j) % 2 ? 0.25 : -0.25, o = { frame: DARK, glass: GLASS, seed: j * 7 + f + i, lit: 0.3 };
        if (t < 2) strip(S, z + s, v, 1.75, 1.9, 2, o); else if (t < 4) { strip(S, z + s - 0.62, v, 0.68, 1.9, 1, o); strip(S, z + s + 0.62, v, 0.68, 1.9, 1, o); } else { strip(S, z + s - 0.45, v, 0.8, 1.9, 1, o); sheet(S, z + s + 0.1, z + s + 0.95, v - 0.07, v + 1.97, 0xaeada8, 0, 0.02); }
        if ((j + f) % 2) sheet(S, z - w / 2 - 0.02, z - w / 2 + 0.02, v - 0.75, v + fh - 0.75, JOINT, 0, 0.015);
      }
      if (from) continue;
      // The foot: narrow glass two floors high beside a yellow reveal on Hobbie Street, doors under orange roofs further on.
      sheet(S, z - w / 2, z - w / 2 + 0.6, 0, y2, SLAB, CUT, 0.03);
      if (south && j % 6 < 4) { sheet(S, z - 0.85, z - 0.6, 0.5, y2 - 0.35, YELLOW, 0, 0.06); strip(S, z + 0.1, 0.5, 1.2, y2 - 0.95, 1, { frame: DARK, glass: GLASS, seed: j, lit: 0.6, rail: 0.52 }); }
      else if (south || j % 3 === 1) { strip(S, z, F0 + 0.7, 1.7, 1.9, 2, { frame: DARK, glass: GLASS, seed: j }); if (south && j % 6 === 4) { sheet(S, z - 0.75, z + 0.75, 0, 2.7, ORANGE, 0, 0.03); strip(S, z, 0.12, 1, 2.2, 1, { frame: ORANGE, glass: 0x4a3a34, seed: j }); S.box(0.55, 2.85, z, 1.1, 0.12, 1.9, ORANGE, 0); } else strip(S, z, 0.8, 1.7, 2.1, 2, { frame: DARK, glass: GLASS, seed: j + 3 }); }
      else { strip(S, z - 0.1, 0.8, 1.7, 2.1, 2, { frame: DARK, glass: GLASS, seed: j }); strip(S, z - 0.1, F0 + 0.7, 1.7, 1.9, 2, { frame: DARK, glass: GLASS, seed: j + 1 }); if (j % 3 === 2) sheet(S, z + 0.85, z + 1.15, F0 + 0.4, F0 + 2.9, j % 2 ? YELLOW : ORANGE, 0, 0.02); }
    }
  });
  tier([[662.4, 2024.6], [662.8, 2042.7], [674, 2042.4], [674, 2024.3]], 6); tier([[674, 2024.3], [674, 2042.4], [711.4, 2041.5], [711.1, 2023.3]], 8);
  tier([[711.1, 2015.1], [711.4, 2041.5], [722.7, 2041.2], [722.1, 2014.9]], 3); tier([[711.1, 2020], [711.4, 2041.5], [719.4, 2041.3], [719, 2020]], 5, 3);
  // The open corner at Cambridge Avenue: a yellow wall with the number.
  const p = k.at(666.4, 2042.75, -Math.PI / 2, y); sheet(p.draw, -3.3, 2.4, 0.1, F0 + fh - 0.5, 0x33393d, M.GLASS, 0.05); sheet(p.draw, 1.2, 2.6, 0.1, F0 + fh - 0.4, YELLOW, 0, 0.08); for (const z of [-3.2, -0.9]) p.draw.box(0.2, (F0 + fh) / 2, z, 0.5, F0 + fh, 0.6, STONE, CUT);
  p.board(1.2, 3.2, (c, W, H) => { c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); c.fillStyle = '#8a6a1c'; c.font = `800 ${W * 0.95}px Overpass, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('520', 0, W * 0.05); }, 0.1, 3.4, 1.9, { key: 'n520', px: 40 });
  // White lines of the parking lot in the court.
  for (const [x, a, b] of [[677.4, 1963, 2020], [684.6, 1963, 2020], [701.4, 1963, 2020], [708.4, 1996, 2020]] as const) { const u = k.at(x, (a + b) / 2, 0), m = Math.round((b - a) / 2.6); for (let i = 0; i <= m; i++) { const z = -(b - a) / 2 + i * 2.6, yy = u.under(0, z) + 0.03; u.draw.quad([-2.3, yy, z + 0.06], [2.3, yy, z + 0.06], [2.3, yy, z - 0.06], [-2.3, yy, z - 0.06], 0xe9e6de, 0); } }
  // Machines and the lift on the roof.
  const q = k.at(690, 2032, 0, y); q.draw.box(0, top(8) + 0.8, 0, 7, 3.2, 4.5, 0xbdbcb6, CUT); q.draw.box(12, top(8) - 0.1, 1, 5, 1.6, 3, 0xa8aaa8, M.METAL);
}

type Flats = { ring: XZ[]; y: number; floors: number; /** Walls that look at a street, by number; the others have galleries. */ street: number[]; metal?: boolean; seed: number };
/** The walk-up houses around it: three floors of taupe brick in upright strips between columns of windows and dark panels, a yellow or orange frame at each door; rows of two floors beside them. */
export const FLATS: Flats[] = [
  { ring: [[661.8, 1960.8], [661.2, 1997], [674.6, 1997], [674.3, 1960.5]], y: 4.95, floors: 3, street: [0, 1, 3], seed: 1 },
  { ring: [[661.1, 1997], [661.1, 2014.4], [673.2, 2014.3], [673, 1997]], y: 4.95, floors: 2, street: [0], seed: 2 },
  { ring: [[711.4, 1959.2], [711.6, 1993.6], [722, 1993.5], [721.5, 1959.1]], y: 5, floors: 3, street: [2, 3], seed: 3 },
  { ring: [[709.6, 1993.6], [709.9, 2013.2], [721.7, 2012.8], [721.6, 1993.5]], y: 5, floors: 2, street: [2], seed: 4 },
  { ring: [[582.1, 1902.4], [582.3, 1913.5], [608.8, 1912.9], [608.5, 1902]], y: 5.1, floors: 3, street: [0, 1, 2], metal: true, seed: 5 },
];
export function flats(k: Kit, o: Flats) {
  const fh = 3.25, H = 0.4 + fh * o.floors + 0.7;
  whole(k, { ring: o.ring, y: o.y, h: H, wall: o.metal ? COAL : TAUPE, coping: 0x3c3d40, parapet: 0.6, roof: 0xd0cec6 }, (S, l, i) => {
    const L = l / 2, street = o.street.includes(i), n = Math.max(2, Math.round(l / 2.9)), w = l / n;
    sheet(S, -L, L, -1, H, o.metal && i !== 1 ? COAL : TAUPE, o.metal ? 0 : B); sheet(S, -L, L, -1, 0.4, STONE, CUT, 0.03);
    if (o.metal) for (const z of parts(-L, L, Math.round(l / 0.6))) sheet(S, z - 0.02, z + 0.02, 0.4, H, 0x47484c, 0, 0.015);
    for (let j = 0; j < n; j++) {
      const z = -L + w * (j + 0.5), t = (j + o.seed) % 5, hue = (j + o.seed) % 2 ? YELLOW : ORANGE, own = o.floors < 3 ? j % 2 === 0 : t === 2;
      if (!street && l > 14 && t === 2) { // an open gallery with stairs
        sheet(S, z - w / 2 + 0.1, z + w / 2 - 0.1, 0, H - 0.4, 0x3a3c3e, 0, 0.02); sheet(S, z - w / 2 + 0.1, z - w / 2 + 0.55, 0, H - 0.4, ORANGE, 0, 0.04); for (let f = 1; f < o.floors; f++) { S.box(0.6, 0.4 + fh * f, z, 1.2, 0.2, w - 0.2, SLAB, CUT, 'k'); sheet(S, z - w / 2 + 0.1, z + w / 2 - 0.1, 0.5 + fh * f, 1.5 + fh * f, 0x2e3032, M.PUNCHED, 1.18); } continue;
      }
      const wide = t !== 3, ww = wide ? 1.75 : 1.35; sheet(S, z - ww / 2 - 0.16, z + ww / 2 + 0.16, 0.4, H - 0.75, o.metal ? 0x3f4043 : COAL, 0, 0.012); if (t === 4 && !o.metal) sheet(S, z + ww / 2 + 0.16, z + ww / 2 + 0.6, 0.4, H, 0xb6b4ad, CUT, 0.014);
      for (let f = 0; f < o.floors; f++) {
        const v = 0.4 + fh * f + 0.7, c = { frame: DARK, glass: GLASS, seed: j * 5 + f + o.seed, lit: 0.35 };
        if (own && street && !f) { sheet(S, z - 1.1, z + 1.1, 0, 2.95, hue, 0, 0.05); strip(S, z - 0.25, 0.15, 1, 2.25, 1, { frame: hue, glass: 0x33424c, seed: j, x: 0.05 }); sheet(S, z + 0.45, z + 0.8, 0.5, 2.4, 0x33424c, M.GLASS, 0.08); S.box(0.6, 2.95, z, 1.2, 0.16, 2.3, hue, 0); S.box(0.5, 0, z, 1, 0.16, 1.8, STONE, CUT, 'b'); continue; }
        if (wide) strip(S, z, v, ww, 1.95, 2, c); else { strip(S, z - 0.36, v, 0.56, 1.95, 1, c); if (f === 1) sheet(S, z + 0.05, z + 0.66, v - 0.05, v + 2, hue, 0, 0.04); else strip(S, z + 0.36, v, 0.56, 1.95, 1, c); }
        if (own && street) sheet(S, z - ww / 2 - 0.16, z - ww / 2 + 0.14, v - 0.4, v + 2.1, hue, 0, 0.045);
      }
    }
    sheet(S, -L, L, H - 0.12, H, 0x3c3d40, 0, 0.03);
  });
}

/** 509 W Elm, the First Swedish Baptist Church of 1889, later Wayman A.M.E., seven flats since 2026: red brick with bands and arches of pale stone, a steep gable beside a square
 *  corner block on Cleveland Avenue, two gables and a porch on Elm Street, all under one slate roof. */
export function wayman(k: Kit) {
  const R = 0x9c4c39, R2 = 0x86402f, LIME = 0xd9cfba, SLATE = 0x3e444c, FR = 0x25282b, y = 5.15, H = 10.2;
  const { x0, x1, z0, z1 } = { x0: 693.3, x1: 724.3, z0: 1933.3, z1: 1949.4 };
  const arch = (S: Shape, z: number, v: number, w: number, h: number, seed: number, trim = true, x = 0) => { // a window with a round head
    const r = w / 2, m = 8, g = rnd(seed * 3.7) < 0.3 ? M.WINDOW : M.GLASS; if (trim) for (let e = 0; e < m; e++) { const a = (Math.PI * e) / m, b = (Math.PI * (e + 1)) / m, q = (t: number, s: number) => [x + 0.03, v + h - r + Math.sin(t) * s, z + Math.cos(t) * s]; S.quad(q(a, r + 0.32), q(a, r), q(b, r), q(b, r + 0.32), R2, B); }
    sheet(S, z - r, z + r, v, v + h - r, 0x33424c, g, x + 0.035); for (let e = 0; e < m; e++) { const a = (Math.PI * e) / m, b = (Math.PI * (e + 1)) / m; S.tri([x + 0.035, v + h - r, z], [x + 0.035, v + h - r + Math.sin(b) * r, z + Math.cos(b) * r], [x + 0.035, v + h - r + Math.sin(a) * r, z + Math.cos(a) * r], 0x33424c, g); }
    sheet(S, z - 0.035, z + 0.035, v, v + h, FR, 0, x + 0.05); sheet(S, z - r, z + r, v + (h - r) * 0.55, v + (h - r) * 0.55 + 0.07, FR, 0, x + 0.05); S.box(x + 0.06, v - 0.12, z, 0.18, 0.22, w + 0.3, LIME, CUT, 'k');
  };
  const sq = (S: Shape, z: number, v: number, w: number, h: number, n: number, seed: number, x = 0) => { strip(S, z, v, w, h, n, { frame: FR, glass: 0x33424c, seed, rail: 0.55, x }); S.box(x + 0.05, v - 0.14, z, 0.16, 0.24, w + 0.35, LIME, CUT, 'k'); S.box(x + 0.05, v + h + 0.15, z, 0.16, 0.28, w + 0.35, LIME, CUT, 'k'); };
  const foot = (S: Shape, a: number, b: number) => { sheet(S, a, b, -1, 1.7, LIME, M.HEWN, 0.06); sheet(S, a, b, 1.7, 1.95, LIME, CUT, 0.08); };
  const { p } = whole(k, { ring: box(x0, z0, x1, z1), y, h: H, wall: R, coping: LIME, parapet: 0.4, roof: 0x4a4d52 }, (S, l, i) => {
    const L = l / 2; sheet(S, -L, L, -1, H, i === 1 ? 0xa98a6a : R, B); if (i !== 1) foot(S, -L, L); for (const v of i === 1 ? [] : [5.9, 8.9]) sheet(S, -L, L, v, v + 0.2, LIME, CUT, 0.03);
    if (i === 1) { for (let j = 0; j < 7; j++) for (const v of [2.2, 6.2]) sq(S, -L + (l * (j + 0.5)) / 7, v, 1.5, 1.9, 2, j + v); return; }
    if (i === 0) { for (const z of [-4.5, 0, 4.5]) for (const v of [2.3, 6.2]) sq(S, z, v, 1.3, 1.9, 2, z + v); }
  });
  const mid = [(x0 + x1) / 2, (z0 + z1) / 2], at = (x: number, z: number): XZ => [x - mid[0], z - mid[1]]; // turned by nothing: x east, z south
  const D = p.frame().draw, zr = 1942.6, peak = 18.4;
  // The great roof from east to west, with its gable of brick on Cleveland Avenue, and one more storey behind the parapets.
  pitched(D, at(x0 + 5.5, zr), at(x1 - 0.1, zr), 6.7, H - 0.3, peak, SLATE, 0, { wall: R, wallCode: B, over: 0.1 }); p.slopes(at(x0 + 5.5, zr), at(x1 - 0.1, zr), 6.7, H - 0.3, peak);
  // East front, seen from Cleveland Avenue: z runs south to the reader's left.
  p.frame(x1 - mid[0], 0, zr - mid[1], 0); {
    const S = p.draw; for (const e of [6.75, -2.9]) bar(S, [0.12, peak + 0.15 - ((peak - H + 0.35) * Math.abs(e)) / 6.75, e], [0.12, peak + 0.15, 0], 0.36, LIME, CUT); // the corner block hides the rest
    for (let e = 0; e < 4; e++) for (let j = -e; j <= e; j++) if ((e + j) % 2 === 0) sheet(S, j * 0.36 - 0.18, j * 0.36 + 0.18, peak - 1.2 - e * 0.42, peak - 0.8 - e * 0.42, LIME, 0, 0.13); // chequered tip
    arch(S, 0, 7.6, 1.9, 4.4, 3, true, 0.1); for (const s of [1, -1]) { sq(S, s * 1.75, 7.9, 1, 2.3, 1, s, 0.1); for (const j of [0, 1]) arch(S, s * (3.7 + j * 1.15), 7, 0.85, 2.1, j + s * 3, true, 0.1); }
    sheet(S, -2.6, 2.6, 6.35, 7.05, LIME, CUT, 0.12); sq(S, 4.1, 2.6, 2.2, 2.3, 3, 8, 0.1); sq(S, -3.7, 2.6, 2.2, 2.3, 3, 9, 0.1);
    // Arched doorway of cut stone, closed with glass now.
    for (let e = 0; e < 10; e++) { const a = (Math.PI * e) / 10, b = (Math.PI * (e + 1)) / 10, q = (t: number, r: number, x: number) => [x, 2.6 + Math.sin(t) * r, 0.4 + Math.cos(t) * r]; S.quad(q(a, 2.1, 0.16), q(a, 1.35, 0.16), q(b, 1.35, 0.16), q(b, 2.1, 0.16), e % 2 ? LIME : 0xc9bda4, CUT); S.tri([0.13, 2.6, 0.4], q(b, 1.35, 0.13), q(a, 1.35, 0.13), 0x33424c, M.WINDOW); }
    sheet(S, -0.95, 1.75, 0, 2.6, 0xc9bda4, M.HEWN, 0.13); for (const z of [-1.35, 2.15]) S.box(0.14, 1.3, z, 0.34, 2.6, 0.7, LIME, CUT, 'kb'); sheet(S, 0, 0.8, 4.7, 5.4, LIME, CUT, 0.12);
  } p.frame();
  // The square block at the corner of the two streets.
  const c0 = at(x1 - 6.2, z0 - 0.35), c1 = at(x1 + 0.3, z0 + 6.4), CH = 14.6;
  const tower = (a: XZ, b: XZ, h: number, f: (S: Shape, l: number, i: number) => void) => { const r = [[a[0], a[1]], [a[0], b[1]], [b[0], b[1]], [b[0], a[1]]] as XZ[]; r.forEach((q, i) => { const e = r[(i + 1) % 4], l = Math.hypot(e[0] - q[0], e[1] - q[1]); p.frame((q[0] + e[0]) / 2, 0, (q[1] + e[1]) / 2, Math.atan2(-(e[0] - q[0]), -(e[1] - q[1]))); const S = p.draw; sheet(S, -l / 2, l / 2, -1, h, R, B); S.box(0.03, h + 0.1, 0, 0.4, 0.3, l + 0.3, LIME, CUT); f(S, l, i); }); p.frame(); flat(p.draw, r, h - 0.4, 0x77736b, CUT); p.block(r, -1, h); };
  tower(c0, c1, CH, (S, l, i) => { if (i < 2) return; foot(S, -l / 2, l / 2); for (const v of [5.9, 9.6, 12.2]) sheet(S, -l / 2, l / 2, v, v + 0.2, LIME, CUT, 0.03); if (i === 2) { sq(S, 0.6, 2.6, 2.4, 2.4, 3, 4); for (const z of [-1, 0.3, 1.6]) arch(S, z, 6.7, 1, 2.5, z + 5); for (const z of [-1.7, 1.7]) sheet(S, z - 0.3, z + 0.3, 12.8, 13.4, R2, 0, 0.02); } else { for (const z of [-1.2, 0, 1.2]) { arch(S, z, 2.7, 0.8, 2.6, z + 2); arch(S, z, 10.1, 0.8, 1.8, z + 7); } for (const z of [-1.1, 1.1]) arch(S, z, 6.9, 1.6, 1.5, z + 9); } });
  // Two gables on Elm Street and the narrow front with the porch at the west end.
  const gable = (x: number, w: number, tip: number, n: number) => { const [u, v] = at(x, z0); p.frame(u, 0, v, Math.PI / 2); const S = p.draw, r = w / 2, e = tip - r * 1.15; S.box(0.12, e / 2, 0, 0.5, e, w, R, B, 'kb'); S.tri([0.37, e, r], [0.37, e, -r], [0.37, tip, 0], R, B); for (const s of [1, -1]) bar(S, [0.42, e - 0.1, s * (r + 0.1)], [0.42, tip + 0.15, 0], 0.3, LIME, CUT); foot(S, -r, r); sheet(S, -r, r, 5.9, 6.15, LIME, CUT, 0.4); arch(S, 0, 7, n > 1 ? 2.3 : 1.5, tip - 9.6, x, true, 0.38); for (const s of [1, -1]) { sq(S, s * r * 0.68, 7.1, 0.85, 2.4, 1, x + s, 0.38); arch(S, s * 1.05, 2.5, 1.3, 3, x + s * 2, true, 0.38); } p.frame(); pitched(p.draw, [u, v - 0.35], [u, v + 5.4], r, e, tip, SLATE); };
  gable(709.3, 6.4, 15.8, 2); gable(702.3, 5, 14, 1);
  const w0 = at(x0 - 0.1, z0 - 0.3), w1 = at(x0 + 5.9, z0 + 7);
  tower(w0, w1, 13.6, (S, l, i) => { if (i === 1 || i === 2) return; foot(S, -l / 2, l / 2); for (const v of [5.9, 8.9, 11.6]) sheet(S, -l / 2, l / 2, v, v + 0.2, LIME, CUT, 0.03); if (i === 0) { for (const v of [6.5, 9.4]) for (const z of [-1.6, 1.6]) sq(S, z, v, 1.3, 1.9, 2, z + v); return; } for (const v of [6.6, 9.5]) { sq(S, -1.35, v, 2.1, 1.7, 2, v); sq(S, 1.7, v, 1, 1.7, 1, v + 1); } arch(S, -1.6, 2.4, 2, 2.9, 3); for (let e = 0; e < 8; e++) { const a = (Math.PI * e) / 8, b = (Math.PI * (e + 1)) / 8, q = (t: number, r: number) => [0.08, 3.6 + Math.sin(t) * r, 1.35 + Math.cos(t) * r]; S.quad(q(a, 1.45), q(a, 1.12), q(b, 1.12), q(b, 1.45), LIME, CUT); S.tri([0.06, 3.6, 1.35], q(b, 1.12), q(a, 1.12), 0x5e2c22, 0); } sheet(S, 0.23, 2.47, 1.7, 3.6, 0x5e2c22, 0, 0.09); sheet(S, 0.8, 1.9, 1.7, 4, 0x33424c, M.WINDOW, 0.1); });
  // Stairs of iron up to the porch, balconies on Elm Street, sky lights.
  { const [u, v] = at(x0 + 4.25, z0 - 0.3); p.frame(u, 0, v, Math.PI / 2); for (let e = 0; e < 8; e++) p.draw.box(2.55 - e * 0.28, 0.2 + e * 0.2, 0, 0.3, 0.08, 1.5, 0x2b2d30); p.draw.box(0.25, 1.66, 0, 0.6, 0.1, 1.7, 0x2b2d30); for (const s of [1, -1]) { p.draw.beam([2.6, 1.1, s * 0.75], [0.4, 2.65, s * 0.75], 0.05, 0x2b2d30); p.draw.beam([2.6, 0.1, s * 0.75], [2.6, 1.1, s * 0.75], 0.05, 0x2b2d30); } p.bump(0, 1.2, -0.75, 0.75, 0, 1.7); p.frame(); }
  for (const x of [716.2, 709.3, 702.3]) { const [u, v] = at(x, z0); p.frame(u, 0, v, Math.PI / 2); const S = p.draw; S.box(0.95, 2.2, 0, 1.2, 0.14, 3.2, 0x2b2d30); sheet(S, -1.6, 1.6, 2.25, 3.3, 0x2b2d30, M.PUNCHED, 1.53); p.frame(); }
}

/** 515 W Elm, beside the church, 2026: garages below, three floors of grey brick with balconies of glass, a light top floor set back behind a deck. No photo of it finished: its frame, its
 *  brick and the text of its permit. */
export function elm515(k: Kit) {
  const H = 13.6, BR = 0x85837f, y = 5, metal = 0x55585b;
  const { p } = whole(k, { ring: [[661, 1934.2], [661.3, 1950.3], [692.4, 1949.5], [692.1, 1933.5]], y, h: H, wall: BR, coping: 0x4a4c4e, parapet: 1, roof: 0xc6c3ba }, (S, l, i) => {
    const L = l / 2, n = Math.max(2, Math.round(l / 5.2)), w = l / n; sheet(S, -L, L, -1, H, BR, B); if (i === 2) return; for (let f = 1; f < 5; f++) sheet(S, -L, L, 0.2 + f * 3.1, 0.42 + f * 3.1, 0xb9b6ae, CUT, 0.02);
    for (let j = 0; j < n; j++) { const z = -L + w * (j + 0.5); for (let f = 0; f < 4; f++) { const v = 0.5 + f * 3.1, deck = l > 20 && j % 2 === 0;
      if (!f) { if (i === 3) strip(S, z, 0.15, j === 2 ? 1.2 : 2.6, 2.4, j === 2 ? 1 : 3, { frame: DARK, glass: GLASS, seed: j, lit: 0.5 }); else if (i === 1) { sheet(S, z - 1.4, z + 1.4, 0, 2.4, 0x6a6c6e, M.GLOSS, 0.02); for (let e = 1; e < 4; e++) sheet(S, z - 1.4, z + 1.4, e * 0.6, e * 0.6 + 0.05, metal, 0, 0.03); } continue; }
      strip(S, z, v + 0.15 + (deck ? 0 : 0.55), deck ? w - 2 : 1.9, deck ? 2.4 : 1.8, deck ? 3 : 2, { frame: DARK, glass: GLASS, seed: j * 3 + f });
      if (deck) { S.box(0.65, v + 0.02, z, 1.3, 0.18, w - 1.4, metal, 0, 'k'); sheet(S, z - w / 2 + 0.7, z + w / 2 - 0.7, v + 0.15, v + 1.12, 0x9fb1b6, M.GLASS, 1.28); sheet(S, z - w / 2 + 0.7, z + w / 2 - 0.7, v + 1.12, v + 1.18, metal, 0, 1.29); } } }
  });
  block(p, [[663.5, 1937.5], [663.7, 1947.6], [690, 1947], [689.8, 1936.9]], H - 1, H + 2.3, 0xc6c3ba, (S, l) => { const L = l / 2; sheet(S, -L, L, H - 1, H + 2.3, 0xc9c7c0, CUT); for (const [j, z] of parts(-L, L, Math.round(l / 3.6)).entries()) strip(S, z, H - 0.8, 2.4, 2.3, 2, { frame: DARK, glass: GLASS, seed: j }); S.box(0.1, H + 2.3, 0, 0.5, 0.2, l + 0.5, metal); });
}

/** 1549 N Fremont, NORR, open since June 2026: shops behind a foot of dark grey brick, four floors in frames of pale tan metal between charcoal strips, a garden court open to the back. */
export function fremont(k: Kit) {
  const TAN = 0xe2d3ab, TAN2 = 0xece2c6, BR = 0x46484d, MET = 0x3d3f45, y = 4.7, F0 = 5, fh = 3.2, H = F0 + fh * 4 + 0.9;
  const { p } = whole(k, { ring: [[-79.8, 1123.3], [-78.5, 1179], [-34.3, 1178.1], [-35.6, 1122.4]], y, h: F0 + 0.8, wall: BR, coping: 0x2f3134, parapet: 0.8, roof: 0xbdbab0 }, (S, l, i) => {
    const L = l / 2; sheet(S, -L, L, -1, F0 + 0.8, i === 0 || i === 1 ? BR : 0x9a9890, B); if (i > 1) return;
    if (i === 0) { const n = 8, w = l / n; for (let j = 0; j < n; j++) { const z = -L + w * (j + 0.5); if (j === n - 1) { sheet(S, z - 2.3, z + 2.3, 0, 3.6, 0x232528, M.GLOSS, 0.03); for (let e = 1; e < 6; e++) sheet(S, z - 2.3, z + 2.3, e * 0.6, e * 0.6 + 0.04, 0x33363a, 0, 0.04); continue; } glaze(S, 0.04, 0.35, 3.7, z - w / 2 + 0.45, z + w / 2 - 0.45, 4, 1, { glass: 0x34424a, bar: 0x232528, lit: 0.8, seed: j, wide: 0.1 }); S.box(0.5, 3.95, z, 1, 0.14, w - 0.7, 0x232528); } }
    else sheet(S, L - 5.5, L - 1, 0, 3.2, 0x5a5c60, M.GLOSS, 0.03);
  });
  p.board(3.6, 0.6, (c, W, h) => { c.fillStyle = '#e9e6dc'; c.font = `700 ${h * 0.86}px Overpass, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1549', W / 2, h * 0.54); }, ...(() => { const [u, , v] = p.local(-78.9, 0, 1168); return [u - 0.12, 4.45, v] as const; })(), { a: Math.PI, key: 'n1549', px: 40, cut: true });
  // The floors above stand back from the alley to the south and open their court to the east.
  const up: XZ[] = [[-79.7, 1123.4], [-78.6, 1175.4], [-34.5, 1174.4], [-34.8, 1163.5], [-60, 1164], [-60.6, 1138.5], [-35.4, 1138], [-35.6, 1122.5]];
  block(p, up, F0 + 0.1, H, 0xd3d0c6, (S, l, i) => {
    const L = l / 2, front = i === 0, n = Math.max(2, Math.round(l / 3.4)), w = l / n; sheet(S, -L, L, F0, H, MET, CUT); S.box(0.02, H, 0, 0.3, 0.16, l + 0.1, 0x2f3134, 0);
    // On the street four frames of tan, two of them round the corner to the south.
    const F: [number, number][] = front ? [[-L, -L + 13.6], [-L + 14.8, -L + 25], [-L + 26.6, -L + 37.4], [-L + 39, L]] : i === 1 ? [[-L, -L + 6]] : [];
    for (const [a, b] of F) { sheet(S, a, b, F0 + 0.15, H - 0.1, TAN, 0, 0.12); for (const e of [a, b]) S.quad([0, F0, e], [0.12, F0, e], [0.12, H, e], [0, H, e], TAN2, 0); for (let f = 0; f <= 4; f++) sheet(S, a, b, F0 + 0.15 + fh * f, F0 + 0.4 + fh * f, TAN2, 0, 0.14); const m = Math.round((b - a) / 1.75); for (const [j, z] of parts(a + 0.35, b - 0.35, m).entries()) for (let f = 0; f < 4; f++) { if ((j + f * 2) % 5 === 4) { sheet(S, z - 0.6, z + 0.6, F0 + 0.7 + fh * f, F0 + 2.95 + fh * f, 0xcdb27a, 0, 0.13); continue; } strip(S, z, F0 + 0.7 + fh * f, 1.2, 2.25, 1, { frame: 0x2a2c30, glass: 0x466070, seed: j * 3 + f + a, x: 0.12, rail: 0.3 }); } }
    if (!front) for (let j = 0; j < n; j++) { const z = -L + w * (j + 0.5); if (F.some(([a, b]) => z > a - 1 && z < b + 0.6)) continue; for (let f = 0; f < 4; f++) strip(S, z, F0 + 0.75 + fh * f, j % 2 ? 1.1 : 1.8, 2, j % 2 ? 1 : 2, { frame: 0x26282b, glass: 0x42545f, seed: j + f * 7 + i }); }
  });
  // Roof garden: grass, a pergola of wood, the head of the stairs, machines.
  const q = k.at(-68, 1150, 0, y + H), S = q.draw; S.box(3, 1.4, -4, 5, 2.8, 6, 0x4a4d54, 0); S.box(-4, 0.06, 12, 9, 0.12, 9, 0x7a9a4a, M.FOLIAGE); for (const [x, z] of [[-6, 4], [-1, 4], [-6, 8], [-1, 8]]) S.box(x, 1.25, z, 0.16, 2.5, 0.16, 0xb98a4e, 0); for (let i = 0; i < 9; i++) S.box(-3.5, 2.55, 3.8 + i * 0.55, 5.6, 0.12, 0.12, 0xb98a4e, 0); for (let i = 0; i < 6; i++) S.box(18 + (i % 3) * 3.2, 0.5, i < 3 ? -20 : 19, 1.3, 1, 1.1, 0xa8aaa8, M.METAL);
}
