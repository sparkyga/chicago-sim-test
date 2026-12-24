import { get } from '../core/get';
import { inRing } from '../world/collision';
import { gridAt, numbers, pair as gridPair } from './grid';

export interface Route { line: string; to: string; color: string; step: number; p: number[]; stops: [string, number][] }
interface NamesFile {
  hoods: { n: string; at: [number, number]; r: number[][] }[];
  streets: { names: string[]; lines: number[][] };
  trains: Route[];
}
export interface Hood { name: string; x: number; z: number; rings: Float32Array[] }
export interface Station { n: string; lines: string[]; color: string; x: number; z: number }
export interface Hit { label: string; sub: string; x: number; z: number; id?: string; /** What it is, for the small sign in front of it, and its colour. */ kind?: 'way' | 'ride' | 'train' | 'pin' | 'last'; color?: string }

const CELL = 96, key = (i: number, j: number) => (i + 512) * 1024 + j + 512;
const PLAIN = /Trail|Expressway|^The /;
const SUFFIX = new Set(['st', 'street', 'ave', 'av', 'avenue', 'blvd', 'boulevard', 'dr', 'drive', 'pkwy', 'parkway', 'ct', 'court', 'pl', 'place', 'rd', 'road', 'ter', 'terrace', 'ln', 'lane']);
const SIDE = new Set(['n', 's', 'e', 'w', 'north', 'south', 'east', 'west']);
const clean = (t: string) => t.toLowerCase().replace(/[.'’,]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/** Street name without "Ave" and "W", for comparing what people type. */
function core(t: string) {
  let w = clean(t).split(' ');
  if (w.length > 1 && SUFFIX.has(w[w.length - 1])) w = w.slice(0, -1);
  if (w.length > 1 && SIDE.has(w[0])) w = w.slice(1);
  return w.join(' ');
}

/** Names on the map: neighborhoods, streets and address numbers. */
export class Atlas {
  readonly hoods: Hood[];
  readonly trains: Route[];
  /** One entry for each station. */
  readonly stations: Station[] = [];
  readonly names: string[];
  readonly lines: number[][];
  /** Street runs east and west. */
  readonly ew: boolean[];
  /** Total mapped length of each street in metres. */
  readonly length: number[];
  private grid = new Map<number, number[]>(); // line, first point index pairs

  constructor(d: NamesFile) {
    this.hoods = d.hoods.map((h) => ({ name: h.n, x: h.at[0], z: h.at[1], rings: h.r.map((r) => new Float32Array(r)) }));
    this.trains = d.trains;
    // Every direction and every branch lists its stops again, a train length apart.
    const count = new Map<Station, number>();
    for (const r of d.trains) for (const [n, at] of r.stops) {
      const i = Math.round(at / r.step) * 3, x = r.p[i] / 20, z = r.p[i + 2] / 20, was = this.stations.find((s) => s.n === n && Math.hypot(s.x - x, s.z - z) < 320);
      if (!was) { const s = { n, lines: [r.line], color: r.color, x, z }; this.stations.push(s); count.set(s, 1); } else { if (!was.lines.includes(r.line)) was.lines.push(r.line); const k = count.get(was)! + 1; count.set(was, k); was.x += (x - was.x) / k; was.z += (z - was.z) / k; }
    }
    this.names = d.streets.names;
    this.lines = d.streets.lines;
    const dx = new Float64Array(this.names.length), dz = new Float64Array(this.names.length);
    this.length = this.names.map(() => 0);
    this.lines.forEach((l, k) => {
      for (let i = 1; i + 3 < l.length; i += 2) {
        const [ax, az, bx, bz] = [l[i], l[i + 1], l[i + 2], l[i + 3]];
        dx[l[0]] += Math.abs(bx - ax); dz[l[0]] += Math.abs(bz - az);
        this.length[l[0]] += Math.hypot(bx - ax, bz - az);
        for (let p = Math.floor(Math.min(ax, bx) / CELL); p <= Math.floor(Math.max(ax, bx) / CELL); p++)
          for (let q = Math.floor(Math.min(az, bz) / CELL); q <= Math.floor(Math.max(az, bz) / CELL); q++) {
            const c = this.grid.get(key(p, q));
            if (c) c.push(k, i); else this.grid.set(key(p, q), [k, i]);
          }
      }
    });
    this.ew = this.names.map((_, i) => dx[i] > dz[i] * 1.4);
  }

  static async load(base: string) {
    const r = await get(`${base}/names.json`);
    if (!r.ok) throw new Error('names.json is missing from public/data');
    return new Atlas(await r.json());
  }

  hoodAt(x: number, z: number): Hood | null {
    for (const h of this.hoods) for (const r of h.rings) if (inRing(r, x, z)) return h;
    return null;
  }

  /** The neighborhood whose border passes within r metres. The city's outlines leave slivers between them. */
  hoodBy(x: number, z: number, r: number): Hood | null {
    let best: Hood | null = null, bd = r * r;
    for (const h of this.hoods) for (const g of h.rings) for (let i = 0, j = g.length - 2; i < g.length; j = i, i += 2) {
      const ex = g[i] - g[j], ez = g[i + 1] - g[j + 1], t = Math.max(0, Math.min(1, ((x - g[j]) * ex + (z - g[j + 1]) * ez) / (ex * ex + ez * ez || 1))), d = (x - g[j] - ex * t) ** 2 + (z - g[j + 1] - ez * t) ** 2;
      if (d < bd) { bd = d; best = h; }
    }
    return best;
  }

  /** Streets within r metres, nearest first. */
  near(x: number, z: number, r: number): { s: number; d: number }[] {
    const best = new Map<number, number>();
    for (let p = Math.floor((x - r) / CELL); p <= Math.floor((x + r) / CELL); p++)
      for (let q = Math.floor((z - r) / CELL); q <= Math.floor((z + r) / CELL); q++) {
        const c = this.grid.get(key(p, q));
        if (c) for (let k = 0; k < c.length; k += 2) {
          const l = this.lines[c[k]], i = c[k + 1], ex = l[i + 2] - l[i], ez = l[i + 3] - l[i + 1], t = Math.max(0, Math.min(1, ((x - l[i]) * ex + (z - l[i + 1]) * ez) / (ex * ex + ez * ez || 1)));
          const d = Math.hypot(x - l[i] - ex * t, z - l[i + 1] - ez * t);
          if (d < r && d < (best.get(l[0]) ?? Infinity)) best.set(l[0], d);
        }
      }
    return [...best].map(([s, d]) => ({ s, d })).sort((a, b) => a.d - b.d);
  }

  /** Streets within r metres, nearest first, each with the way it runs at the point that is closest. */
  roads(x: number, z: number, r: number): { s: number; d: number; dx: number; dz: number }[] {
    const best = new Map<number, { s: number; d: number; dx: number; dz: number }>();
    for (let p = Math.floor((x - r) / CELL); p <= Math.floor((x + r) / CELL); p++) for (let q = Math.floor((z - r) / CELL); q <= Math.floor((z + r) / CELL); q++) {
      const c = this.grid.get(key(p, q));
      if (c) for (let k = 0; k < c.length; k += 2) {
        const l = this.lines[c[k]], i = c[k + 1], ex = l[i + 2] - l[i], ez = l[i + 3] - l[i + 1], n = Math.hypot(ex, ez) || 1, t = Math.max(0, Math.min(1, ((x - l[i]) * ex + (z - l[i + 1]) * ez) / (n * n))), d = Math.hypot(x - l[i] - ex * t, z - l[i + 1] - ez * t);
        if (d < r && d < (best.get(l[0])?.d ?? Infinity) && !PLAIN.test(this.names[l[0]])) best.set(l[0], { s: l[0], d, dx: ex / n, dz: ez / n });
      }
    }
    return [...best.values()].sort((a, b) => a.d - b.d);
  }

  /** The nearest point on any street and the direction the street runs there. */
  closest(x: number, z: number): { x: number; z: number; dx: number; dz: number } | null {
    let best: { x: number; z: number; dx: number; dz: number } | null = null, bd = Infinity;
    for (const l of this.lines) for (let i = 1; i + 3 < l.length; i += 2) {
      const ex = l[i + 2] - l[i], ez = l[i + 3] - l[i + 1], n = Math.hypot(ex, ez), t = Math.max(0, Math.min(1, ((x - l[i]) * ex + (z - l[i + 1]) * ez) / (n * n || 1))), u = l[i] + ex * t, v = l[i + 1] + ez * t, d = Math.hypot(x - u, z - v);
      if (d < bd && n > 5 && !PLAIN.test(this.names[l[0]])) { bd = d; best = { x: u, z: v, dx: ex / n, dz: ez / n }; }
    }
    return best;
  }

  /** Address numbers at a point: west (negative means east) and north. */
  numbers(x: number, z: number) { return numbers(x, z); }

  /** "W North Ave" and its number at this point. */
  label(s: number, x: number, z: number): { name: string; number: number; side: string } {
    const { w, n } = this.numbers(x, z), t = this.names[s];
    if (PLAIN.test(t)) return { name: t, number: 0, side: '' };
    const side = this.ew[s] ? (w < 0 ? 'E' : 'W') : 'N';
    return { name: `${side} ${t}`, number: this.door(s, x, z, Math.abs(this.ew[s] ? w : n)), side };
  }
  /** A number that can be on a door: even on the north and west sides of a street, odd on the others. */
  private door(s: number, x: number, z: number, v: number) {
    let a = Math.round(v);
    if (a % 100 > 66) a += 100 - (a % 100); // the corner of the next block
    const q = this.foot(s, x, z), even = !q || (this.ew[s] ? z < q[1] : x < q[0]);
    return Math.max(1, (a % 2 === 0) === even ? a : a + 1);
  }
  /** The point of a street nearest to a point close by. */
  private foot(s: number, x: number, z: number): [number, number] | null {
    let bd = 90 * 90, best: [number, number] | null = null;
    for (let p = Math.floor((x - 90) / CELL); p <= Math.floor((x + 90) / CELL); p++) for (let q = Math.floor((z - 90) / CELL); q <= Math.floor((z + 90) / CELL); q++) {
      const c = this.grid.get(key(p, q));
      if (c) for (let k = 0; k < c.length; k += 2) {
        const l = this.lines[c[k]], i = c[k + 1];
        if (l[0] !== s) continue;
        const ex = l[i + 2] - l[i], ez = l[i + 3] - l[i + 1], t = Math.max(0, Math.min(1, ((x - l[i]) * ex + (z - l[i + 1]) * ez) / (ex * ex + ez * ez || 1))), u = l[i] + ex * t, v = l[i + 1] + ez * t, d = (x - u) ** 2 + (z - v) ** 2;
        if (d < bd) { bd = d; best = [u, v]; }
      }
    }
    return best;
  }

  /** Short description of a point, such as "1958 W North Ave, Wicker Park". */
  describe(x: number, z: number): string {
    const s = this.near(x, z, 70)[0], h = this.hoodAt(x, z), parts: string[] = [];
    if (s) { const l = this.label(s.s, x, z); parts.push(l.number ? `${l.number} ${l.name}` : l.name); }
    if (h) parts.push(h.name);
    return parts.join(', ');
  }

  /** Points where two streets meet. */
  corners(a: number, b: number): [number, number][] {
    const out: [number, number][] = [];
    for (const p of this.lines) if (p[0] === a) for (const q of this.lines) if (q[0] === b)
      for (let i = 1; i + 3 < p.length; i += 2) for (let j = 1; j + 3 < q.length; j += 2) {
        const rx = p[i + 2] - p[i], rz = p[i + 3] - p[i + 1], sx = q[j + 2] - q[j], sz = q[j + 3] - q[j + 1], den = rx * sz - rz * sx;
        if (Math.abs(den) < 1e-6) continue;
        const qx = q[j] - p[i], qz = q[j + 1] - p[i + 1], pr = 12 / (Math.hypot(rx, rz) || 1), ps = 12 / (Math.hypot(sx, sz) || 1);
        const t = (qx * sz - qz * sx) / den, u = (qx * rz - qz * rx) / den;
        if (t < -pr || t > 1 + pr || u < -ps || u > 1 + ps) continue;
        const x = p[i] + rx * t, z = p[i + 1] + rz * t;
        if (!out.some((o) => Math.hypot(o[0] - x, o[1] - z) < 60)) out.push([x, z]);
      }
    return out;
  }

  /** Point on a street with this address number, or null. */
  private address(s: number, num: number, side: string): [number, number] | null {
    const v = (x: number, z: number) => { const { w, n } = this.numbers(x, z); return this.ew[s] ? w : n; }, want = this.ew[s] && side === 'e' ? -num : num;
    let best: [number, number] | null = null, err = 60;
    for (const l of this.lines) if (l[0] === s) for (let i = 1; i + 3 < l.length; i += 2) {
      const a = v(l[i], l[i + 1]), b = v(l[i + 2], l[i + 3]), t = Math.max(0, Math.min(1, (want - a) / (b - a || 1))), e = Math.abs(a + (b - a) * t - want);
      if (e < err) {
        // On the sidewalk of its side of the street: even numbers north and west, odd ones south and east.
        const dx = l[i + 2] - l[i], dz = l[i + 3] - l[i + 1], L = Math.hypot(dx, dz) || 1, even = num % 2 === 0, k = ((this.ew[s] ? (dx > 0) === even : (dz < 0) === even) ? 1 : -1) * 11;
        err = e; best = [l[i] + dx * t + (dz / L) * k, l[i + 1] + dz * t - (dx / L) * k];
      }
    }
    return best;
  }

  private streets(q: string): number[] {
    const c = core(q);
    if (!c) return [];
    const alias = c === 'lsd' || c === 'lake shore' ? 'dusable lake shore' : c;
    const r = this.names.map((n, i) => { const k = core(n); return { i, v: k === alias ? 0 : k.startsWith(alias) ? 1 : ` ${k}`.includes(` ${alias}`) ? 2 : 9 }; }).filter((o) => o.v < 9);
    return r.sort((a, b) => a.v - b.v || this.length[b.i] - this.length[a.i]).map((o) => o.i);
  }

  /** Middle of the longest piece of a street. */
  private middle(s: number): [number, number] {
    let best: number[] = [], bl = -1;
    for (const l of this.lines) if (l[0] === s) { let d = 0; for (let i = 1; i + 3 < l.length; i += 2) d += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); if (d > bl) { bl = d; best = l; } }
    let d = bl / 2;
    for (let i = 1; i + 3 < best.length; i += 2) { const e = Math.hypot(best[i + 2] - best[i], best[i + 3] - best[i + 1]); if (d <= e) return [best[i] + ((best[i + 2] - best[i]) * d) / (e || 1), best[i + 1] + ((best[i + 3] - best[i + 1]) * d) / (e || 1)]; d -= e; }
    return [best[1], best[2]];
  }

  /** Places, corners ("damen and north"), addresses ("1060 w addison"), points of the grid ("2400 n 800 w"), streets, neighborhoods. */
  search(text: string, places: { id: string; n: string; x: number; z: number; alt?: string }[], inPlay: (x: number, z: number) => boolean, /** Anything else with a name: games, quests, saved pins. */ more: Hit[] = []): Hit[] {
    const q = clean(text), out: Hit[] = [];
    if (!q) return out;
    const add = (h: Hit) => { if (inPlay(h.x, h.z) && !out.some((o) => o.label === h.label && Math.hypot(o.x - h.x, o.z - h.z) < 80)) out.push(h); };
    const rank: { v: number; h: Hit }[] = [];
    const hood = (x: number, z: number) => this.hoodAt(x, z)?.name ?? '';
    const spot = gridPair(text);
    if (spot) add({ label: gridAt(...spot).text, sub: this.describe(...spot) || 'Point on the grid', x: spot[0], z: spot[1] });
    const pair = text.split(/\s+(?:and|at|&|\/|x)\s+|\s*[&/]\s*/i).filter(Boolean);
    if (pair.length === 2) for (const a of this.streets(pair[0]).slice(0, 3)) for (const b of this.streets(pair[1]).slice(0, 3)) if (a !== b) for (const [x, z] of this.corners(a, b)) add({ label: `${this.names[a]} and ${this.names[b]}`, sub: hood(x, z) || 'Corner', x, z });
    const num = /^(\d{1,4})\s+(?:([nsew])(?:orth|outh|ast|est)?\s+)?(.+)$/.exec(q);
    if (num) for (const s of this.streets(num[3]).slice(0, 2)) { const at = this.address(s, +num[1], num[2] ?? ''); if (at) add({ label: `${num[1]} ${this.label(s, at[0], at[1]).name}`, sub: hood(at[0], at[1]) || 'Address', x: at[0], z: at[1] }); }
    // 0 the very name, 1 starts with it, 2 has a word that does, 3 has it somewhere. Of equals, places come before neighborhoods, stations and streets.
    const words = q.split(' '), fits = (n: string) => { const c = ` ${clean(n)}`; return c === ` ${q}` ? 0 : c.startsWith(` ${q}`) ? 1 : words.every((w) => c.includes(` ${w}`)) ? 2 : words.every((w) => c.includes(w)) ? 3 : 9; };
    places.map((p) => ({ p, v: Math.min(fits(p.n), p.alt ? Math.max(1, fits(p.alt)) : 9) })).filter((o) => o.v < 9).sort((a, b) => a.v - b.v).slice(0, 6).forEach(({ p, v }) => rank.push({ v, h: { label: p.n, sub: hood(p.x, p.z) || 'Place', x: p.x, z: p.z, id: p.id } }));
    for (const h of more) { const v = fits(h.label); if (v < 9) rank.push({ v: v + 0.05, h }); }
    for (const h of this.hoods) { const v = fits(h.name); if (v < 9) rank.push({ v: v + 0.1, h: { label: h.name, sub: 'Neighborhood', x: h.x, z: h.z } }); }
    for (const t of this.stations) { const v = Math.min(fits(t.n), fits(`${t.n} station`), fits(`${t.lines.join(' ')} l stations trains ${t.n}`)); if (v < 9) rank.push({ v: v + 0.2, h: { label: `${t.n} station`, sub: t.lines.join(', '), x: t.x, z: t.z } }); }
    if (pair.length < 2) this.streets(q).slice(0, 4).forEach((s, k) => { const [x, z] = this.middle(s); rank.push({ v: Math.min(2.3, 1.3 + k * 0.5) - (core(this.names[s]) === core(q) ? 1 : 0), h: { label: this.names[s], sub: 'Street', x, z } }); });
    rank.sort((a, b) => a.v - b.v).forEach((r) => add(r.h));
    return out.slice(0, 9);
  }
}
