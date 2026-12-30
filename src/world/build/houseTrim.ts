import { C } from '../classes';
import type { Pack } from '../format';
import { STYLE } from '../palette';
import { STOOP, inRing } from '../collision';
import type { HeightGrid, Laid } from './ground';
import { Leads, type Paths } from './leads';
import { careAt } from './yards';
import { eaveOf, roofParams, roofY } from './roofs';
import { stepsOf, pageOf, BESIDE, CELLAR, PORCH, SHOP_H, TOP, TRIMS, dice, driveOf, flankOf, flight, floors, frontOf, grand, lookOf, paintOf, shopDoors, twoDoors, type Look } from './look';
import { PARAPET, PLAIN, frontLook, goesOn } from './facades';
import { TYPE, cells, open, parking, wayIn } from './late';
import type { Posts } from './props';
import { COURT, LOBBY, courtOf, noteDoor, stands, surround, tight, tiles, undercroft } from './court';
import type { Shape } from './shape';
import { backPorch, tally } from './backs';
import { aerial, deckOn, solar, stairUp } from './rooftop';
import { LIES, borderOf } from './border';

/** Surface codes of railings made of thin bars, brick, boards, concrete, cloth, louvers, shingles and open stairs. */
const BARS = 40, BRICK = 20, BOARDS = 22, CONCRETE = 23, CLOTH = 26, LOUVER = 30, SHINGLE = 35, TREADS = 61;
const AWNING = [0x7a2420, 0x224834, 0x1e2e4e, 0x26282a, 0x5c2834, 0x3a545c, 0x6b5a3a], ROOFS = [0x55504c, 0x4a4b4f, 0x5e5048, 0x474f4d, 0x63483f];
const hex = (c: number[]) => (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]);

/** The seven bars of a digit: left, right, bottom, top. And which of them make which digit. */
const LED: Record<string, number[]> = { a: [0.05, 0.27, 0.70, 0.78], b: [0.24, 0.32, 0.42, 0.74], c: [0.24, 0.32, 0.06, 0.38], d: [0.05, 0.27, 0, 0.08], e: [0, 0.08, 0.06, 0.38], f: [0, 0.08, 0.42, 0.74], g: [0.05, 0.27, 0.35, 0.43] };
const LEDS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];

/** What stands before, behind and on top of the ordinary houses: steps and porches, balconies, canopies, the wooden stairs of the alleys, chimneys,
 *  coolers, tanks. All placed by rule, in the measure of `floors` and `frontOf`, so that doors meet steps. */
