import { M } from '../../game/art';
import { Bay } from './bay';
import { Kit, PAINT, Signs, UP, shade } from './kit';
import { FRAMES, GALLERY_Y, RAMPS, S_WALL, at, street, type P2 } from './plan';

/** The street front of the grandstand as it looks since its restoration: stucco with pairs of small dark windows under a band of brick, a green
 *  steel frame before it with the open gallery on top, clay tiles over the gates, and tall iron fences where the ramps climb behind. */
export const TERRACE_BAYS = [11, 14], MARQUEE_K = 26;
/** Heights: head of the gates, edge and top of the tiles, foot and top of the brick, top of the beam, of the rail on it, foot of the pale band under the eave. */
export const GATE_TOP = 11.2, Y_EAVE = 11.45;
const Y_TILE = 12.3, Y_BRICK = 15.15, Y_BEAM = 15.8, Y_RAIL = 16.62, Y_HAND = 17.5, Y_BAND = 20.72;
/** The wall stands this far before the line of the plan, and is this thick. */
const PROUD = 0.2, IN = -0.5;
export const STUCCO = 0xd3cbae, STEEL = PAINT.steel, TILE = 0xb05a43;
const SILL = 0xefece3, GLASS = 0x2b343a, SASH = 0x24332c, BAND = 0xe3dfd2;

/** Frames at which a column stands before the wall. Where the stands bend they are far apart at the street, so three bays share two frames there, or four share three. */
export const COLS: number[] = [];
for (let k = 0; k <= FRAMES; k++) { if (k <= 20 || (k >= 32 && k <= 36) || k >= 39) COLS.push(k); else if (k === 21) for (let i = 1; i < 18; i++) COLS.push(20 + (i * 2) / 3); else if (k === 37) for (let i = 1; i < 4; i++) COLS.push(36 + i * 0.75); }
const LINE = COLS.map((k): P2 => at(k, S_WALL + PROUD));
/** Bay `i` between two columns, straight, in the frame of a kit. */
export const bayAt = (K: Kit, i: number) => Bay.chain(K, LINE.map(([x, z]): P2 => [x - K.x, z - K.z]), i);

/** Poles that lean out over the sidewalk on both sides of the marquee, from the columns: foot and top. */
export const SLANTS = [24, 74 / 3, 76 / 3, 80 / 3, 82 / 3, 28].map((k) => ({ foot: [...at(k, S_WALL + 0.62), 13.7] as [number, number, number], top: [...at(k, S_WALL + 4.3), 18.1] as [number, number, number] }));

const isRamp = (k: number) => RAMPS.some((r) => k >= Math.min(r.a, r.b) - 0.01 && k < Math.max(r.a, r.b) - 0.01);
export type Kind = 'gate' | 'covered' | 'iron' | 'wall' | 'store' | 'tickets';
const covers = (k: number) => (k >= 10 && k < 16) || (k >= 41 && k < 49); // behind the gate house on the plaza, and behind the glass hall on Addison Street
const kindOf = (k: number): Kind => ((k >= 23.99 && k < 27.99) || k === 12 || k === 13 ? 'gate' : covers(k) ? 'covered' : k > 20.5 && k < 21.99 ? 'tickets' : k > 27.99 && k < 29.99 ? 'store' : isRamp(k) || (k >= 16 && k < 20.5) || (k >= 44 && k < 47) ? 'iron' : 'wall');

/** What a bay is made of up to the rail of the gallery: `kind` of ground floor and of the floor above, ground height, a number to vary it by, whether a ramp climbs behind it,
 *  whether its tiles reach far out, and a door from the gallery onto the terrace. */
