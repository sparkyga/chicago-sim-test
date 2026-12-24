import * as THREE from 'three';
import { M } from '../../game/art';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { IRON, Kit, Sheet, type Box } from './kit';
import { HEADWAY, type Line } from './line';
import { TO, type Plan, type Plat } from './plans';
import type { Station } from './station';

const WOOD = 0x9a7c58, STEEL = 0xaab1b2, DARK = 0x2b3236;

/** One stretch between two canopy columns and what stands in it. */
export interface Bay { x: number; kind: 'bench' | 'screen' | 'map' }

/** What has to stay free between a thing on a platform and the edge, so that people get past it while a train is in. */
const LANE = 1.15;

/** Where a thing `deep` metres deep that reaches `wide` to both sides stands. `z` is the line behind it. `s` points to the back of a
 *  side platform and is 0 down the middle of an island. It keeps to the canopy columns, and moves towards the railing where it would be
 *  in the way (`back` puts it there at once). `room` is the distance from the line to the edge. */
function spot(st: Station, p: Plat, x: number, wide: number, deep: number, back = false) {
  const c = st.columns(p, x), s = p.lo !== undefined ? 1 : -1;
  if (c.length > 1) return { z: (c[0] + c[1]) / 2, s: 0, room: 9 };
  let edge = -1e9, wall = 1e9;
  for (let i = -6; i <= 6; i++) for (const k of [1, -1]) { const [m, n] = st.span(p, x + (i / 6) * wide, k); edge = Math.max(edge, s > 0 ? m : -n); wall = Math.min(wall, s > 0 ? n : -m); }
  const most = wall - edge - (back ? 0.14 : 0.28), room = back ? most : Math.min(most, Math.max(c[0] * s - edge, deep + LANE));
  return { z: s * (edge + room), s, room };
}
const SIZE = { bench: [1.6, 0.61], screen: [1.6, 0.74], map: [0.7, 0.2] } as const;
/** The place of a bench, a windscreen or a map, or null if people could not get past it. */
function place(st: Station, p: Plat, b: Bay) { const [wide, deep] = SIZE[b.kind], q = spot(st, p, b.x, wide, deep); return q.room - deep < 0.9 ? null : q; }

/** Where the shelter with the heat lamps stands: moved to the middle between two columns if it is under a canopy. */
export function shelterAt(p: Plat) {
  for (const [a, b] of p.roofs) if (p.shelter > a - 1 && p.shelter < b + 1) { const n = Math.max(1, Math.round((b - a) / 6)), w = (b - a) / n, i = Math.min(n - 1, Math.max(0, Math.floor((p.shelter - a) / w))); return a + w * (i + 0.5); }
  return p.shelter;
}

/** Share out benches, windscreens and a map among the bays. Stairs and the shelter keep their room. */
export function bays(plan: Plan, p: Plat): Bay[] {
  const out: Bay[] = [], i = plan.plats.indexOf(p), shut: [number, number][] = [[shelterAt(p) - 4.6, shelterAt(p) + 4.6]], kinds = ['bench', 'screen', 'map', 'bench', 'screen', 'bench', 'screen', 'bench', 'screen', 'bench'] as const;
  for (const h of p.holes ?? []) shut.push([h[0] - 2.2, h[1] + 2.2]);
  for (const s of plan.stairs) if (s.to === i) for (const f of s.up) if (f[5] === 1) shut.push([f[3] - 3, f[3] + 3]);
  for (const [a, b] of p.roofs) {
    const n = Math.max(1, Math.round((b - a) / 6)), w = (b - a) / n;
    for (let k = 0; k < n; k++) { const x = a + w * (k + 0.5); if (!shut.some(([m, q]) => x > m && x < q) && x > p.from + 3 && x < p.to - 3 && out.length < kinds.length) out.push({ x, kind: kinds[out.length] }); }
  }
  return out;
}

/** Slatted bench. `s` is the side its back is on. */
function bench(B: Kit, x: number, y: number, z: number, s: number) {
  const D = B.draw;
  for (const e of [-0.14, 0.14]) D.box(x, y + 0.43, z + e, 1.75, 0.045, 0.2, WOOD, 0);
  D.box(x, y + 0.74, z + s * 0.24, 1.75, 0.24, 0.04, WOOD, 0);
  for (const e of [-0.72, 0.72]) { D.box(x + e, y + 0.21, z, 0.06, 0.4, 0.42, IRON, 0, 'b'); D.box(x + e, y + 0.62, z + s * 0.27, 0.05, 0.46, 0.04, IRON, 0, 'b'); }
  for (const e of [-0.42, 0.42]) B.seats.push([...B.world(x + e, y, z), B.yaw(0, -s)]);
  B.block([[x - 0.88, z - 0.25], [x + 0.88, z - 0.25], [x + 0.88, z + 0.25], [x - 0.88, z + 0.25]], y, y + 0.88);
}

