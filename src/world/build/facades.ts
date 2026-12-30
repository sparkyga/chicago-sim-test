import earcut from 'earcut';
import type { Pack } from '../format';
import { STYLE } from '../palette';
import { capIndices } from './buildings';
import { COURT, tight } from './court';
import { blocky, crossOn, CUT, TURRET, METALS, PORCH, SHOP_H, TOP, MARK, TRIMS, dice, flankOf, floors, frontOf, grand, lookOf, nameId, nameOf, pageOf, paintOf, partOf, placeOf, rowOf, signOf, storeysOver, tradeOf, WORKS, type Bay, type Look } from './look';
import { TYPE, boxColor, lateFront } from './late';
import { FRONT, LEASE, OVER, names, shops, type Edge, type Stretch } from './shops';
import { gableOf } from './gables';
import { f32, i16, i8, packIndex, u32, u8 } from './mesh';
import { eaveOf, roofParams, roofPlanes, roofY, wallCuts } from './roofs';

export interface FacadeGeo {
  pos: Float32Array; nrm: Int8Array; col: Uint8Array;
  /** u along the wall, v above the ground, wall length, wall height, in centimetres. */
  uv: Int16Array;
  /** style and height of the ground floor (16 times its number of 0.15 m), wall flags, storeys and 64 times the spare wall over them (on trim: what it is made of, see STUFF), seed. */
  inf: Uint8Array;
  /** window and head, colours of trim, frame and cornice, marks (look.ts), and where the door is (0 to 255 along the wall) or which sign a shop has. */
  lk: Uint8Array;
  idx: Uint16Array | Uint32Array;
  /** How much of the index is walls and roofs. Cornices, crests and awnings come after that, and are left out far away. */
  shell: number;
  /** How much of it, at its beginning, is walls of shops and big buildings. They have a shader of their own. */
  big: number;
  /** Where the corners of every building begin, and where the last one ends: for whoever takes a single house away (landmarks/postcards). */
  own: Uint32Array;
}

/** Height that flat roofs' outer walls rise above the roof surface. */
export const PARAPET: Record<number, number> = {
  [STYLE.BRICK]: 0.5, [STYLE.GREYSTONE]: 0.55, [STYLE.COURTYARD]: 0.55, [STYLE.STORE]: 0.7, [STYLE.MODERN]: 0.45, [STYLE.INDUSTRIAL]: 0.5,
  [STYLE.BIGBOX]: 0.6, [STYLE.CIVIC]: 0.6, [STYLE.TOWER_OLD]: 1, [STYLE.TOWER_CONCRETE]: 1, [STYLE.TOWER_GLASS]: 1, [STYLE.DECK]: 1, [STYLE.CHURCH]: 0.3,
};
/** Bits in the second info byte: wall kind (0 party, 1 side, 2 front, 3 rear), entrance, shop, ground floor, bay, trim, roof. */
const SHOP = 8, GROUND = 16, BAY = 32, TRIM = 64, ROOF = 128;
/** What a piece of trim is made of: paint or stone, striped cloth, slate, the brick of the wall, a signboard, a window, plain cloth, a house number, a year cut in stone, a board with a line of letters, a flag, cloth with a line of letters. */
const STUFF = { PLAIN: 0, STRIPES: 1, SLATE: 2, BRICK: 3, SIGN: 4, WINDOW: 5, CLOTH: 6, NUMBER: 7, YEAR: 8, BOARD: 9, FLAG: 10, NAMED: 11 } as const;
/** Bit in the wall flags of the map data, set by the worker: something hand-made hangs on this wall, so nothing may stick out of it. */
export const PLAIN = 8;
/** The block around the entrance of a big store. */
const BLOCK = [[116, 38, 34], [38, 62, 100], [44, 84, 60], [196, 188, 172], [66, 68, 70], [172, 116, 52], [196, 188, 172]];
const CLOTH = [[122, 36, 32], [34, 72, 52], [30, 46, 78], [52, 50, 48], [140, 108, 50], [92, 40, 52], [58, 84, 92]], /** The shades of lamps over a sign, dark green enamel. */
  SHADE = [38, 58, 50], /** Cloth that carries a name is louder than the rest. */
  NAMED = [[34, 36, 38], [142, 34, 32], [30, 58, 112], [34, 72, 52], [46, 116, 124], [34, 36, 38], [96, 36, 40], [84, 104, 62], [70, 52, 92], [142, 34, 32], [30, 46, 78]], SLATE = [[74, 76, 82], [66, 62, 66], [84, 78, 72], [92, 60, 50]];
const rgb = (h: number) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

/** Does an upper part of the house go on in the plane of this wall? Then the edge of the roof is up there and not here. */
export function goesOn(a: Pack['a'], b: number, q: number, ax: number, az: number, bx: number, bz: number) {
  const { bp0, pr0, rv0, vxy, pz0, pz1 } = a;
  const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
  let sum = 0;
  for (let p = bp0[b]; p < bp0[b + 1]; p++) {
    if (p === q || pz1[p] < pz1[q] + 100 || pz0[p] > pz1[q] + 60) continue;
    for (let s = rv0[pr0[p]], e = rv0[pr0[p] + 1], i = s; i < e; i++) {
      const j = i + 1 < e ? i + 1 : s, cx = vxy[i * 2] * 0.01 - ax, cz = vxy[i * 2 + 1] * 0.01 - az, ex = vxy[j * 2] * 0.01 - ax, ez = vxy[j * 2 + 1] * 0.01 - az;
      if (Math.abs(cx * dz - cz * dx) > 0.35 * L || Math.abs(ex * dz - ez * dx) > 0.35 * L) continue;
      sum += Math.max(0, Math.min(1, (ex * dx + ez * dz) / (L * L)) - Math.max(0, (cx * dx + cz * dz) / (L * L)));
    }
  }
  return sum > 0.3;
}
/** What a front may have. Under a pitched roof or a gable it gets a bay only from a page, and that ends at the eave: hardly any wooden house with a gable has one. */
export function frontLook(a: Pack['a'], b: number, q: number, K: Look, plain: boolean, pitched: boolean, on: boolean): Look {
  if (!plain && !pitched && !on) return K;
  let ok = !plain && !!K.seen;
  if (ok && on) for (let p = a.bp0[b]; p < a.bp0[b + 1]; p++) if (p !== q && a.pz1[p] >= a.pz1[q] + 100 && a.pz0[p] <= a.pz1[q] + 60 && a.proof[p] < 0) ok = false; // more floors go on above, no gable
  return { ...K, bay: ok ? (K.bay === 3 ? 1 : K.bay) : 0 };
}

