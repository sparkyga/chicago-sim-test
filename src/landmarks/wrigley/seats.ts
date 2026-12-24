import * as THREE from 'three';
import { lambert } from '../../render/materials';
import { FLOOD, FLOOD_GLSL } from './flood';
import type { Kit } from './kit';
import { AISLES, BREAKS, DUGOUTS, FRAMES, OX, OZ, PLATFORM, S_COL, TIERS, TUNNELS, UPSTAIRS, at, lift, locate, wallAt, yawIn, type P2, type Tier } from './plan';

/** Lower deck beyond the last frames: a little past frame 0, and in right field up to the wall at this x. */
export const K_LEFT = -0.6, X_RIGHT = -373.4;
/** Frame at which a row at offset s ends in right field. */
export const kRight = (s: number) => { const a = at(FRAMES - 1, s)[0], b = at(FRAMES, s)[0]; return FRAMES - 1 + (X_RIGHT - a) / (b - a); };
/** Metres from frame i to the next one at offset s. */
export const bayWidth = (k: number, s: number) => { const i = Math.floor(k), [a, b] = at(i, s), [c, d] = at(i + 1, s); return Math.hypot(c - a, d - b); };

/** Half width of an aisle, of a stairwell in the seats, and of the strip beside it that has no seats. */
export const AISLE = 0.62, WELL = 1.25, WELL_SIDE = 0.95;
/** Rows of tier B left out over a stairwell, and of tier E. */
export const WELL_ROWS = { B: 4, E: 3 };
export const wellHalf = (k: number) => (k === 26.5 ? 1.75 : WELL);
export const wellRows = (k: number) => (k === 26.5 ? 5 : WELL_ROWS.B);

export const rowS = (t: Tier, i: number) => t.s0 + i * t.tread;
/** Height of a row's floor. */
export const rowY = (t: Tier, i: number, k: number) => t.y0 + i * t.rise + (t.no < 300 ? lift(k) : 0);
/** Where the seats behind the wall may begin: clear of the walkway along the wall and of the dugouts. */
const DUG = DUGOUTS.map((d) => { const e = 0.35, l = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]), u = [(d.b[0] - d.a[0]) / l, (d.b[1] - d.a[1]) / l], c = (f: number): P2 => [d.a[0] + u[0] * f + d.n[0] * (d.depth + e), d.a[1] + u[1] * f + d.n[1] * (d.depth + e)], p = locate(...c(-e)), q = locate(...c(l + e)); return { k0: Math.min(p.k, q.k), k1: Math.max(p.k, q.k), s: Math.max(p.s, q.s) }; });
export const frontS = (k: number) => { let s = wallAt(k) + 0.44; for (const d of DUG) if (k > d.k0 && k < d.k1) s = Math.max(s, d.s); return s; };

const cache = new Map<string, P2[]>();
/** Frames between which row i of a tier has seats, one stretch between two aisles or bends after the other. */
export function pieces(t: Tier, i: number): P2[] { const key = t.id + i, old = cache.get(key); if (old) return old; const p = stretches(t, i); cache.set(key, p); return p; }
function stretches(t: Tier, i: number): P2[] {
  const s = rowS(t, i), mid = s + t.tread / 2, low = t.no < 300, k0 = low ? K_LEFT + 0.12 : 0.06, k1 = low ? kRight(mid) - 0.08 : FRAMES - 0.06, out: P2[] = [], cut: P2[] = [];
  // From one bend of the stands to the next.
  const stops = [k0, ...[...BREAKS].filter((k) => k > k0 && k < k1), k1];
  for (let e = 0; e + 1 < stops.length; e++) {
    const b = stops[e], end = stops[e + 1], w = bayWidth(b, mid), hole = (k: number, half: number) => cut.push([k - half / w, k + half / w]);
    cut.length = 0;
    // Near the plate a stairwell is wider than its bay, so look at the neighbours as well.
    for (const a of AISLES) if (a > b - 1 && a < end + 1) {
      const well = (t.id === 'B' && TUNNELS.includes(a) && i <= wellRows(a)) || (t.id === 'E' && UPSTAIRS.includes(a) && i <= WELL_ROWS.E);
      if (well) hole(a, wellHalf(a) + WELL_SIDE); else hole(a, AISLE);
    }
    if (t.id === 'D') hole(PLATFORM.k, PLATFORM.half + 0.3);
    if (S_COL > s - 0.1 && S_COL < s + t.tread + 0.1) for (let k = Math.ceil(b); k <= end; k++) hole(k, 0.34);
    if (t.id === 'A') for (const d of DUG) if (s < d.s) cut.push([d.k0, d.k1]);
    let free: P2[] = [[b, end]];
    for (const [a, c] of cut) free = free.flatMap(([p, q]): P2[] => (c <= p || a >= q ? [[p, q]] : ([[p, a], [c, q]] as P2[]).filter(([x, y]) => y - x > 1e-3)));
    // The foul wall cuts into the front rows.
    if (t.id === 'A') free = free.flatMap(([p, q]): P2[] => { const n = Math.max(2, Math.round((q - p) * 8)), ok = Array.from({ length: n + 1 }, (_, j) => frontS(p + ((q - p) * j) / n) <= s), r: P2[] = []; let a = -1; ok.forEach((v, j) => { if (v && a < 0) a = j; if ((!v || j === n) && a >= 0) { const e = v ? j : j - 1; if (e > a) r.push([p + ((q - p) * a) / n, p + ((q - p) * e) / n]); a = -1; } }); return r; });
    for (const [p, q] of free) if ((q - p) * w > 0.46) out.push([p, q]);
  }
  return out;
}
/** Seats of half a metre in a piece of a row. */
export const seatsIn = (t: Tier, i: number, [a, b]: P2) => Math.max(1, Math.round(((b - a) * bayWidth(a, rowS(t, i) + t.tread / 2)) / 0.5));