function bin(B: Kit, x: number, y: number, z: number) {
  const c = B.look.bin, white = c > 0xc00000; B.draw.cyl(x, z, y, y + 0.82, 0.23, 0.25, 8, c, 0, false); B.draw.cyl(x, z, y + 0.82, y + 0.9, 0.27, 0.2, 8, white ? 0xc9cdca : DARK); B.post(x, z, 0.25, y, y + 0.9);
  if (white) { B.fine(() => { for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, p = (k: number, r: number, e: number) => [x + Math.cos(a + e) * r, y + k, z + Math.sin(a + e) * r]; B.draw.quad(p(0.08, 0.252, 0.05), p(0.08, 0.252, -0.05), p(0.78, 0.258, -0.05), p(0.78, 0.258, 0.05), 0x8b9294); }}); B.box(x + 0.56, y + 0.56, z, 0.44, 1.12, 0.44, 0x2f7cc4); B.draw.box(x + 0.56, y + 0.86, z, 0.45, 0.1, 0.45, 0x1d3f63, 0, 'tb'); } // and a blue one for paper and cans
}
/** White chest with a sloped lid for salt and sand. `s` is the side it opens to. */
export function saltBox(B: Kit, x: number, y: number, z: number, s: number) {
  const D = B.draw, c = 0xe9e8e1, q = (u: number, h: number, d: number) => [x + u, y + h, z + s * d], lid = [q(-0.52, 0.64, 0.36), q(0.52, 0.64, 0.36), q(0.52, 0.8, -0.34), q(-0.52, 0.8, -0.34)];
  D.box(x, y + 0.31, z, 0.96, 0.62, 0.6, c, 0, 'tb'); for (const e of [-0.48, 0.48]) D.quad(q(e, 0.6, 0.3), q(e, 0.6, -0.3), q(e, 0.78, -0.3), q(e, 0.64, 0.3), c, 0, true); D.quad(q(-0.48, 0.6, -0.3), q(0.48, 0.6, -0.3), q(0.48, 0.78, -0.3), q(-0.48, 0.78, -0.3), c, 0, true);
  if (s > 0) D.quad(lid[0], lid[1], lid[2], lid[3], 0xf4f3ee); else D.quad(lid[3], lid[2], lid[1], lid[0], 0xf4f3ee); B.block([[x - 0.5, z - 0.32], [x + 0.5, z - 0.32], [x + 0.5, z + 0.32], [x - 0.5, z + 0.32]], y, y + 0.8);
}

/** Frame with a pane in it that keeps the wind off. */
function glazed(B: Kit, ax: number, az: number, bx: number, bz: number, y: number, h = 2.1) {
  B.pane(ax, az, bx, bz, y + 0.16, y + h);
  for (const k of [0.13, h]) B.draw.beam([ax, y + k, az], [bx, y + k, bz], 0.05, B.steel);
}
const pole = (B: Kit, x: number, z: number, y: number, h = 2.13) => B.draw.beam([x, y, z], [x, y + h, z], 0.07, B.steel);

/** Benches between glass, against the back of a side platform or down the middle of an island. */
function screen(B: Kit, x: number, y: number, { z, s, room }: ReturnType<typeof spot>) {
  const x0 = x - 1.55, x1 = x + 1.55;
  if (!s) {
    glazed(B, x0, z, x1, z, y);
    for (const e of [x0, x1]) { glazed(B, e, z - 0.95, e, z + 0.95, y); for (const d of [-0.95, 0, 0.95]) pole(B, e, z + d, y); }
    bench(B, x, y, z - 0.36, 1); bench(B, x, y, z + 0.36, -1);
    return;
  }
  const back = z - s * 0.14, front = back - s * (room > 3 ? 1.05 : 0.6);
  glazed(B, x0, back, x1, back, y);
  for (const e of [x0, x1]) { glazed(B, e, Math.min(back, front), e, Math.max(back, front), y); pole(B, e, back, y); pole(B, e, front, y); }
  bench(B, x, y, back - s * 0.32, s);
}