export function houseTrim(a: Pack['a'], size: number, S: Shape, H: HeightGrid, posts: Posts, steps: number[], doors: number[], pads: number[], laid: Laid, paths: Paths, own = new Uint32Array(a.bstyle.length + 1), /** Where back porches stand, as in `pads`: x, z, angle, from and to along it and beside it. */ feet: number[] = [], /** For what nobody sees from afar. */ close = S.idx, /** And what a phone does without. */ fine = S.idx) {
  const { bp0, pr0, rv0, vxy, vf, pz1, bstyle, bseed, bflag, bfl, bgmed, proof } = a;
  const c = size / 2, tops = (a as unknown as { tops?: Float32Array[] }).tops ?? []; // roofs, or parts of them, that are kept free
  const rings: { r: Float32Array; x0: number; x1: number; z0: number; z1: number }[] = [];
  for (let b = 0; b < bstyle.length; b++) {
    const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], r = new Float32Array((e - s) * 2);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < r.length; i += 2) {
      const x = (r[i] = vxy[s * 2 + i] * 0.01), z = (r[i + 1] = vxy[s * 2 + i + 1] * 0.01);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
    }
    rings.push({ r, x0, x1, z0, z1 });
  }
  /** Which buildings reach into a square of 8 m, so that a question about a point need not ask all of them. */
  const N = Math.ceil(size / 8) + 4, near: (typeof rings)[] = [];
  for (const q of rings) for (let j = Math.max(0, Math.floor((q.z0 + c) / 8) + 2); j <= Math.min(N - 1, Math.floor((q.z1 + c) / 8) + 2); j++) for (let i = Math.max(0, Math.floor((q.x0 + c) / 8) + 2); i <= Math.min(N - 1, Math.floor((q.x1 + c) / 8) + 2); i++) (near[j * N + i] ??= []).push(q);
  const border = borderOf(a, size), outside = (X: number, Z: number) => X < 0 || Z < 0 || X > size || Z > size;
  const taken = (x: number, z: number) => {
    if (outside(x + c, z + c) && border(x + c, z + c) === LIES.HOUSE) return true;
    const i = Math.floor((x + c) / 8) + 2, j = Math.floor((z + c) / 8) + 2, l = i < 0 || j < 0 || i >= N || j >= N ? rings : near[j * N + i];
    if (l) for (const q of l) if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && inRing(q.r, x, z)) return true;
    return false;
  };
  /** Kind of ground at a point in chunk metres. */
  const kind = (X: number, Z: number) => outside(X, Z) && border(X, Z) >= 0 ? (border(X, Z) === LIES.PAVED ? C.SIDEWALK : C.LAWN) : (a.cls as Uint8Array | undefined)?.[Math.min(511, Math.max(0, Math.floor(Z * 2))) * 512 + Math.min(511, Math.max(0, Math.floor(X * 2)))] ?? 0;
  const roadway = (k: number) => k >= 1 && k <= 4;
  /** The walk to a front door, and whether it is of brick: here and there at a house, more often where people care for their gardens. */
  const [wx, wz] = (a as unknown as { at?: number[] }).at ?? [1e9, 1e9], leads = new Leads(S, laid, size, (x, z) => taken(x - c, z - c), paths, wx - c, wz - c);
  const clay = (b: number, x: number, z: number) => (bstyle[b] >= STYLE.FRAME && bstyle[b] <= STYLE.GREYSTONE || bstyle[b] === STYLE.MODERN) && dice(bseed[b], 71) < 0.18 + 0.28 * careAt(wx - c + x, wz - c + z) ? Math.floor(dice(bseed[b], 72) * 3) : -1;
  /** Room that trains and people on platforms need, one cell a metre. Houses beside the L have nothing behind them there. */
  const track = (() => {
    const { t0, txy, di, dxy, dk } = a;
    if (!(t0?.length > 1) && !di?.length) return null;
    const M = new Uint8Array(65536), k = size / 65535, mark = (x: number, z: number, r: number) => { for (let j = Math.max(0, Math.floor(z - r)); j <= Math.min(255, z + r); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(255, x + r); i++) if (Math.hypot(i + 0.5 - x, j + 0.5 - z) < r + 0.5) M[j * 256 + i] = 1; };
    if (t0) for (let l = 0; l + 1 < t0.length; l++) for (let i = t0[l]; i + 1 < t0[l + 1]; i++) { const x = c + txy[i * 2] * 0.01, z = c + txy[i * 2 + 1] * 0.01, dx = (txy[i * 2 + 2] - txy[i * 2]) * 0.01, dz = (txy[i * 2 + 3] - txy[i * 2 + 1]) * 0.01, n = Math.ceil(Math.hypot(dx, dz)) || 1; for (let s = 0; s <= n; s++) mark(x + (dx * s) / n, z + (dz * s) / n, 1.9); }
    if (di) for (let i = 0; i < di.length; i += 3) if (dk[di[i]] === C.PLATFORM) { const [x0, z0, x1, z1, x2, z2] = [0, 1, 2].flatMap((e) => [dxy[di[i + e] * 2] * k, dxy[di[i + e] * 2 + 1] * k]), n = Math.min(60, Math.ceil(Math.max(Math.hypot(x1 - x0, z1 - z0), Math.hypot(x2 - x0, z2 - z0), Math.hypot(x2 - x1, z2 - z1)))) || 1; for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) mark(x0 + ((x1 - x0) * u + (x2 - x0) * v) / n, z0 + ((z1 - z0) * u + (z2 - z0) * v) / n, 1.6); }
    return M;
  })();
  /** Does a tree stand within r of a point? */
  const trunk = (x: number, z: number, r: number) => { const k = size / 65535, X = c + x, Z = c + z; for (let i = 0; i < (a.tx?.length ?? 0); i++) if (Math.abs(a.tx[i] * k - X) < r && Math.hypot(a.tx[i] * k - X, a.ty[i] * k - Z) < r) return true; return false; };
  /** Would something that reaches d out of a wall, w to both sides of X, Z, stand in the way of trains? What lies in the next chunk is not known here:
   *  there house b has to say whether it stands beside rails (bit 32, from build_houses.py). Beside a platform (bit 64) nothing may reach out at all. */
  const busy = (b: number, X: number, Z: number, ux: number, uz: number, nx: number, nz: number, w: number, d: number) => {
    if (bflag[b] & 64) return true;
    for (let s = -1; s <= 1; s += 0.25) for (const q of [0.5, 1]) { const x = X + ux * w * s + nx * d * q, z = Z + uz * w * s + nz * d * q; if (x < 2 || z < 2 || x > size - 2 || z > size - 2 ? bflag[b] & 32 : track?.[Math.floor(z) * 256 + Math.floor(x)]) return true; }
    return false;
  };
  /** Posts along the edge of a canopy, except where it leans on a building. Under those of gas stations stand the pumps. */
  const canopy = (b: number) => {
    const { r } = rings[b], pitch = roofParams(a, bp0[b]), n = r.length / 2, mine: number[] = [], top = (x: number, z: number) => (pitch ? roofY(pitch, x, z) - 0.1 : pz1[bp0[b]] * 0.01 - 0.5);
    const wood = pz1[bp0[b]] * 0.01 - 0.5 - bgmed[b] * 0.01 < 3.2, col = wood ? 0x7b6750 : 0xcdc8bd, w = wood ? 0.16 : 0.26;
    const wall = (x: number, z: number) => rings.some((q, k) => bstyle[k] !== STYLE.CANOPY && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && inRing(q.r, x, z));
    const bare = (a as unknown as { bare?: Float32Array[] }).bare, empty = (X: number, Z: number) => !!bare?.some((q) => inRing(q, X, Z)); // a hand-built place has something else there
    const post = (x: number, z: number, turn: number, anywhere = false) => {
      const X = c + x, Z = c + z; if (X < 0 || Z < 0 || X > size || Z > size || empty(X, Z)) return;
      const cl = kind(X, Z), y = H.at(X, Z), h = top(x, z) - y;
      if (!anywhere && (cl === 1 || cl === 2 || cl === 23) || h < 1.6 || h > 8.6) return; // not in a street or on the tracks; the roofs of the L stand on their stations
      if (mine.some((q, o) => o % 2 === 0 && Math.hypot(q - x, mine[o + 1] - z) < 2)) return;
      mine.push(x, z);
      S.at(X, y, Z, turn).box(0, h / 2 - 0.15, 0, w, h + 0.3, w, col, 0, 'tbk');
      if (!wood) S.box(0, 0.2, 0, w + 0.22, 0.7, w + 0.22, 0xa9a59b, 0, 'b');
      posts.push(X, Z, w * 0.62, y, y + h);
    };
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, ax = r[i * 2], az = r[i * 2 + 1], dx = r[j * 2] - ax, dz = r[j * 2 + 1] - az, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
      if (L < 1.4) continue;
      for (let k = 0, m = Math.max(1, Math.ceil((L - 1) / 7.5)); k <= m; k++) {
        const t = 0.5 + ((L - 1) * k) / m, x = ax + ux * t + uz * 0.5, z = az + uz * t - ux * 0.5;
        if (!inRing(r, x, z) || wall(x, z) || wall(x - uz * 1.1, z + ux * 1.1)) continue;
        post(x, z, Math.atan2(-uz, ux));
      }
    }
    // Along the middle, the way station roofs stand.
    let bi = 0, bl = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, l = Math.hypot(r[j * 2] - r[i * 2], r[j * 2 + 1] - r[i * 2 + 1]); if (l > bl) { bl = l; bi = i; } }
    const j = (bi + 1) % n, ux = (r[j * 2] - r[bi * 2]) / bl, uz = (r[j * 2 + 1] - r[bi * 2 + 1]) / bl; let mx = 0, mz = 0; for (let i = 0; i < n; i++) { mx += r[i * 2] / n; mz += r[i * 2 + 1] / n; }
    const m = Math.max(1, Math.floor(bl / 7));
    if (!mine.length && !wall(mx, mz)) for (let k = 0; k < m; k++) { const t = ((k + 0.5) / m - 0.5) * bl; if (inRing(r, mx + ux * t, mz + uz * t)) post(mx + ux * t, mz + uz * t, Math.atan2(-uz, ux), true); }
    if (a.btrade?.[b] !== 1) return;
    const paint = [0xa83228, 0x2b5b8c, 0x2f7a4a, 0xc8862a][bseed[b] % 4];
    for (let k = 0; k < Math.min(5, m); k++) for (const side of [-1, 1]) { // islands with pumps
      const t = ((k + 0.5) / Math.min(5, m) - 0.5) * bl * 0.8, x = mx + ux * t - uz * side * 1.6 * (m > 1 ? 1 : 0), z = mz + uz * t + ux * side * 1.6 * (m > 1 ? 1 : 0), X = c + x, Z = c + z;
      if (side > 0 && m < 2 || empty(X, Z) || !inRing(r, x, z) || X < 1 || Z < 1 || X > size - 1 || Z > size - 1 || roadway(kind(X, Z)) && kind(X, Z) < 3) continue;
      const y = H.at(X, Z) + 0.12;
      S.at(X, y, Z, Math.atan2(-uz, ux)).box(0, 0.08, 0, 2.6, 0.2, 1, 0xb9b3a6, CONCRETE, 'b');
      S.box(0, 1.05, 0, 0.85, 1.75, 0.5, 0xd8d5cc, 0, 'b'); S.box(0, 1.86, 0, 0.9, 0.26, 0.54, paint, 8, 'b'); S.quad([0.26, 1.05, 0.262], [-0.26, 1.05, 0.262], [-0.26, 1.5, 0.262], [0.26, 1.5, 0.262], 0x24282b, 9); S.quad([-0.26, 1.05, -0.262], [0.26, 1.05, -0.262], [0.26, 1.5, -0.262], [-0.26, 1.5, -0.262], 0x24282b, 9);
      for (const o of [-1.15, 1.15]) S.cyl(o, 0, 0.1, 1.05, 0.08, 0.08, 6, 0xc79a2c);
      posts.push(X, Z, 0.55, y, y + 1.9);
    }
    // The sign with the prices, crosswise at the nearest sidewalk. The numbers are made up.
    let spot: number[] | null = null;
    for (let k = 0; k < 16; k++) for (let d = 3, dx = Math.cos((k * Math.PI) / 8), dz = Math.sin((k * Math.PI) / 8); d < 26; d += 0.5) {
      const x = mx + dx * d, z = mz + dz * d, q = kind(c + x, c + z); if (q === 1 || wall(x, z)) break;
      if (q === 6) { const X = x - dx * 1.5, Z = z - dz * 1.5; if ((!spot || d < spot[0]) && !inRing(r, X - dx * 0.9, Z - dz * 0.9) && !wall(X - dx, Z - dz) && !empty(c + X, c + Z)) spot = [d, c + X, c + Z, dx, dz]; break; }
    }
    if (!spot || spot[1] < 1 || spot[2] < 1 || spot[1] > size - 1 || spot[2] > size - 1) return;
    const [, X, Z, dx, dz] = spot, y = H.at(X, Z) + 0.12;
    S.at(X, y, Z, Math.atan2(-dx, -dz)); S.box(0, 3.72, 0, 0.26, 3.0, 1.9, 0x1b1e21, 0, ''); S.box(0, 4.92, 0, 0.32, 0.72, 1.98, paint, 8, '');
    for (const o of [-0.7, 0.7]) { S.box(0, 1.1, o, 0.15, 2.4, 0.15, 0x3a3d40, 0, 'tb'); posts.push(X + dx * o, Z + dz * o, 0.14, y, y + 5.2); }
    for (const s of [1, -1]) for (let row = 0; row < 2; row++) {
      const v = 2.42 + row * 1.08, bar = (u0: number, u1: number, v0: number, v1: number, h: number) => S.quad([s * 0.14, v + v0, -s * u0], [s * 0.14, v + v0, -s * u1], [s * 0.14, v + v1, -s * u1], [s * 0.14, v + v1, -s * u0], h, 8), lit = row ? 0xe8e4d8 : 0x6fd08a;
      bar(-0.86, -0.42, 0.16, 0.6, row ? 0xd8d3c6 : 0x3f8f58);
      [3 + (bseed[b] % 2), Math.floor(dice(bseed[b], 95 + row) * 10), 9].forEach((n, k) => { const u = -0.3 + k * 0.42; for (const q of LEDS[n]) { const [u0, u1, v0, v1] = LED[q]; bar(u + u0, u + u1, v0, v1, lit); } });
    }
  };
  /** What hangs out of the fronts within reach of a trunk, without being a porch: bays, roofs over doors, canopies, balconies, and the walk to the door. Numbers as in `pads`, without the heights. For the trees (trunks.ts). */
  const over: number[] = ((a as unknown as { over?: number[] }).over = []), hang = (X: number, Z: number, ang: number, d: number, z0: number, z1: number) => { over.push(X, Z, ang, 0, d, z0, z1); };
  /** A railing of thin bars with a rail on top: from one local point to another, both at the foot. */
  const rail = (p: number[], q: number[], h: number, col: number) => {
    S.quad(p, q, [q[0], q[1] + h, q[2]], [p[0], p[1] + h, p[2]], col, BARS, true);
    S.quad([p[0], p[1] + h - 0.03, p[2]], [q[0], q[1] + h - 0.03, q[2]], [q[0], q[1] + h + 0.04, q[2]], [p[0], p[1] + h + 0.04, p[2]], col, 0, true);
  };
  /** A roof that leans on the wall: slanted to three sides, with a gable to the front, or flat with a railing. From z0 to z1 along the wall. */
  const lean = (z0: number, z1: number, d: number, y: number, how: number, tc: number, sh: number, iron: number, lid = 9) => {
    const o = 0.16, a0 = z0 - o, a1 = z1 + o, D = d + o, m = (z0 + z1) / 2, up = Math.max(0.2, Math.min(1, (z1 - z0) * 0.32, lid - y - 0.2));
    S.quad([D, y, a1], [D, y, a0], [D, y + 0.2, a0], [D, y + 0.2, a1], tc); S.quad([0, y, a1], [D, y, a1], [D, y + 0.2, a1], [0, y + 0.2, a1], tc); S.quad([D, y, a0], [0, y, a0], [0, y + 0.2, a0], [D, y + 0.2, a0], tc); S.quad([0, y, a0], [D, y, a0], [D, y, a1], [0, y, a1], tc);
    if (how === 0) { S.quad([D, y + 0.2, a1], [D, y + 0.2, a0], [0, y + 0.2 + up, a0 + up], [0, y + 0.2 + up, a1 - up], sh, SHINGLE); S.quad([0, y + 0.2, a1], [D, y + 0.2, a1], [0, y + 0.2 + up, a1 - up], [0, y + 0.2 + up, a1 - up], sh, SHINGLE); S.quad([D, y + 0.2, a0], [0, y + 0.2, a0], [0, y + 0.2 + up, a0 + up], [0, y + 0.2 + up, a0 + up], sh, SHINGLE); }
    else if (how === 1) { const A = [0, y + 0.2 + up, m], B = [D + 0.08, y + 0.2 + up, m]; S.quad([0, y + 0.2, a1], [D + 0.08, y + 0.2, a1], B, A, sh, SHINGLE); S.quad([D + 0.08, y + 0.2, a0], [0, y + 0.2, a0], A, B, sh, SHINGLE); S.quad([D, y + 0.2, a1], [D, y + 0.2, a0], [D, y + 0.18 + up, m], [D, y + 0.18 + up, m], tc, BOARDS); }
    else { S.quad([0, y + 0.2, a1], [D, y + 0.2, a1], [D, y + 0.2, a0], [0, y + 0.2, a0], 0x77736c); rail([D - 0.1, y + 0.2, a1 - 0.1], [D - 0.1, y + 0.2, a0 + 0.1], 0.8, iron); for (const z of [a0 + 0.1, a1 - 0.1]) rail([0, y + 0.2, z], [D - 0.1, y + 0.2, z], 0.8, iron); }
  };
  for (let b = 0; b < bstyle.length; b++) {
    own[b] = S.v;
    if (bflag[b] & 4) continue;
    if (bstyle[b] === STYLE.CANOPY) { canopy(b); continue; }
    if (a.pz0[bp0[b]] > bgmed[b] + 200) continue; // a walkway over a street
    const st = bstyle[b], sd = bseed[b], g = bgmed[b] * 0.01, q = bp0[b], K = lookOf(a, b), b0 = K.b0, top = pz1[q] * 0.01, shop = K.open, pitched = proof[q] >= 0, r = pr0[q], s = rv0[r], e = rv0[r + 1], roof = pitched ? roofParams(a, q) : undefined;
    // The same heights as in facades.ts, or porches and steps would miss the floors.
    const H0 = (roof ? eaveOf(a, q, roof) : top + (PARAPET[st] ?? 0)) - g, { n: lv, h: fh } = floors(K, shop, bfl[b], H0, !roof), z0 = (k: number) => (shop ? (k ? SHOP_H + (k - 1) * fh : 0.1) : b0 + k * fh);
    const iron = [0x1d1f20, 0x1d1f20, 0x24332b, 0x2b2422][K.row % 4], tc = TRIMS[K.trim], face = hex(paintOf(a, b).front), masonry = st >= STYLE.BRICK && st <= STYLE.STORE || st === STYLE.MODERN;
    let porch = backs(b, K, z0, lv, fh, H0, pitched) ? 1 : 0, escape = 0; const stilts = stands(a, b);
    for (let i = s; i < e; i++) {
      const j = i + 1 < e ? i + 1 : s, ax = vxy[i * 2] * 0.01, az = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - ax, dz = vxy[j * 2 + 1] * 0.01 - az, L = Math.hypot(dx, dz);
      const k3 = vf[i] & 3, plain = !!(vf[i] & PLAIN);
      if (L < 2.2 && !(L >= 1.2 && (vf[i] & 7) === 6) || !k3) continue; // a short wall beside a bay has the front door now and then
      const ux = dx / L, uz = dz / L, nx = -uz, nz = ux; // outward
      const ang = Math.atan2(-nz, nx), on = k3 === 2 && goesOn(a, b, q, ax, az, ax + dx, az + dz), KF = k3 === 2 ? frontLook(a, b, q, K, plain || tight(vf[i]), pitched, on) : K;
      if (k3 === 2 && !plain && !shop) for (const q of frontOf(KF, L, lv, shop, !!(vf[i] & 4)).bays) hang(c + ax + ux * q.u, c + az + uz * q.u, ang, q.d, -q.w / 2, q.w / 2);
      if (k3 === 2 && vf[i] & 4 && !shop && st !== STYLE.GARAGE && st !== STYLE.DECK) for (const u of frontOf(KF, L, lv, shop, true).doors) {
        const X = c + ax + ux * u, Z = c + az + uz * u;
        if (outside(X, Z) && border(X + nx * 0.1, Z + nz * 0.1) < 0) continue; // nobody knows the ground there
        if (K.drive && !plain) { const v = driveOf(L, u), GX = c + ax + ux * v.u, GZ = c + az + uz * v.u; if (v.w) { hang(GX, GZ, ang, leads.lay(GX, GZ, nx, nz, 0.02, v.w / 2 + 0.1, -1), -v.w / 2, v.w / 2); for (const o of [-0.8, 0.8]) doors.push(GX + ux * o, GZ + uz * o, ang, 0.95); } } // the drive: nothing grows or stands on it
        const high = b0 > 0.4 && !K.inside && !K.beside && !(vf[i] & COURT), wood = st === STYLE.FRAME && K.row % 5 < 3, col = st === STYLE.FRAME ? [0x8b7a66, 0x9a9284, 0x6d6f6c][K.row % 3] : K.row % 3 ? 0xa39c8d : 0x8f8a80, cheek = !wood && masonry && K.row % 4 < 2 ? face : col, skin = wood ? BOARDS : cheek === face && st !== STYLE.GREYSTONE ? BRICK : CONCRETE, twin = twoDoors(KF, L, lv, u), w = stepsOf(twin, L, u), wp = twin ? 1.66 : 1.4;
        /** So far from the middle of the door toward the beginning (1) or the end (-1) of the wall a porch or roof may reach, its overhang included: not over the corner of the house, and not into a bay that begins at the ground. */
        const reach = (o: number, most: number, least = w) => Math.max(least, Math.min(most, ...[o > 0 ? u : L - u, ...frontOf(KF, L, lv, shop, true).bays.filter((q) => q.kind !== 5 && !K.oriel && (q.u < u) === o > 0).map((q) => Math.abs(q.u - u) - q.w / 2)].map((v) => v - 0.17)));
        // How far out it is to the sidewalk, or to the roadway if there is none.
        let far = 0; for (let d = 0.5; d < 30 && !far; d += 0.25) { const x = X + nx * d, z = Z + nz * d, k = kind(x, z); if ([-0.6, 0, 0.6].some((o) => taken(x - c + ux * o, z - c + uz * o))) break; if (k >= 1 && k <= 6 || k === 9 || k === 25 || k === 7) far = d; }
        /** Is a point d out of the wall and z beside the door on the sidewalk, in the roadway or in another house? */
        const hits = (d: number, z: number) => { const x = X + nx * d - ux * z, q = Z + nz * d - uz * z, k = kind(x, q); return k >= 1 && k <= 6 || taken(x - c, q - c); };
        let room = 0; while (room < 7 && ![-w, 0.15 - w, -0.4, 0, 0.4, w - 0.15, w].some((z) => hits(room + 0.1, z))) room += 0.1; // for the steps, over their whole width
        let broad = 2 * w, why = 'fits'; // for `tally`
        let how: number = plain || !high && (K.porch === PORCH.PIERS || K.porch === PORCH.WIDE || K.porch === PORCH.STACK || K.porch === PORCH.CLOSED) || K.porch === PORCH.STACK && busy(b, X, Z, ux, uz, nx, nz, wp + 0.1, 2) ? PORCH.NONE : K.porch, y = g + 0.12, h0 = b0, end = 0;
        if (how === PORCH.AWNING && b0 + 3.7 > H0 && !pageOf(a, b)) how = PORCH.HOOD; // its dome would stand over the edge of a low roof
        if (high) {
          // The porch only where its floor and the steps before it end before the sidewalk. Steps get steeper and the landing shorter where there is little room, as in `flight`.
          // A porch on posts or piers takes what is free beside the bay, up to the corner of the house, and without a bay a good half of the front. Where there is little room before the house it is less deep.
          const pg = !!pageOf(a, b), told = pageOf(a, b)?.porch !== undefined, snug = K.era >= 1990 && !KF.bay && !told, /* new houses without a bay have a roof just over the door and its steps */ tries = how === PORCH.PIERS || how === PORCH.CLOSED ? [1.75, 1.5, 1.25] : how === PORCH.WIDE ? [1.9, 1.55, 1.25] : how === PORCH.STACK ? [1.7] : how === PORCH.POSTS && !snug && (pg ? told : dice(K.row, 66) < 0.6) ? [1.6, 1.3] : [];
          // Where the front goes on beside this wall, in a bay that the survey has in the outline: how far along it, and is there one toward its beginning (1) or its end (-1)?
          let lo = 0, hi = L; for (let k = s; k < e; k++) { const m = k + 1 < e ? k + 1 : s, qx = (vxy[m * 2] - vxy[k * 2]) * 0.01, qz = (vxy[m * 2 + 1] - vxy[k * 2 + 1]) * 0.01, l = Math.hypot(qx, qz); if ((vf[k] & 3) !== 2 || l < 0.2 || (qx * ux + qz * uz) / l < 0.3) continue; for (const w of [k, m]) { const t = (vxy[w * 2] * 0.01 - ax) * ux + (vxy[w * 2 + 1] * 0.01 - az) * uz, d = (vxy[w * 2] * 0.01 - ax) * nx + (vxy[w * 2 + 1] * 0.01 - az) * nz; if (d > -0.4 && d < 1.5) { lo = Math.min(lo, t); hi = Math.max(hi, t); } } }
          const next_ = (o: number) => (o > 0 ? lo < -0.3 : hi > L + 0.3), bayed = KF.bay > 0 || next_(1) || next_(-1), free = (o: number) => Math.max(0.95, Math.min((o > 0 ? u : L - u) + (next_(o) ? 0.75 : -0.12), ...frontOf(KF, L, lv, shop, true).bays.filter((q) => q.kind !== 5 && !K.oriel && (q.u < u) === o > 0).map((q) => Math.abs(q.u - u) - q.w / 2 + (q.kind === 1 ? 0.75 : 0.2)))); // a step in front of the bay, as porches here have it
          const most = Math.max(2.8, L * 0.58), one = u < L / 2 ? 1 : -1, near = bayed ? free(one) : Math.min(free(one), most - 1), other = bayed ? free(-one) : Math.min(free(-one), Math.max(wp, most - near)); let ends = how === PORCH.WIDE || how === PORCH.CLOSED && !bayed ? [u - hi + 0.12, u - lo - 0.12] : /* along the whole front, around its bays */ how === PORCH.STACK ? [-reach(-1, wp), reach(1, wp)] : one > 0 ? [-other, near] : [-near, other];
          let deep = 0, slim = false;
          const plan = (h: number) => { if (deep) for (const [t, rise] of [[STOOP.tread, 0.19], [0.25, 0.2], [0.23, 0.215]]) { const n = Math.max(2, Math.ceil(h / rise - 0.15)); if (deep + (n - 1) * t <= room) return { D: deep, T: t, n }; } return flight(h, room); };
          if (tries.length) search: for (const E of how === PORCH.STACK ? [ends] : [ends, [Math.max(ends[0], u - L + 0.12), Math.min(ends[1], u - 0.12)], [-reach(-1, wp), reach(1, wp)]]) for (const d of tries) { // as wide as it may be, else only before its own wall, else only as wide as the steps and a little more
            if (how === PORCH.POSTS && E[1] - E[0] < 2.5) break; deep = d; if (plan(b0).D >= d && !E.some((z) => hits(d, z) || hits(d / 2, z))) { ends = E; break search; } deep = 0;
          }
          if (how === PORCH.POSTS) slim = deep > 0; else if (tries.length && !deep) how = st === STYLE.FRAME || pg && how !== PORCH.STACK ? PORCH.POSTS : PORCH.NONE;
          if (how !== K.porch) why = tries.length && (room < 3.4) ? `no room before it, ${room < 1 ? 'under 1' : room < 2 ? '1 to 2' : room < 3 ? '2 to 3' : 'over 3'} m` : 'a sidewalk or a house at its side'; if (deep) broad = ends[1] - ends[0];
          const wide = slim || how === PORCH.PIERS || how === PORCH.CLOSED || how === PORCH.WIDE || how === PORCH.STACK, way = (h: number) => (wide ? plan(h) : flight(h, room));
          let { D, T, n } = way(b0);
          if (n < 2) continue; // no room for steps: the house stands right at the roadway, or before another one
          // Down to the ground where the steps end: on a slope that is not where the house stands.
          for (let k = 0; k < 2; k++) { const d = D + n * T, fx = X + nx * d, fz = Z + nz * d; if (outside(fx, fz) && border(fx, fz) < 0) break; y = Math.min(g + b0 - 0.3, H.at(fx, fz) + 0.12); const q = way(g + b0 - y); if (wide && q.D < D || q.n < 2) break; ({ D, T, n } = q); }
          h0 = g + b0 - y; end = D + (n - 1) * T;
          S.at(X, y, Z, ang);
          for (let k = 1; k <= n; k++) { const x = D + (k - 1) * T, h = h0 * (1 - k / n), hp = h0 * (1 - (k - 1) / n); S.quad([x, h - 0.02, w], [x, h - 0.02, -w], [x, hp, -w], [x, hp, w], col); if (k < n) S.quad([x, h, w], [x + T, h, w], [x + T, h, -w], [x, h, -w], col); }
          // A porch on brick piers is of brick below, too, with a closed parapet from the piers to the steps: seven of seven on photos have it, and of the wooden ones one in eight.
          const pier = how === PORCH.PIERS, pc = !pier ? cheek : st === STYLE.GREYSTONE ? tc : face, ps = !pier ? skin : st === STYLE.GREYSTONE ? 21 : BRICK;
          // Beside the steps: walls of stone or brick with a block at the foot, as the years before 1935 have them now and then, or else a railing.
          const stone = !wood && masonry && h0 > 0.7 && dice(K.row, 50) < (pier ? 0.7 : st === STYLE.GREYSTONE ? 0.5 : K.era < 1903 ? 0.2 : K.era < 1935 ? 0.3 : 0), low = h0 / n;
          for (const o of [1, -1]) {
            const z = o * w, Q = [[D, -0.3, z], [end, -0.3, z], [end, low, z], [D, h0, z]]; if (o < 0) Q.reverse(); S.quad(Q[0], Q[1], Q[2], Q[3], pc, ps);
            if (stone) {
              const i = o * (w - 0.24), up = 0.3, e = end - 0.3, he = low + (h0 - low) * (0.3 / Math.max(0.3, end - D)), cap = st === STYLE.GREYSTONE ? col : tc, A = o > 0 ? [z, i] : [i, z];
              if (e > D) { S.quad([D, h0 + up, A[0]], [e, he + up, A[0]], [e, he + up, A[1]], [D, h0 + up, A[1]], cap); for (const [q, f] of [[z, o], [i, -o]]) { const R = [[D, h0 - 0.02, q], [e, he - 0.02, q], [e, he + up, q], [D, h0 + up, q]]; if (f < 0) R.reverse(); S.quad(R[0], R[1], R[2], R[3], pc, ps); } }
              S.box(end - 0.13, (low + 0.62) / 2 - 0.15, o * (w - 0.15), 0.36, low + 0.92, 0.34, pc, ps, 'tb'); S.box(end - 0.13, low + 0.66, o * (w - 0.15), 0.44, 0.1, 0.42, cap, 0, 'b');
            } else if (h0 > 0.5) rail([D, h0, o * (w - 0.05)], [end, low, o * (w - 0.05)], 0.9, wood ? col : iron);
          }
          steps.push(X, Z, ang, y, h0, n, D, T, w * 2, 0);
          // The floor before the door, as wide as the porch over it.
          const [zl, zr] = wide ? ends : [-w, w], floor = (yy: number, t: number, m: number) => { S.quad([0, yy, zr], [D, yy, zr], [D, yy, zl], [0, yy, zl], col, m); S.quad([D, yy - t, zr], [D, yy - t, zl], [D, yy, zl], [D, yy, zr], col); };
          floor(h0, 0.14, how ? BOARDS : wood ? 0 : CONCRETE);
          const skirt = how === PORCH.WIDE ? 0x3b362f : pc, sk = how === PORCH.WIDE ? LOUVER : ps;
          S.quad([0, -0.3, zr], [D, -0.3, zr], [D, h0, zr], [0, h0, zr], skirt, sk); S.quad([D, -0.3, zl], [0, -0.3, zl], [0, h0, zl], [D, h0, zl], skirt, sk);
          if (!wide && D > 0.8 && (K.cellar === CELLAR.FLAT ? h0 > 1.3 : !K.cellar && h0 > 1.55 && masonry && K.era < 1935 && dice(K.row, 51) < 0.6)) { // the door of the flat below, under the landing: where the record has one, by lot where it says nothing
            const o = u > L / 2 ? 1 : -1, z = o * (w + 0.015), m = D / 2, pane = (e: number, y0: number, y1: number, d: number, h: number) => { const Q = [[m - e, y0, z + o * d], [m + e, y0, z + o * d], [m + e, y1, z + o * d], [m - e, y1, z + o * d]]; if (o < 0) Q.reverse(); S.quad(Q[0], Q[1], Q[2], Q[3], h); };
            pane(0.4, -0.1, h0 - 0.2, 0, 0x181716); pane(0.31, -0.1, h0 - 0.3, 0.01, [0x3b2a20, 0x23282b, 0x4a1f1c, 0x2b3a33][K.row % 4]);
          }
          if (D > 1) { if (zr > w) S.quad([D, -0.3, zr], [D, -0.3, w], [D, h0 - 0.14, w], [D, h0 - 0.14, zr], skirt, sk); if (zl < -w) S.quad([D, -0.3, -w], [D, -0.3, zl], [D, h0 - 0.14, zl], [D, h0 - 0.14, -w], skirt, sk); pads.push(X, Z, ang, 0, D - (how ? 0 : 0), zl, zr, y - 0.4, y + h0 - 0.02); }
          const side = (z: number) => rail([0.05, h0, z], [D - 0.05, h0, z], 0.9, wood || slim || how === PORCH.WIDE ? tc : iron), yb = h0 + 2.5, sill = lv > 1 ? h0 + fh + 0.7 : 99; // a roof ends under the windows of the next floor
          if (pier) {
            /** A stretch of parapet with its cap, along the front or, `out`, along a side. */
            const wall = (x0: number, x1: number, z0: number, z1: number, out: boolean) => { S.box((x0 + x1) / 2, h0 + 0.38, (z0 + z1) / 2, x1 - x0, 0.8, z1 - z0, pc, ps, out ? 'tbfk' : 'tblr'); S.box((x0 + x1) / 2, h0 + 0.82, (z0 + z1) / 2, x1 - x0 + (out ? 0 : 0.08), 0.08, z1 - z0 + (out ? 0.08 : 0), tc, 0, out ? 'bfk' : 'blr'); };
            for (const [z, o] of [[zr - 0.21, 1], [zl + 0.21, -1]]) {
              S.box(D - 0.195, (yb - 0.3) / 2, z + o * 0.015, 0.42, yb + 0.3, 0.42, pc, ps, 'tb'); /* a little before the walls of the porch */ S.box(D - 0.21, h0 + 0.98, z, 0.52, 0.13, 0.52, tc, 0); posts.push(X + nx * (D - 0.21) - ux * z, Z + nz * (D - 0.21) - uz * z, 0.26, y, y + yb);
              wall(0, D - 0.4, z + o * 0.1 - 0.1, z + o * 0.1 + 0.1, true);
              const from = w + 0.3, to = o * z - 0.21; if (to - from < 0.2) continue;
              wall(D - 0.24, D - 0.04, o > 0 ? from : -to, o > 0 ? to : -from, false); S.box(D - 0.17, h0 + 0.4, o * (w + 0.15), 0.34, 0.9, 0.34, pc, ps, 'tb'); S.box(D - 0.17, h0 + 0.89, o * (w + 0.15), 0.42, 0.08, 0.42, tc, 0, 'b'); // a low pier beside the steps
            }
            lean(zl, zr, D, yb, K.terrace ? 2 : K.peak ? 1 : pageOf(a, b) ? 0 : fh > 3.3 ? [0, 0, 1, 2, 2][K.row % 5] : 2, tc, ROOFS[K.row % 5], iron, sill);
          } else if (how === PORCH.CLOSED) { // panels up to the waist, windows over them on three sides, and in the middle the way in, which stands open
            const wc = K.upper ?? (st === STYLE.FRAME ? face : tc), code = st === STYLE.FRAME || K.upper !== undefined ? BOARDS : 0, y1 = yb, sash = (put: (t: number, y: number) => number[], t0: number, t1: number) => { // a stretch of wall from t0 to t1, seen from outside
              const n = Math.max(1, Math.round((t1 - t0) / 0.85)), q = (a0: number, a1: number, b0: number, b1: number, h: number, m = 0) => S.quad(put(a0, b0), put(a1, b0), put(a1, b1), put(a0, b1), h, m, true);
              q(t0, t1, h0 - 0.02, h0 + 0.85, wc, code); q(t0, t1, y1 - 0.25, y1, wc, code); for (let k = 0; k < n; k++) { const s0 = t0 + ((t1 - t0) * k) / n, s1 = t0 + ((t1 - t0) * (k + 1)) / n; q(s0, s0 + 0.07, h0 + 0.85, y1 - 0.25, tc); q(s1 - 0.07, s1, h0 + 0.85, y1 - 0.25, tc); q(s0 + 0.07, s1 - 0.07, h0 + 0.85, y1 - 0.25, 0x1a2024, dice(K.seed, 65) < 0.5 ? 13 : 9); q(s0 + 0.07, s1 - 0.07, h0 + 1.55, h0 + 1.61, tc); }
            };
            const X0 = D - 0.03, gap = 0.55; if (zr > gap + 0.3) sash((t, v) => [X0, v, -t], -zr, -gap); if (-zl > gap + 0.3) sash((t, v) => [X0, v, -t], gap, -zl); sash((t, v) => [t, v, zr - 0.03], 0.02, X0); sash((t, v) => [X0 + 0.02 - t, v, zl + 0.03], 0.02, X0);
            S.quad([X0, yb - 0.4, gap], [X0, yb - 0.4, -gap], [X0, yb, -gap], [X0, yb, gap], wc, code, true);
            for (const z of [zr - 0.1, (zr + gap) / 2, -(gap - zl) / 2, zl + 0.1]) posts.push(X + nx * X0 - ux * z, Z + nz * X0 - uz * z, 0.2, y, y + yb);
            lean(zl, zr, D, yb, K.peak ? 1 : 0, tc, ROOFS[K.row % 5], iron, sill);
          } else if (how === PORCH.WIDE || slim) {
            const at = [zl + 0.1, zr - 0.1]; if (-1.05 - zl > 0.9) at.push(-1.05); if (zr - 1.05 > 0.9) at.push(1.05);
            at.sort((m, n) => m - n);
            for (const z of at) { S.box(D - 0.1, h0 + 1.25, z, 0.14, 2.5, 0.14, tc, 0, 'tb'); posts.push(X + nx * (D - 0.1) - ux * z, Z + nz * (D - 0.1) - uz * z, 0.12, y, y + yb); }
            for (let k = 0; k + 1 < at.length; k++) if (at[k] > -0.9 && at[k + 1] > 1 || at[k + 1] < -0.9 || at[k] > 0.9) rail([D - 0.1, h0, at[k + 1]], [D - 0.1, h0, at[k]], 0.85, tc);
            side(zl + 0.06); side(zr - 0.06);
            const gabled = slim && zr - zl < 4.6 && (K.peak || !pg && K.row % 2 > 0); lean(zl, zr, D, yb, K.terrace ? 2 : gabled ? 1 : 0, tc, ROOFS[K.row % 5], iron, sill);
            if (K.peak && !gabled && !K.terrace) { const p = 0.95, y0 = yb + 0.18, A = [D + 0.2, y0, p], B = [D + 0.2, y0, -p], T = [D + 0.2, y0 + 0.62, 0], R = [0.25, y0 + 0.62, 0]; S.quad(A, B, T, T, tc, BOARDS); S.quad([0.25, y0, p], A, T, R, ROOFS[K.row % 5], SHINGLE); S.quad(B, [0.25, y0, -p], R, T, ROOFS[K.row % 5], SHINGLE); } // a small gable over the steps
          } else if (how === PORCH.STACK) {
            const m = Math.min(lv, 4), hi = g - y + z0(m - 1) + 2.5;
            for (const z of [zr - 0.09, zl + 0.09]) { S.box(D - 0.09, hi / 2 - 0.15, z, 0.17, hi + 0.3, 0.17, tc, 0, 'tb'); posts.push(X + nx * (D - 0.09) - ux * z, Z + nz * (D - 0.09) - uz * z, 0.14, y, y + 2.6 + h0); side(z + (z > 0 ? 0.04 : -0.04)); }
            for (let k = 1; k < m; k++) { const yy = g - y + z0(k); floor(yy, 0.2, BOARDS); S.quad([0, yy - 0.2, zl], [D, yy - 0.2, zl], [D, yy - 0.2, zr], [0, yy - 0.2, zr], col); rail([D - 0.04, yy, zr - 0.04], [D - 0.04, yy, zl + 0.04], 0.95, wood ? tc : iron); for (const z of [zr - 0.04, zl + 0.04]) rail([0.02, yy, z], [D, yy, z], 0.95, wood ? tc : iron); }
            lean(zl, zr, D, hi, K.row % 2, tc, ROOFS[K.row % 5], iron);
          } else if (stone && !how) for (const o of [1, -1]) S.box(D / 2, h0 + 0.14, o * (w - 0.12), D, 0.32, 0.24, cheek, skin, 'bk');
          else if (h0 > 0.5) for (const o of [1, -1]) if (o * (K.row % 2 ? 1 : -1) > 0 || h0 > 1.1) side(o * (w - 0.05));
          if (how === PORCH.POSTS && !slim) { for (const o of [1, -1]) S.box(D - 0.08, h0 + 1.36, o * (w - 0.08), 0.13, 2.72, 0.13, tc, 0, 'tb'); lean(-w, w, D, h0 + 2.72, K.terrace ? 2 : K.peak ? 1 : h0 + 3.9 < b0 + fh + 0.7 ? K.row % 2 : 0, tc, ROOFS[K.row % 5], iron, sill); }
        }
        tally.to?.push({ what: 'porch', x: X, z: Z, want: K.porch, got: how, broad, L, page: !!pageOf(a, b), why: high ? why : K.inside ? 'its steps are inside' : K.beside ? 'its steps go along the wall' : plain ? 'made by hand' : 'the floor is low' });
        if (K.beside) { // along the wall: a landing before the door, and the steps down from it. Only the side to the street and the end are open
          const o = K.beside, W = BESIDE.width, l = twin ? 2.2 : BESIDE.landing, T = BESIDE.tread, on: [number, number] = [ux * o, uz * o], ox = X + nx * W / 2 - on[0] * l / 2, oz = Z + nz * W / 2 - on[1] * l / 2, way = Math.atan2(-on[1], on[0]); let n = BESIDE.n(b0);
          { const d = l + n * T; y = Math.min(g + b0 - 0.3, H.at(Math.max(0, Math.min(size, ox + on[0] * d)), Math.max(0, Math.min(size, oz + on[1] * d))) + 0.12); h0 = g + b0 - y; }
          end = l + (n - 1) * T; const v = (o * W) / 2, face_ = (x0: number, a0: number, x1: number, a1: number) => { const Q = [[x0, -0.3, v], [x1, -0.3, v], [x1, a1, v], [x0, a0, v]]; if (o < 0) Q.reverse(); S.quad(Q[0], Q[1], Q[2], Q[3], cheek, skin); };
          S.at(ox, y, oz, way);
          for (let k = 1; k <= n; k++) { const x = l + (k - 1) * T, h = h0 * (1 - k / n), hp = h0 * (1 - (k - 1) / n); S.quad([x, h - 0.02, W / 2], [x, h - 0.02, -W / 2], [x, hp, -W / 2], [x, hp, W / 2], col); if (k < n) S.quad([x, h, W / 2], [x + T, h, W / 2], [x + T, h, -W / 2], [x, h, -W / 2], col); }
          S.quad([0, h0, W / 2], [l, h0, W / 2], [l, h0, -W / 2], [0, h0, -W / 2], col, wood ? BOARDS : CONCRETE); S.quad([0, -0.3, -W / 2], [0, -0.3, W / 2], [0, h0, W / 2], [0, h0, -W / 2], cheek, skin);
          face_(0, h0, l, h0); face_(l, h0, end, h0 / n);
          const ic = wood ? col : iron, r = v - o * 0.05; rail([0.05, h0, r], [l, h0, r], 0.9, ic); rail([l, h0, r], [end, h0 / n, r], 0.9, ic); rail([0.05, h0, -W / 2], [0.05, h0, W / 2], 0.9, ic);
          steps.push(ox, oz, way, y, h0, n, l, T, W, o); pads.push(X, Z, ang, 0, W, Math.min(o * l / 2, o * (l / 2 - end)), Math.max(o * l / 2, o * (l / 2 - end)), y - 0.5, y - 0.2); // the ground under it, for the gardens
          for (const [d0, d1, e0, e1] of [[0, W, o * (l / 2 - 0.06), o * l / 2], [W - 0.06, W, -o * l / 2, o * l / 2]]) pads.push(X, Z, ang, d0, d1, Math.min(e0, e1), Math.max(e0, e1), y + h0 - 0.1, y + h0 + 0.92); // the railing of the landing holds whoever comes up
        }
        if (!high && !K.beside) { S.at(X, y, Z, ang); if ((far > 0.9 || !far) && !hits(0.65, -0.9) && !hits(0.65, 0.9)) S.box(0.3, 0.06, 0, 0.6, 0.18, 2.1, 0xa39c8d, CONCRETE, 'kb'); }
        doors.push(X, Z, ang, high ? end + 0.75 : K.beside ? 0 : 0.95); // 0: nobody walks straight out. 0.95 at the level of the ground, where shops have 0.9: nobody looks into a home as into a shop window
        // Over the door: its top, seen from the height the rest is counted from.
        const big = grand(st, L, K.type), yt = h0 + (big ? 3.15 : 2.86), ww = big ? 1.45 : twin ? 1.35 : 0.95, r0 = -reach(-1, ww, 0.8), r1 = reach(1, ww, 0.8);
        if (how === PORCH.HOOD || how === PORCH.AWNING || how === PORCH.SLAB) hang(X, Z, ang, how === PORCH.SLAB ? 1.6 : 1.15, r0, r1);
        if (how === PORCH.HOOD && fh > 2.6) { S.at(X, y, Z, ang); for (const z of [r1 - 0.08, r0 + 0.08]) S.quad([0.02, yt - 0.75, z], [0.85, yt, z], [0.02, yt, z], [0.02, yt, z], tc, 0, true); lean(r0, r1, 0.95, yt, K.peak ? 1 : yt + 1.1 < b0 + fh + 0.7 ? K.row % 2 : 0, tc, ROOFS[K.row % 5], iron); }
        else if (how === PORCH.AWNING) { // a dome of cloth on a frame, the kind with the house number on it
          const cl = K.cloth ?? AWNING[Math.floor(dice(K.row, 45) * 7)], A = [0, 1, 2, 3].map((k) => [Math.sin((k * Math.PI) / 6) * 1.15, yt + 0.62 * Math.cos((k * Math.PI) / 6)]);
          for (let k = 0; k < 3; k++) { S.quad([A[k + 1][0], A[k + 1][1], r1], [A[k + 1][0], A[k + 1][1], r0], [A[k][0], A[k][1], r0], [A[k][0], A[k][1], r1], cl, CLOTH); for (const z of [r1, r0]) S.quad([0, yt, z], [A[k + 1][0], A[k + 1][1], z], [A[k][0], A[k][1], z], [A[k][0], A[k][1], z], cl, CLOTH, true); }
          S.quad([1.15, yt - 0.22, r1], [1.15, yt - 0.22, r0], [1.15, yt, r0], [1.15, yt, r1], cl, CLOTH, true); for (const z of [r1, r0]) S.quad([0, yt - 0.22, z], [1.15, yt - 0.22, z], [1.15, yt, z], [0, yt, z], cl, CLOTH, true);
        } else if (how === PORCH.SLAB) { const m = Math.min(ww + 0.25, reach(1, 9, 0.7) + 0.1, reach(-1, 9, 0.7) + 0.1); S.at(X, y, Z, ang).box(0.8, yt + 0.12, 0, 1.6, 0.16, m * 2, st === STYLE.TOWER_OLD ? 0x2f4a3f : 0x3a3c3e, 0, 'k'); for (const o of [1, -1]) S.quad([1.4, yt + 0.2, o * (m - 0.25)], [1.4, yt + 0.25, o * (m - 0.25)], [0, yt + 1.15, o * (m - 0.25)], [0, yt + 1.1, o * (m - 0.25)], 0x2b2d2e, 0, true); }
        else if (how === PORCH.CANOPY) { // a vault of cloth from the door to the curb
          let len = 6.5; for (let d = 1; d < 6.5; d += 0.25) if (roadway(kind(X + nx * d, Z + nz * d))) { len = d - 0.6; break; }
          // Its posts do not stand in the middle of the sidewalk: they go over to the strip at the curb, or where that is too far, or too narrow, stay on this side.
          const paved = (d: number) => [1.28, -1.28].some((o) => kind(X + nx * d - ux * o, Z + nz * d - uz * o) === 6), free = (d: number) => [1.28, -1.28].every((o) => !roadway(kind(X + nx * d - ux * o, Z + nz * d - uz * o)));
          if (paved(len - 0.12)) { let a = len, e = len; while (a > 0 && paved(a - 0.12)) a -= 0.1; while (e < 11 && paved(e - 0.12)) e += 0.1; if (e < 9.5 && free(e + 0.6)) len = e + 0.2; else if (a > 2 && free(len + 1.4)) len = a - 0.1; }
          if (len > 2) {
            hang(X, Z, ang, len, -1.4, 1.4);
            const cl = AWNING[Math.floor(dice(K.row, 45) * 5)], m = Math.min(1.35, reach(1, 9, 0.85) + 0.1, reach(-1, 9, 0.85) + 0.1), A = [0, 1, 2, 3, 4, 5].map((k) => [Math.cos((k * Math.PI) / 5) * m, yt - 0.25 + 0.7 * Math.sin((k * Math.PI) / 5)]);
            S.at(X, y, Z, ang);
            for (let k = 0; k < 5; k++) { S.quad([0, A[k][1], A[k][0]], [len, A[k][1], A[k][0]], [len, A[k + 1][1], A[k + 1][0]], [0, A[k + 1][1], A[k + 1][0]], cl, CLOTH, true); if (k && k < 4) S.quad([len, yt - 0.25, m], [len, A[k + 1][1], A[k + 1][0]], [len, A[k][1], A[k][0]], [len, A[k][1], A[k][0]], cl, CLOTH, true); }
            S.quad([len, yt - 0.25, m], [len, yt - 0.25, -m], [len, A[4][1], A[4][0]], [len, A[1][1], A[1][0]], cl, CLOTH, true);
            for (const o of [1, -1]) { S.quad([0, yt - 0.5, o * m], [len, yt - 0.5, o * m], [len, yt - 0.25, o * m], [0, yt - 0.25, o * m], cl, CLOTH, true); S.cyl(len - 0.12, o * (m - 0.07), -0.1, yt - 0.3, 0.045, 0.045, 5, 0xb4903e, 0, false); }
          }
        }
        if (vf[i] & COURT) { noteDoor(courtOf(a, b, X - c + nx * 0.6, Z - c + nz * 0.6), X - c, Z - c, nx, nz); S.at(X, y, Z, ang); if (!how && b0 > 0.4) surround(S, K.row, b0 + 2.86, tc, 21); continue; } // walks and garden: court.ts
        if (st === STYLE.COURTYARD && !plain && !how && !K.beside && K.era > 1902 && K.era < 1946 && L > 6) { S.at(X, y, Z, ang); surround(S, K.row, h0 + 2.86, tc, 21); }
        // The walk from the steps to the sidewalk, or to the curb where there is none.
        if (K.beside) { const q = K.beside * (end - (twin ? 1.1 : BESIDE.landing / 2) + 0.55); hang(X + ux * q, Z + uz * q, ang, leads.lay(X + ux * q, Z + uz * q, nx, nz, 0.1, 0.5), -0.5, 0.5); continue; }
        { const h = big ? 1.1 : 0.68; hang(X, Z, ang, leads.lay(X, Z, nx, nz, high ? end - 0.04 : 0.3, h, clay(b, X, Z), high ? w : 1), -h, h); }
      }
      if (K.plan && k3 === 2 && !(vf[i] & 4) && !on) { // the side door of a corner house: a slab before it, and nothing grows or stands there
        const f = flankOf(a, b, i, K, L, frontOf(KF, L, lv, shop, false).bays), u = f?.door ? ((f.door - 0.5) * L) / f.n : 0, X = c + ax + ux * u, Z = c + az + uz * u;
        if (u && X > 0 && Z > 0 && X < size && Z < size) { let far = 0.1; while (far < 0.9 && !roadway(kind(X + nx * far, Z + nz * far)) && kind(X + nx * far, Z + nz * far) !== 6) far += 0.1; if (far > 0.6) { S.at(X, g, Z, ang); S.box(0.4, 0.06, 0, 0.8, 0.18, 1.3, 0xa39c8d, CONCRETE, 'kb'); } doors.push(X, Z, ang, 0.95); }
      }
      if (stilts && L > 4 && !plain) {
        const u = vf[i] & LOBBY ? L * (L > 9 ? [0.3, 0.5, 0.7][K.row % 3] : 0.5) : -1, X = c + ax + ux * u, Z = c + az + uz * u; S.at(c + ax, g, c + az, ang); undercroft(S, L, b0, K.row, L > 6 ? u : -1, [BARS, 21, 13]);
        if (u >= 0 && X > 0 && Z > 0 && X < size && Z < size) { doors.push(X, Z, ang, 0.95); leads.lay(X, Z, nx, nz, 0.02, 1.2, -1, 1.2, 14); }
      }
      if ((st === STYLE.COURTYARD || st === STYLE.BRICK && K.plan && dice(K.row, 62) < 0.5) && k3 === 2 && !(vf[i] & COURT) && !plain && !pitched && !on && !shop && L > 4.5 && K.top === TOP.COPING && K.era > 1912 && K.era < 1936 && dice(K.row, 61) < 0.32) { S.at(c + ax, g, c + az, ang); tiles(S, L, lv <= 7 ? frontOf(KF, L, lv, shop, !!(vf[i] & 4)).bays : [], H0, K.row, tc, SHINGLE); }
      // The doors of shops and of big buildings, for people who come out of them.
      if (k3 === 2 && !plain) {
        const F = shop ? null : frontOf(KF, L, lv, shop, !!(vf[i] & 4)), live = shop ? ((a as Record<string, unknown>).homes as Map<number, [number, number, number]> | undefined)?.get(i) : undefined, at = shop && L > 2.2 ? shopDoors(L, sd).filter((u) => !live || u < live[0] || u > live[1]) : F?.bays[0]?.kind === 4 ? [F.bays[0].u] : [], o = F ? 0.5 : 0;
        for (const u of at) { const X = c + ax + ux * u + nx * o, Z = c + az + uz * u + nz * o, k = kind(X + nx * 0.9, Z + nz * 0.9); if (k === 6 || k === 7 || k === 25 || F && k > 4) doors.push(X, Z, ang, F ? 0.95 : 0.9); }
        if (live) { const X = c + ax + ux * live[2], Z = c + az + uz * live[2]; if (X > 0 && Z > 0 && X < size && Z < size) doors.push(X, Z, ang, 0.95); } // the side door of the home behind a corner shop
      }
      if (st === STYLE.DECK && k3 === 2 && vf[i] & 4 && !plain && !shop && H0 > 6) { const { u, w } = wayIn(L); S.at(c + ax + ux * (u + w / 2), g, c + az + uz * (u + w / 2), ang); parking(S); }
      // The balconies of a building that has them everywhere (late.ts): before the glass doors that the shader draws.
      if (K.type === TYPE.balconies && !plain && !pitched && !stilts && L > 5.4 && (k3 === 2 || K.round || st === STYLE.TOWER_CONCRETE)) {
        const n = cells(K.type, L), cw = L / n, w = Math.min(1.5, cw / 2 - 0.2), D = 1.25, doorsAt = k3 === 2 && vf[i] & 4 && !shop ? frontOf(KF, L, lv, shop, true).doors : [];
        for (let t = 0; t < n; t++) if (open(n, sd, t)) {
          const u = (t + 0.5) * cw, X = c + ax + ux * u, Z = c + az + uz * u; if (X < 2 || Z < 2 || X > size - 2 || Z > size - 2 || taken(X - c + nx * D, Z - c + nz * D) || roadway(kind(X + nx * D, Z + nz * D)) || busy(b, X, Z, ux, uz, nx, nz, w, D)) continue;
          S.at(X, g, Z, ang);
          for (let k = Math.max(1, doorsAt.some((d) => Math.abs(d - u) < 2.4) && z0(1) < 3.4 ? 2 : 1); k < lv; k++) {
            const y = z0(k) + 0.03; S.box(D / 2, y - 0.09, 0, D, 0.18, w * 2, st === STYLE.TOWER_CONCRETE ? 0xa7a297 : 0x55565a, 0, 'k');
            rail([D - 0.03, y, w], [D - 0.03, y, -w], 1.05, iron); for (const o of [1, -1]) rail([0.02, y, o * w], [D - 0.03, y, o * w], 1.05, iron);
          }
        }
      }
      // Those of houses with a page that does not say how they are put together: balconies on new fronts, one over the other beside the bays.
      if (k3 === 2 && !plain && !pitched && !K.type && lv >= 3 && L > 5.4 && L < 70 && top - g < 26 && (a as { page?: unknown[] }).page?.[b] && st === STYLE.MODERN && K.row % 5 < 2) {
        const F = frontOf(KF, L, lv, shop, false), m = L > 14 ? Math.floor(L / 7.5) : 1;
        for (let t = 0; t < m; t++) {
          const u = m === 1 && F.bays.length ? (F.bays[0].u < L / 2 ? L - 1.5 : 1.5) : ((t + 0.5) * L) / m, D = 1.1, w = 1.25;
          if (F.bays.some((q) => Math.abs(q.u - u) < q.w / 2 + w + 0.15) || roadway(kind(c + ax + ux * u + nx * 1.2, c + az + uz * u + nz * 1.2)) || busy(b, c + ax + ux * u, c + az + uz * u, ux, uz, nx, nz, w, D)) continue;
          S.at(c + ax + ux * u, g, c + az + uz * u, ang); hang(c + ax + ux * u, c + az + uz * u, ang, D, -w, w);
          for (let k = 1; k < lv; k++) { const y = z0(k) + 0.02; S.box(D / 2, y - 0.08, 0, D, 0.16, w * 2, 0x6d6b68, 0, 'k'); for (const [x, u0, u1, h, q] of [[0.05, -0.92, 0.92, 2.2, 0x26282a], [0.065, -0.85, -0.03, 2.13, 0x34404a], [0.065, 0.03, 0.85, 2.13, 0x2f3a43]]) S.quad([x, y, u1], [x, y, u0], [x, y + h, u0], [x, y + h, u1], q, q === 0x26282a ? 0 : 9); /* a sliding door: a page without a word about balconies has windows here */ rail([D - 0.03, y, w], [D - 0.03, y, -w], 1.05, iron); for (const o of [1, -1]) rail([0.02, y, o * w], [D, y, o * w], 1.05, iron); }
        }
      }
      if (k3 !== 2 && !porch && !escape && !plain && lv >= 3 && L > 6 && !pitched && K.era < 1935 && (st === STYLE.STORE || st === STYLE.INDUSTRIAL || st === STYLE.COURTYARD || st === STYLE.BRICK || st === STYLE.CIVIC) && dice(sd, 24) < 0.4) {
        // An iron fire escape on the side of old walk-ups and factories.
        const u = L * (0.35 + 0.3 * dice(sd, 25)), w = 1.6, D = 0.95, X = ax + ux * u + nx, Z = az + uz * u + nz, dir = sd & 1 ? 1 : -1, ic = [0x23211f, 0x23211f, 0x4a3029, 0x2c3a33][sd % 4];
        if (taken(X + ux * w, Z + uz * w) || taken(X - ux * w, Z - uz * w) || taken(X, Z) || busy(b, c + X - nx, c + Z - nz, ux, uz, nx, nz, w, D + 0.1)) continue;
        escape = 1; S.at(c + ax + ux * u, g, c + az + uz * u, ang);
        for (let k = 1; k < Math.min(lv, 7); k++) {
          const y = z0(k) + 0.1;
          S.quad([0, y, w], [D, y, w], [D, y, -w], [0, y, -w], ic, BARS, true); S.quad([D, y - 0.1, w], [D, y - 0.1, -w], [D, y, -w], [D, y, w], ic, 0, true); rail([D, y, w], [D, y, -w], 0.95, ic); for (const o of [1, -1]) rail([0, y, o * w], [D, y, o * w], 0.95, ic);
          if (k > 1) { const ya = z0(k - 1) + 0.1; S.quad([D - 0.12, ya, dir * -1.1], [D - 0.6, ya, dir * -1.1], [D - 0.6, y, dir * 1.1], [D - 0.12, y, dir * 1.1], ic, TREADS, true); S.quad([D - 0.12, ya + 0.8, dir * -1.1], [D - 0.12, ya + 0.86, dir * -1.1], [D - 0.12, y + 0.86, dir * 1.1], [D - 0.12, y + 0.8, dir * 1.1], ic, 0, true); }
          else for (const o of [0.2, -0.2]) S.quad([D + 0.02, 2.6, o - 0.03], [D + 0.02, 2.6, o + 0.03], [D + 0.02, y, o + 0.03], [D + 0.02, y, o - 0.03], ic, 0, true);
        }
      }
    }
    if (!(bflag[b] & 16) || st !== STYLE.INDUSTRIAL && st !== STYLE.CHURCH) onRoof(b, K, roof);
  }
  /** The wooden porches behind the flats, with a flight of stairs from floor to floor: most old houses of two storeys and more have them on the longest wall at the back, wide ones several,
   *  many of them gray. Some are boarded up into rooms, which stand on the ground. Behind a cottage there are only a few steps. Says whether there is any. */
  function backs(b: number, K: Look, z0: (k: number) => number, lv: number, fh: number, H0: number, pitched: boolean): boolean {
    const st = K.style, sd = K.seed, r = pr0[bp0[b]], s = rv0[r], e = rv0[r + 1], y0 = bgmed[b] * 0.01, d = (k: number) => dice(sd, k);
    const fresh = K.era > 1965; // decks where the old houses have stairs, on what was built as flats
    if (st < STYLE.FRAME || st > (fresh ? STYLE.MODERN : STYLE.STORE) || bflag[b] & 24 || d(21) > (fresh ? 0.72 : pitched ? 0.74 : 0.93) || K.round && bflag[b] & 1 /* shop windows on every side */ || fresh && (lv < 2 || lv > 5 || K.era < 1978)) return false;
    const walls: number[][] = [], made = (a as unknown as { made?: Float32Array[] }).made;
    for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s, ax = vxy[i * 2] * 0.01, az = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - ax, dz = vxy[j * 2 + 1] * 0.01 - az, L = Math.hypot(dx, dz); if ((vf[i] & 3) === 3 && L > 3.7) walls.push([L, ax, az, dx / L, dz / L]); }
    walls.sort((p, q) => q[0] - p[0]);
    for (const [L, ax, az, ux, uz] of walls) {
      const nx = -uz, nz = ux, ang = Math.atan2(-nz, nx), low = lv < 2, m = low ? 1 : Math.max(1, Math.min(4, Math.round(L / 12))), /** Boarded up a porch is a solid room on the ground. Then it stays small, or it would shut the way behind the houses: a deep one closed six yards on the map. */
        boards = !low && !fresh && d(21) <= (pitched ? 0.7 : 0.88) && (K.closed ?? d(23) < 0.36), w = low ? 1.5 : boards ? Math.min(L / m - 0.6, 4 + 1.4 * d(26)) : Math.min(L / m - 0.4, 4.4 + 2.4 * d(26)); let some = false;
      const sp = Math.max(2.6, [2.45, 3, 3.5, 2.3, 4, 3.3, 3.2, 2.9][K.win] ?? 2.45) * 1.05, cols = Math.max(1, Math.floor((L - 0.35) / sp)), cw = L / cols; // the windows of a back wall, as in render/walls.ts
      if (low && z0(0) < 0.5) return false;
      for (let t = 0; t < m; t++) {
        // In the middle of its share of the wall, or to one side where a garage or a neighbor is in the way.
        const mid = ((t + 0.5) * L) / m, slack = Math.max(0, L / m / 2 - w / 2 - 0.25), side = sd & 1 ? 1 : -1;
        for (const [o, D] of low ? Array.from({ length: cols }, (_, i) => (i + 0.5) * cw - mid).sort((p, q) => side * (q - p)).map((o) => [o, 1.25]) /* at a window, which becomes the door */ : (boards ? [2] : [2.55, 2]).flatMap((D) => [[0, D], [side * slack, D], [-side * slack, D]])) {
          const X = ax + ux * (mid + o), Z = az + uz * (mid + o), at = (u: number, v: number): [number, number] => [X + nx * u - ux * v, Z + nz * u - uz * v]; let free = c + X > 0 && c + Z > 0 && c + X < size && c + Z < size;
          for (let i = 0, m = Math.max(2, Math.ceil(w / 0.35)); i <= m && free; i++) for (const u of [0.4, D / 2, D, D + 0.15]) if (free) { const [x, z] = at(u, (i / m - 0.5) * (w + 0.2)), k = kind(c + x, c + z); if (Math.max(Math.abs(x), Math.abs(z)) > c /* nobody knows here what stands in the next block */ || k >= 1 && k <= 6 || taken(x, z) || made?.some((q) => inRing(q, c + x, c + z))) free = false; }
          if (!free || busy(b, c + X, c + Z, ux, uz, nx, nz, w / 2 + 0.2, D + 0.3)) continue;
          // Boarded up it is solid, so there has to be room to walk around it.
          const roomy = boards && [0.3, D / 2, D + 1.2].every((u) => [-w / 2 - 1.1, -w / 2 - 0.5, 0, w / 2 + 0.5, w / 2 + 1.1].every((v) => u < D && !v || !taken(...at(u, v))));
          const q = [[-0.2, -w / 2 - 0.45], [D + 0.45, -w / 2 - 0.45], [D + 0.45, w / 2 + 0.45], [-0.2, w / 2 + 0.45]].flatMap(([u, v]) => at(u, v)); ((a as unknown as { porches?: Float32Array[] }).porches ??= []).push(Float32Array.from(q, (v) => v + c)); // no tree grows through the boards
          S.at(c + X, y0, c + Z, ang); tally.to?.push({ what: low ? 'steps behind cottages' : fresh ? 'decks behind new flats' : 'wooden stairs', x: c + X, z: c + Z });
          backPorch(S, { K, near: close, z0, n: low ? 1 : Math.min(lv, 5), fh, w, D, H0, dir: side * (t % 2 ? -1 : 1), roomy, way: (o, reach) => { for (let v = 0.1; v < reach + 0.15; v += 0.25) for (const u of [0.3, D / 2, D - 0.1]) { const [x, z] = at(u, o * (w / 2 + v)), k = kind(c + x, c + z); if (Math.max(Math.abs(x), Math.abs(z)) > c || k >= 1 && k <= 6 || taken(x, z) || made?.some((q) => inRing(q, c + x, c + z))) { tally.to?.push({ what: 'ends of porches without room for steps', x: c + X, z: c + Z }); return false; } } return true; }, foot: (u0, u1, w0, w1) => feet.push(c + X, c + Z, ang, u0, u1, w0, w1), holes: Array.from({ length: cols }, (_, i) => mid + o - (i + 0.5) * cw), pad: (u0, u1, w0, w1, l, h) => pads.push(c + X, c + Z, ang, u0, u1, w0, w1, y0 + l, y0 + h) }); some = true; break;
        }
      }
      if (some) return true;
    }
    return false;
  }
  /** The dormer that a page has seen: one, over the middle of the front, on the slope to the street, whether that is the long side of a roof or its hipped end. */
  function bungalow(b: number, K: Look, roof: NonNullable<ReturnType<typeof roofParams>>) {
    const q = bp0[b], { r } = rings[b]; let most = 3, X = 0, Z = 0, nx = 0, nz = 0;
    for (let s = rv0[pr0[q]], e = rv0[pr0[q] + 1], i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s, x = vxy[i * 2] * 0.01, z = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - x, dz = vxy[j * 2 + 1] * 0.01 - z, L = Math.hypot(dx, dz) + ((vf[i] & 7) === 6 ? 2 : 0); if ((vf[i] & 3) === 2 && L > most) { most = L; const l = Math.hypot(dx, dz); X = x + dx / 2; Z = z + dz / 2; nx = -dz / l; nz = dx / l; } }
    const note = (why: string) => { tally.to?.push({ what: 'dormer', x: c + X, z: c + Z, want: K.dormer!, got: why ? 0 : 1, broad: 0, L: most, page: true, why }); }; if (!nx && !nz) { note('no front'); return; } const at = (d: number, t = 0) => roofY(roof, X - nx * d + nz * t, Z - nz * d - nx * t), w = Math.min(3, Math.max(1.7, most * 0.3)), h = w / 2;
    let d0 = 1.1; if (at(4) - at(d0) < 1.25) d0 = 0.55; /* a low roof: further down, and smaller */ if (!inRing(r, X - nx * d0, Z - nz * d0)) { note('nothing behind the front'); return; } const k = (at(d0 + 0.6) - at(d0)) / 0.6; if (k < 0.25 || Math.abs(at(d0, h) - at(d0, -h)) > 0.12) { note(k < 0.25 ? 'the roof does not rise from the street' : 'the roof rises to one side'); return; } // it has to rise from the street, and evenly
    let top = d0; while (top < 9 && at(top + 0.2) > at(top) + 0.02) top += 0.2; const foot = at(d0), room = at(top) - foot, hi = Math.min(1.3, room - 0.35), lift = K.dormer === 1 ? Math.min(w * 0.36, room - hi - 0.05) : Math.min(0.6, room - hi - 0.05); if (hi < 0.6 || lift < 0.12) { note(`the roof is ${room.toFixed(0)} m high`); return; } note('');
    const wall = K.style === STYLE.FRAME ? hex(paintOf(a, b).front) : [0x6b655d, 0x7c766c, 0x575c60, 0x8a8274][K.row % 4], skin = K.style === STYLE.FRAME ? BOARDS : SHINGLE, roofs = hex(paintOf(a, b, true).roof), tc = TRIMS[K.trim], back = (y: number) => -(y / k), e = 0.24, H = h + 0.2; // out of the front is +x, its foot is 0
    S.at(c + X - nx * d0, foot, c + Z - nz * d0, Math.atan2(-nz, nx));
    S.quad([0, -0.1, h], [0, -0.1, -h], [0, hi, -h], [0, hi, h], wall, skin); for (const m of [1, -1]) S.quad([back(hi), hi, m * h], [0.02, -0.1, m * h], [0, hi, m * h], [back(hi), hi, m * h], wall, skin, true);
    const y = hi - 0.05, P = hi + lift, R = back(P); // the eaves, the ridge, and where that runs into the roof
    if (K.dormer === 1) { S.quad([0, hi, h], [0, hi, -h], [0, P - 0.04, 0], [0, P - 0.04, 0], wall, skin); for (const m of [1, -1]) { S.quad([back(y), y, m * H], [e, y, m * H], [e, P, 0], [R, P, 0], roofs, SHINGLE, true); S.quad([e, y - 0.13, m * H], [e, P - 0.13, 0], [e, P, 0], [e, y, m * H], tc, 0, true); } }
    else { const n = Math.min(-0.05, e - H * 0.8); S.quad([e, y, H], [e, y, -H], [n, P, 0], [n, P, 0], roofs, SHINGLE); for (const m of [1, -1]) S.quad([back(y), y, m * H], [e, y, m * H], [n, P, 0], [Math.min(R, n), P, 0], roofs, SHINGLE, true); S.quad([e, y - 0.14, H], [e, y - 0.14, -H], [e, y, -H], [e, y, H], tc); for (const m of [1, -1]) S.quad([back(y), y - 0.14, m * H], [e, y - 0.14, m * H], [e, y, m * H], [back(y), y, m * H], tc, 0, true); }
    const panes = w > 2.3 ? 3 : 2, s = (w - 0.4) / panes, y0 = 0.14, y1 = hi - 0.16; for (let i = 0; i < panes; i++) { const z = (i - (panes - 1) / 2) * s, g = (d: number, u: number, a0: number, a1: number, col: number, code: number) => S.quad([d, a0, z + u], [d, a0, z - u], [d, a1, z - u], [d, a1, z + u], col, code); g(0.02, s / 2, y0 - 0.07, y1 + 0.07, tc, 0); g(0.035, s / 2 - 0.08, y0, y1, 0x15191c, dice(K.seed, 63) < 0.4 ? 13 : 9); }
  }
  /** Dormers where the attic has room for them: small ones with a gable on the slope to the street, or else one with a flat roof on a side. Gives side, place along the ridge and width of each. */
  function dormers(b: number, K: Look, roof: NonNullable<ReturnType<typeof roofParams>>): number[][] {
    const { r } = rings[b], sd = K.seed, st = K.style, q = bp0[b], out: number[][] = [], { ca, sa, slope } = roof;
    if (K.dormer) { bungalow(b, K, roof); return out; }
    if (slope < 0.55 || bp0[b + 1] - q > 1 || dice(sd, 61) > 0.36) return out;
    let t0 = 1e9, t1 = -1e9, most = 0, fx = 0, fz = 0; const span = [0, 0];
    for (let s = rv0[pr0[q]], e = rv0[pr0[q] + 1], i = s; i < e; i++) {
      const j = i + 1 < e ? i + 1 : s, x = vxy[i * 2] * 0.01, z = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - x, dz = vxy[j * 2 + 1] * 0.01 - z, L = Math.hypot(dx, dz), t = (x - roof.cx) * ca - (z - roof.cz) * sa, v = -(x - roof.cx) * sa - (z - roof.cz) * ca - roof.off;
      t0 = Math.min(t0, t); t1 = Math.max(t1, t); span[0] = Math.max(span[0], v); span[1] = Math.max(span[1], -v);
      if ((vf[i] & 3) === 2 && L > most) { most = L; fx = -dz / L; fz = dx / L; }
    }
    const along = fx * ca - fz * sa, front = most > 0 && Math.abs(along) < 0.5, len = t1 - t0, sides = front ? [-fx * sa - fz * ca > 0 ? 1 : -1] : dice(sd, 62) < 0.45 ? [1] : dice(sd, 62) < 0.8 ? [-1] : [1, -1], wall = st === STYLE.FRAME ? hex(paintOf(a, b).front) : [0x6b655d, 0x7c766c, 0x575c60, 0x8a8274][K.row % 4], skin = st === STYLE.FRAME ? BOARDS : SHINGLE, top = hex(paintOf(a, b, true).roof), tc = TRIMS[K.trim], lit = dice(sd, 63) < 0.4 ? 13 : 9;
    for (const side of sides) {
      const x1 = span[side > 0 ? 0 : 1] * 0.66, n = front ? Math.max(1, Math.min(3, Math.floor(len / 4.6))) : 1;
      for (let k = 0; k < n; k++) {
        const w = front ? 1.75 : Math.min(3.4, len * 0.34), o = front ? t0 + (len * (k + 0.5)) / n : (along < 0 ? t0 : t1) + (along < 0 ? 1 : -1) * len * (0.34 + 0.2 * dice(sd, 64)), at = (t: number, v: number) => { const v2 = side * v + roof.off; return [roof.cx + t * ca - v2 * sa, roof.cz - t * sa - v2 * ca]; };
        const foot = -slope * x1, hi = front ? foot + 1.4 : -0.25 - 0.2 * x1, peak = hi + w * 0.36; // measured from the ridge
        if (hi - foot < 1.15 || front && peak > -0.15) continue;
        if ([-1, 1].some((m) => { const c = at(o + (m * w) / 2, x1 + 0.5), y = roofY(roof, ...(at(o + (m * w) / 2, x1) as [number, number])); return !inRing(r, c[0], c[1]) || Math.abs(y - roof.top - foot) > 0.08; })) continue; // over the edge, or on a hip
        const [X, Z] = at(o, 0), h = w / 2, x0 = front ? -hi / slope : 0.25 / (slope - 0.2);
        S.at(c + X, roof.top, c + Z, Math.atan2(side * ca, -side * sa));
        S.quad([x1, foot - 0.1, h], [x1, foot - 0.1, -h], [x1, hi, -h], [x1, hi, h], wall, skin);
        for (const m of [1, -1]) S.quad([x0, -slope * x0, m * h], [x1, foot - 0.1, m * h], [x1, hi, m * h], [x0, -slope * x0, m * h], wall, skin);
        if (front) { const xr = -peak / slope, e = x1 + 0.22; S.quad([x1, hi, h], [x1, hi, -h], [x1, peak, 0], [x1, peak, 0], wall, skin); for (const m of [1, -1]) { const z = m * (h + 0.16), y = hi - 0.11; S.quad([-y / slope, y, z], [e, y, z], [e, peak + 0.03, 0], [xr, peak + 0.03, 0], top, SHINGLE); S.quad([e, y - 0.13, z], [e, peak - 0.1, 0], [e, peak + 0.03, 0], [e, y, z], tc); } }
        else { S.quad([x0, -slope * x0 + 0.03, h + 0.15], [x1 + 0.25, hi - 0.02, h + 0.15], [x1 + 0.25, hi - 0.02, -h - 0.15], [x0, -slope * x0 + 0.03, -h - 0.15], top, SHINGLE); S.quad([x1 + 0.25, hi - 0.2, h + 0.15], [x1 + 0.25, hi - 0.2, -h - 0.15], [x1 + 0.25, hi - 0.02, -h - 0.15], [x1 + 0.25, hi - 0.02, h + 0.15], tc); }
        const y0 = foot + 0.22, y1 = Math.min(hi - 0.12, y0 + 1.25), panes = w > 2.3 ? [-w * 0.23, w * 0.23] : [0];
        for (const z of panes) { const g = (d: number, u: number, a0: number, a1: number, col: number, code: number) => S.quad([x1 + d, a0, z + u], [x1 + d, a0, z - u], [x1 + d, a1, z - u], [x1 + d, a1, z + u], col, code), ym = (y0 + y1) / 2; g(0.02, 0.5, y0 - 0.08, y1 + 0.08, tc, 0); g(0.035, 0.4, y0, ym - 0.03, 0x15191c, lit); g(0.035, 0.4, ym + 0.03, y1, 0x15191c, lit); }
        out.push([side, o, w]);
      }
    }
    return out;
  }
  /** What stands on the roof of this kind of house: chimneys at the party walls, vents, a hatch, coolers in rows, a tank on the old factories. */
  function onRoof(b: number, K: Look, roof: ReturnType<typeof roofParams>) {
    const R = rings[b], st = K.style, sd = K.seed, q = bp0[b], top = pz1[q] * 0.01, W = R.x1 - R.x0, D = R.z1 - R.z0, area = W * D, para = PARAPET[st] ?? 0, d = (k: number) => dice(sd, k), n = R.r.length / 2;
    if (st === STYLE.GARAGE && roof) return;
    if (roof) {
      const k = proof[q] * 8, f = a.roof, up = st >= STYLE.FRAME && st <= STYLE.GREYSTONE || st === STYLE.MODERN ? dormers(b, K, roof) : [];
      if (d(1) < 0.66 && !up.some(([side, o, w]) => side > 0 && Math.abs((d(2) < 0.5 ? 1.8 : -1.6) - o) < w / 2 + 0.6)) { const o = d(2) < 0.5 ? 1.8 : -1.6, s = 0.9, x = f[k] + Math.cos(f[k + 2]) * o - Math.sin(f[k + 2]) * s, z = -(f[k + 1] + Math.sin(f[k + 2]) * o + Math.cos(f[k + 2]) * s), y = roofY(roof, x, z) - 0.3, h = Math.max(1.3, f[k + 5] + 0.6 - y); if (inRing(R.r, x, z) && h < 3.4) { S.at(c + x, y, c + z, f[k + 2]).box(0, h / 2, 0, 0.62, h, 0.62, 0x7d4a3b, BRICK, 'tb'); S.box(0, h + 0.05, 0, 0.74, 0.12, 0.74, 0x8f897c, 0, 'b'); } }
      return;
    }
    // Along the longest wall and square to it, so that nothing stands askew.
    let bi = 0, bl = 0;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, l = Math.hypot(R.r[j * 2] - R.r[i * 2], R.r[j * 2 + 1] - R.r[i * 2 + 1]); if (l > bl) { bl = l; bi = i; } }
    const j = (bi + 1) % n, ax = R.r[bi * 2], az = R.r[bi * 2 + 1], ux = (R.r[j * 2] - ax) / bl, uz = (R.r[j * 2 + 1] - az) / bl, nx = uz, nz = -ux, ang = Math.atan2(-uz, ux); // nx, nz: inwards
    const laid: number[] = [], yards = Array.from({ length: pr0[q + 1] - pr0[q] - 1 }, (_, i) => Float32Array.from(vxy.subarray(rv0[pr0[q] + 1 + i] * 2, rv0[pr0[q] + 2 + i] * 2), (v) => v * 0.01));
    const deep = (() => { let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, (R.r[i * 2] - ax) * nx + (R.r[i * 2 + 1] - az) * nz); return m; })();
    /** Room for something w along and e across at t along the wall and s into the roof? Then turn there. */
    const at = (t: number, s: number, w: number, e: number) => {
      const x = ax + ux * t + nx * s, z = az + uz * t + nz * s, w2 = w / 2 + 0.25, e2 = e / 2 + 0.25, m = Math.max(w, e) / 2;
      for (const [o, u] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 0]]) if (!inRing(R.r, x + ux * o * w2 + nx * u * e2, z + uz * o * w2 + nz * u * e2)) return false;
      for (let k = q + 1; k < bp0[b + 1]; k++) { const i0 = rv0[pr0[k]], i1 = rv0[pr0[k] + 1]; let xa = 1e9, xb = -1e9, za = 1e9, zb = -1e9; for (let i = i0; i < i1; i++) { const X = vxy[i * 2] * 0.01, Z = vxy[i * 2 + 1] * 0.01; xa = Math.min(xa, X); xb = Math.max(xb, X); za = Math.min(za, Z); zb = Math.max(zb, Z); } if (pz1[k] > pz1[q] + 20 && x > xa - m && x < xb + m && z > za - m && z < zb + m) return false; }
      for (const h of yards) for (const [o, u] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 0]]) if (inRing(h, x + ux * o * w2 + nx * u * e2, z + uz * o * w2 + nz * u * e2)) return false; // nothing hangs over a courtyard
      for (let i = 0; i < laid.length; i += 3) if (Math.hypot(laid[i] - x, laid[i + 1] - z) < laid[i + 2] + m + 0.4) return false;
      if (tops.some((r) => inRing(r, c + x, c + z))) return false;
      laid.push(x, z, m); S.at(c + x, top, c + z, ang); return true;
    };
    const full = (a.broof?.[b] ?? 0) >> 5, page = !!pageOf(a, b), small = (f: () => void, to = fine) => { const m = S.idx; S.idx = to; f(); S.idx = m; }; // full: how much stands on it in the picture from the air, 0 to 7
    if (st === STYLE.GARAGE) { // where people live close together the garage carries the garden
      const w = Math.min(bl - 0.75, 6.6), e = Math.min(deep - 0.75, 6.6);
      if (area > 24 && area < 130 && w > 2.6 && e > 2.6 && d(140) < (full > 3 ? 0.9 : full === 3 ? 0.45 : 0.03) && at(bl / 2, deep / 2, w, e)) {
        deckOn(S, sd, w, e, close, fine, d(139) < 0.3); tally.to?.push({ what: 'decks on garages', x: c + ax, z: c + az }); const g = bgmed[b] * 0.01, h = top - g;
        for (let i = 0; i < n && h < 4; i++) { // and stairs up to it from the garden
          const j = (i + 1) % n, x = R.r[i * 2], z = R.r[i * 2 + 1], l = Math.hypot(R.r[j * 2] - x, R.r[j * 2 + 1] - z), vx = (R.r[j * 2] - x) / l, vz = (R.r[j * 2 + 1] - z) / l, X = x + (vx * l) / 2, Z = z + (vz * l) / 2;
          if (l < 4.4 || (vf[rv0[pr0[q]] + i] & 3) > 1 /* there is its door */ || [-1, -0.5, 0, 0.5, 1].some((m) => [0.3, 0.5, 1, 1.5].some((o) => { const r = Math.min(l / 2, 2.4), p = X + vx * m * r - vz * o, q = Z + vz * m * r + vx * o, k = kind(c + p, c + q); return p < -c || q < -c || p > c || q > c || !k || k <= 7 || taken(p, q); })) || trunk(X - vz * 0.5, Z + vx * 0.5, l / 2) || busy(b, c + X, c + Z, vx, vz, -vz, vx, l / 2, 1.2)) continue;
          const a = Math.atan2(-vx, -vz); tally.to?.push({ what: 'stairs up to them', x: c + X, z: c + Z }); { const r = Math.min(l / 2, 2.4); feet.push(c + X, c + Z, a, 0, 1, -r, r); } S.at(c + X, g, c + Z, a); stairUp(S, sd, Math.min(l / 2, 2.4), h, close); pads.push(c + X, c + Z, a, 0, 1, -Math.min(l / 2, 2.4), Math.min(l / 2, 2.4), g - 0.5, g - 0.2); break;
        }
      }
      return;
    }
    if (st === STYLE.DECK) { // cars stand up there too: lamps, and a stair at the corner
      if (area > 500 && top - bgmed[b] * 0.01 > 5) { if (at(3, 3.2, 3.4, 4.6)) { S.box(0, 1.5, 0, 3.4, 3, 4.6, 0x9c968a, CONCRETE, 'b'); S.quad([1.72, 0.05, 0.5], [1.72, 0.05, -0.5], [1.72, 2.1, -0.5], [1.72, 2.1, 0.5], 0x3c5a72); } for (let k = 0, m = Math.min(6, Math.round(bl / 18)); k < m; k++) if (at(((k + 0.5) * bl) / m, deep * 0.5, 0.5, 0.5)) { S.cyl(0, 0, 0, 5.2, 0.07, 0.06, 5, 0x6d6f70); S.box(0, 5.2, 0, 0.35, 0.12, 1.5, 0x55585a); } }
      return;
    }
    const old = st === STYLE.BRICK || st === STYLE.GREYSTONE || st === STYLE.STORE || st === STYLE.COURTYARD || st === STYLE.FRAME;
    const cooler = (t: number, s: number) => { if (at(t, s, 0.9, 0.9)) { S.box(0, 0.5, 0, 0.85, 0.8, 0.85, 0x9b9a92, LOUVER, 'tb'); S.quad([-0.42, 0.9, 0.42], [0.42, 0.9, 0.42], [0.42, 0.9, -0.42], [-0.42, 0.9, -0.42], 0x3c3e3e); } };
    const stack = (t: number, s: number, h: number) => { if (at(t, s, 0.25, 0.25)) S.cyl(0, 0, 0, h, 0.09, 0.09, 5, 0x77746d); };
    /** A deck where the picture shows a full roof on a small house: at the back end, away from the street. */
    const onDeck = () => {
      if (page || area > 420 || deep < 4 || d(130) > (full > 4 ? 0.65 : full === 4 ? 0.35 : full === 3 ? 0.12 : 0.02)) return;
      const w = Math.min(bl * 0.38, 3.6 + 3 * d(131)), e = Math.min(deep - 1.3, 5), s = rv0[pr0[q]]; let back = 1; // which end of the longest wall lies at the back
      for (let i = 0; i < n; i++) if ((vf[s + i] & 3) === 2 && vf[s + i] & 4) { const j = (i + 1) % n, t = ((R.r[i * 2] + R.r[j * 2]) / 2 - ax) * ux + ((R.r[i * 2 + 1] + R.r[j * 2 + 1]) / 2 - az) * uz; back = t < bl / 2 ? 1 : -1; }
      if (w > 2.6 && e > 2.4 && at(back > 0 ? bl - w / 2 - 0.7 : w / 2 + 0.7, deep / 2, w, e)) { deckOn(S, sd, w, e, close, fine, d(132) < 0.12); tally.to?.push({ what: 'decks on roofs', x: c + ax, z: c + az }); }
    };
    /** Domes and panes that let light into the middle of the house, panels for power, an old aerial. */
    const windows = () => {
      if (!page && d(120) < 0.045 && area > 70 && area < 700) { const w = Math.min(bl * 0.4, 8), e = Math.min(deep * 0.55, 5); if (e > 2 && w > 2 && at(bl * (d(121) < 0.5 ? 0.3 : 0.6), deep * 0.5, w, e)) solar(S, w, e, uz, ux); }
      if (d(122) < 0.5) for (let k = 0, q = 1 + Math.floor(2.4 * d(123)); k < q; k++) if (at(bl * (0.3 + 0.45 * ((k + d(124)) / q)), deep * (d(125) < 0.5 ? 0.36 : 0.62), 0.75, 1.15)) small(() => { S.box(0, 0.13, 0, 0.75, 0.26, 1.15, 0x5f6162, 0, 'tb'); S.quad([-0.37, 0.26, 0.57], [0.37, 0.26, 0.57], [0, 0.42, 0], [-0.37, 0.26, -0.57], 0x9fb0b4, 13); S.quad([0.37, 0.26, 0.57], [0.37, 0.26, -0.57], [-0.37, 0.26, -0.57], [0, 0.42, 0], 0x9fb0b4, 13); }, close);
      if (old && d(126) < 0.05) small(() => { if (at(bl * (0.2 + 0.6 * d(127)), deep * 0.3, 0.8, 0.8)) aerial(S, sd); });
    };
    if (old && area > 40) {
      if (d(26) < 0.1 && at(bl * (0.2 + 0.6 * d(27)), 0.7, 0.8, 0.8)) small(() => { const m = Math.sin(ang) > 0 ? 1 : -1; S.cyl(0, 0, 0, 0.7, 0.03, 0.03, 5, 0x77746d); S.ball(0, 0.85, 0.06 * m, 0.34, 0.36, 0.09, 8, 0xb9b7b0); }); // a dish for television
      const m = area > 500 ? 4 : area > 160 ? 2 : 1;
      for (let k = 0; k < m; k++) if (at(bl * (0.12 + 0.76 * ((k + d(3)) / m)), 0.5, 0.95, 0.6)) { const h = para + 0.7 + 0.7 * d(5 + k); S.box(0, h / 2, 0, 0.95, h, 0.6, K.trim && k % 2 ? 0x8b5a49 : 0x74493b, BRICK, 'tb'); S.box(0, h + 0.05, 0, 1.06, 0.1, 0.72, 0x9a9384, 0, 'b'); }
      if (deep > 5 && d(31) < 0.45 && at(bl * (0.2 + 0.6 * d(32)), deep - 0.5, 0.95, 0.6)) { const h = para + 0.6 + 0.7 * d(33); S.box(0, h / 2, 0, 0.95, h, 0.6, 0x7d5546, BRICK, 'tb'); S.box(0, h + 0.05, 0, 1.06, 0.1, 0.72, 0x9a9384, 0, 'b'); } // one at the other wall
      onDeck();
      small(() => { for (let k = 0, q = Math.min(6, m + 1 + Math.floor(3 * d(34))); k < q; k++) stack(bl * (0.08 + 0.84 * ((k + d(10 + k)) / q)), deep * (0.2 + 0.6 * d(14 + k)), 0.4 + 0.4 * d(35 + k)); });
      if (d(20) < 0.5 && at(bl * (0.4 + 0.3 * d(18)), deep * 0.5, 0.9, 0.9)) { S.box(0, 0.22, 0, 0.9, 0.44, 0.9, 0x6d6a65, 0, 'tb'); S.quad([-0.45, 0.44, 0.45], [0.45, 0.44, 0.45], [0.45, 0.44, -0.45], [-0.45, 0.44, -0.45], d(21) < 0.5 ? 0x8e8b84 : 0x2d3a42, d(21) < 0.5 ? 0 : 13); }
      for (let k = 0; k < (d(23) < 0.6 ? Math.min(4, m + 1) : 0); k++) cooler(bl * 0.62 + k * 1.35, deep * 0.72);
      windows();
    } else if (st === STYLE.MODERN) {
      if (area > 90 && d(3) < 0.75 && at(bl * (0.35 + 0.3 * d(4)), deep * 0.5, 3, 2.4)) { S.box(0, 1.2, 0, 3, 2.4, 2.4, d(5) < 0.5 ? 0x8b8780 : 0x5e5c5a, 0, 'b'); S.quad([0.4, 0.05, 1.22], [1.3, 0.05, 1.22], [1.3, 2.05, 1.22], [0.4, 2.05, 1.22], 0x3b3d3f); }
      onDeck(); windows();
      if (area > 90 && full < 4 && d(6) < 0.25 && at(bl * 0.2, deep * 0.5, 4, 3)) { S.quad([-2, 0.18, 1.5], [2, 0.18, 1.5], [2, 0.18, -1.5], [-2, 0.18, -1.5], 0x8d6c4d, BOARDS); for (const o of [1, -1]) { rail([-2, 0.18, o * 1.5], [2, 0.18, o * 1.5], 1, 0x24272a); rail([o * 2, 0.18, 1.5], [o * 2, 0.18, -1.5], 1, 0x24272a); } }
      for (let k = 0, m = Math.min(8, Math.max(2, Math.round(area / 110))); k < m; k++) cooler(bl * 0.72 + (k % 4) * 1.3 - 1, deep * (0.3 + (k >> 2) * 0.12));
    }
    if (!old && area > 200) small(() => { for (let k = 0, q = Math.min(10, 2 + Math.round(area / 170)); k < q; k++) stack(bl * (0.06 + 0.88 * ((k + d(160 + k)) / q)), deep * (0.14 + 0.72 * d(172 + k)), 0.4 + 0.6 * d(184 + k)); });
    if (st === STYLE.INDUSTRIAL || st === STYLE.BIGBOX || st === STYLE.CIVIC || st === STYLE.CHURCH && area > 500 || st === STYLE.STORE && area > 500) {
      for (let k = 0, m = Math.min(7, 1 + Math.round(area / 420)); k < m; k++) if (at(bl * (0.12 + 0.76 * ((k + 0.5) / m)), deep * (0.4 + 0.25 * (k % 2)), 2.6, 1.7)) { S.box(0, 0.75, 0, 2.6, 1.3, 1.7, 0xa3a199, 0, 'b'); S.quad([-1.1, 0.35, 0.86], [0.4, 0.35, 0.86], [0.4, 1.2, 0.86], [-1.1, 1.2, 0.86], 0x5e605f, LOUVER); }
      if (st === STYLE.INDUSTRIAL && top - bgmed[b] * 0.01 > 11 && K.era < 1935 && d(150) < 0.1 && at(bl * 0.2, deep * 0.35, 3.4, 3.4)) { // few are left: the map knows four // a wooden tank on steel legs
        for (const [o, u] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) S.beam([o * 1.3, 0, u * 1.3], [o * 1, 3.2, u * 1], 0.16, 0x4a4641);
        S.cyl(0, 0, 3.2, 6.4, 1.65, 1.6, 10, 0x6d5642, BOARDS, false); S.cyl(0, 0, 6.4, 7.5, 1.75, 0.05, 10, 0x57534e, 0, false); S.quad([-1.6, 3.2, -1.6], [1.6, 3.2, -1.6], [1.6, 3.2, 1.6], [-1.6, 3.2, 1.6], 0x4a4641);
      }
    }
    if (st === STYLE.TOWER_OLD || st === STYLE.TOWER_CONCRETE || st === STYLE.TOWER_GLASS) { // machinery of the elevators, in the colours of the house
      const w = Math.min(bl * 0.42, 14), e = Math.min(deep * 0.42, 9), f = paintOf(a, b).front, h = 3.4 + 2.2 * d(3), col = hex(f.map((v) => v * 0.86));
      if (at(bl * 0.5, deep * 0.5, w, e)) { S.box(0, h / 2, 0, w, h, e, col, st === STYLE.TOWER_OLD ? BRICK : CONCRETE, 'b'); S.quad([-w * 0.3, h * 0.35, e / 2 + 0.03], [w * 0.3, h * 0.35, e / 2 + 0.03], [w * 0.3, h * 0.75, e / 2 + 0.03], [-w * 0.3, h * 0.75, e / 2 + 0.03], 0x5c5d5b, LOUVER); }
      if (st === STYLE.TOWER_OLD && d(151) < 0.35 && at(bl * 0.2, deep * 0.5, 3, 3)) { S.cyl(0, 0, 0.8, 4, 1.5, 1.5, 10, 0x6d5642, BOARDS, false); S.cyl(0, 0, 4, 4.9, 1.6, 0.05, 10, 0x57534e, 0, false); }
      for (let k = 0; k < 3; k++) if (at(bl * (0.72 + 0.09 * k), deep * 0.3, 2, 2)) S.box(0, 0.9, 0, 1.9, 1.8, 1.9, 0xa3a199, LOUVER, 'b');
    }
  }
  own[bstyle.length] = S.v;
}