export interface Spec { kind: Kind; g: number; i: number; ramp?: boolean; deep?: boolean; door?: boolean; /** Another building stands in front: nothing shows but the way in. */ covered?: boolean; /** Ends that show: 'l' and 'r' where the neighbour has no piers, 'L' and 'R' where the wall ends altogether. */ ends?: string }
/** Everything of a bay below the open gallery. `B` belongs to the model of the street, `V` to that of the gallery. */
export function lower(B: Bay, V: Bay, signs: Signs, { kind, g, i, ramp = false, deep = false, door = false, covered = kind === 'covered', ends = '' }: Spec) {
  const K = B.K, w = B.w, m = w / 2, lo = g - 0.6, dim = shade(STUCCO, 0.72), sides: P2[] = door ? [[0, m - 1.2], [m + 1.2, w]] : [[0, w]];
  // ---- street level
  if (kind === 'gate') {
    const p = 0.55;
    for (const [u0, u1, s] of [[0, p, 'klb'], [w - p, w, 'krb']] as const) { B.box(u0, u1, lo, Y_TILE, IN, 0, STUCCO, M.CONCRETE, s + 't').back(u0, u1, lo, 12, IN, dim, M.CONCRETE).box(u0, u1, lo, g + 0.42, 0, 0.07, PAINT.stone, M.CONCRETE, s); B.solid(u0, u1, g - 1, 21.6, IN, 0.06); }
    B.rect(p, w - p, GATE_TOP, Y_TILE, 0, STUCCO, M.CONCRETE).back(p, w - p, GATE_TOP, 12, IN, dim, M.CONCRETE).level(p, w - p, IN, 0, GATE_TOP, dim, M.CONCRETE, true).solid(p, w - p, GATE_TOP, 21.6, IN, 0);
    // Leaves of cast iron, folded back against the piers: a dense lattice with a plate at the foot.
    for (const [u, e] of [[p + 0.05, 1], [w - p - 0.05, -1]]) { const q = (d: number, y: number, o = 0) => B.p(u + e * o, g + y, d), T = K.thin; K.fence(q(-0.55, 0)[0], q(-0.55, 0)[2], q(-1.95, 0)[0], q(-1.95, 0)[2], g - 0.5, g + 2.9); for (let j = 0; j <= 4; j++) K.bar(q(-0.55 - j * 0.35, 0.06), q(-0.55 - j * 0.35, 2.85), j % 4 ? 0.035 : 0.07, STEEL); for (const y of [0.1, 0.62, 1.5, 2.36, 2.85]) K.bar(q(-0.55, y), q(-1.95, y), 0.055, STEEL); T.quad(q(-0.55, 0.1), q(-1.95, 0.1), q(-1.95, 0.62), q(-0.55, 0.62), shade(STEEL, 0.85)); for (let j = 0; j < 4; j++) for (const [a, b] of [[1.5, 2.36], [2.36, 1.5]]) K.rod(q(-0.55 - j * 0.35, a), q(-0.9 - j * 0.35, b), 0.04, STEEL); }
  } else if (kind !== 'covered') {
    const slots = kind === 'iron' || kind === 'wall', leaf = kind === 'wall' && i % 3 === 1 && w > 5, holes: [number, number, number, number][] = [];
    if (leaf) holes.push([m - 1.15, m + 1.15, lo, g + 2.45]); else if (slots) for (const e of [-1.35, 0, 1.35]) holes.push([m + e - 0.24, m + e + 0.24, g + 1.2, g + 2.35]);
    if (kind === 'store') holes.push([0.75, w - 0.75, g + 0.5, g + 2.75]);
    if (kind === 'tickets') for (const e of [-1.3, 0, 1.3]) holes.push([m + e - 0.45, m + e + 0.45, g + 0.95, g + 2.15]);
    if (ramp) B.wall(0, w, lo, Y_TILE, IN, 0, STUCCO, M.CONCRETE, holes, dim); else B.skin(0, w, lo, Y_TILE, 0, 0.28, STUCCO, M.CONCRETE, holes);
    if (leaf) { const [u0, u1, , y1] = holes[0]; B.rect(u0, u1, lo, y1, -0.26, STEEL).box(u0 - 0.1, u1 + 0.1, y1, y1 + 0.16, 0, 0.05, SILL, 0); B.rect(m - 0.02, m + 0.02, g, y1, -0.25, shade(STEEL, 0.5)); for (const e of [-0.6, 0.6]) B.rect(m + e - 0.22, m + e + 0.22, g + 1.35, g + 2.05, -0.245, GLASS, M.GLASS); }
    else if (slots && !ramp) for (const [u0, u1, y0, y1] of holes) B.rect(u0, u1, y0, y1, -0.26, shade(STUCCO, 0.42));
    if (kind === 'store') store(B, signs, holes[0], i, g);
    if (kind === 'tickets') { for (const [u0, u1, y0, y1] of holes) { B.rect(u0, u1, y0, y1, -0.2, GLASS, M.WINDOW).box(u0 - 0.06, u1 + 0.06, y0 - 0.08, y0, 0, 0.26, STEEL); B.strip((u0 + u1) / 2, y0, (u0 + u1) / 2, y1, -0.18, 0.04, SASH).strip(u0, y0 + 0.3, u1, y0 + 0.3, -0.18, 0.05, SASH); } signs.put(signs.text('TICKETS', 6, '#5a4f36', '#cdc6b4', 72, { size: 0.9, weight: 800 }), B.p(m, g + 2.72, 0.02), B.right, UP, 3, 0.5); }
    // Plinth, and piers that lean against the wall under caps of tile.
    B.box(0, w, lo, g + 0.35, 0, 0.06, PAINT.stone, M.CONCRETE, 'klrb'); B.solid(0, w, g - 1, door ? 15.6 : 21.6, IN, 0);
    if (!deep) for (const [u0, u1, e] of [[0, 0.42, 1], [w - 0.42, w, 0]]) { const D = K.draw, a = 0.42, b = 0.2, q = (u: number, y: number, d: number) => B.p(u, y, d), u = e ? u1 : u0; D.quad(q(u0, lo, a), q(u1, lo, a), q(u1, Y_EAVE, b), q(u0, Y_EAVE, b), STUCCO, M.CONCRETE); const s = [q(u, lo, 0), q(u, lo, a), q(u, Y_EAVE, b), q(u, Y_EAVE, 0)]; if (e) s.reverse(); D.quad(s[0], s[1], s[2], s[3], STUCCO, M.CONCRETE); if (ends.toLowerCase().includes(e ? 'l' : 'r')) { const v = e ? u0 : u1, t = [q(v, lo, 0), q(v, lo, a), q(v, Y_EAVE, b), q(v, Y_EAVE, 0)]; if (!e) t.reverse(); D.quad(t[0], t[1], t[2], t[3], STUCCO, M.CONCRETE); } B.solid(u0, u1, g - 1, Y_EAVE, 0, a - 0.05); }
  } else B.solid(0, w, g - 1, door ? 15.6 : 21.6, IN, 0);
  // ---- tiles
  if (!covered) tiles(B, deep ? (i % 2 ? 1.5 : 1.3) : 0.55, deep, i, ends.toLowerCase());
  for (const [t, u] of [['L', 0], ['R', w]] as const) if (ends.includes(t)) { if (!covered) B.side(u, lo, Y_BRICK, IN, 0, STUCCO, M.CONCRETE, u > 0).side(u, Y_BRICK, Y_BEAM, IN, 0, PAINT.brick, M.BRICK, u > 0).side(u, Y_TILE - 0.35, Y_BEAM, 0, 0.42, STEEL, 0, u > 0); V.side(u, Y_BEAM, Y_RAIL, IN, 0.36, STEEL, 0, u > 0); }
  // ---- the floor above: windows, or iron
  if (covered) {
    const sill: [number, number, number, number][] = door ? [[m - 1.2, m + 1.2, GALLERY_Y - 0.02, Y_BEAM + 0.6]] : [];
    B.skin(0, w, Y_EAVE, Y_BEAM + 0.3, 0, 0, STUCCO, M.CONCRETE, sill); if (ramp) B.back(0, w, lo, Y_BEAM, IN, dim, M.CONCRETE);
  } else if (kind === 'iron') iron(B, ramp);
  else {
    const hs = (w > 8 ? [-3.1, -1.05, 1.05, 3.1] : [-1.02, 1.02]).map((e): [number, number, number, number] => [m + e - 0.47, m + e + 0.47, 12.92, 14.55]);
    B.skin(0, w, Y_TILE, Y_BRICK, 0, 0.16, STUCCO, M.CONCRETE, hs).rect(0, w, Y_BRICK, Y_BEAM, 0, PAINT.brick, M.BRICK);
    for (const [n, [u0, u1, y0, y1]] of hs.entries()) { const c = (u0 + u1) / 2; B.rect(u0, u1, y0, y1, -0.15, GLASS, (i * 3 + n) % 4 ? M.GLASS : M.WINDOW); for (const u of [u0 + 0.04, u1 - 0.04]) B.rect(u - 0.04, u + 0.04, y0, y1, -0.12, SASH); for (const y of [y0 + 0.04, (y0 + y1) / 2, y1 - 0.05]) B.rect(u0, u1, y - 0.045, y + 0.045, -0.115, SASH); B.box(c - 0.62, c + 0.62, y0 - 0.12, y0, 0, 0.12, SILL, 0); }
  }
  // ---- steel: a column at each end, the beam with its flanges, the rail on it with wire mesh
  if (!covered) columns(B, Y_TILE - 0.35, Y_BEAM, false);
  for (const [u0, u1] of sides) {
    const f = shade(STEEL, 1.08), l = u0 ? '' : 'l', r = u1 < w ? '' : 'r';
    V.box(u0, u1, Y_BEAM, Y_BEAM + 0.09, 0, 0.36, f, 0, `kt${l}${r}`).rect(u0, u1, Y_BEAM + 0.09, Y_RAIL - 0.09, 0.2, STEEL).box(u0, u1, Y_RAIL - 0.09, Y_RAIL, 0.2, 0.36, f, 0, `kt${l}${r}`).level(u0, u1, IN, 0.36, Y_RAIL, f).back(u0, u1, 15.68, Y_RAIL, IN, shade(STEEL, 0.85));
    if (ramp) V.level(u0, u1, IN, 0.1, 15.68, dim, M.CONCRETE, true);
    if (door) V.side(u0 ? u0 : u1, 15.6, Y_RAIL, IN, 0.36, STEEL, 0, !u0);
    const n = Math.max(1, Math.round((u1 - u0) / 1.45)), d = -0.12;
    V.K.bar(V.p(u0, Y_HAND, d), V.p(u1, Y_HAND, d), 0.075, STEEL, 0, door ? 3 : 0); V.strip(u0, Y_RAIL + 0.12, u1, Y_RAIL + 0.12, d, 0.05, STEEL);
    for (let j = u0 ? 0 : 1; j < n + (u1 < w ? 1 : 0); j++) { const u = u0 + ((u1 - u0) * j) / n; V.strip(u, Y_RAIL, u, Y_HAND, d, 0.06, STEEL); }
    V.K.thin.quad(V.p(u0, Y_RAIL + 0.12, d), V.p(u1, Y_RAIL + 0.12, d), V.p(u1, Y_HAND, d), V.p(u0, Y_HAND, d), shade(STEEL, 0.9), M.CHAINLINK);
  }
}
/** Halves of the two columns at the ends of a bay: a wide plate in front, the web behind it. `free` ones stand in the open and are seen from behind too. */
function columns(B: Bay, y0: number, y1: number, free: boolean) {
  const w = B.w;
  for (const [u0, u1, e] of [[0, 0.21, 1], [w - 0.21, w, 0]]) {
    const web = e ? 0.09 : w - 0.09, edge = e ? u1 : u0;
    B.rect(u0, u1, y0, y1, 0.42, STEEL).side(edge, y0, y1, 0.36, 0.42, STEEL, 0, !!e).side(web, y0, y1, free ? IN : 0, 0.36, shade(STEEL, 0.9), 0, !!e);
    if (free) B.back(u0, u1, y0, y1, 0.36, shade(STEEL, 0.8)).back(u0, u1, Y_RAIL, y1, IN, STEEL).rect(u0, u1, Y_RAIL, y1, IN + 0.05, STEEL).side(edge, Y_RAIL, y1, IN, IN + 0.05, STEEL, 0, !!e);
  }
}