/** Everything that stands on one platform. */
export function furnish(B: Kit, st: Station, p: Plat) {
  let bins = 0;
  for (const bay of bays(st.plan, p)) {
    const q = place(st, p, bay);
    if (!q) continue;
    const { x, kind } = bay, { z, s } = q, y = st.height(p, x, z);
    if (kind === 'screen') screen(B, x, y, q);
    else if (kind === 'bench') { if (s) bench(B, x, y, z - s * 0.36, s); else { bench(B, x, y, z - 0.3, 1); bench(B, x, y, z + 0.3, -1); } if (bins++ < 2) bin(B, x + 1.35, y, z - s * 0.32); }
    else for (const e of [-0.56, 0.56]) { B.draw.beam([x + e, y, z - s * 0.12], [x + e, y + 2.26, z - s * 0.12], 0.06, B.steel); B.post(x + e, z - s * 0.12, 0.06, y, y + 2.2); }
  }
}

/** Where a platform's map panel hangs, or null. */
export function mapSpot(st: Station, p: Plat) { const b = bays(st.plan, p).find((q) => q.kind === 'map'), at = b && place(st, p, b); if (!b || !at) return null; const { z, s } = at; return { x: b.x, y: st.height(p, b.x, z) + 1.6, z: z - s * 0.12, s }; }

/** Glass shelter with radiant heaters under its roof. They come on for a while when somebody presses the button. */
export class Warm {
  readonly box: Box;
  readonly y: number;
  /** The button, and the way people look at it. */
  readonly button: [number, number, number];
  constructor(st: Station, readonly p: Plat) {
    const x = shelterAt(p), { z, s, room } = spot(st, p, x, 1.9, 1.45, true), k = s || 1, back = s ? z : z + 0.7, deep = Math.max(0.85, Math.min(1.45, room - LANE));
    this.y = st.height(p, x, z);
    this.box = [x - 1.75, x + 1.75, Math.min(back, back - k * deep), Math.max(back, back - k * deep)];
    this.k = k; this.back = back; this.deep = deep;
    this.button = [x + 1.64, this.y + 1.2, back - k * Math.min(1, deep - 0.25)];
  }
  protected k: number; protected back: number; protected deep: number;
  /** Panels that glow, lit by `Heat`. */
  glow(S: Shape) { const [x0, x1, z0, z1] = this.box, z = (z0 + z1) / 2, y = this.y + 2.262; for (const e of [-0.85, 0.85]) S.box((x0 + x1) / 2 + e, y, z, 1.2, 0.05, 0.16, 0xffffff, 0, 't'); }
  build(B: Kit) {
    const [x0, x1] = this.box, { y, k, back, deep } = this, D = B.draw, front = back - k * (deep - 0.05), mid = (back + front) / 2;
    glazed(B, x0, back, x1, back, y, 2.3);
    for (const x of [x0, x1]) { glazed(B, x, Math.min(back, front), x, Math.max(back, front), y, 2.3); for (const z of [back, front]) pole(B, x, z, y, 2.36); }
    D.box((x0 + x1) / 2, y + 2.42, mid, x1 - x0 + 0.3, 0.12, deep + 0.3, B.steel);
    for (const e of [-0.85, 0.85]) D.box((x0 + x1) / 2 + e, y + 2.32, mid, 1.36, 0.09, 0.3, DARK, 0, 't');
    const q = [[x0 - 0.15, back + k * 0.17], [x1 + 0.15, back + k * 0.17], [x1 + 0.15, front - k * 0.17], [x0 - 0.15, front - k * 0.17]].map(([a, b]) => B.world(a, y + 2.48, b));
    B.floors.quad(q[0], q[1], q[2], q[3], 0.12);
    const [bx, by, bz] = this.button;
    D.box(bx + 0.02, by, bz, 0.1, 0.24, 0.17, DARK); D.box(bx - 0.04, by, bz, 0.03, 0.08, 0.08, 0xd8342a, M.LIT);
    bench(B, (x0 + x1) / 2 - 0.35, y, back - k * 0.34, k);
  }
}