export interface Seat { x: number; y: number; z: number; /** Player yaw of someone sitting in it. */ yaw: number; tier: Tier['id']; row: number; k: number }
/** Seat j of a piece, as the place on the floor where a sitting figure belongs (`People` in mode 'sit'). */
export function seat(t: Tier, i: number, piece: P2, j: number): Seat {
  const n = seatsIn(t, i, piece), k = piece[0] + ((piece[1] - piece[0]) * (j + 0.5)) / n, [x, z] = at(k, rowS(t, i) + t.tread - 0.34);
  return { x, y: rowY(t, i, k), z, yaw: yawIn(k), tier: t.id, row: i, k };
}
/** Pick a seat. `rnd` gives 0..1. Leave `ids` out for any part of the stands. */
export function anySeat(rnd: () => number, ids: Tier['id'][] = ['A', 'B', 'C', 'D', 'E']): Seat {
  for (;;) { const id = ids[Math.floor(rnd() * ids.length)], t = TIERS.find((q) => q.id === id)!, i = Math.floor(rnd() * t.rows), p = pieces(t, i); if (p.length) { const q = p[Math.floor(rnd() * p.length)]; return seat(t, i, q, Math.floor(rnd() * seatsIn(t, i, q))); } }
}

/** Backs of the seats stop people, so that they walk in the rows and in the aisles. Next to a column there is room to squeeze past. */
export function seatBacks(K: Kit, ids: Tier['id'][]) {
  for (const t of TIERS) if (ids.includes(t.id)) for (let i = 0; i < t.rows; i++) {
    const s = rowS(t, i) + t.tread - 0.1, pass = S_COL - s > -0.9 && S_COL - s < 1.1;
    for (const [p, q] of pieces(t, i)) {
      let run: P2[] = [[p, q]];
      if (pass) for (let k = Math.ceil(p - 0.2); k <= q + 0.2; k++) { const w = 0.95 / bayWidth(Math.min(FRAMES - 1, k), s); run = run.flatMap(([a, b]): P2[] => (k + w <= a || k - w >= b ? [[a, b]] : ([[a, k - w], [k + w, b]] as P2[]).filter(([x, y]) => y - x > 0.02))); }
      for (const [a, b] of run) {
        // Where the rows climb along their length, short pieces follow them.
        const n = lift(a) || lift(b) ? Math.ceil((b - a) * 1.5) : 1;
        for (let j = 0; j < n; j++) { const k0 = a + ((b - a) * j) / n, k1 = a + ((b - a) * (j + 1)) / n, [ax, az] = at(k0, s), [bx, bz] = at(k1, s), y0 = rowY(t, i, k0), y1 = rowY(t, i, k1); K.fence(ax - OX, az - OZ, bx - OX, bz - OZ, Math.min(y0, y1) - 0.1, (y0 + y1) / 2 + 0.84); }
      }
    }
  }
}

/** Folding seats. Only a few flat strips per row; the gaps, legs and rounded backs are cut out in the shader. */
function seatMaterial() {
  const m = lambert({
    name: 'wrigley-seats',
    vHead: 'attribute vec2 suv;\nattribute vec4 look;\nvarying vec2 vS;\nvarying vec4 vL;',
    vBegin: 'vS = suv;\nvL = look;',
    fHead: `varying vec2 vS;\nvarying vec4 vL;\n${FLOOD_GLSL}`,
    uniforms: { uFlood: FLOOD },
    color: `rm = vec4(flood(vWP, n), 1.0); gDry = roofed(vWP, n);
      float side = vL.r * 255.0, id = floor(vS.x), u = fract(vS.x) - 0.5, v = vS.y, px = max(fwidth(vS.x), 1e-4), r1 = h21(vec2(id, vL.b * 255.0));
      vec3 c = vec3(0.022, 0.108, 0.048) * (0.90 + 0.22 * r1);
      float fine = 1.0 - smoothstep(0.10, 0.42, px), edge = abs(abs(u) - 0.5);
      if (side < 1.5) { // front: folded pan above, back behind it, cast legs with arm rests between the seats. Rear: the back.
        float top = side < 0.5 ? 0.80 : 0.86, foot = side < 0.5 ? 0.34 : 0.40, arm = 0.62;
        float a = 0.44, w = abs(u), k = max(w - (a - 0.09), 0.0), h = max(v - (top - 0.09), 0.0), l = max((foot + 0.05) - v, 0.0);
        bool panel = w < a && v > foot && length(vec2(k, max(h, l) * 1.6)) < 0.09;
        bool leg = edge < 0.05 && v < arm && fine > 0.35;
        if (!panel && !leg) { if (fine > 0.35 || v < foot * 0.9) discard; }
        if (leg && !panel) c *= 0.55;
        else c *= mix(1.0, (1.0 - 0.30 * smoothstep(0.05, 0.0, abs(v - (foot + top) * 0.5) - 0.012)) * (0.86 + 0.24 * smoothstep(foot, top, v)), fine * step(side, 0.5));
        c *= 1.0 - (1.0 - fine) * 0.12;
      } else if (side < 2.5) { if (abs(u) > 0.44 && fine > 0.35) discard; c *= 1.25; } else c *= 0.62 + 0.3 * step(0.7, v);
      c *= vL.g;
      diffuseColor.rgb = weathered(c, n, w, side > 1.5 ? 0.85 : 0.0);`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 0.0) * 0.5;',
  });
  m.userData.own = true;
  return m;
}