/** Two models: `street` is everything below the gallery, `upper` the open gallery itself. */
export function facade(signs: Signs): { street: Kit; upper: Kit } {
  const K = new Kit(), U = new Kit(), chain = LINE.map(([x, z]): P2 => [x - K.x, z - K.z]);
  const reach = (k: number) => { const q = kindOf(k); return q === 'gate' || q === 'store' || q === 'tickets' || (k > 21 && k < 31.9); }, n = COLS.length - 1;
  for (let i = 0; i < n; i++) {
    const k = COLS[i], kind = kindOf(k), deep = reach(k), ends = `${i ? (reach(COLS[i - 1]) !== deep || covers(COLS[i - 1]) ? 'l' : '') : 'L'}${i < n - 1 ? (reach(COLS[i + 1]) !== deep || covers(COLS[i + 1]) ? 'r' : '') : 'R'}`, B = Bay.chain(K, chain, i), V = Bay.chain(U, chain, i), w = B.w, m = w / 2, door = TERRACE_BAYS.includes(k);
    lower(B, V, signs, { kind, g: Math.min(street(k), street(COLS[i + 1])), i, ramp: isRamp(k), door, covered: covers(k), deep, ends });
    columns(V, Y_BEAM, Y_BAND + 0.1, true);
    V.strip(0, 20.3, w, 20.3, -0.2, 0.16, STEEL).strip(0, Y_BAND - 1.4, w * 0.16, 20.3, -0.2, 0.09, STEEL).strip(w, Y_BAND - 1.4, w * 0.84, 20.3, -0.2, 0.09, STEEL); // knee braces up to the beam
    // Right under the edge of the roof: pale panels between green flanges at the corner, a pale lattice girder along both sides.
    V.box(0, w, Y_BAND, Y_BAND + 0.17, 0.26, 0.52, STEEL, 0, 'klr');
    if (k > 20.5 && k < 31.9) V.rect(0, w, Y_BAND + 0.17, 21.75, 0.45, BAND).back(0, w, Y_BAND, 21.75, 0.26, shade(STEEL, 0.7));
    else { const n = Math.max(3, Math.round(w / 1.12)), y0 = Y_BAND + 0.2, y1 = 21.66, g = shade(BAND, 0.92); V.back(0, w, Y_BAND + 0.17, 21.75, 0.25, 0x3a4640).rect(0, w, Y_BAND + 0.17, 21.75, 0.27, 0x35403b); for (let j = 0; j < n; j++) { const a = (w * j) / n, b = (w * (j + 1)) / n; V.strip(a, y0, b, y1, 0.42, 0.1, g).strip(a, y1, b, y0, 0.43, 0.1, g); } V.strip(0, y0, w, y0, 0.44, 0.1, g).strip(0, y1, w, y1, 0.44, 0.1, g); }
    for (const [u0, u1, e] of [[0, 0.16, 1], [w - 0.16, w, 0]]) V.rect(u0, u1, Y_BAND + 0.17, 21.75, 0.51, STEEL).side(e ? u1 : u0, Y_BAND + 0.17, 21.75, 0.45, 0.51, STEEL, 0, !!e);
    for (const [t, u] of [['L', 0], ['R', w]] as const) if (ends.includes(t)) V.side(u, Y_BEAM, Y_BAND + 0.17, 0, 0.42, STEEL, 0, u > 0).side(u, Y_BAND, 21.75, 0.26, 0.52, STEEL, 0, u > 0);
    if (door) V.solid(0, m - 1.2, 15, 21.6, IN, 0).solid(m + 1.2, w, 15, 21.6, IN, 0).solid(m - 1.2, m + 1.2, 18.5, 21.6, IN, 0);
    if (door) V.box(m - 1.2, m + 1.2, 18.42, 18.6, -0.24, -0.04, STEEL, 0, '').rect(m - 1.28, m - 1.2, GALLERY_Y, 18.6, -0.06, STEEL).rect(m + 1.2, m + 1.28, GALLERY_Y, 18.6, -0.06, STEEL);
  }
  gateSigns(K, U, signs);
  ends(U);
  return { street: K, upper: U };
}