/** Row of fare gates with railings on both sides of it. */
export function fareGates(B: Kit, q: NonNullable<Plan['gates']>[number], G: number) {
  const along = q.a[1] === q.b[1], at = along ? q.a[1] : q.a[0], from = along ? q.a[0] : q.a[1], to = along ? q.b[0] : q.b[1], W = 1.25, l0 = q.mid - (q.n * W) / 2, l1 = q.mid + (q.n * W) / 2, D = B.draw;
  /** Place on the line: `l` along it, `d` in the walking direction. Sizes turn with it. */
  const P = (l: number, d: number): [number, number] => (along ? [l, at + d] : [at + d, l]), slab = (l: number, d: number, y: number, wide: number, h: number, long: number, c: number, m = 0, skip = '') => { const [x, z] = P(l, d); D.box(x, G + y, z, along ? wide : long, h, along ? long : wide, c, m, skip); };
  for (let i = 0; i <= q.n; i++) {
    const l = l0 + i * W, [x, z] = P(l, 0);
    B.box(x, G + 0.5, z, along ? 0.28 : 1.3, 1.0, along ? 1.3 : 0.28, STEEL, 0, 'tb');
    slab(l, 0, 1.01, 0.31, 0.04, 1.33, DARK, 0, 'b');
    for (const e of [1, -1]) { slab(l, e * 0.48, 1.045, 0.16, 0.03, 0.16, 0x2fae66, M.LIT, 'b'); slab(l, e * 0.655, 0.72, 0.12, 0.12, 0.02, 0x2fae66, M.LIT); }
  }
  for (const [a, b] of [[from, l0 - 0.16], [l1 + 0.16, to]]) if (b - a > 0.15) { const p = P(a, 0), r = P(b, 0); B.railing(p[0], G, p[1], r[0], G, r[1]); }
}

/** Card machine with a lit screen, dark or in bare steel with blue and yellow plates. */
export function fareMachine(B: Kit, x: number, z: number, dx: number, dz: number, G: number, color: number, steel = false) {
  const D = B.draw, w = 0.78, d = 0.5, sx = dx ? d : w, sz = dx ? w : d, f = (o: number, t: number): [number, number] => [x + dx * o + (dx ? 0 : t), z + dz * o + (dx ? t : 0)];
  B.box(x, G + 0.92, z, sx, 1.84, sz, steel ? 0xa5acad : 0x59656a, 0, 'b');
  const plate = (o: number, y: number, t: number, pw: number, h: number, c: number, m = 0) => { const [u, v] = f(d / 2 + o, t); D.box(u, y, v, dx ? 0.02 : pw, h, dx ? pw : 0.02, c, m); };
  if (steel) { plate(0.01, G + 1.71, 0, w - 0.1, 0.13, 0xe4eccb, M.LIT); plate(0.006, G + 1.2, -0.12, 0.46, 0.8, 0x2f52a3); plate(0.006, G + 1.2, 0.25, 0.2, 0.8, 0x24407f); plate(0.012, G + 1.06, 0.25, 0.13, 0.2, 0xe2b93a); plate(0.012, G + 1.38, -0.12, 0.36, 0.26, 0x9fd6ee, M.LIT); plate(0.012, G + 1.42, 0.25, 0.12, 0.16, DARK); plate(0.012, G + 0.98, -0.12, 0.36, 0.1, 0xdfe3e4); plate(0.012, G + 0.56, 0, 0.44, 0.16, DARK); return; }
  plate(0.01, G + 1.68, 0, w - 0.04, 0.2, color); plate(0.012, G + 1.3, -0.12, 0.4, 0.3, 0x9fd6ee, M.LIT); plate(0.012, G + 1.28, 0.24, 0.16, 0.2, DARK); plate(0.012, G + 0.92, 0, 0.56, 0.12, 0xc9ced0); plate(0.012, G + 0.6, 0, 0.44, 0.16, DARK);
}

/** Booth of the station attendant: panels below, glass above. `steel` is one in bare ribbed steel, without a band in the line's colour. */
export function booth(B: Kit, [x0, x1, z0, z1]: Box, G: number, color: number, steel = false) {
  const D = B.draw, [body, top, post] = steel ? [0xa7aeaf, 0x9aa1a2, 0x8b9394] : [0x6f7f7d, 0x55625f, 0x55625f], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, h = 2.45;
  D.box(cx, G + 0.5, cz, w, 1.0, d, body, steel ? M.CORRUGATED : 0, 'b'); D.box(cx, G + 1.02, cz, w + 0.1, 0.05, d + 0.1, STEEL); if (!steel) D.box(cx, G + 0.72, cz, w + 0.02, 0.12, d + 0.02, color, 0, 'tb');
  D.box(cx, G + h + (steel ? 0.13 : 0.07), cz, w + (steel ? 0.12 : 0.3), steel ? 0.3 : 0.16, d + (steel ? 0.12 : 0.3), top, steel ? M.CORRUGATED : 0); D.box(cx, G + h - 0.03, cz, w * 0.5, 0.05, 0.2, 0xfff4de, M.LIT, 't');
  for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) D.beam([x, G, z], [x, G + h, z], 0.08, post);
  for (const [a, b, c, e] of [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]]) B.pane(a, b, c, e, G + 1.04, G + h, false);
  D.box(cx - 0.2, G + 1.2, cz, 0.06, 0.34, 0.5, DARK); D.box(cx - 0.24, G + 1.21, cz, 0.01, 0.28, 0.44, 0x9fd6ee, M.LIT); // screen
  B.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], G, G + h);
}