export function buildFacades(p: Pack, land?: { at(x: number, z: number): number }): FacadeGeo {
  const a = p.a;
  const { bp0, pr0, rv0, vxy, vf, pz0, pz1, bstyle, bseed, bflag, bfl, bgmed, bbase } = a, cls = a.cls as Uint8Array | undefined;
  const nb = bstyle.length;
  const pos = f32(nb * 700), nrm = i8(nb * 900), col = u8(nb * 900), uv = i16(nb * 900), inf = u8(nb * 900), lk = u8(nb * 900), idx = u32(nb * 300), bigs = u32(nb * 100), fine = u32(nb * 200);
  let v = 0;
  const own = new Uint32Array(nb + 1);
  const cm = (m: number) => (m > 327.67 ? 32767 : m < -327.67 ? -32767 : Math.round(m * 100));
  /** What the building at hand says about itself: style byte and look bytes of every vertex. */
  let sb = 0, l0 = 0, l1 = 0, l2 = 0, l3 = 0, plan = 0, entry = 0;
  const vert = (x: number, y: number, z: number, nx: number, ny: number, nz: number, c: number[], u: number, h: number, L: number, H: number, fl: number, lv: number, sd: number, w = 0) => {
    pos.push3(x, y, z);
    nrm.push4(nx * 127, ny * 127, nz * 127, entry);
    col.push4(c[0], c[1], c[2], 255 - plan);
    uv.push4(cm(u), cm(h), cm(L), cm(H));
    inf.push4(sb, fl, lv, sd);
    lk.push4(l0, l1, l2 | l3, w & 255);
    return v++;
  };
  /** Kind of ground at a point in metres from the middle of the chunk. */
  const under = (x: number, z: number) => cls?.[Math.min(511, Math.max(0, Math.floor((z + 128) * 2))) * 512 + Math.min(511, Math.max(0, Math.floor((x + 128) * 2)))] ?? 0;
  /** Is a point in metres from the middle of the chunk outside every building, and in this chunk? */
  const free = (x: number, z: number) => {
    if (Math.abs(x) > 127 || Math.abs(z) > 127) return false;
    const X = x * 100, Z = z * 100;
    for (let b = 0; b < nb; b++) {
      let c = false;
      for (let s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], i = s, j = e - 1; i < e; j = i++) { const az = vxy[i * 2 + 1], bz = vxy[j * 2 + 1]; if (az > Z !== bz > Z && X < ((vxy[j * 2] - vxy[i * 2]) * (Z - az)) / (bz - az) + vxy[i * 2]) c = !c; }
      if (c) return false;
    }
    return true;
  };
  /** The stretches of an upper part's wall, from 0 to 1, that stand in the same plane as the wall of the part under it. The parapet of
   *  that one already covers its foot there, and two walls in one plane would flicker. */
  const covered = (b: number, q: number, ax: number, az: number, bx: number, bz: number): number[] => flush(b, q, ax, az, bx, bz, (p) => Math.abs(pz1[p] - pz0[q]) <= 5 && !roofParams(a, p));
  /** The same where another part that is as high or higher stands behind it from the ground up: that one draws the wall, with one set of windows. `door`: this wall has the door, so the other needs one too. */
  const doubled = (b: number, q: number, ax: number, az: number, bx: number, bz: number, door: boolean): number[] => flush(b, q, ax, az, bx, bz, (p) => pz0[p] <= pz0[q] + 30 && (pz1[p] > pz1[q] || pz1[p] === pz1[q] && p < q) && !roofParams(a, p), door);
  const flush = (b: number, q: number, ax: number, az: number, bx: number, bz: number, by: (p: number) => boolean, door = false): number[] => {
    const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), out: [number, number][] = [];
    for (let p = bp0[b]; p < bp0[b + 1]; p++) {
      if (p === q || !by(p)) continue;
      for (let r = pr0[p]; r < pr0[p + 1]; r++) for (let s = rv0[r], e = rv0[r + 1], i = s; i < e; i++) {
        if (door && !(vf[i] & 4)) continue;
        const j = i + 1 < e ? i + 1 : s, cx = vxy[i * 2] * 0.01 - ax, cz = vxy[i * 2 + 1] * 0.01 - az, ex = vxy[j * 2] * 0.01 - ax, ez = vxy[j * 2 + 1] * 0.01 - az;
        const u0 = (cx * dx + cz * dz) / (L * L), u1 = (ex * dx + ez * dz) / (L * L), t0 = Math.max(0, u0), t1 = Math.min(1, u1); // the same way round, or they look away from each other
        if (t1 - t0 <= 0.05 / L) continue;
        // How far apart they are where both stand: a long wall may lie flush here and be a hand's breadth off at its other end.
        const c = (cx * dz - cz * dx) / L, f = ((ex * dz - ez * dx) / L - c) / (u1 - u0); if (Math.abs(c + (t0 - u0) * f) > 0.03 || Math.abs(c + (t1 - u0) * f) > 0.03) continue;
        out.push([t0, t1]);
      }
    }
    out.sort((m, n) => m[0] - n[0]);
    const R: number[] = [];
    for (const [t0, t1] of out) if (R.length && t0 < R[R.length - 1] + 0.05 / L) R[R.length - 1] = Math.max(R[R.length - 1], t1); else R.push(t0, t1);
    return R;
  };
  const next = names((a as unknown as { at?: [number, number] }).at), street = shops((a as unknown as { at?: [number, number] }).at, next);
  for (let b = 0; b < nb; b++) {
    own[b] = v;
    if (bflag[b] & 4) continue; // drawn by a landmark module
    const st = bstyle[b], sd = bseed[b], s8 = sd & 255, g = bgmed[b] * 0.01, base = Math.min(bbase[b] * 0.01, g) - 0.5, K = lookOf(a, b), shop = K.open;
    const { front, side } = paintOf(a, b), back = side.map((v) => v * 0.8);
    const large = shop || K.type > 0 || st === STYLE.STORE || st >= STYLE.INDUSTRIAL && st !== STYLE.CANOPY, trim = rgb(TRIMS[K.trim]), metal = rgb(METALS[K.metal]);
    const crate = K.box !== undefined ? rgb(K.box) : boxColor(front, dice(K.row, 52)), sk = K.type && st < STYLE.MODERN ? STYLE.MODERN : st, blocks = blocky(a, b); // the shader knows types only on new walls
    sb = sk + 16 * Math.round(K.b0 / 0.15); l0 = K.win + K.head * 8 + (st > STYLE.STORE || K.type ? K.type & 3 : K.orn) * 64; l3 = (K.type & 4) << 5; l1 = K.trim + K.frame * 8 + K.metal * 64; l2 = K.mark;
    /** The name of a factory, 1 for the first in the list, and the ways that the walls look which have it already: once on each side is enough. */
    let works = 0; const told: number[][] = [];
    let storey = 3.3, high = 0; // of the part on the ground; the parts on top of it go on like that
    for (let q = bp0[b]; q < bp0[b + 1]; q++) high = Math.max(high, pz1[q] * 0.01 - g);
    /** The shops along each wall that has some (shops.ts). A wall that is not in it is a narrow one, such as a cut corner, and belongs to the first shop. */
    let fronts: Map<number, Stretch[]> | null = null, first = signOf(K.trade, sd), face = 0;
    if (shop) {
      const E: Edge[] = []; let thin: Edge | null = null;
      for (let q = bp0[b]; q < bp0[b + 1]; q++) if (pz0[q] <= bgmed[b] + (q === bp0[b] ? 200 : 40)) for (let s = rv0[pr0[q]], e = rv0[pr0[q] + 1], i = s; i < e; i++) {
        const flank = (vf[i] & 3) !== 2; if (flank && !(K.round && vf[i] & 3)) continue; const j = i + 1 < e ? i + 1 : s, dx = (vxy[j * 2] - vxy[i * 2]) * 0.01, dz = (vxy[j * 2 + 1] - vxy[i * 2 + 1]) * 0.01, L = Math.hypot(dx, dz);
        const w: Edge = { i, x: vxy[i * 2] * 0.01 + dx / 2, z: vxy[i * 2 + 1] * 0.01 + dz / 2, ux: dx / L, uz: dz / L, L, main: !!(vf[i] & 4), flank }; if (L > 2.6) E.push(w); else if (L > (thin?.L ?? 0.3)) thin = w;
      }
      if (!E.length && thin) E.push(thin);
      if (E.length) { fronts = street(K, sd, high, !!(bflag[b] & 16), E, !!(a as unknown as { page?: unknown[] }).page?.[b]); const l = [...fronts.values()][0][0]; first = l.name; face = l.front; }
    }
    for (let q = bp0[b]; q < bp0[b + 1]; q++) {
      const ground = pz0[q] <= bgmed[b] + (q === bp0[b] ? 200 : 40), roof = roofParams(a, q), top = paintOf(a, b, !!roof).roof;
      const lo = ground ? base : pz0[q] * 0.01, hi = pz1[q] * 0.01, canopy = st === STYLE.CANOPY, y0 = canopy ? hi - 0.5 : lo, o = ground ? g : lo;
      // Under a pitched roof the windows end at the lowest eave, or the roof would cut through them.
      const eave = roof ? eaveOf(a, q, roof) : hi;
      const para = roof ? 0 : PARAPET[st] ?? 0, tall = eave - o + para, main = !ground && bfl[b] > 5 && tall > high * 0.55, // a tower over a low part has the floors that are written down
        // With a storey from the book: as many as there are up to the top of this block, less those under it.
        over = K.unit > 0 && !ground ? storeysOver(K, lo - g, eave + para - g) : 0,
        Q = over ? { n: over, h: Math.max(2.2, (tall - 1.1) / over), x: 0 } : floors(ground ? K : { ...K, b0: 0.3 }, shop && ground, ground || main ? bfl[b] : Math.max(1, Math.round(tall / storey)), tall, !roof), levels = Q.n + 64 * Q.x, fh = Q.h;
      if (ground) storey = fh;
      sb = sk + 16 * Math.round((ground ? K.b0 : 0.3) / 0.15);
      const flat: number[] = [], holes: number[] = [];
      let to = idx, flank: ReturnType<typeof flankOf> = null, homely = false, sides: Bay[] = [], part = 1, oriel_ = 0, widest = true;
      /** The same, but where a page has boards over a ground floor of brick a front is drawn in two pieces, the upper one like a wooden house with its floors at the same height. */
      const wall = (ax: number, az: number, bx: number, bz: number, u0: number, u1: number, L: number, yb: number, ha: number, hb: number, H: number, f: number, c: number[], w8 = 0, lv = levels) => {
        const cut = o + K.b0 + fh - 0.12; if (K.upper === undefined || shop || large || !ground || (f & 3) !== 2 || f & (TRIM | SHOP) || Math.min(ha, hb) < cut + 0.5) return wall_(ax, az, bx, bz, u0, u1, L, yb, ha, hb, H, f, c, w8, lv);
        if (yb < cut - 0.1) wall_(ax, az, bx, bz, u0, u1, L, yb, cut, cut, H, f, c, w8, lv);
        const s0 = sb; sb = STYLE.FRAME + 16 * Math.round(K.b0 / 0.15); wall_(ax, az, bx, bz, u0, u1, L, Math.max(yb, cut), ha, hb, H - 0.4, f, rgb(K.upper), w8, lv); sb = s0;
      };
      /** One wall quad with its own coordinates. */
      const wall_ = (ax: number, az: number, bx: number, bz: number, u0: number, u1: number, L: number, yb: number, ha: number, hb: number, H: number, f: number, c: number[], w8 = 0, lv = levels) => {
        const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, m0 = l2;
        if (st === STYLE.INDUSTRIAL && !shop && (f & 7) === 6 && !(f & (BAY | TRIM)) && L > 13 && !(l2 & MARK.GARDEN)) { if (told.some((n) => n[0] * nx + n[1] * nz > 0.7)) l2 |= MARK.GARDEN; else { told.push([nx, nz]); works ||= placeOf(next(WORKS)) + 1; } }
        const rowed = K.count !== undefined && !large && !(f & (TRIM | SHOP | BAY)) && ((f & 7) === 6 || (f & 3) === 2 && K.count && (part < 1 || oriel_ || sides.length)) ? rowOf(K, L, f & 4 ? (w8 / 255) * L : -1, sides, Q.n, part, oriel_, sides.length > 0 && Math.max(ha, hb) - o < K.b0 + fh + 0.3 && Q.n > 1, widest) : 0, l9 = l0; // the row of openings from a page
        plan = st === STYLE.INDUSTRIAL && works && !(f & (SHOP | TRIM)) ? works : w8 > 255 ? w8 >> 8 /* a name over a shop, see nameId */ : f & (TRIM | SHOP) ? 0 : homely ? 15 : rowed ? rowed | (K.plan ?? 0) & 48 : !K.plan ? 0 : (f & 7) === 6 && !(f & BAY) ? K.plan : flank && (f & 3) === 2 && !(f & BAY) ? K.plan | 7 : K.plan & ~7;
        if (rowed && (oriel_ & 1 ? K.bay === 1 : part < 1 && !widest)) l0 &= ~7; // each side of a slanted bay has one sash, and so has the narrow part of a front that steps
        const len = K.block && w8 < 256 && !(f & (TRIM | SHOP)) ? -L : L; // below zero: glass block in the basement
        entry = K.paint && f & SHOP && !(f & (BAY | TRIM)) ? K.paint : K.entry && !(f & SHOP) && (f & 7) === 6 && !(f & (BAY | TRIM)) ? (K.entry > 127 ? K.entry - 256 : K.entry) : 0;
        const w = vert(ax, yb, az, nx, 0, nz, c, u0, yb - o, len, H, f, lv, s8, w8);
        vert(bx, yb, bz, nx, 0, nz, c, u1, yb - o, len, H, f, lv, s8, w8);
        vert(bx, hb, bz, nx, 0, nz, c, u1, hb - o, len, H, f, lv, s8, w8);
        vert(ax, ha, az, nx, 0, nz, c, u0, ha - o, len, H, f, lv, s8, w8); plan = entry = 0; l2 = m0; l0 = l9;
        const I = (large && !homely || w8 && !(f & 3) && st !== STYLE.GARAGE) && !(f & TRIM) ? bigs : to; // also pictures and what is on plain sides
        I.push3(w, w + 1, w + 2); I.push3(w, w + 2, w + 3);
      };
      /** A piece of trim: four corners counter-clockwise from outside, with coordinates from 0 to its own width and height. */
      const piece = (A: number[], B: number[], C: number[], D: number[], c: number[], stuff: number = 0, w8 = 0, W = 1, H = 1, s = s8) => {
        const ux = C[0] - A[0], uy = C[1] - A[1], uz = C[2] - A[2], wx = D[0] - B[0], wy = D[1] - B[1], wz = D[2] - B[2];
        let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; plan = w8 >> 8;
        const w = vert(A[0], A[1], A[2], nx, ny, nz, c, 0, 0, W, H, TRIM, stuff, s, w8);
        vert(B[0], B[1], B[2], nx, ny, nz, c, W, 0, W, H, TRIM, stuff, s, w8); vert(C[0], C[1], C[2], nx, ny, nz, c, W, H, W, H, TRIM, stuff, s, w8); vert(D[0], D[1], D[2], nx, ny, nz, c, 0, H, W, H, TRIM, stuff, s, w8); plan = 0;
        to.push3(w, w + 1, w + 2); if (C !== D && A !== D) to.push3(w, w + 2, w + 3); // or it is a triangle
      };
      /** The turret over a cut corner: five sides of an octagon with windows, a cornice of its own and a pointed roof. P: points along the cut. */
      const turret = (P: (t: number, d: number, y: number) => number[], L: number, c: number[], H: number, hw: number, f: number, sign: number) => {
        const y2 = o + SHOP_H + 0.05, A = P(0, 0, 0), B = P(L, 0, 0), R = 1.5, top1 = hw + 0.55, tin = dice(K.row, 60) < 0.45 ? metal : c, corner = (k: number, r: number, y: number) => { const t = ((k - 2.5) * Math.PI) / 4; return P(L / 2 + Math.sin(t) * r, -0.25 + Math.cos(t) * r, y); };
        wall(A[0], A[2], B[0], B[2], 0, L, L, y0, y2, y2, H, f, c, sign);
        const lid = [0, 1, 2, 3, 4, 5].map((k) => corner(k, R, y2)); piece(lid[3], lid[2], lid[1], lid[0], trim); piece(lid[5], lid[4], lid[3], lid[0], trim);
        for (let k = 0; k < 5; k++) { const m = corner(k, R, 0), n = corner(k + 1, R, 0), l = Math.hypot(n[0] - m[0], n[2] - m[2]); wall(m[0], m[2], n[0], n[2], 0, l, l, y2, top1, top1, top1 - o, 2 | SHOP | BAY, tin); }
        const sl = SLATE[K.row % 4], peak = P(L / 2, -0.25, top1 + 2.1 + dice(K.row, 83) * 1.4);
        for (let k = 0; k < 8; k++) { const m = corner(k, R + 0.32, top1), n = corner(k + 1, R + 0.32, top1); piece(m, n, peak, peak, sl, STUFF.SLATE, 0, 1.4, 3); if (k < 5) { piece(corner(k, R + 0.3, top1 - 0.26), corner(k + 1, R + 0.3, top1 - 0.26), n, m, metal); piece(corner(k + 1, R + 0.3, top1 - 0.26), corner(k, R + 0.3, top1 - 0.26), corner(k, R - 0.02, top1 - 0.5), corner(k + 1, R - 0.02, top1 - 0.5), metal.map((v) => v * 0.8)); } }
        piece([peak[0] - 0.04, peak[1] - 0.1, peak[2]], [peak[0] + 0.04, peak[1] - 0.1, peak[2]], [peak[0], peak[1] + 0.8, peak[2]], [peak[0], peak[1] + 0.8, peak[2]], metal); piece([peak[0] + 0.04, peak[1] - 0.1, peak[2]], [peak[0] - 0.04, peak[1] - 0.1, peak[2]], [peak[0], peak[1] + 0.8, peak[2]], [peak[0], peak[1] + 0.8, peak[2]], metal);
      };
      // The side of a house beside a parking lot or a street, seen from the front: now and then it has no windows, because it was built against
      // a neighbor. On walls of shops and factories somebody may have painted a picture (1 to 250). 255: with the outline of the house that stood there.
      let art = -1, pic = 0;
      const trade = shop || st === STYLE.STORE || st === STYLE.INDUSTRIAL || st === STYLE.BIGBOX, lot = dice(sd, 96);
      if (q === bp0[b] && !roof && !(bflag[b] & 16) && hi - g > 4 && (st === STYLE.BRICK || st === STYLE.GREYSTONE || st >= STYLE.STORE && st <= STYLE.BIGBOX) && lot < (trade ? 0.62 : 0.3)) {
        pic = trade && lot < 0.3 ? 1 + ((sd >>> 4) % 250) : K.mark & MARK.AD || dice(sd, 97) < 0.35 ? 254 : 255;
        let most = 8;
        for (let s = rv0[pr0[q]], e = rv0[pr0[q] + 1], i = s; i < e; i++) {
          const j = i + 1 < e ? i + 1 : s, ax = vxy[i * 2] * 0.01, az = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - ax, dz = vxy[j * 2 + 1] * 0.01 - az, L = Math.hypot(dx, dz);
          if (L < most || L > 60 || (vf[i] & 3) === 2 || vf[i] & PLAIN || (vf[i > s ? i - 1 : e - 1] & 3) !== 2 && (vf[j] & 3) !== 2) continue; // it begins at a corner of the front, so that one sees it from the street
          if ([0.12, 0.5, 0.88].every((t) => [1.5, 5].every((d) => { const x = ax + dx * t - (dz / L) * d, z = az + dz * t + (dx / L) * d, k = under(x, z); return (k === 1 || k >= 3 && k <= 7 || k === 25) && free(x, z); })) && free(ax + dx / 2 - (dz / L) * 10, az + dz / 2 + (dx / L) * 10)) { most = L; art = i; }
        }
      }
      for (let r = pr0[q]; r < pr0[q + 1]; r++) {
        if (r > pr0[q]) holes.push(flat.length / 2);
        const s = rv0[r], e = rv0[r + 1];
        for (let i = s; i < e; i++) {
          const j = i + 1 < e ? i + 1 : s;
          const ax = vxy[i * 2] * 0.01, az = vxy[i * 2 + 1] * 0.01, bx = vxy[j * 2] * 0.01, bz = vxy[j * 2 + 1] * 0.01;
          flat.push(ax, az);
          const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
          if (L < 0.02) continue;
          const f = (K.round && vf[i] & 3 ? (vf[i] & 4) | 2 : vf[i] & 7) | (shop && ground ? SHOP : 0) | (ground ? GROUND : 0), kind = f & 3, c = kind === 2 ? front : side, plain = !!(vf[i] & PLAIN);
          const gone = canopy || roof || bp0[b + 1] - bp0[b] < 2 ? [] : doubled(b, q, ax, az, bx, bz, !!(vf[i] & 4)); if (gone.length && gone[0] < 0.01 && gone[1] > 0.99) continue;
          const hid = ground || canopy ? [] : covered(b, q, ax, az, bx, bz), up = PARAPET[st] ?? 0;
          const foot = (t: number) => { for (let k = 0; k < hid.length; k += 2) if (t > hid[k] && t < hid[k + 1]) return y0 + up; return y0; };
          const ux = dx / L, uz = dz / L, nx = -uz, nz = ux, up1 = kind === 2 && !canopy && r === pr0[q], on = !canopy && bp0[b + 1] - bp0[b] > 1 && goesOn(a, b, q, ax, az, bx, bz), home = up1 && (ground || hid.length > 0);
          /** A point along this wall, so far out of it and so high. */
          const P = (t: number, d: number, y: number) => [ax + ux * t + nx * d, y, az + uz * t + nz * d];
          // The cut corner of a corner shop: its door is there, and over it a turret or just the next floors. The walls beside it end at the turret.
          const nook = (q: number) => { const n = e - s, w = s + ((q - s + n) % n), x = s + ((w - s + 1) % n), l = Math.hypot(vxy[x * 2] - vxy[w * 2], vxy[x * 2 + 1] - vxy[w * 2 + 1]) * 0.01; return shop && ground && !roof && kind === 2 && !plain && vf[w] === 2 && Math.abs(l - CUT * 1.4142) < 0.22 && (vf[s + ((w - s - 1 + n) % n)] & 3) === 2 && (vf[x] & 3) === 2; };
          const here = nook(i), towered = Q.n > 1 && !on && (K.seen === undefined || K.seen && K.bay !== 3 ? K.era < 1932 && dice(K.row, 82) < 0.62 : K.seen), /* a page knows whether there is one */ lim0 = towered && nook(i - 1) ? TURRET : 0, lim1 = L - (towered && nook(i + 1) ? TURRET : 0);
          const F = frontOf(frontLook(a, b, q, K, plain || tight(vf[i]), !!roof, on), L, Q.n, shop, home && !!(vf[i] & 4) && !shop), there = K.towerOn === i && !on && !!roof && F.bays.splice(0, 9, { u: (K.door ?? 0.2) < 0.5 ? L - 1.95 : 1.95, w: 3.5, d: 1.2, kind: 1 }).length >= 0, at0 = F.doors[0] ?? 0, at1 = (v: number) => (kind === 2 && !shop && st >= STYLE.FRAME && st < STYLE.MODERN ? 2 * Math.min(127, Math.round(v * 127.5)) + (K.inside || vf[i] & COURT ? 1 : 0) : Math.round(v * 255)), /* odd: the steps are inside */ door = st === STYLE.GARAGE ? a.bnum?.[b] >> 8 : (flank = K.round ? null : flankOf(a, b, i, K, L, F.bays)) ? (ground ? flank.door : 0) : at1(at0 / L), row = shop && ground && kind === 2 ? (fronts?.get(i) ?? [{ u0: 0, u1: L, front: plain ? FRONT.MADE : face, way: 0, name: here || first < 256 ? first : nameId(tradeOf(first), -1), trade: tradeOf(first), over: OVER.NONE, board: false } as Stretch]) : null, sign = row?.[0].name ?? first;
          /** A wall with shops, one piece for each of them: what its front is like stands where homes have the height of their ground floor. */
          const shopWall = (yt: number, L: number, H: number) => {
            const s0 = sb, m0 = l2;
            for (const t of row!) if (t.home) { // windows and a door like those on the side of a corner house; the floors over it are drawn with those over the shops
              const l = t.u1 - t.u0, n = Math.max(2, Math.floor(l / 3.1)), back = t.u0 > L - t.u1 ? n - 2 : 1, y = Math.min(yt, o + SHOP_H + 0.05), at = (u: number): [number, number] => [ax + ux * u, az + uz * u], [px, pz] = at(t.u0), [qx, qz] = at(t.u1);
              homely = true; sb = sk + 16 * 5; l2 = K.mark & (MARK.OLD | MARK.ROUGH); wall(px, pz, qx, qz, 0, l, l, y0, y, y, SHOP_H + 0.8, (f & ~(SHOP | 4)) | GROUND, c, Math.max(0, back) + 1, 1); homely = false;
              { const w = a as unknown as { homes?: Map<number, [number, number, number]> }; (w.homes ??= new Map()).set(i, [t.u0, t.u1, t.u0 + ((Math.max(0, back) + 0.5) * l) / n]); }
              if (yt > y) { sb = sk; l2 = m0 & ~MARK.GARDEN; wall(px, pz, qx, qz, t.u0, t.u1, L, y, yt, yt, H, f, c, t.name); }
            } else { const k = plain ? FRONT.MADE : t.front; sb = sk + 16 * (k + (t.way && !plain ? 8 : 0)); l2 = (m0 & ~MARK.GARDEN) | (t.way > 0 ? MARK.GARDEN : 0); wall(ax + ux * t.u0, az + uz * t.u0, ax + ux * t.u1, az + uz * t.u1, t.u0, t.u1, L, y0, yt, yt, H, f, c, t.name); }
            sb = s0; l2 = m0;
          };
          /** The same for a wall that is drawn in other pieces, under a gable or at a cut corner. */
          const asShop = (draw: () => void, t = row?.[0]) => { if (!row || !t) return draw(); const s0 = sb, m0 = l2, way = row.length < 2 && !plain ? t.way : 0; sb = sk + 16 * ((plain ? FRONT.MADE : t.front) + (way ? 8 : 0)); l2 = (m0 & ~MARK.GARDEN) | (way > 0 ? MARK.GARDEN : 0); draw(); sb = s0; l2 = m0; };
          const bays = home && ground && !plain && !here && !(roof && hid.length) ? F.bays.filter((q) => (!roof && !on || q.kind !== 4) && q.u - q.w / 2 > lim0 + (lim0 && 0.3) - 0.01 && q.u + q.w / 2 < lim1 - (lim1 < L ? 0.3 : 0) + 0.01 && [-0.5, -0.22, 0.22, 0.5].every((t) => { const d = Math.abs(t) > 0.4 ? 0.3 : q.d + 0.05, x = ax + ux * (q.u + q.w * t) + nx * d, z = az + uz * (q.u + q.w * t) + nz * d; return Math.abs(x) > 127 || Math.abs(z) > 127 || free(x, z); })) : [], /* not into the house next door */ square = bays[0]?.kind === 2 || bays[0]?.kind === 5, inset = (w: number) => (square ? 0.02 : Math.min(0.85, w * 0.28));
          sides = bays; [part, oriel_, widest] = F.n > 1 || L > 13.5 && bays.length ? [0, 0, true] : K.count && kind === 2 ? partOf(a, b, i) : [1, 0, true];
          // No edge where the wall goes on above or ends under a pitched roof. On other sides than the front, 1 says so.
          l2 = on || roof ? (K.mark & ~3) | (kind === 2 ? 0 : 1) : kind === 2 ? K.mark : K.mark & ~3;
          if (kind !== 2) l2 = blocks ? l2 | MARK.QUOINS : l2 & ~MARK.QUOINS; // on the sides this says that they are of concrete blocks
          if (st === STYLE.MODERN && K.b0 < 1.05 && (a as { page?: unknown[] }).page?.[b]) l2 &= ~MARK.GARDEN; // there it would mean that there is no cedar, see lookOf
          if (st === STYLE.MODERN && kind === 2) l2 = K.told ? l2 | MARK.AD : l2 & ~MARK.AD; // on a front this says that a page has seen it: one colour from end to end
          const twin = kind === 2 && !!K.twin && F.n === 1 && at0 > 1.3 && L - at0 > 1.3 && !F.bays.some((q) => Math.abs(q.u - at0) < q.w / 2 + 1.25);
          if (st >= STYLE.FRAME && st <= STYLE.GREYSTONE && kind === 2) l2 = twin ? l2 | MARK.AD : l2 & ~MARK.AD; // and on these that there are two doors
          if (st === STYLE.GARAGE) l2 = a.bnum?.[b] & 255; // no marks, but the number of its house, here and in place of the door
          if (st === STYLE.CHURCH && kind && !plain && !canopy && ground && L > 7 && !on) {
            // Buttresses between the windows, in the rhythm of the shader.
            const n = Math.max(1, Math.floor((L - 0.35) / (kind === 2 ? 3.6 : kind === 1 ? 5.58 : 3.78))), cw = L / n, h = Math.min(eave - o - 1.6, 7.5), d = 0.5, w = 0.26, dr = vf[i] & 4 ? L / 2 : -9;
            to = fine;
            if (h > 2) for (let k = 0; k <= n; k++) {
              const u = Math.min(L - w, Math.max(w, k * cw)); if (Math.abs(u - dr) < 2.6) continue;
              const y = o + h, x = P(u, d + 0.4, 0); if (under(x[0], x[2]) >= 1 && under(x[0], x[2]) <= 6) continue;
              piece(P(u - w, d, y0), P(u + w, d, y0), P(u + w, d, y), P(u - w, d, y), c, STUFF.BRICK, 0, 2 * w, h); piece(P(u + w, d, y0), P(u + w, 0, y0), P(u + w, 0, y), P(u + w, d, y), c, STUFF.BRICK, 0, d, h); piece(P(u - w, 0, y0), P(u - w, d, y0), P(u - w, d, y), P(u - w, 0, y), c, STUFF.BRICK, 0, d, h);
              piece(P(u - w - 0.04, d + 0.05, y), P(u + w + 0.04, d + 0.05, y), P(u + w + 0.04, 0, y + 0.75), P(u - w - 0.04, 0, y + 0.75), trim); piece(P(u + w, d, y), P(u + w, 0, y), P(u + w, 0, y + 0.7), P(u + w, 0, y + 0.7), c); piece(P(u - w, 0, y), P(u - w, d, y), P(u - w, 0, y + 0.7), P(u - w, 0, y + 0.7), c);
            }
            if (vf[i] & 4 && K.yard > 3 && L > 9) { // what is on this week
              const u = L * 0.5 + (K.row % 2 ? 1 : -1) * Math.min(L * 0.36, 5), d = Math.min(K.yard - 1, 2.6), y = o + 0.75, w = 1.15, q = nameOf(K);
              piece(P(u - w, d, y), P(u + w, d, y), P(u + w, d, y + 0.62), P(u - w, d, y + 0.62), CLOTH[K.row % 4], STUFF.BOARD, q, 2 * w, 0.62); piece(P(u + w, d - 0.08, y), P(u - w, d - 0.08, y), P(u - w, d - 0.08, y + 0.62), P(u + w, d - 0.08, y + 0.62), CLOTH[K.row % 4]);
              for (const m of [-w + 0.1, w - 0.1]) { piece(P(u + m - 0.05, d - 0.03, o - 0.4), P(u + m + 0.05, d - 0.03, o - 0.4), P(u + m + 0.05, d - 0.03, y), P(u + m - 0.05, d - 0.03, y), metal); piece(P(u + m + 0.05, d - 0.05, o - 0.4), P(u + m - 0.05, d - 0.05, o - 0.4), P(u + m - 0.05, d - 0.05, y), P(u + m + 0.05, d - 0.05, y), metal); }
            }
            to = idx;
          }
          if (kind === 2 && ground && !plain && !shop && st >= STYLE.FRAME && st <= STYLE.MODERN && L < 13.5 && vf[i] & 4 && dice(sd, 71) < 0.045 && !(K.b0 > 0.4 && !K.inside && !K.beside && (K.porch === PORCH.PIERS || K.porch === PORCH.WIDE || K.porch === PORCH.CLOSED || K.porch === PORCH.POSTS && (dice(K.row, 66) < 0.6 || !!pageOf(a, b))))) { // a flag on a pole beside the door, where no broad porch has its roof (houseTrim.ts)
            // Beside the roof over the door, not in it, not in a bay and not over the flight along the wall; over a sidewalk high enough to walk under.
            const w = [1.05, 1.16, 1.16, 1.61, 9, 1.56, 1, 1.25, 1.4, 1.61][K.porch] + (twin ? 0.3 : 0) + 0.2, u = (at0 > L / 2 ? [-1, 1] : [1, -1]).filter((k) => k !== K.beside).map((k) => at0 + k * w).find((u) => u > 0.35 && u < L - 0.35 && !F.bays.some((q) => Math.abs(q.u - u) < q.w / 2 + 0.12)), g = u === undefined ? 0 : under(ax + ux * u + nx * 1.4, az + uz * u + nz * 1.4);
            if (u !== undefined) {
              const y = o + (g > 0 && g < 8 ? Math.max(3.4, K.b0 + 2.35) : K.b0 + 2.35), A = P(u, 0.5, y + 0.3), B = P(u, 1.42, y + 0.86), C = P(u + 0.05, 1.42, y - 0.5), D = P(u + 0.05, 0.5, y - 1.0), q = dice(sd, 72) < 0.55 ? 0 : 1;
              to = fine; piece(D, C, B, A, [255, 255, 255], STUFF.FLAG, q, 1.08, 1.36); piece(C, D, A, B, [255, 255, 255], STUFF.FLAG, q, 1.08, 1.36); piece(P(u, 0, y), P(u, 0, y + 0.05), P(u, 1.46, y + 0.94), P(u, 1.46, y + 0.89), [180, 150, 96]); piece(P(u, 0, y + 0.05), P(u, 0, y), P(u, 1.46, y + 0.89), P(u, 1.46, y + 0.94), [180, 150, 96]); to = idx;
            }
          }
          /** Over a sidewalk a bay starts on the second floor. */
          const paved = () => bays.some((B) => [[-0.25, B.d - 0.1], [0, B.d], [0.25, B.d - 0.1]].some(([t, d]) => { const k = under(ax + ux * (B.u + B.w * t) + nx * d, az + uz * (B.u + B.w * t) + nz * d); return k >= 1 && k <= 7; }));
          const lifted = () => (K.oriel && Q.n > 1 && bays.length || paved() ? K.b0 + fh - 0.12 : 0);
          /** A bay that ends at the eave: three walls, a board round their top and a small lid that slopes back to the house. */
          const oriel = (u: number, w: number, D: number, y2: number, t1: number, H: number, over: boolean) => {
            const e = inset(w), u0 = u - w / 2, u1 = u + w / 2, R = [P(u0, 0, 0), P(u0 + e, D, 0), P(u1 - e, D, 0), P(u1, 0, 0)], W = [P(u0 - 0.06, 0, t1), P(u0 + e - 0.05, D + 0.07, t1), P(u1 - e + 0.05, D + 0.07, t1), P(u1 + 0.06, 0, t1)], A = P(u0 + e, 0, t1 + 0.27), B = P(u1 - e, 0, t1 + 0.27), low = (m: number[]) => [m[0], t1 - 0.2, m[2]];
            for (let k = 0; k < 3; k++) { const m = R[k], n = R[k + 1], l = Math.hypot(n[0] - m[0], n[2] - m[2]); wall(m[0], m[2], n[0], n[2], 0, l, l, y2, t1, t1, H, 2 | (over ? 0 : GROUND) | BAY, K.type === 3 ? crate : front); }
            if (over) { const Q = R.map((m) => [m[0], y2, m[2]]); piece(Q[2], Q[1], Q[0], Q[3], trim); }
            piece(W[1], W[2], B, A, top, STUFF.SLATE, 0, w, D); piece(W[0], W[1], A, A, top); piece(W[2], W[3], B, B, top);
            to = fine; for (let k = 0; k < 3; k++) piece(low(W[k]), low(W[k + 1]), W[k + 1], W[k], trim); piece(low(W[2]), low(W[1]), low(W[0]), low(W[3]), trim); to = idx;
          };
          /** A round tower instead of a bay: six of its eight sides with windows, higher than the eave, a board and a pointed roof. */
          const spire = (u: number, y2: number, H: number, over: boolean) => {
            const R = 1.75, t1 = eave + 1.0, C = (k: number, r: number, y: number) => { const t = ((k - 0.5) * Math.PI) / 4; return P(u + Math.sin(t) * r, -0.55 + Math.cos(t) * r, y); }, sl = SLATE[K.row % 4], peak = P(u, -0.55, t1 + 2.5 + dice(K.row, 83) * 0.9);
            for (let k = 0; k < 8; k++) {
              const m = C(k, R, 0), n = C(k + 1, R, 0), l = Math.hypot(n[0] - m[0], n[2] - m[2]), out = k === 0 || k === 1 || k === 7; // the three that look at the street have windows
              if (out) { wall(m[0], m[2], n[0], n[2], 0, l, l, y2, eave - 0.3, eave - 0.3, H, 2 | (over ? 0 : GROUND) | BAY, front); piece(C(k, R, eave - 0.3), C(k + 1, R, eave - 0.3), C(k + 1, R, t1), C(k, R, t1), front, st === STYLE.BRICK ? STUFF.BRICK : STUFF.PLAIN, 0, l, 1.3); }
              else { if (k === 2 || k === 6) wall(m[0], m[2], n[0], n[2], 0, l, l, y2, eave - 0.3, eave - 0.3, H, 1 | (over ? 0 : GROUND) | BAY, front); piece(C(k, R, eave - 0.3), C(k + 1, R, eave - 0.3), C(k + 1, R, t1), C(k, R, t1), front, st === STYLE.BRICK ? STUFF.BRICK : STUFF.PLAIN, 0, l, 1.3); }
              const A = C(k, R + 0.28, t1), B = C(k + 1, R + 0.28, t1), low = (V: number[]) => [V[0], t1 - 0.24, V[2]]; piece(A, B, peak, peak, sl, STUFF.SLATE, 0, 1.4, 3); piece(low(A), low(B), B, A, trim); piece(low(B), low(A), C(k, R, t1 - 0.24), C(k + 1, R, t1 - 0.24), trim); piece(C(k, R + 0.03, eave - 0.36), C(k + 1, R + 0.03, eave - 0.36), C(k + 1, R + 0.03, eave - 0.14), C(k, R + 0.03, eave - 0.14), trim);
            }
            if (over) { const Q = [7, 8, 9, 10].map((k) => C(k - 7 + 7, R, y2)); piece(Q[3], Q[2], Q[1], Q[0], trim); }
            piece([peak[0] - 0.04, peak[1] - 0.1, peak[2]], [peak[0] + 0.04, peak[1] - 0.1, peak[2]], [peak[0], peak[1] + 0.6, peak[2]], [peak[0], peak[1] + 0.6, peak[2]], metal);
          };
          const G = roof && kind === 2 && !plain && !on && ground && r === pr0[q] && !(bflag[b] & 16) && st >= STYLE.FRAME && st <= STYLE.MODERN ? gableOf(a, q, i, roof, eave) : null, jut = G?.off ?? 0;
          if (roof) {
            const cuts = bays.flatMap((q) => [q.u - q.w / 2, q.u + q.w / 2]), ts = [...wallCuts(roof, ax, az, bx, bz), ...hid, ...cuts.map((u) => u / L), ...(row ?? []).slice(1).map((t) => t.u0 / L)].sort((m, n) => m - n), H = eave - o, over = lifted(), y2 = over ? o + over : y0;
            if (over) { if (row) shopWall(y2, L, H); else wall(ax, az, bx, bz, 0, L, L, y0, y2, y2, H, f, c, door); }
            for (const q of bays) if (K.tower && !on && (there || vf[i] & 4)) spire(q.u, y2, H, !!over); else oriel(q.u, q.w, q.d, y2, eave - 0.55, H, !!over);
            // A hipped roof stands out all round, half a metre, where there is room beside the house.
            const ya = roofY(roof, ax, az), yz = roofY(roof, bx, bz), clear = (x: number, z: number) => kind === 2 && (Math.abs(x) > 127 || Math.abs(z) > 127) || free(x, z) /* across the edge of the block a front has its yard */, hip = roof.hipk >= 0 && r === pr0[q] && !on && !plain && st >= STYLE.FRAME && st <= STYLE.MODERN && L > 1.6 && Math.max(ya, yz) < eave + 0.12 && [0.1, 0.5, 0.9].every((t) => clear(ax + dx * t + nx * 0.9, az + dz * t + nz * 0.9));
            if (hip) {
              const D = 0.5, low = Math.min(0.26, roof.slope * D), n = e - s, w = i - s, turn = (p: number, o: number) => { // how much longer the edge is at a corner: by D round it, shorter in an inner one
                const A = s + p, B = s + ((p + 1) % n), vx = vxy[B * 2] - vxy[A * 2], vz = vxy[B * 2 + 1] - vxy[A * 2 + 1], l = Math.hypot(vx, vz) || 1, cr = ((ux * vz - uz * vx) / l) * o, co = (ux * vx + uz * vz) / l; return Math.max(-L / 3, Math.min(D, (D * cr) / (1 + Math.max(-0.2, co)))); };
              let a0 = turn((w + n - 1) % n, 1), a1 = turn((w + 1) % n, -1); const at = (t: number) => clear(ax + ux * t + nx * 0.4, az + uz * t + nz * 0.4), open0 = a0 > 0 && !at(-0.5), open1 = a1 > 0 && !at(L + 0.5); if (open0) a0 = 0; if (open1) a1 = 0;
              const y = eave + 0.05, O = (t: number, h: number) => P(t, D, h), tc = st === STYLE.FRAME ? trim : metal; to = kind === 2 ? idx : fine;
              piece(O(-a0, y - low - 0.2), O(L + a1, y - low - 0.2), O(L + a1, y - low), O(-a0, y - low), tc); piece(O(-a0, y - low), O(L + a1, y - low), P(L, 0, y), P(0, 0, y), top, STUFF.SLATE, 0, L, D); piece(O(L + a1, y - low - 0.2), O(-a0, y - low - 0.2), P(0, 0, y - low - 0.2), P(L, 0, y - low - 0.2), tc);
              if (open0) piece(P(0, 0, y - low - 0.2), O(0, y - low - 0.2), O(0, y - low), P(0, 0, y), tc); if (open1) piece(O(L, y - low - 0.2), P(L, 0, y - low - 0.2), P(L, 0, y), O(L, y - low), tc); to = idx;
            }
            for (let k = 0; k + 1 < ts.length; k++) {
              if (ts[k + 1] - ts[k] < 1e-4) continue;
              const x0 = ax + dx * ts[k], z0 = az + dz * ts[k], x1 = ax + dx * ts[k + 1], z1 = az + dz * ts[k + 1];
              const yb = foot((ts[k] + ts[k + 1]) / 2), y0_ = roofY(roof, x0, z0), y1_ = roofY(roof, x1, z1), h0 = G ? Math.min(y0_, eave) : y0_, h1 = G ? Math.min(y1_, eave) : y1_;
              if (bays.length) { // beside a bay and behind it the wall is laid out anew, so that no window is cut in half
                const m = (L * (ts[k] + ts[k + 1])) / 2, p0 = Math.max(0, ...cuts.filter((u) => u <= m)), p1 = Math.min(L, ...cuts.filter((u) => u > m)), dr = !over && at0 > p0 && at0 < p1;
                wall(x0, z0, x1, z1, L * ts[k] - p0, L * ts[k + 1] - p0, p1 - p0, y2, Math.max(y2, h0), Math.max(y2, h1), H, dr ? f : f & ~4, c, kind === 2 && shop ? sign : dr ? Math.round(((at0 - p0) / (p1 - p0)) * 255) : 0);
              } else { const m = (L * (ts[k] + ts[k + 1])) / 2, t = row?.find((t) => m < t.u1); asShop(() => wall(x0, z0, x1, z1, L * ts[k], L * ts[k + 1], L, yb, Math.max(yb, h0), Math.max(yb, h1), H, f, c, t?.name ?? (kind === 2 && shop ? sign : door)), t); }
              if (G) { // over the eave the wall stands in the foremost plane, with a ceiling over what lies back
                const m = L * ts[k], n = L * ts[k + 1], W = G.to - G.from, A = P(m, jut, 0), B = P(n, jut, 0);
                if (Math.max(y0_, y1_) > eave + 0.02) wall(A[0], A[2], B[0], B[2], m - G.from, n - G.from, W, eave, Math.max(eave, y0_), Math.max(eave, y1_), H, f & ~4, c);
                if (jut > 0.05) {
                  piece(P(n, jut, eave), P(m, jut, eave), P(m, 0, eave), P(n, 0, eave), c.map((v) => v * 0.6));
                  for (const [u, y, w] of [[m, y0_, 1], [n, y1_, -1]]) if (y > eave + 0.05 && Math.abs(u - (w > 0 ? G.from : G.to)) < 0.1 /* where the front steps, its own side wall stands there */ && (w > 0 ? k === 0 : k + 2 === ts.length)) for (const t of [0, 1]) { const Q = [P(u, t ? jut : 0, eave), P(u, t ? 0 : jut, eave), P(u, t ? 0 : jut, y), P(u, t ? jut : 0, y)]; piece(Q[0], Q[1], Q[2], Q[3], c); }
                }
              }
              // The roof reaches a little way over the front, with a board along its edge.
              if (kind === 2 && !plain && st !== STYLE.GARAGE && L > 3 && !hip) {
                to = fine;
                const m = L * ts[k], n = L * ts[k + 1], d = jut + 0.3, t = 0.05, w = 0.24, tc = st === STYLE.FRAME || K.plan && st === STYLE.GREYSTONE ? trim : metal;
                piece(P(m, d, y0_ - w), P(n, d, y1_ - w), P(n, d, y1_ + t), P(m, d, y0_ + t), tc);
                piece(P(m, d, y0_ + t), P(n, d, y1_ + t), P(n, 0, y1_ + t), P(m, 0, y0_ + t), top, STUFF.SLATE, 0, n - m, d);
                piece(P(n, d, y1_ - w), P(m, d, y0_ - w), P(m, 0, y0_ - w), P(n, 0, y1_ - w), tc);
                to = idx;
              }
            }
            if (K.back && !G && kind === 2 && !plain && L > 5 && !hip) for (const [m, k] of [[0, 1], [L, -1]] as const) { // the eave comes round the corner a little
              const y = roofY(roof, ax + ux * m, az + uz * m), w = 0.62 * k, d = 0.34, q = Math.abs(y - eave) < 0.4 && Math.abs(roofY(roof, ax + ux * (m + 2 * k), az + uz * (m + 2 * k)) - y) > 0.5; if (!q) continue;
              const [u0, u1] = k > 0 ? [m, m + w] : [m + w, m]; to = fine;
              piece(P(u0, d, y - 0.26), P(u1, d, y - 0.26), P(u1, d, y - 0.02), P(u0, d, y - 0.02), trim); piece(P(u0, d, y - 0.02), P(u1, d, y - 0.02), P(u1, 0, y + 0.2), P(u0, 0, y + 0.2), top); piece(P(u1, d, y - 0.26), P(u0, d, y - 0.26), P(u0, 0, y - 0.26), P(u1, 0, y - 0.26), trim);
              const e = k > 0 ? u1 : u0, A = P(e, d, y - 0.26), B = P(e, 0, y - 0.26), C = P(e, 0, y + 0.2), D = P(e, d, y - 0.02); if (k > 0) piece(A, B, C, D, trim); else piece(B, A, D, C, trim); to = idx;
            }
            // A window or two of its own in the gable, where there is room for it.
            const near = (t: number) => roofY(roof, ax + dx * t, az + dz * t);
            const mine = !G || G.at >= 0 && G.at < L, peak = G ? G.at / L : ts.reduce((m, t) => (roofY(roof, ax + dx * t, az + dz * t) > roofY(roof, ax + dx * m, az + dz * m) ? t : m), 0), y1 = roofY(roof, ax + dx * peak, az + dz * peak), over_ = K.plan || K.attic !== undefined || !(a as unknown as { page?: unknown[] }).page?.[b] ? G : null, left = peak * L - (over_?.from ?? 0), right = (over_?.to ?? L) - peak * L; // a gable over several walls has its point and its windows once; one of a page gets no windows that it did not have
            if (mine && kind === 2 && !plain && left > 1.2 && right > 1.2) {
              to = fine;
              const h = y1 - near(peak - 0.9 / L), m = peak * L;
              if (st === STYLE.FRAME && K.row % 3 < 2 && h > 0.3) { const y = y1 - 0.12, A = P(m - 0.9, jut + 0.26, y - h), B = P(m + 0.9, jut + 0.26, y1 - (y1 - near(peak + 0.9 / L)) - 0.12), T = P(m, jut + 0.26, y); piece(A, B, T, T, trim); piece(P(m - 0.05, jut + 0.27, y - h * 1.7), P(m + 0.05, jut + 0.27, y - h * 1.7), P(m + 0.05, jut + 0.27, y), P(m - 0.05, jut + 0.27, y), trim); }
              if (st === STYLE.CHURCH && h > 0.2 && crossOn(a, b)) { const y = y1 + 0.1; for (const [w, a, b] of [[0.09, 0, 1.7], [0.45, 1.0, 1.18]]) { piece(P(m - w, 0.06, y + a), P(m + w, 0.06, y + a), P(m + w, 0.06, y + b), P(m - w, 0.06, y + b), metal); piece(P(m + w, -0.06, y + a), P(m - w, -0.06, y + a), P(m - w, -0.06, y + b), P(m + w, -0.06, y + b), metal); } }
              to = idx;
            }
            // One window, two apart, two side by side, or two with a third between them that is higher.
            // Under a steep roof lies a whole floor: its windows stand on it, not under the ridge. A page keeps them where it saw them.
            const foot0 = Math.max(eave - 0.35, K.plan && kind === 2 && !pageOf(a, b) ? Math.min(y1 - 3.4, eave + 0.45) : y1 - 3.4);
            const lot = K.attic ? [0, 0.1, 0.7, 0.95, 0.1][K.attic] : K.plan && kind === 2 ? dice(K.row, 91) : 0.5, attic = (two: boolean): [number, number][] => (K.attic === 0 && kind === 2 ? [] : !two || lot < 0.3 ? [[0, 0]] : lot < 0.62 ? [[-0.68, 0], [0.68, 0]] : lot < 0.84 || Math.min(roofY(roof, ax + dx * (peak - 1.45 / L), az + dz * (peak - 1.45 / L)), roofY(roof, ax + dx * (peak + 1.45 / L), az + dz * (peak + 1.45 / L))) - 0.2 < foot0 + 1.35 ? [[-0.47, 0], [0.47, 0]] : [[-0.92, 0], [0, 0], [0.92, 0]]); // joined ones are narrower than one alone
            if (mine && kind >= 2 && st !== STYLE.GARAGE && st !== STYLE.CHURCH && left > 1.6 && right > 1.6) {
              const h = 1.35, under = (t: number) => roofY(roof, ax + dx * t, az + dz * t), low0 = foot0, far = K.attic ? 0.95 : 1.35, two = under(peak - far / L) - (K.attic ? 0.2 : 0.45) > low0 + h && under(peak + far / L) - (K.attic ? 0.2 : 0.45) > low0 + h, set = attic(two), w = set.length > 1 && Math.abs(set[0][0]) < 0.6 || set.length > 2 ? 0.37 : 0.46;
              if (K.attic === 4 && Math.min(under(peak - 0.66 / L), under(peak + 0.66 / L)) - 0.15 > low0 + 1.25) { // a wide window with a round top: a square one, and over it half a circle of trim with a dark one in it
                const u = peak * L, y = low0 + 0.72, round = (r: number, d: number, col: number[]) => { const q = [0, 1, 2, 3].map((k) => (k * Math.PI) / 6), at = (k: number, s: number) => P(u + s * r * Math.cos(q[k]), jut + d, y + r * Math.sin(q[k])); for (let k = 0; k < 3; k++) piece(at(k, -1), at(k, 1), at(k + 1, 1), k < 2 ? at(k + 1, -1) : at(k + 1, 1), col); };
const box = (l: number, r: number, y0: number, y1: number, d: number, col: number[]) => piece(P(u + l, jut + d, y0), P(u + r, jut + d, y0), P(u + r, jut + d, y1), P(u + l, jut + d, y1), col), glass = [30, 37, 44];
                round(0.72, 0.05, trim); box(-0.72, 0.72, low0 - 0.14, y, 0.05, trim); round(0.58, 0.06, glass); box(-0.58, 0.58, low0, y, 0.06, glass); box(-0.035, 0.035, low0, y + 0.57, 0.07, trim); box(-0.58, 0.58, y - 0.035, y + 0.035, 0.07, trim);
              } else if (Math.min(under(peak - (w + 0.15) / L), under(peak + (w + 0.15) / L)) - 0.3 > low0 + h) for (const [m, up] of set) {
                const mid = peak * L + m, low = low0 + up;
                piece(P(mid - w - 0.1, jut + 0.05, low - 0.12), P(mid + w + 0.1, jut + 0.05, low - 0.12), P(mid + w + 0.1, jut + 0.05, low + h + 0.14), P(mid - w - 0.1, jut + 0.05, low + h + 0.14), trim, STUFF.WINDOW, 0, 2 * w + 0.2, h + 0.26);
              }
            }
            continue;
          }
          const hw = hi + para, H = hw - o, tint = kind === 2 && shop ? sign : 0;
          /** The front from m to n: one piece for every door in it, so that windows and doors keep out of each other's way. */
          const run = (m: number, n: number, yb: number, yt: number, dr: boolean) => {
            if (joints) { const j = joints.find((u) => u > m + 0.02 && u < n - 0.02); if (j) { run(m, j, yb, yt, dr); run(j, n, yb, yt, dr); return; } }
            const D = dr ? F.doors.filter((d) => d > m && d < n) : [], cut = [m, ...D.slice(1).map((d, k) => (D[k] + d) / 2), n];
            for (let k = 0; k + 1 < cut.length; k++) { const s0 = cut[k], s1 = cut[k + 1]; if (st === STYLE.INDUSTRIAL) l2 = k === (cut.length - 2) >> 1 ? l2 & ~MARK.GARDEN : l2 | MARK.GARDEN; /* the name of the factory once and not over every door */ if (s1 - s0 > 0.02) wall(ax + ux * s0, az + uz * s0, ax + ux * s1, az + uz * s1, 0, s1 - s0, s1 - s0, yb, yt, yt, H, D.length ? f : f & ~4, brick(c, (s0 + s1) / 2), D.length && !tint ? at1((D[k] - s0) / (s1 - s0)) : tint); }
          };
          // A long front of flats was built as several houses, each with bricks of its own: where one ends and the next begins.
          const m0 = K.plan && kind === 2 && !roof && F.n > 2 && L > 40 ? Math.max(2, Math.round(L / 28)) : 0, joints = m0 ? Array.from({ length: m0 - 1 }, (_, k) => (Math.round(((k + 1) * F.n) / m0) * L) / F.n) : null;
          const brick = (c: number[], u: number) => { if (!joints) return c; const k = joints.filter((j) => j < u).length; if (!k) return c; const t = dice(K.row, 100 + k), l = [0.8, 1.14, 0.9, 1.05][(k + K.row) % 4]; return [c[0] * l, c[1] * l * (0.9 + 0.25 * t), c[2] * l * (0.9 + 0.2 * t)].map((v) => Math.min(235, Math.round(v))); };
          // Bays with a flat top reach up to the cornice, those behind a brick parapet end under it.
          const high = !on && (K.top === TOP.METAL || K.top === TOP.STONE || K.top === TOP.PIERS);
          if (bays.length) {
            // A bay takes the place of the wall behind it, so that no window is cut in half. Over a sidewalk it starts on the second floor.
            const over = shop ? SHOP_H + 0.05 : bays[0].kind === 5 ? K.b0 + fh - 0.12 : lifted(), y2 = over ? o + over : y0, t1 = high ? hw : hw - 0.55;
            if (over) { if (row) shopWall(y2, L, H); else run(0, L, y0, y2, true); }
            let from = lim0;
            for (const { u, w, d: D, kind: shape } of bays) {
              const u0 = u - w / 2, u1 = u + w / 2, in1 = inset(w);
              run(from, u0, y2, hw, !over); from = u1;
              if (on) { const m = P(u0, 0, 0), n = P(u1, 0, 0); oriel(u, w, D, y2, hi - 0.55, H, !!over); wall(m[0], m[2], n[0], n[2], 0, w, w, hi - 0.6, hw, hw, H, f & ~4, c); continue; } // a gable stands on this wall
              if (shape === 4) { // the entrance of a big building: a block that stands out and is higher than the wall
                const civic = st === STYLE.CIVIC, y = hw + (civic ? 0.25 : Math.max(0.8, 5.4 - H)), cc = civic ? trim : st === STYLE.INDUSTRIAL ? front : BLOCK[K.row % 7], R = [P(u0, -0.3, 0), P(u0, D, 0), P(u1, D, 0), P(u1, -0.3, 0)];
                for (let k = 0; k < 4; k++) { const m = R[k], n = R[(k + 1) % 4], l = k % 2 ? w : D + 0.3; wall(m[0], m[2], n[0], n[2], 0, l, l, k === 3 ? hw - 0.3 : y0, y, y, y - o, k === 1 ? 2 | GROUND | BAY | 4 : TRIM, cc, k === 1 ? (civic ? nameOf(K) : signOf(K.trade, sd)) : 0, k === 1 ? 1 : STUFF.PLAIN); }
                const q = (t: number, d: number, y: number) => P(t, d, y);
                piece(q(u0, D, y), q(u1, D, y), q(u1, -0.3, y), q(u0, -0.3, y), top);
                to = fine;
                const e = 0.12; piece(q(u0 - e, D + e, y - 0.28), q(u1 + e, D + e, y - 0.28), q(u1 + e, D + e, y + 0.04), q(u0 - e, D + e, y + 0.04), civic ? trim : metal); piece(q(u0 - e, D + e, y + 0.04), q(u1 + e, D + e, y + 0.04), q(u1 + e, D - 0.15, y + 0.04), q(u0 - e, D - 0.15, y + 0.04), civic ? trim : metal); piece(q(u1 + e, D + e, y - 0.28), q(u0 - e, D + e, y - 0.28), q(u0 - e, D, y - 0.28), q(u1 + e, D, y - 0.28), (civic ? trim : metal).map((v) => v * 0.7));
                if (civic) { piece(q(u0, D, y), q(u1, D, y), q(u, D, y + 1.15), q(u, D, y + 1.15), trim); piece(q(u1, D - 0.3, y), q(u0, D - 0.3, y), q(u, D - 0.3, y + 1.15), q(u, D - 0.3, y + 1.15), trim); piece(q(u, D, y + 1.15), q(u1, D, y), q(u1, D - 0.3, y), q(u, D - 0.3, y + 1.15), trim); piece(q(u0, D, y), q(u, D, y + 1.15), q(u, D - 0.3, y + 1.15), q(u0, D - 0.3, y), trim); }
                to = idx;
                continue;
              }
              const R = [P(u0, 0, 0), P(u0 + in1, D, 0), P(u1 - in1, D, 0), P(u1, 0, 0)], tin = shape === 5 ? crate : (shop || over) && dice(K.row, 60) < 0.45 ? metal : brick(front, u);
              for (let k = 0; k < 3; k++) { const m = R[k], n = R[k + 1], l = Math.hypot(n[0] - m[0], n[2] - m[2]); wall(m[0], m[2], n[0], n[2], 0, l, l, y2, t1, t1, H, 2 | (over ? 0 : GROUND) | (shop ? SHOP : 0) | BAY, tin); }
              const lid = (y: number, ny: number, cc: number[]) => { const Q = R.map((m) => [m[0], y, m[2]]); if (ny > 0) piece(Q[1], Q[2], Q[3], Q[0], cc); else piece(Q[2], Q[1], Q[0], Q[3], cc); };
              if (over) lid(y2, -1, trim);
              if (shape === 3) { // a pointed roof over the bay, a little wider than it
                to = fine;
                const y = t1 + 0.05, W = [P(u0 - 0.15, -0.3, y), P(u0 + in1 - 0.1, D + 0.2, y), P(u1 - in1 + 0.1, D + 0.2, y), P(u1 + 0.15, -0.3, y)], A = P(u, 0.1, y + 1.7), sl = SLATE[K.row % 4];
                for (let k = 0; k < 4; k++) piece(W[k], W[(k + 1) % 4], A, A, sl, STUFF.SLATE, 0, 2, 2);
                piece(W[2], W[1], W[0], W[3], metal);
                to = idx;
                lid(t1, 1, trim);
              } else if (!high) lid(t1, 1, trim);
              if (!high) { const m = P(u0, 0, 0), n = P(u1, 0, 0); wall(m[0], m[2], n[0], n[2], u0, u1, L, t1, hw, hw, H, TRIM, front, 0, STUFF.BRICK); }
              else lid(hw, 1, top);
            }
            run(from, lim1, y2, hw, !over);
          } else if (here && towered) asShop(() => turret(P, L, c, H, hw, f, sign));
          else if (lim0 || lim1 < L) { if (row) shopWall(o + SHOP_H + 0.05, L, H); else wall(ax, az, bx, bz, 0, L, L, y0, o + SHOP_H + 0.05, o + SHOP_H + 0.05, H, f, c, sign); run(lim0, lim1, o + SHOP_H + 0.05, hw, false); }
          else if (row) shopWall(hw, L, H);
          else if (K.type === TYPE.boxes && !ground && kind === 2 && L > 9 && (!hid.length || hid[0] < 0.01 && hid[1] > 0.99)) { // on the upper blocks a colour does for boxes
            const cut = [0, ...lateFront(K.type, L, 3, false, false, 0, dice(K.row, 51)).bays.flatMap((q) => [q.u - q.w / 2, q.u + q.w / 2]), L], yb = foot(0.5);
            for (let k = 0; k + 1 < cut.length; k++) { const m = cut[k], n = cut[k + 1]; wall(ax + ux * m, az + uz * m, ax + ux * n, az + uz * n, 0, n - m, n - m, yb, hw, hw, H, f, k % 2 ? crate : c); }
          } else if ((F.doors.length > 1 || joints) && !hid.length) run(0, L, y0, hw, true);
          else {
            const ts = [0, ...[...hid, ...gone].filter((t) => t > 0.001 && t < 0.999).sort((m, n) => m - n), 1];
            for (let k = 0; k + 1 < ts.length; k++) if (!gone.some((t, m) => !(m & 1) && (ts[k] + ts[k + 1]) / 2 > t && (ts[k] + ts[k + 1]) / 2 < gone[m + 1])) wall(ax + dx * ts[k], az + dz * ts[k], ax + dx * ts[k + 1], az + dz * ts[k + 1], L * ts[k], L * ts[k + 1], L, foot((ts[k] + ts[k + 1]) / 2), hw, hw, H, i === art ? f & ~3 : f, c, i === art ? pic : kind === 2 && shop ? sign : door);
          }
          // The parapet as one sees it from the roof and from the air. It stands a hand inside the edge: a neighbor's wall may stand on the edge itself.
          if (para && hi - lo > 0.3) { const mx = (dz / L) * 0.21, mz = (-dx / L) * 0.21, cy = kind === 2 ? hw : hw - 0.008; /* at the corners the stone of the front lies on the tiles of the side */ wall(bx + mx, bz + mz, ax + mx, az + mz, 0, L, L, hi, hw, hw, 1, TRIM, back, 0, STUFF.PLAIN); if (kind && L > 3) piece([ax, cy, az], [bx, cy, bz], [bx + mx, cy, bz + mz], [ax + mx, cy, az + mz], K.mark & MARK.OLD && kind !== 2 ? [138, 84, 64] : trim); }
          if (!home || st === STYLE.GARAGE || st === STYLE.DECK) continue;
          to = fine;
          if (joints) for (const u of joints) { const t = hw + 0.35; piece(P(u - 0.06, 0.05, y0), P(u + 0.06, 0.05, y0), P(u + 0.06, 0.05, hw - 0.4), P(u - 0.06, 0.05, hw - 0.4), metal); wall(ax + ux * (u - 0.2) + nx * 0.08, az + uz * (u - 0.2) + nz * 0.08, ax + ux * (u + 0.2) + nx * 0.08, az + uz * (u + 0.2) + nz * 0.08, 0, 0.4, 0.4, hw - 1, t, t, H, TRIM, brick(front, u + 1), 0, STUFF.BRICK); piece(P(u - 0.24, 0.12, t), P(u + 0.24, 0.12, t), P(u + 0.24, -0.25, t), P(u - 0.24, -0.25, t), trim); } // a pipe from the roof, and the wall between two of them
          if (!on) {
          // Where the front goes round a corner, its cornice does too: how far its outer edge reaches past the corner, per metre that it stands out.
          const turn = (m: number, n: number, end: number) => {
            if ((vf[m] & 3) !== 2) return null;
            const ex = vxy[n * 2] * 0.01 - vxy[m * 2] * 0.01, ez = vxy[n * 2 + 1] * 0.01 - vxy[m * 2 + 1] * 0.01, l = Math.hypot(ex, ez) || 1, mx = -ez / l, mz = ex / l;
            return Math.max(-1.5, Math.min(1.5, (end * (mx * ux + mz * uz)) / Math.max(0.2, 1 + mx * nx + mz * nz)));
          };
          const prev = i > s ? i - 1 : e - 1, next = j + 1 < e ? j + 1 : s, t0 = turn(prev, i, -1), t1 = turn(j, next, 1), c0 = t0 ?? 0, c1 = t1 ?? 0, corner = Math.abs(c0) > 0.3 || Math.abs(c1) > 0.3;
          if (L > (t0 === null && t1 === null ? 2.2 : 0.3) && K.top !== TOP.MANSARD && !(here && towered)) {
            // What runs along the edge of the roof and around the bays: a metal cornice, a stone one, or only the coping.
            const big = st === STYLE.TOWER_OLD || st === STYLE.CIVIC, tin = K.top === TOP.METAL, stone = K.top === TOP.STONE, slim = tin && K.era >= 1903 && st <= STYLE.COURTYARD, /* later ones are half as heavy */ d = big ? 0.75 : slim ? 0.28 : tin ? 0.46 : stone ? 0.3 : 0.07, t = hw + (tin && !slim ? 0.12 : 0.06), m = t - (big ? 0.5 : slim ? 0.16 : tin || stone ? 0.26 : 0.16), n = m - (slim ? 0.14 : tin ? 0.3 : 0.14), cc = tin ? metal : trim;
            const line: [number, number, number][] = [[lim0 || -c0 * d, 0, 0]];
            if (high || tin || stone) for (const { u, w, d: D } of bays) { const e = inset(w); line.push([u - w / 2, 0, -0.3 * d], [u - w / 2 + e, D, -0.3 * d], [u + w / 2 - e, D, 0.3 * d], [u + w / 2, 0, 0.3 * d]); }
            line.push([lim1 < L ? lim1 : L + c1 * d, 0, 0]);
            for (let k = 0; k + 1 < line.length; k++) {
              const [m0, d0, s0] = line[k], [m1, d1, s1] = line[k + 1];
              const A = P(m0 + s0, d0 + d, m), B = P(m1 + s1, d1 + d, m), up = (V: number[], y: number) => [V[0], y, V[2]];
              piece(A, B, up(B, t), up(A, t), cc);
              piece(up(A, t), up(B, t), P(m1, d1 - 0.22, t), P(m0, d0 - 0.22, t), cc);
              if (tin || stone) piece(B, A, P(m0, d0 + 0.02, n), P(m1, d1 + 0.02, n), cc.map((v) => v * 0.8));
              const cap = (u: number, y: number, d: number) => P(u, d, y); // its ends, a finger before the side walls: in one plane with them they would flicker
              if (!k && t0 === null) piece(cap(m0 - 0.012, m, -0.2), cap(m0 - 0.012, m, d), cap(m0 - 0.012, t, d), cap(m0 - 0.012, t, -0.2), cc);
              if (k + 2 === line.length && t1 === null) piece(cap(m1 + 0.012, m, d), cap(m1 + 0.012, m, -0.2), cap(m1 + 0.012, t, -0.2), cap(m1 + 0.012, t, d), cc);
            }
          }
          if (L > ((a as { page?: unknown[] }).page?.[b] ? 3.4 : 4.4) && !plain && (!corner || st === STYLE.CHURCH) && !lim0 && lim1 === L && L < (K.plan || K.mill ? 160 : 90) && ground) for (let part = 0, S = L / F.n; part < F.n; part++) {
            /** Brick over the edge of the roof, from one point of a line to the next, capped with stone, o metres out from the wall. */
            const raise = (line: [number, number][], o: number) => { for (let k = 0; k + 1 < line.length; k++) {
              const [m0, h0] = line[k], [m1, h1] = line[k + 1], lip = o + 0.05;
              if (m1 - m0 > 0.01) {
                const A = P(m0, o, 0), B = P(m1, o, 0), C = P(m1, o - 0.21, 0), D = P(m0, o - 0.21, 0);
                wall(A[0], A[2], B[0], B[2], m0, m1, L, hw, hw + h0, hw + h1, H, TRIM, front, 0, STUFF.BRICK); wall(C[0], C[2], D[0], D[2], m0, m1, L, hw, hw + h1, hw + h0, 1, TRIM, back, 0, STUFF.PLAIN);
                piece(P(m0, lip, hw + h0 - 0.1), P(m1, lip, hw + h1 - 0.1), P(m1, lip, hw + h1 + 0.04), P(m0, lip, hw + h0 + 0.04), trim); piece(P(m0, lip, hw + h0 + 0.04), P(m1, lip, hw + h1 + 0.04), P(m1, o - 0.24, hw + h1 + 0.04), P(m0, o - 0.24, hw + h0 + 0.04), trim);
              } else { const A = P(m0, o - (h1 > h0 ? 0.21 : 0), hw + Math.min(h0, h1)), B = P(m0, o - (h1 > h0 ? 0 : 0.21), hw + Math.min(h0, h1)), y = hw + Math.max(h0, h1); piece(A, B, [B[0], y, B[2]], [A[0], y, A[2]], trim); }
            } };
            // Crests over the middle of the front: steps, a low arch or a small gable. Or short piers at its ends and over the bays.
            const m = (part + 0.5) * S, nave = st === STYLE.CHURCH, w = nave ? S * 0.555 : Math.min(S * 0.36, 3.2), lift = nave ? Math.min(2.6, S * 0.2) : K.top === TOP.STEP ? 0.55 : 0.75;
            const line: [number, number][] | null = nave && (!(vf[i] & 4) || L > 34) ? null : K.top === TOP.STEP ? [[m - w, 0], [m - w, lift * 0.5], [m - w * 0.55, lift * 0.5], [m - w * 0.55, lift], [m + w * 0.55, lift], [m + w * 0.55, lift * 0.5], [m + w, lift * 0.5], [m + w, 0]]
              : K.top === TOP.CURVE ? [-1, -0.6, -0.2, 0.2, 0.6, 1].map((q) => [m + w * 0.8 * q, lift * Math.sqrt(1 - q * q * 0.98)] as [number, number]) : K.top === TOP.GABLE ? [[m - w * 0.9, 0], [m, lift * 1.25], [m + w * 0.9, 0]] : null;
            if (line) raise(line, 0);
            if (K.crest && F.n === 1 && !line) { // a gable or a low arch of tin over the middle of the cornice
              const w = Math.min(1.5, S * 0.2), y = hw + 0.12, d = 0.4, T: [number, number][] = K.crest === 1 ? [[-w, 0], [0, w * 0.55], [w, 0]] : [[-w, 0], [-w * 0.6, w * 0.4], [0, w * 0.55], [w * 0.6, w * 0.4], [w, 0]];
              for (let k = 0; k + 1 < T.length; k++) { const [a0, b0] = T[k], [a1, b1] = T[k + 1]; piece(P(m, d, y), P(m, d, y), P(m + a1, d, y + b1), P(m + a0, d, y + b0), metal); piece(P(m + a0, d + 0.05, y + b0 - 0.1), P(m + a1, d + 0.05, y + b1 - 0.1), P(m + a1, d + 0.05, y + b1 + 0.03), P(m + a0, d + 0.05, y + b0 + 0.03), metal.map((v) => Math.min(255, v * 1.25))); piece(P(m + a0, d + 0.05, y + b0 + 0.03), P(m + a1, d + 0.05, y + b1 + 0.03), P(m + a1, 0, y + b1 + 0.03), P(m + a0, 0, y + b0 + 0.03), metal); }
            }
            if (nave && line && crossOn(a, b)) for (const [cw, y0, y1] of [[0.09, 0, 1.6], [0.42, 0.95, 1.12]]) { const y = hw + lift * 1.25 + 0.03; for (const [o, k] of [[-0.05, 1], [-0.16, -1]]) piece(P(m - cw * k, o, y + y0), P(m + cw * k, o, y + y0), P(m + cw * k, o, y + y1), P(m - cw * k, o, y + y1), metal); }
            if (K.top === TOP.PIERS) {
              const pier = (u: number, w: number, h: number, o: number) => raise([[u - w / 2, 0], [u - w / 2, h], [u + w / 2, h], [u + w / 2, 0]], o), mine = bays.filter((q) => q.u > part * S && q.u < (part + 1) * S), wide = 0.75;
              for (const { u, w, d: D } of mine) { const e = inset(w); if (w - 2 * e > 1.3) { pier(u - w / 2 + e + wide * 0.35, wide * 0.7, 0.3, D); pier(u + w / 2 - e - wide * 0.35, wide * 0.7, 0.3, D); } }
              if (!part && (mine[0]?.u ?? 9) - (mine[0]?.w ?? 0) / 2 > wide + 0.1) pier(wide / 2, wide, 0.34, 0);
              if (part + 1 === F.n && L - (mine.at(-1)?.u ?? 0) - (mine.at(-1)?.w ?? 0) / 2 > wide + 0.1) pier(L - wide / 2, wide, 0.34, 0);
              if (!mine.length || F.n > 1) pier(m, 1.7, 0.42, 0);
            }
          }
          // The house number over the door, the next ones of a long building two further each. Now and then the year it was built, cut in stone.
          const num = a.bnum?.[b] ?? 0, flat4 = (u: number, y: number, w: number, h: number, o: number, c: number[], stuff: number, n: number) => piece(P(u - w / 2, o, y), P(u + w / 2, o, y), P(u + w / 2, o, y + h), P(u - w / 2, o, y + h), c, stuff, n >> 8, w, h, n & 255);
          if (num && ground && !plain) F.doors.forEach((u, k) => { const n = num + 4 * k, tall = grand(st, L, K.type); flat4(u, o + K.b0 + (tall ? 2.97 : 2.645), tall ? 0.5 : 0.4, tall ? 0.2 : 0.155, 0.03, [[28, 29, 31], [28, 29, 31], [36, 52, 84], [70, 58, 40]][sd % 4], STUFF.NUMBER, n); });
          if (K.flats > 1 && F.n === 1 && at0 && ground && !plain && !shop && st <= STYLE.MODERN) { // as many bells as flats, on a plate beside the door
            const n = Math.min(K.flats, 12), m = n > 6 ? 2 : 1, rows = Math.ceil(n / m), h = 0.07 + rows * 0.055, u = at0 + (at0 > L / 2 ? -1 : 1) * (twin ? 1.3 : grand(st, L, K.type) ? 1.68 : 0.86), y = o + K.b0 + 1.42 - h / 2;
            if (u > 0.15 && u < L - 0.15) { to = fine; flat4(u, y, m * 0.1 + 0.05, h, 0.03, [[122, 98, 58], [52, 53, 55], [150, 150, 146]][sd % 3], STUFF.PLAIN, 0); for (let k = 0; k < n; k++) flat4(u + (m > 1 ? (k % 2 - 0.5) * 0.1 : 0), y + 0.05 + Math.floor(k / m) * 0.055, 0.045, 0.026, 0.036, [214, 208, 192], STUFF.PLAIN, 0); to = idx; }
          }
          if (K.year > 1870 && K.year < 1936 && ground && !plain && L > 4.4 && st >= STYLE.BRICK && st <= STYLE.STORE && dice(K.row, 70) < 0.2 && F.n < 3) {
            const low = K.top === TOP.STONE || K.top === TOP.COPING, B = low && F.n === 1 ? bays[0] : undefined;
            if (low || K.top === TOP.GABLE || K.top === TOP.CURVE || K.top === TOP.STEP) flat4(B ? B.u : L / 2, low ? hi + para - 0.6 : hi + para - (K.top === TOP.STEP ? 0.02 : 0.1), 1.05, 0.36, (B ? B.d : 0) + 0.03, trim, STUFF.YEAR, K.year);
          }
          if (K.top === TOP.MANSARD && L > 4 && !plain) {
            const sl = SLATE[K.row % 4], y = hw + 0.05, y2 = y + (K.attic === 0 ? 1.3 : 1.9), d = K.attic === 0 ? 0.48 : 0.7, A = P(0, 0.12, y), B = P(L, 0.12, y), C = P(L, -d, y2), D = P(0, -d, y2), E = P(L, -d - 1.6, y2), G = P(0, -d - 1.6, y2);
            piece(A, B, C, D, sl, STUFF.SLATE, 0, L, 2); piece(D, C, E, G, top); piece(E, C, P(L, 0.12, y - 0.3), P(L, -d - 1.6, y - 0.3), side, STUFF.BRICK, 0, 2.4, 2); piece(D, G, P(0, -d - 1.6, y - 0.3), P(0, 0.12, y - 0.3), side, STUFF.BRICK, 0, 2.4, 2); piece(P(L, -d - 1.6, y - 0.3), P(0, -d - 1.6, y - 0.3), G, E, side);
            piece(P(0, 0.2, y - 0.25), P(L, 0.2, y - 0.25), P(L, 0.2, y + 0.1), P(0, 0.2, y + 0.1), metal); piece(P(0, 0.2, y + 0.1), P(L, 0.2, y + 0.1), P(L, 0, y + 0.1), P(0, 0, y + 0.1), metal); piece(P(L, 0.2, y - 0.25), P(0, 0.2, y - 0.25), P(0, 0, y - 0.25), P(L, 0, y - 0.25), metal);
            for (const m of K.attic === 0 ? [] : K.attic === 3 && L > 6 ? [L * 0.2, L / 2, L * 0.8] : K.attic === 1 ? [L / 2] : (K.attic ? L > 4.6 : L > 7) ? [L * 0.28, L * 0.72] : [L / 2]) { // so many dormers as a photo counts
              const w = 0.6, y3 = y + 1.45, q = y + 0.15, F0 = P(m - w, 0.06, q), F1 = P(m + w, 0.06, q), F2 = P(m + w, 0.06, y3), F3 = P(m - w, 0.06, y3), T = P(m, 0.12, y3 + 0.45), Z = P(m, -1, y3 + 0.45);
              piece(F0, F1, F2, F3, trim, STUFF.WINDOW, 0, 1.2, 1.3); piece(F3, F2, T, T, trim); piece(F1, P(m + w, -1, q), P(m + w, -1, y3), F2, sl); piece(P(m - w, -1, q), F0, F3, P(m - w, -1, y3), sl);
              piece(P(m + w + 0.1, 0.12, y3 - 0.05), P(m + w + 0.1, -1, y3 - 0.05), Z, T, sl, STUFF.SLATE, 0, 1, 1); piece(P(m - w - 0.1, -1, y3 - 0.05), P(m - w - 0.1, 0.12, y3 - 0.05), T, Z, sl, STUFF.SLATE, 0, 1, 1);
            }
          }
          }
          if (row && L > 2.8 && !plain) {
            // Awnings and signs that hang out over the sidewalk, never over the roadway. Each shop has its own.
            const box = (u: number, t: number, d0: number, d1: number, y0: number, y1: number, cc: number[], stuff: number = STUFF.PLAIN, q = 0, rim = metal) => { // something thin that stands out from the wall
              piece(P(u - t, d0, y0), P(u - t, d1, y0), P(u - t, d1, y1), P(u - t, d0, y1), cc, stuff, q, d1 - d0, y1 - y0); piece(P(u + t, d1, y0), P(u + t, d0, y0), P(u + t, d0, y1), P(u + t, d1, y1), cc, stuff, q, d1 - d0, y1 - y0);
              piece(P(u - t, d1, y0), P(u + t, d1, y0), P(u + t, d1, y1), P(u - t, d1, y1), rim); piece(P(u + t, 0.02, y0), P(u - t, 0.02, y0), P(u - t, d1, y0), P(u + t, d1, y0), rim);
            };
            row.forEach((t, k) => {
              if (t.home) return;
              const mid = (t.u0 + t.u1) / 2, p0 = P(mid, 1.5, 0), w = under(p0[0], p0[2]), roll = dice(sd, 40 + k), old = t.front === FRONT.MADE, word = (t.trade - 1) * 2, number = a.bnum?.[b] ?? 0;
              const flatU = t.way < 0 ? t.u0 + 0.92 : t.u1 - 0.92;
              if (t.way) { // the number over the door to the flats, and their bells
                if (number) piece(P(flatU - 0.2, 0.03, o + 2.76), P(flatU + 0.2, 0.03, o + 2.76), P(flatU + 0.2, 0.03, o + 2.915), P(flatU - 0.2, 0.03, o + 2.915), [28, 29, 31], STUFF.NUMBER, number >> 8, 0.4, 0.155, number & 255);
                piece(P(flatU + 0.53, 0.03, o + 1.3), P(flatU + 0.63, 0.03, o + 1.3), P(flatU + 0.63, 0.03, o + 1.55), P(flatU + 0.53, 0.03, o + 1.55), [150, 150, 146]);
              }
              if (w >= 1 && w <= 4) return;
              // Not into the house next door, whose wall may stand before this one, and over the heads of those who pass, also where the street rises along the front.
              const open = (u: number) => [0.3, 1.15].every((d) => { const c = P(u, d, 0); return Math.abs(c[0]) > 127 || Math.abs(c[2]) > 127 || free(c[0], c[2]); }); if (!open(mid)) return;
              let u0 = t.u0 + 0.32 + (t.way < 0 ? 1.22 : 0), u1 = t.u1 - 0.32 - (t.way > 0 ? 1.22 : 0); while (u0 < mid && !open(u0)) u0 += 0.25; while (u1 > mid && !open(u1)) u1 -= 0.25;
              const W = u1 - u0, over = W < 1.2 ? OVER.NONE : K.cloth !== undefined ? (t.over === OVER.NAMED ? OVER.NAMED : OVER.AWNING) : old ? (roll < 0.42 && t.trade ? OVER.AWNING : OVER.NONE) : t.over, rise = land ? Math.max(...[u0, mid, u1].map((u) => { const c = P(u, 1.1, 0); return land.at(c[0] + 128, c[2] + 128); })) - o : 0;
              if (over === OVER.AWNING || over === OVER.NAMED) {
                // The one with the name on it covers the sign and hangs lower and steeper.
                const by = over === OVER.NAMED, cc = K.cloth !== undefined ? rgb(K.cloth) : by ? NAMED[Math.floor(dice(sd, 50 + k) * NAMED.length)] : CLOTH[Math.floor(dice(sd, 50 + k) * CLOTH.length)], d = by ? 1.0 : 1.15, lift = Math.min(0.42, Math.max(0, rise + 2.25 - (by ? 2.68 : 2.26))) /* flatter, so that the sign over it stays free */, y = o + (by ? 3.94 : 3.12), z = y - (by ? 1.02 : 0.62) + lift, stuff = !by && dice(sd, 60 + k) < 0.35 ? STUFF.STRIPES : STUFF.CLOTH;
                piece(P(u0, d, z), P(u1, d, z), P(u1, 0.02, y), P(u0, 0.02, y), cc, by ? STUFF.NAMED : stuff, by ? t.name : 0, W, by ? 1.42 : 1); piece(P(u0, d, z - 0.24), P(u1, d, z - 0.24), P(u1, d, z), P(u0, d, z), cc, stuff, 0, W, 0.24);
                piece(P(u1, d, z), P(u0, d, z), P(u0, 0.02, y - 0.05), P(u1, 0.02, y - 0.05), cc.map((q) => 40 + q * 0.75), STUFF.CLOTH); const A = P(u0, 0.02, y), B = P(u1, 0.02, y);
                piece(P(u0, 0.02, z), P(u0, d, z), A, A, cc, STUFF.CLOTH); piece(P(u1, d, z), P(u1, 0.02, z), B, B, cc, STUFF.CLOTH);
              } else if (over === OVER.SLAB) { // a thin roof of metal, on a level with the head of the panes
                const y = o + 3.0, d = 1.1, h = 0.13; piece(P(u0, d, y), P(u1, d, y), P(u1, d, y + h), P(u0, d, y + h), metal); piece(P(u0, d, y + h), P(u1, d, y + h), P(u1, 0.02, y + h), P(u0, 0.02, y + h), metal); piece(P(u1, d, y), P(u0, d, y), P(u0, 0.02, y), P(u1, 0.02, y), metal.map((q) => q * 0.8));
                piece(P(u0, 0.02, y), P(u0, d, y), P(u0, d, y + h), P(u0, 0.02, y + h), metal); piece(P(u1, d, y), P(u1, 0.02, y), P(u1, 0.02, y + h), P(u1, d, y + h), metal);
              }
              const tall = Q.n > 1 && hw - o > 8.4, hangs = !k && tall && !(old && over) && dice(sd, 73) < (old ? 0.3 : 0.12), cc = CLOTH[Math.floor(dice(sd, (hangs || !old ? 74 : 50) + k) * CLOTH.length)];
              if (t.name === LEASE || !t.trade) return;
              if (hangs) { const y = o + 4.5, h = Math.min(4.4, hw - y - 1); box(0.36, 0.07, 0.18, 1, y, y + h, cc, STUFF.SIGN, word, metal); } // a tall one that hangs upright over the sidewalk
              else if (old ? !over && roll > 0.74 : dice(sd, 76 + k) < 0.24) { const y = o + (over && Q.n > 1 && hw - o > 6.4 ? 4.4 : 3.3); if (!over || Q.n > 1 && hw - o > 6.4) { const sq = dice(sd, 78 + k) < 0.4; box(t.u0 + 0.34, 0.05, 0.12, sq ? 0.84 : 1.07, y, y + (sq ? 0.5 : 0.62), cc, STUFF.SIGN, word); } }
              if (old || over) return;
              if (t.trade === 7 && dice(sd, 80 + k) < 0.4) { // a striped pole
                const u = t.u0 + (t.way < 0 ? 1.56 : 0.2), y = o + 1.55, R = [P(u - 0.08, 0.06, y), P(u, 0.24, y), P(u + 0.08, 0.06, y)], up = (V: number[]) => [V[0], y + 0.85, V[2]]; for (const m of [0, 1]) piece(R[m + 1], up(R[m + 1]), up(R[m]), R[m], [150, 26, 30], STUFF.STRIPES, 0, 3, 0.2); // the stripes run round it
                piece(up(R[0]), up(R[1]), up(R[2]), up(R[2]), metal); piece(R[2], R[1], R[0], R[0], metal);
              }
              if (t.front !== FRONT.NEW && t.front !== FRONT.METAL && dice(sd, 82 + k) < 0.3) for (let m = Math.max(2, Math.round(W / 1.9)), q = 0; q < m; q++) { // lamps on arms over the sign
                const u = u0 + ((q + 0.5) * W) / m, y = o + 4.05, r = 0.15, T = P(u, 0.46, y + 0.17), lo = P(u - r, 0.32, y - 0.03), l2 = P(u + r, 0.32, y - 0.03), l3 = P(u, 0.64, y - 0.03);
                piece(P(u - 0.025, 0.46, y + 0.2), P(u + 0.025, 0.46, y + 0.2), P(u + 0.025, 0.02, y + 0.34), P(u - 0.025, 0.02, y + 0.34), metal); piece(P(u - 0.025, 0.02, y + 0.29), P(u + 0.025, 0.02, y + 0.29), P(u + 0.025, 0.46, y + 0.15), P(u - 0.025, 0.46, y + 0.15), metal);
                piece(lo, l3, T, T, SHADE); piece(l3, l2, T, T, SHADE); piece(l2, l3, lo, lo, [235, 214, 170], STUFF.CLOTH);
              }
            });
          }
          to = idx;
        }
      }
      const cap = (ring: number[], y: number, ny: number, c: number[], f: number, hs: number[] = [], lv = levels) => {
        const t = earcut(ring, hs), k = v, m = hs.length ? hs[0] * 2 : ring.length; let bl = 0, ax = 0, az = 0, ux = 1, uz = 0, deep = 0;
        if (f & ROOF) { // measured along the longest wall and in from it, as in onRoof of houseTrim.ts: the seams and the border of the roof go by that
          for (let i = 0; i < m; i += 2) { const j = (i + 2) % m, l = Math.hypot(ring[j] - ring[i], ring[j + 1] - ring[i + 1]); if (l > bl) { bl = l; ax = ring[i]; az = ring[i + 1]; ux = (ring[j] - ax) / l; uz = (ring[j + 1] - az) / l; } }
          for (let i = 0; i < m; i += 2) deep = Math.max(deep, (ring[i] - ax) * uz - (ring[i + 1] - az) * ux);
        }
        for (let i = 0; i < ring.length; i += 2) { const x = ring[i] - ax, z = ring[i + 1] - az; vert(ring[i], y, ring[i + 1], 0, ny, 0, c, x * ux + z * uz, x * uz - z * ux, bl, deep, f, lv, s8); }
        if (ny > 0) capIndices(ring, t, k, idx);
        else for (let i = 0; i < t.length; i += 3) {
          const [m, n, o2] = [t[i], t[i + 1], t[i + 2]], cr = (ring[n * 2] - ring[m * 2]) * (ring[o2 * 2 + 1] - ring[m * 2 + 1]) - (ring[o2 * 2] - ring[m * 2]) * (ring[n * 2 + 1] - ring[m * 2 + 1]);
          if (cr < 0) idx.push(k + m, k + o2, k + n); else idx.push(k + m, k + n, k + o2);
        }
      };
      // The towers of churches are measured up to where their pointed roof begins.
      if (st === STYLE.CHURCH && !ground && !roof && hi - g > 12 && !(bflag[b] & 16)) {
        const n = holes.length ? holes[0] : flat.length / 2; let ux = 1, uz = 0, best = 0;
        for (let i = 0; i < n; i++) { const j = (i + 1) % n, dx = flat[j * 2] - flat[i * 2], dz = flat[j * 2 + 1] - flat[i * 2 + 1], l = Math.hypot(dx, dz); if (l > best) { best = l; ux = dx / l; uz = dz / l; } }
        let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (let i = 0; i < n; i++) { const m = flat[i * 2] * ux + flat[i * 2 + 1] * uz, q = -flat[i * 2] * uz + flat[i * 2 + 1] * ux; a0 = Math.min(a0, m); a1 = Math.max(a1, m); b0 = Math.min(b0, q); b1 = Math.max(b1, q); }
        const w = a1 - a0, d = b1 - b0, thin = Math.min(w, d), mx = (a0 + a1) / 2, mz = (b0 + b1) / 2, at = (m: number, q: number, y: number) => [m * ux - q * uz, y, m * uz + q * ux], C = at(mx, mz, 0);
        const over = bp0[b + 1] - 1 > q && Array.from({ length: bp0[b + 1] - q - 1 }, (_, k) => q + 1 + k).some((p) => { if (pz1[p] < pz1[q] + 30) return false; const s = rv0[pr0[p]], e = rv0[pr0[p] + 1]; let x = 0, z = 0; for (let i = s; i < e; i++) { x += (vxy[i * 2] * 0.01) / (e - s); z += (vxy[i * 2 + 1] * 0.01) / (e - s); } return Math.hypot(x - C[0], z - C[2]) < thin; });
        if (!over && thin > 2.6 && w * d < 120 && Math.max(w, d) < 1.7 * thin) {
          const y = hi + para + 0.02, o = 0.3, h = Math.min(11, thin * (1.1 + 0.6 * dice(sd, 88))), sl = dice(sd, 89) < 0.4 ? [88, 122, 108] : SLATE[K.row % 4], R = [at(a0 - o, b0 - o, y), at(a0 - o, b1 + o, y), at(a1 + o, b1 + o, y), at(a1 + o, b0 - o, y)], T = [C[0], y + h, C[2]]; l2 = 0;
          for (let k = 0; k < 4; k++) { const A = R[k], B = R[(k + 1) % 4], low = (V: number[]) => [V[0], V[1] - 0.24, V[2]]; piece(A, B, T, T, sl, STUFF.SLATE, 0, Math.hypot(A[0] - B[0], A[2] - B[2]), h); piece(low(A), low(B), B, A, trim); }
          if (crossOn(a, b)) for (const [cw, c0, c1] of [[0.07, -0.2, 1.5], [0.4, 0.85, 1.0]]) for (const k of [1, -1]) piece([T[0] - ux * cw * k, T[1] + c0, T[2] - uz * cw * k], [T[0] + ux * cw * k, T[1] + c0, T[2] + uz * cw * k], [T[0] + ux * cw * k, T[1] + c1, T[2] + uz * cw * k], [T[0] - ux * cw * k, T[1] + c1, T[2] - uz * cw * k], metal);
        }
      }
      if (!roof) {
        cap(flat, hi, 1, top, ROOF, holes);
        if (canopy || !ground && q === bp0[b]) cap(flat, y0, -1, top.map((q) => q * 0.6), TRIM, holes, 0);
        continue;
      }
      for (const { ring, n, tn, dn } of roofPlanes(holes.length ? flat.slice(0, holes[0] * 2) : flat, roof)) {
        const t = earcut(ring), k = v;
        for (let i = 0; i < ring.length; i += 2) { const x = ring[i], z = ring[i + 1]; vert(x, roofY(roof, x, z) + 0.02, z, n[0], n[1], n[2], top, tn[0] * x + tn[1] * z, dn[0] * x + dn[1] * z, 0, 1, ROOF, levels, s8); }
        capIndices(ring, t, k, idx);
      }
    }
  }
  const big = bigs.n, shell = big + idx.n;
  const all = new Uint32Array(shell + fine.n);
  all.set(bigs.done() as Uint32Array); all.set(idx.done() as Uint32Array, big); all.set(fine.done() as Uint32Array, shell);
  return { pos: pos.done() as Float32Array, nrm: nrm.done() as Int8Array, col: col.done() as Uint8Array, uv: uv.done() as Int16Array, inf: inf.done() as Uint8Array, lk: lk.done() as Uint8Array, idx: packIndex(all, v), shell, big, own: (own[nb] = v, own) };
}