/** Clay tiles over a bay: over the gates a low roof that reaches far out, elsewhere a steep skirt with a cap on every pier. */
function tiles(B: Bay, d: number, deep: boolean, i: number, ends: string) {
  const D = B.K.draw, w = B.w, y0 = Y_EAVE, y1 = Y_TILE - (deep && i % 2 ? 0 : 0.06), q = (u: number, y: number, e: number) => B.p(u, y, e), n = 3, over = deep && i % 2 ? 0.16 : 0;
  // Three courses, each a little proud of the one below, so that the edge of every row throws a shadow.
  for (let j = 0; j < n; j++) { const a = j / n, b = (j + 1) / n, e = (f: number) => d * (1 - f), y = (f: number) => y0 + 0.1 + (y1 - y0 - 0.1) * f, up = j ? 0.045 : 0; D.quad(q(-over, y(a) + up, e(a) + 0.02), q(w + over, y(a) + up, e(a) + 0.02), q(w + over, y(b), e(b)), q(-over, y(b), e(b)), TILE, M.SHINGLE); D.quad(q(-over, j ? y(a) : y0, e(a) + 0.02), q(w + over, j ? y(a) : y0, e(a) + 0.02), q(w + over, y(a) + up, e(a) + 0.02), q(-over, y(a) + up, e(a) + 0.02), shade(TILE, 0.8)); }
  if (deep) {
    // Gutter board, boarded soffit with two lamps, and a hip of round tiles where one roof ends over the next.
    B.box(-over, w + over, y0 - 0.17, y0, d - 0.16, d + 0.03, shade(STUCCO, 1.08), 0, over ? 'k' : 'klr').level(-over, w + over, 0, d - 0.1, y0 - 0.08, shade(STUCCO, 0.95), M.BOARDS, true);
    for (const u of [w * 0.28, w * 0.72]) B.level(u - 0.17, u + 0.17, d * 0.4, d * 0.4 + 0.34, y0 - 0.1, 0xfff2d8, M.LAMP, true);
    if (over) for (const [u, r] of [[-over, 0], [w + over, 1]]) { const s = [q(u, y0 - 0.02, 0), q(u, y0 - 0.02, d), q(u, y0 + 0.12, d), q(u, y1, 0)]; if (r) s.reverse(); D.quad(s[0], s[1], s[2], s[3], shade(TILE, 0.85)); B.K.bar(q(u, y0 + 0.13, d), q(u, y1 + 0.04, 0.02), 0.15, TILE, 0, 1); }
  } else {
    B.level(0, w, 0, d, y0, shade(TILE, 0.55), 0, true);
    for (const [u0, u1, r] of [[0, 0.52, 1], [w - 0.52, w, 0]]) { const u = r ? u1 : u0, e = d + 0.2, a = q(u, y0 - 0.12, 0), b = q(u, y0 - 0.12, e), c = q(u, y1 - 0.05, 0.22), f = q(u, y1 + 0.16, 0.22), g = q(u, y1 + 0.16, 0); D.quad(q(u0, y0 - 0.12, e), q(u1, y0 - 0.12, e), q(u1, y1 + 0.02, 0.22), q(u0, y1 + 0.02, 0.22), TILE, M.SHINGLE); D.quad(q(u0, y1 + 0.02, 0.22), q(u1, y1 + 0.02, 0.22), q(u1, y1 + 0.18, 0), q(u0, y1 + 0.18, 0), TILE); B.level(u0, u1, 0, e, y0 - 0.12, shade(TILE, 0.55), 0, true); for (const s of [[a, b, c, c], [a, c, f, g]]) { if (r) s.reverse(); D.quad(s[0], s[1], s[2], s[3], shade(TILE, 0.85)); }
      if (ends.includes(r ? 'l' : 'r')) { const v = r ? 0 : w, h = [q(v, y0 - 0.12, 0), q(v, y0 - 0.12, e), q(v, y1 - 0.05, 0.22), q(v, y1 + 0.16, 0.22), q(v, y1 + 0.16, 0)]; for (const s of [[h[0], h[1], h[2], h[2]], [h[0], h[2], h[3], h[4]]]) { if (!r) s.reverse(); D.quad(s[0], s[1], s[2], s[3], shade(TILE, 0.85)); } } }
  }
  // Something to land on.
  const c = [[0, y1, 0], [w, y1, 0], [w, y0 + 0.1, d], [0, y0 + 0.1, d]].map(([u, y, e]) => { const v = q(u, y, e); return [v[0] + B.K.x, v[1], v[2] + B.K.z]; }); B.K.floors.quad(c[0], c[1], c[2], c[3], 0.2);
}