/** Boards that count down the minutes. One canvas for the whole station, redrawn when a number changes. */
export class Boards {
  readonly sheet: Sheet;
  readonly cells: Box[];
  mesh: THREE.Mesh | null = null;
  private shown: string[];
  private wait = 0;
  constructor(private st: Station, private lines: Line[]) {
    const n = st.plan.plats.length;
    this.sheet = new Sheet(512, n * 100); this.shown = Array(n).fill('');
    this.cells = st.plan.plats.map(() => this.sheet.cell(508, 96, (c, w, h) => { c.fillStyle = '#0b0d0e'; c.fillRect(0, 0, w, h); }));
  }

  /** What to say about the next two trains of a route: words for each. */
  private next(route: number, clock: number): string[] {
    const l = this.lines[route], h = l.halts.findIndex((q) => q.id === this.st.plan.id), H = l.halts[h];
    if (h === l.halts.length - 1) return ['Ends here', ''];
    const gone = (((clock - l.phase - H.from) % HEADWAY) + HEADWAY) % HEADWAY, wait = HEADWAY - gone, say = (s: number) => (s < 45 ? 'Due' : `${Math.round(s / 60)} min`);
    return gone < H.to - H.from - 2 ? ['Now', say(wait)] : [say(wait), say(wait + HEADWAY)];
  }

  /** The next train with a flatcar that stops here, in seconds until it does (0 while it stands), or null: there are none now, or it ends here. */
  private special(route: number, clock: number) {
    const l = this.lines[route], h = l.halts.findIndex((q) => q.id === this.st.plan.id), H = l.halts[h];
    if (h < 0 || h === l.halts.length - 1) return null;
    for (let run = Math.ceil((clock - l.phase - H.to + 2) / HEADWAY), n = 0; n < 5; run++, n++) if (l.flat(run, clock - l.phase - run * HEADWAY) >= 0) return Math.max(0, run * HEADWAY + l.phase + H.from - clock);
    return null;
  }

  update(dt: number, clock: number) {
    if ((this.wait -= dt) > 0) return;
    this.wait = 0.5;
    const turn = Math.floor(clock / 5) % 2 === 0;
    this.st.plan.plats.forEach((p, i) => {
      const both = p.lo !== undefined && p.hi !== undefined, rows: [number, string, boolean?][] = [p.lo, p.hi].filter((r) => r !== undefined).flatMap((r) => this.next(r!, clock).slice(0, both ? 1 : 2).map((t): [number, string] => [r!, t])).filter(([, t]) => t);
      // A train that is not in service takes the last line of its route, by turns with the usual one where there is no other.
      for (const r of [p.lo, p.hi]) { const s = r === undefined ? null : this.special(r, clock); if (s === null || (both && !turn && s >= HEADWAY)) continue; let at = rows.length - 1; while (at > 0 && rows[at][0] !== r) at--; if (s < HEADWAY) at = rows.findIndex((o) => o[0] === r); rows[at] = [r!, s <= 0 ? 'Now' : s < 45 ? 'Due' : `${Math.round(s / 60)} min`, true]; }
      const key = rows.join();
      if (key === this.shown[i]) return;
      this.shown[i] = key;
      this.sheet.again(this.cells[i], (c, w, h) => {
        c.fillStyle = '#0b0d0e'; c.fillRect(0, 0, w, h);
        rows.forEach(([r, t, odd], k) => {
          const y = 4 + k * 45;
          c.fillStyle = this.lines[r].route.color; c.fillRect(8, y + 5, 16, 33);
          c.fillStyle = '#ffb63d'; c.textBaseline = 'middle'; c.font = "700 38px 'Overpass', sans-serif";
          c.textAlign = 'left'; c.fillText(odd ? 'NOT IN SERVICE' : TO[r] === 'the Loop' ? 'Loop' : TO[r], 38, y + 25); c.textAlign = 'right'; c.fillText(t, w - 12, y + 25);
        });
      });
      const m = this.mesh?.material as THREE.MeshLambertMaterial | undefined;
      if (m?.map) m.map.needsUpdate = true;
    });
  }
}

/** The glowing bars of the heaters at one station. */
export function heatMesh(w: Warm[], x: number, z: number, a: number) {
  return w.map((q) => {
    const S = new Shape();
    q.glow(S);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.62, 0.16), toneMapped: false });
    mat.userData.own = true;
    const m = new THREE.Mesh(geometry(S.done()), mat);
    m.position.set(x, 0, z); m.rotation.y = a; m.visible = false;
    return m;
  });
}