/** All seats of some tiers in one mesh, in the local frame. `dim` darkens rows that lie under a deck.
 *  From far away only fronts and tops are drawn; see `seatDetail`. */
export function seatMesh(ids: Tier['id'][], dim: (t: Tier, s: number) => number) {
  const pos: number[] = [], nrm: number[] = [], suv: number[] = [], look: number[] = [], main: number[] = [], fine: number[] = [];
  let v = 0;
  for (const t of TIERS) {
    if (!ids.includes(t.id)) continue;
    for (let i = 0; i < t.rows; i++) {
      const s = rowS(t, i), f = s + t.tread - 0.27, b = s + t.tread - 0.07, g = Math.round(255 * dim(t, s));
      const all = pieces(t, i);
      for (const q of all) {
        const n = seatsIn(t, i, q), [k0, k1] = q, y0 = rowY(t, i, k0), y1 = rowY(t, i, k1), [ax, az] = at(k0, f), [bx, bz] = at(k1, f), [cx, cz] = at(k0, b), [dx, dz] = at(k1, b), l = Math.hypot(bx - ax, bz - az) || 1, nx = (bz - az) / l, nz = -(bx - ax) / l; // toward the field
        const quad = (side: number, c: number[][], N: number[], uv: number[][]) => { for (let e = 0; e < 4; e++) { pos.push(c[e][0] - OX, c[e][1], c[e][2] - OZ); nrm.push(N[0], N[1], N[2]); suv.push(uv[e][0], uv[e][1]); look.push(side, g, (i * 37 + t.no / 4 + Math.floor(k0) * 11) & 255, 255); } (side % 2 ? fine : main).push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; };
        quad(0, [[bx, y1, bz], [ax, y0, az], [ax, y0 + 0.8, az], [bx, y1 + 0.8, bz]], [nx, 0, nz], [[n, 0], [0, 0], [0, 0.8], [n, 0.8]]);
        quad(1, [[cx, y0, cz], [dx, y1, dz], [dx, y1 + 0.86, dz], [cx, y0 + 0.86, cz]], [-nx, 0, -nz], [[0, 0], [n, 0], [n, 0.86], [0, 0.86]]);
        // End standards beside aisles and gaps, but not where a row just bends.
        for (const [e, x, z, X, Z, y] of [[0, ax, az, cx, cz, y0], [1, bx, bz, dx, dz, y1]] as const) { const k = q[e]; if (all.some((o) => Math.abs(o[1 - e] - k) < 1e-6)) continue; const g = [[x, y, z], [X, y, Z], [X, y + 0.86, Z], [x, y + 0.8, z]], uv = [[0, 0], [1, 0], [1, 0.86], [0, 0.8]], s = e ? 1 : -1; if (e) { g.reverse(); uv.reverse(); } quad(3, g, [-nz * s, 0, nx * s], uv); }
        quad(2, [[ax, y0 + 0.8, az], [cx, y0 + 0.86, cz], [dx, y1 + 0.86, dz], [bx, y1 + 0.8, bz]], [nx * 0.25, 0.97, nz * 0.25], [[0, 0], [0, 1], [n, 1], [n, 0]]);
      }
    }
  }
  const g = new THREE.BufferGeometry(), idx = [...main, ...fine];
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('suv', new THREE.Float32BufferAttribute(suv, 2));
  g.setAttribute('look', new THREE.BufferAttribute(new Uint8Array(look), 4, true)); g.setIndex(v < 65536 ? idx : new THREE.Uint32BufferAttribute(idx, 1));
  const m = new THREE.Mesh(g, seatMaterial());
  m.receiveShadow = true;
  m.userData.main = main.length;
  return m;
}
/** Draw all of the seats, or only what one sees from outside the park. */
export const seatDetail = (m: THREE.Mesh, near: boolean) => m.geometry.setDrawRange(0, near ? Infinity : m.userData.main as number);