/** Iron fence from the tiles to the beam: upright bars, two bands of ornament, and a round arch with a fan of rays in the middle. */
function iron(B: Bay, open: boolean) {
  const w = B.w, m = w / 2, y0 = Y_TILE - 0.05, y1 = 14.55, r = Math.min(0.85, w * 0.16), sp = 14.35, d = 0.12, g = shade(PAINT.steel, 1.12), T = B.K.thin, bar = (u: number, a: number, b: number, t = 0.024) => T.quad(B.p(u - t, a, d), B.p(u + t, a, d), B.p(u + t, b, d), B.p(u - t, b, d), g);
  if (!open) B.rect(0, w, y0, Y_BEAM, IN + 0.1, 0x8d9488, M.CORRUGATED).level(0, w, IN + 0.1, 0, y0, shade(TILE, 0.6)); // sheet metal behind it, where there is no ramp
  const n = Math.max(6, Math.round((w / 2 - r) / 0.24));
  for (const s of [1, -1]) { for (let i = 1; i < n; i++) bar(m + s * (r + ((w / 2 - r) * i) / n), y0, y1 - 0.05); for (const u of [r, (r + w / 2 - 0.2) / 2]) B.box(m + s * u - 0.045, m + s * u + 0.045, y0, u === r ? sp : y1 + 0.12, d - 0.04, d + 0.04, g, 0, 'tb'); }
  for (let i = -3; i <= 3; i++) if (i) bar(m + (i * r) / 4, y0, sp);
  for (const y of [y0 + 0.14, y0 + 0.62, y1 - 0.42, y1]) for (const [a, b] of [[0, m - r], [m + r, w]]) B.strip(a, y, b, y, d, 0.06, g);
  B.strip(m - r, y0 + 0.62, m + r, y0 + 0.62, d, 0.06, g).strip(m - r, sp, m + r, sp, d, 0.07, g);
  // Crosses and rings in the lower band, the arch on top.
  const c = Math.max(3, Math.round(w / 0.62)); for (let i = 0; i < c; i++) { const a = (w * i) / c, b = (w * (i + 1)) / c; B.strip(a, y0 + 0.14, b, y0 + 0.62, d + 0.02, 0.035, g).strip(a, y0 + 0.62, b, y0 + 0.14, d + 0.02, 0.035, g); if ((a + b) / 2 < m - r || (a + b) / 2 > m + r) B.strip(a, y1 - 0.42, b, y1, d + 0.02, 0.03, g).strip(a, y1, b, y1 - 0.42, d + 0.02, 0.03, g); }
  const N = 10, q = (i: number, e: number): P2 => { const a = (Math.PI * i) / N; return [m + Math.cos(a) * e, sp + Math.sin(a) * e]; };
  for (let i = 0; i < N; i++) for (const [e, t] of [[r, 0.1], [r * 0.45, 0.06]]) { const a = q(i, e), b = q(i + 1, e); B.strip(a[0], a[1], b[0], b[1], d, t, g); }
  for (let i = 1; i < N; i++) { const a = q(i, r * 0.45), b = q(i, r); B.strip(a[0], a[1], b[0], b[1], d, 0.04, g); }
}

/** Windows of the shop beside the gates. */
function store(B: Bay, signs: Signs, [u0, u1, y0, y1]: number[], i: number, g: number) {
  const r = signs.art(`store${i % 2}`, 300, 150, (c, w, h) => {
    c.fillStyle = '#23211d'; c.fillRect(0, 0, w, h); const s = c.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#6b5a3c'); s.addColorStop(1, '#2a2722'); c.fillStyle = s; c.fillRect(0, 0, w, h * 0.8);
    for (let j = 0; j < 6; j++) { const x = w * (0.09 + j * 0.165), o = (i + j) % 3; c.fillStyle = ['#24478f', '#efece2', '#b9292f'][o]; c.fillRect(x - 17, h * 0.3, 34, h * 0.36); c.beginPath(); c.moveTo(x - 17, h * 0.3); c.lineTo(x - 28, h * 0.46); c.lineTo(x - 19, h * 0.5); c.lineTo(x - 12, h * 0.36); c.moveTo(x + 17, h * 0.3); c.lineTo(x + 28, h * 0.46); c.lineTo(x + 19, h * 0.5); c.lineTo(x + 12, h * 0.36); c.fill(); if (o === 1) { c.fillStyle = '#7d92bd'; for (let e = -3; e < 4; e++) c.fillRect(x + e * 5, h * 0.3, 1, h * 0.36); } c.fillStyle = '#3b3a36'; c.fillRect(x - 1.5, h * 0.66, 3, h * 0.2); c.fillStyle = ['#24478f', '#b9292f', '#24478f'][o]; c.beginPath(); c.arc(x, h * 0.21, 10, Math.PI, 0); c.fill(); c.fillRect(x - 10, h * 0.2, 17, 3); }
  });
  B.rect(u0, u1, y0, y1, -0.24, 0x23211d); signs.put(r, B.p((u0 + u1) / 2, (y0 + y1) / 2, -0.22), B.right, UP, u1 - u0, y1 - y0, true);
  for (let j = 0; j <= 3; j++) { const u = u0 + ((u1 - u0) * j) / 3; B.rect(u - 0.05, u + 0.05, y0, y1, -0.12, SASH); } B.rect(u0, u1, y1 - 0.42, y1 - 0.34, -0.115, SASH).box(u0 - 0.08, u1 + 0.08, y0 - 0.12, y0, 0, 0.14, SILL, 0);
  if (i % 2) { const w = 3.4; B.box(B.w / 2 - w / 2 - 0.1, B.w / 2 + w / 2 + 0.1, g + 2.78, g + 3.2, 0, 0.12, STEEL); signs.put(signs.text('TEAM STORE', 9, '#e8c878', '#2f5b45', 60, { weight: 800, size: 0.86 }), B.p(B.w / 2, g + 2.99, 0.14), B.right, UP, w, 0.37, true); }
}

/** Plates that say which gate this is, and which way the others are; cloth in the colours of the flag on the rail. */
function gateSigns(K: Kit, U: Kit, signs: Signs) {
  const col = (k: number) => COLS.findIndex((c) => Math.abs(c - k) < 0.01);
  for (const [k, n] of [[24, '3'], [25.333, '3'], [27.333, '3']] as const) { const B = bayAt(K, col(Math.round(k * 1.5) / 1.5)), u = B.w / 2; B.box(u - 0.42, u + 0.42, 12.42, 13.5, 0, 0.09, STEEL); signs.put(signs.art(`gate${n}`, 110, 144, (c, w, h) => { c.fillStyle = '#2f5b45'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f1e6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "800 34px 'Big Shoulders Variable', Impact, sans-serif"; c.fillText('GATE', w / 2, h * 0.15); c.font = "800 88px Georgia, serif"; c.fillText(n, w / 2, h * 0.52); c.beginPath(); c.moveTo(w / 2, h * 0.97); c.lineTo(w * 0.34, h * 0.87); c.lineTo(w * 0.66, h * 0.87); c.fill(); }), B.p(u, 12.96, 0.11), B.right, UP, 0.8, 1.05, true); }
  // Boards on the rail left and right of the marquee, with an arrow under the lettering.
  for (const [k, t, s, dir] of [[23.333, 'GATES 4 & 5', 'WAVELAND AVENUE', -1], [28, 'GATES 1 & 2', 'ADDISON & SHEFFIELD', 1]] as const) {
    const B = bayAt(U, col(Math.round(k * 1.5) / 1.5)), u = B.w / 2, wide = 4.3; B.box(u - wide / 2 - 0.05, u + wide / 2 + 0.05, Y_RAIL + 0.02, Y_RAIL + 0.98, 0.02, 0.12, STEEL, 0, '');
    signs.put(signs.art(t, 400, 86, (c, w, h) => { c.fillStyle = '#2f5b45'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f1e6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "800 50px Georgia, serif"; c.fillText(t, w / 2, h * 0.33); const a = 18, b = w - 18, y = h * 0.8, e = 13; c.beginPath(); if (dir > 0) { c.moveTo(a, y - e); c.lineTo(b - 34, y - e); c.lineTo(b - 34, y - e - 6); c.lineTo(b, y); c.lineTo(b - 34, y + e + 6); c.lineTo(b - 34, y + e); c.lineTo(a, y + e); c.lineTo(a + 16, y); } else { c.moveTo(b, y - e); c.lineTo(a + 34, y - e); c.lineTo(a + 34, y - e - 6); c.lineTo(a, y); c.lineTo(a + 34, y + e + 6); c.lineTo(a + 34, y + e); c.lineTo(b, y + e); c.lineTo(b - 16, y); } c.fill(); c.fillStyle = '#2f5b45'; c.font = "800 22px Overpass, Arial, sans-serif"; c.fillText(s, w / 2, y + 2); }), B.p(u, Y_RAIL + 0.5, 0.14), B.right, UP, wide, 0.92, true);
  }
  for (const k of [22.667, 24.667, 26.667, 28.667, 33, 41]) { const B = bayAt(U, col(Math.round(k * 1.5) / 1.5 < 32 ? Math.round(k * 1.5) / 1.5 : k)); bunting(B, B.w / 2 - 1.45, B.w / 2 + 1.45, Y_HAND + 0.04, 0.06); }
}

/** Half a rosette of pleated cloth: red, white and blue from the outside in. */
export function bunting(B: Bay, u0: number, u1: number, y: number, d: number) {
  const m = (u0 + u1) / 2, r = (u1 - u0) / 2, N = 12, q = (i: number, e: number) => { const a = (Math.PI * i) / N; return B.p(m + Math.cos(a) * r * e, y - Math.sin(a) * r * 0.78 * e, d + (i % 2 ? 0.07 : 0)); };
  for (const [e0, e1, c] of [[0.76, 1, 0xb9292f], [0.5, 0.76, 0xefece2], [0.24, 0.5, 0x24407e], [0, 0.24, 0xb9292f]] as const) for (let i = 0; i < N; i++) B.K.thin.quad(q(i, e1), q(i, e0), q(i + 1, e0), q(i + 1, e1), shade(c, i % 2 ? 0.86 : 1), M.FABRIC);
}

/** Walls that close the ring at both of its ends. */
function ends(K: Kit) {
  const S = S_WALL + PROUD;
  for (const [k, right] of [[0, false], [FRAMES, true]] as const) {
    const g = right ? 5.2 : 6.9, e = k + (right ? 0.005 : -0.005), top = 21.9;
    K.end(e, 18, S, g, Y_BRICK, STUCCO, M.CONCRETE, right).end(e, 18, S, Y_BRICK, Y_BEAM, PAINT.brick, M.BRICK, right).end(e, 18, S + 0.3, Y_BEAM, Y_RAIL, STEEL, 0, right).end(e, 18, S, Y_RAIL, top, shade(STEEL, 1.1), M.LOUVER, right).end(k + (right ? -0.025 : 0.025), 18, S, GALLERY_Y, top, shade(STUCCO, 0.6), M.CONCRETE, !right);
    { const [a, b] = right ? [k - 0.025, e] : [e, k + 0.025]; K.face(a, b, 18, GALLERY_Y - 0.2, top, shade(STEEL, 1.1)).face(a, b, S + 0.005, Y_RAIL - 0.05, top, shade(STEEL, 1.1), 0, true); }
    { const [a, b] = right ? [k - 0.012, e] : [e, k + 0.012]; K.face(a, b, S + 0.005, g, Y_RAIL, STUCCO, M.CONCRETE, true); } // round the corner to the street front
    K.mass(right ? k - 0.05 : k, right ? k : k + 0.05, 18, S_WALL, g - 1, 23);
  }
}
