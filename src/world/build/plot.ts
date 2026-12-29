import { HERB } from '../../render/species';

/** Everything small and green, and what stands beside it: fences, hedges, shrubs, flowers, garden furniture. Drawn by render/yard.ts.
 *  `col` is colour and kind, `ext` height over the ground (1/100 m), a number of its own, shade (or the height of a fence), and how easily it moves.
 *  `parts` has six numbers for every piece that is shown or left out as a whole: middle x and z of its tile, kind of part, first vertex, first index, end of the
 *  index. The index counts from the first vertex of the part. */
export interface PlotGeo { pos: Float32Array; nrm: Int8Array; col: Uint8Array; ext: Uint8Array; idx: Uint32Array; parts: Float64Array }
/** Kinds of part: seen from across the street all year, only in leaf, only when bare; and small things seen from close by, all year or only in leaf. */
export const PART = { BIG: 0, LEAFY: 1, BARE: 2, FINE: 3, BLOOM: 4 } as const;
/** Side of a tile in metres. */
export const TILE = 64;

/** Kinds of surface. From PLANT on it is a plant: four codes for each kind of herb. */
export const K = { PAINT: 0, IRON: 1, LINK: 2, BOARDS: 3, SLAB: 4, BRICK: 5, GRAVEL: 6, CLOTH: 7, LAMP: 8, GLOSS: 9, SUMMER: 10, WINTER: 11, SNOWMAN: 12, WALL: 13, PUMPKIN: 14, PICKET: 15, HOOP: 16, LINEN: 17, RAILS: 18, SLATS: 19, PLANKS: 20, GUARD: 21, PLY: 22, PIPE: 23, STONE: 24, PLANT: 64 } as const;
/** Parts of a plant: a clipped or rounded mass, and the bare twigs of a shrub (for ivy: the flat cover of a bed). */
export const MASS = 0, TWIGS = 3;
export const plant = (herb: number, part: number) => K.PLANT + herb * 4 + part;

type V3 = [number, number, number];
const G = (1 + Math.sqrt(5)) / 2, L0 = Math.hypot(1, G);
const ICO: V3[] = ([[-1, G, 0], [1, G, 0], [-1, -G, 0], [1, -G, 0], [0, -1, G], [0, 1, G], [0, -1, -G], [0, 1, -G], [G, 0, -1], [G, 0, 1], [-G, 0, -1], [-G, 0, 1]] as V3[]).map((v) => [v[0] / L0, v[1] / L0, v[2] / L0]);
/** Without the two faces on the ground. */
const DOME = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];

export const dice = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Vertices and faces of one kind of part in one tile. Room is made for whole vertices, not for each of their numbers: a chunk has twenty thousand and more. */
class Heap {
  pos = new Float32Array(1536); nrm = new Int8Array(2048); col = new Uint8Array(2048); ext = new Uint8Array(2048); idx = new Uint32Array(1536);
  n = 0; ni = 0; private room = 512;
  more() {
    if (this.n < this.room) return;
    this.room *= 2;
    const wider = <T extends Float32Array | Int8Array | Uint8Array>(a: T) => { const b = new (a.constructor as new (n: number) => T)(a.length * 2); b.set(a as never); return b; };
    this.pos = wider(this.pos); this.nrm = wider(this.nrm); this.col = wider(this.col); this.ext = wider(this.ext);
  }
  tri(a: number, b: number, c: number) {
    if (this.ni + 3 > this.idx.length) { const w = new Uint32Array(this.idx.length * 2); w.set(this.idx); this.idx = w; }
    const I = this.idx, n = this.ni; I[n] = a; I[n + 1] = b; I[n + 2] = c; this.ni = n + 3;
  }
}
export class Plot {
  private heaps = new Map<number, Heap>();
  private tile = 0;
  /** Where the next piece goes. */
  h!: Heap;
  get n() { return this.h.n; }
  /** True while pieces are added that nobody sees from across the street. */
  fine = false;
  private ox = 0; private oy = 0; private oz = 0; private c = 1; private s = 0;
  /** `ground`: height of the ground as it is drawn, in chunk metres. x0, z0: corner of the chunk in the world. */
  constructor(readonly ground: (x: number, z: number) => number, private x0: number, private z0: number) { this.part(0); }
  /** 0 for all year, 1 for the leafy season, 2 for the bare one. */
  part(season: number) { const k = this.tile * 8 + (this.fine ? (season === 1 ? PART.BLOOM : PART.FINE) : season); let h = this.heaps.get(k); if (!h) this.heaps.set(k, (h = new Heap())); this.h = h; }
  private spot(x: number, z: number) { this.tile = Math.floor(Math.min(255, Math.max(0, z)) / TILE) * 16 + Math.floor(Math.min(255, Math.max(0, x)) / TILE); }

  /** A frame of one's own: x forward along the heading `a` (0 east, a quarter turn north), z to the right. Heights count from the ground there, or from \`y\`. */
  at(x: number, z: number, a = 0, y = this.ground(x, z)) { this.ox = x; this.oy = y; this.oz = z; this.c = Math.cos(a); this.s = Math.sin(a); this.spot(x, z); return this; }
  world(x: number, z: number): [number, number] { return [this.ox + x * this.c + z * this.s, this.oz - x * this.s + z * this.c]; }

  put(x: number, y: number, z: number, n: V3, h: number, k: number, tone: number, shade = 1, flex = 0, high = y) { return this.add(x, y, z, n[0], n[1], n[2], h, k, tone, shade, flex, high); }
  /** The same with the direction as three numbers, which leaves no garbage behind. */
  private add(x: number, y: number, z: number, nx: number, ny: number, nz: number, h: number, k: number, tone: number, shade: number, flex: number, high: number) {
    const l = Math.hypot(nx, ny, nz) || 1, q = this.h, c = this.c, s = this.s, n = q.n, i = n * 3, j = n * 4;
    q.more();
    const { pos, nrm, col, ext } = q;
    pos[i] = this.x0 + this.ox + x * c + z * s; pos[i + 1] = this.oy + y; pos[i + 2] = this.z0 + this.oz - x * s + z * c;
    nrm[j] = ((nx * c + nz * s) / l) * 127; nrm[j + 1] = (ny / l) * 127; nrm[j + 2] = ((-nx * s + nz * c) / l) * 127;
    col[j] = (h >> 16) & 255; col[j + 1] = (h >> 8) & 255; col[j + 2] = h & 255; col[j + 3] = k;
    ext[j] = Math.min(255, Math.max(0, high * 100)); ext[j + 1] = tone * 255; ext[j + 2] = Math.min(255, shade * 255); ext[j + 3] = flex * 255;
    q.n = n + 1;
    return n;
  }
  tri(a: number, b: number, c: number, d = -1, e = 0, f = 0) { const q = this.h; q.tri(a, b, c); if (d >= 0) q.tri(d, e, f); }

  /** Four corners, counter-clockwise from outside. */
  quad(a: V3, b: V3, c: V3, d: V3, h: number, k: number = K.PAINT, tone = 0, shade = 1, flex: number | [number, number, number, number] = 0) {
    const n = typeof flex === 'number', o = this.face(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2], h, k, tone, shade, n ? flex : 0);
    if (!n) for (let i = 0; i < 4; i++) this.h.ext[(o + i) * 4 + 3] = flex[i] * 255;
  }
  private face(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, dx: number, dy: number, dz: number, h: number, k: number, tone: number, shade = 1, flex = 0) {
    this.part(seasonOf(k));
    const u0 = cx - ax, u1 = cy - ay, u2 = cz - az, w0 = dx - bx, w1 = dy - by, w2 = dz - bz, n0 = u1 * w2 - u2 * w1, n1 = u2 * w0 - u0 * w2, n2 = u0 * w1 - u1 * w0;
    const o = this.add(ax, ay, az, n0, n1, n2, h, k, tone, shade, flex, ay);
    this.add(bx, by, bz, n0, n1, n2, h, k, tone, shade, flex, by); this.add(cx, cy, cz, n0, n1, n2, h, k, tone, shade, flex, cy); this.add(dx, dy, dz, n0, n1, n2, h, k, tone, shade, flex, dy);
    this.tri(o, o + 1, o + 2, o, o + 2, o + 3);
    return o;
  }
  /** Centre of the foot, then the size. `skip` may name faces to leave out: t b f k l r. */
  box(x: number, y: number, z: number, sx: number, sy: number, sz: number, h: number, k: number = K.PAINT, skip = 'b', tone = 0) {
    const x0 = x - sx / 2, x1 = x + sx / 2, y1 = y + sy, z0 = z - sz / 2, z1 = z + sz / 2;
    if (!skip.includes('t')) this.face(x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0, h, k, tone);
    if (!skip.includes('b')) this.face(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1, h, k, tone);
    if (!skip.includes('f')) this.face(x1, y, z1, x1, y, z0, x1, y1, z0, x1, y1, z1, h, k, tone);
    if (!skip.includes('k')) this.face(x0, y, z0, x0, y, z1, x0, y1, z1, x0, y1, z0, h, k, tone);
    if (!skip.includes('r')) this.face(x0, y, z1, x1, y, z1, x1, y1, z1, x0, y1, z1, h, k, tone);
    if (!skip.includes('l')) this.face(x1, y, z0, x0, y, z0, x0, y1, z0, x1, y1, z0, h, k, tone);
  }
  /** Upright cylinder or cone with n sides, with a lid if it is wide enough for one. */
  cyl(x: number, z: number, y0: number, y1: number, r0: number, r1: number, n: number, h: number, k: number = K.PAINT, lid = true, tone = 0) {
    this.part(seasonOf(k));
    const o = this.n, sl = (r0 - r1) / Math.max(0.01, y1 - y0);
    for (let i = 0; i <= n; i++) { const a = (i / n) * 6.28319, c = Math.cos(a), s = Math.sin(a); this.put(x + c * r0, y0, z + s * r0, [c, sl, s], h, k, tone, 0.85); this.put(x + c * r1, y1, z + s * r1, [c, sl, s], h, k, tone); if (i) { const q = o + i * 2; this.tri(q - 2, q - 1, q + 1, q - 2, q + 1, q); } }
    if (!lid || r1 < 0.03) return;
    const t = this.n; for (let i = 0; i < n; i++) { const a = (i / n) * 6.28319; this.put(x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1, [0, 1, 0], h, k, tone); }
    for (let i = 1; i + 1 < n; i++) this.tri(t, t + i + 1, t + i);
  }
  /** Square bar between two points. */
  bar(a: V3, b: V3, w: number, h: number, k: number = K.PAINT) {
    const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], up = Math.abs(d[1]) > 0.9 * Math.hypot(...d), s: V3 = up ? [1, 0, 0] : [-d[2], 0, d[0]], l = Math.hypot(...s) || 1, S = s.map((v) => (v / l) * w * 0.5) as V3, t: V3 = [S[1] * d[2] - S[2] * d[1], S[2] * d[0] - S[0] * d[2], S[0] * d[1] - S[1] * d[0]], m = Math.hypot(...t) || 1, T = t.map((v) => (v / m) * w * 0.5) as V3;
    const c = (p: V3, i: number, j: number): V3 => [p[0] + S[0] * i + T[0] * j, p[1] + S[1] * i + T[1] * j, p[2] + S[2] * i + T[2] * j], Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const [p, q] = [Q[i], Q[(i + 1) % 4]]; this.quad(c(a, q[0], q[1]), c(a, p[0], p[1]), c(b, p[0], p[1]), c(b, q[0], q[1]), h, k); }
  }

  /** A rounded shrub: `r` wide and `h` high, a little uneven. */
  bush(x: number, z: number, r: number, h: number, herb: number, tone: number, y = 0) {
    this.part(bareInWinter(herb) ? 1 : 0);
    const o = this.n, code = plant(herb, MASS), t = tone * 40;
    for (const v of ICO) {
      const k = 1 + 0.16 * Math.sin(v[0] * 4.1 + t) * Math.sin(v[1] * 3.7 + t * 2) + 0.12 * Math.sin(v[2] * 6.3 + t * 3), q = Math.max(0, v[1] * 0.60 + 0.47) * k;
      this.put(x + v[0] * r * k, y + q * h - (v[1] < -0.8 ? 0.05 : 0), z + v[2] * r * k, [v[0], v[1] * 0.8 + 0.35, v[2]], 0x7a9a50, code, tone, 0.45 + 0.55 * Math.min(1, q * 1.2), 0.25 * q);
    }
    for (let i = 0; i < DOME.length; i += 3) this.h.tri(o + DOME[i], o + DOME[i + 1], o + DOME[i + 2]);
    if (bareInWinter(herb)) this.twigs(x, z, r, h, herb, tone, y);
  }
  /** What is left of a shrub in winter: four pictures of twigs that lean out from one foot. */
  twigs(x: number, z: number, r: number, h: number, herb: number, tone: number, y = 0) {
    this.part(2);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.62 + tone * 9, c = Math.cos(a), s = Math.sin(a), w = r * 1.05, lean = r * 0.42, o = this.n, code = plant(herb, TWIGS);
      for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) this.put(x + c * lean * (v * 1.25 - 0.15) - s * w * u, y + v * h * (1.02 + 0.16 * ((i * 0.37 + tone) % 1)) - 0.03, z + s * lean * (v * 1.25 - 0.15) + c * w * u, [c * 0.5, 0.8, s * 0.5], ((u * 127 + 128) << 16) | ((v * 254) << 8), code, tone, 0.6 + 0.4 * v, 0.3 * v);
      this.tri(o, o + 1, o + 2, o, o + 2, o + 3);
    }
  }
  /** An upright cone, as of clipped yew or dwarf spruce. */
  cone(x: number, z: number, r: number, h: number, herb: number, tone: number, y = 0) {
    this.part(0);
    const o = this.n, N = 7, code = plant(herb, MASS);
    for (const [f, w, s] of [[0, 0.82, 0.5], [0.24, 1, 0.75], [0.68, 0.52, 0.95]]) for (let i = 0; i < N; i++) { const a = (i / N) * 6.28319 + tone * 9 + f, k = 1 + 0.10 * Math.sin(i * 2.7 + tone * 31); this.put(x + Math.cos(a) * r * w * k, y + f * h, z + Math.sin(a) * r * w * k, [Math.cos(a), 0.45, Math.sin(a)], 0x5f7f4c, code, tone, s, 0.06 * f); }
    const top = this.put(x, y + h, z, [0, 1, 0], 0x5f7f4c, code, tone, 1, 0.08);
    for (let j = 0; j < 2; j++) for (let i = 0; i < N; i++) { const a = o + j * N + i, b = o + j * N + ((i + 1) % N); this.tri(a, a + N, b + N, a, b + N, b); }
    for (let i = 0; i < N; i++) this.tri(o + 2 * N + i, top, o + 2 * N + ((i + 1) % N));
  }
  /** A clipped hedge along a line of world points. It follows the ground. */
  hedge(P: [number, number][], w: number, h: number, herb: number, tone: number) {
    const code = plant(herb, MASS), rnd = dice(Math.floor(tone * 9999)), F = [[-0.5, 0.0, 0.45], [-0.5, 0.82, 0.85], [-0.33, 1, 1], [0.33, 1, 1], [0.5, 0.82, 0.85], [0.5, 0.0, 0.45]];
    for (let e = 0; e + 1 < P.length; e++) {
      const [ax, az] = P[e], [bx, bz] = P[e + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 1.1)), seg = l / n, ux = (bx - ax) / l, uz = (bz - az) / l;
      this.at(ax, az); const home = this.tile, leafy = bareInWinter(herb) ? 1 : 0;
      let was = -1;
      for (let i = 0; i <= n; i++) {
        const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, j = 1 + (rnd() - 0.5) * 0.12, m = 1 + (rnd() - 0.5) * 0.10;
        this.at(x, z); this.tile = home; this.part(leafy);
        const o = this.n;
        for (const [q, y, s] of F) this.put(-uz * q * w * j, y * h * m - (y ? 0 : 0.05), ux * q * w * j, [-uz * q * 2, y > 0.9 ? 1 : 0.25, ux * q * 2], 0x6f9448, code, tone, s, 0.05 * y);
        for (const end of i === 0 ? [-1] : i === n ? [1] : []) { const q = this.n; for (const [f, y, s] of F) this.put(-uz * f * w * j, y * h * m - (y ? 0 : 0.05), ux * f * w * j, [ux * end, 0.35, uz * end], 0x6f9448, code, tone, s * 0.95, 0.05 * y); for (let k = 1; k + 1 < F.length; k++) this.tri(q, q + k, q + k + 1); }
        if (was >= 0) for (let k = 0; k + 1 < F.length; k++) this.tri(was + k, o + k, o + k + 1, was + k, o + k + 1, was + k + 1);
        // Two bare bushes to a stretch, one to a short one, or they would stand out over its end and in the way to a door.
        if (herb === HERB.SHRUB && i < n) { for (const f of seg > 0.8 ? [0.27, 0.77] : [0.5]) this.twigs(ux * seg * f, uz * seg * f, Math.min(0.42, seg * 0.45), h, herb, rnd()); this.part(leafy); }
        was = o;
      }
    }
  }
  /** Small plants, which render/sprigs.ts draws: x, height, z in chunk metres, kind, size, a number of their own, how far they are seen. */
  sown: number[] = [];
  sow(x: number, z: number, kind: number, tall: number, far: number, tone: number, up = 0) { const [X, Z] = this.world(x, z); this.sown.push(X, (up ? this.oy : this.ground(X, Z)) + up, Z, kind, tall, tone, far); }
  /** A wheel or another thin ring in the plane of x and y. */
  hoop(x: number, y: number, z: number, r: number) { this.part(0); const o = this.n; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.put(x + u * r, y + v * r, z, [0, 0, 1], ((u > 0 ? 255 : 0) << 16) | ((v > 0 ? 255 : 0) << 8), K.HOOP, 0); this.tri(o, o + 1, o + 2, o, o + 2, o + 3); }
  /** Which tile the next piece belongs to, without moving the frame. */
  home(x: number, z: number) { this.spot(x, z); }
  /** Four corners in metres of the chunk, y as in the world; the shade is the height `h` of the wall they belong to, and `high` counts from its foot. */
  sheet(a: V3, b: V3, c: V3, d: V3, color: number, k: number, tone: number, h: number) {
    this.part(0);
    const N: V3 = [(b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])], o = this.n, up = d[1] - a[1];
    for (const [p, t] of [[a, 0], [b, 0], [c, 1], [d, 1]] as [V3, number][]) this.put(p[0], p[1], p[2], N, color, k, tone, h / 2.55, 0, up > 0.2 ? t * h : h);
    this.tri(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  /** A fence along world points, one sheet that the shader cuts out: iron pickets, chain link or, closed, wooden boards. Two triangles for every stretch of even ground. `up`: how
   *  high over the ground it begins, on top of a wall. */
  fence(P: [number, number][], h: number, k: number, color: number, tone = 0, step = 3, up = 0) {
    for (let e = 0; e + 1 < P.length; e++) {
      const [ax, az] = P[e], [bx, bz] = P[e + 1], l = Math.hypot(bx - ax, bz - az); if (l < 0.05) continue;
      const n = Math.max(1, Math.ceil(l / step)), N: V3 = [-(bz - az) / l, 0, (bx - ax) / l], G = (t: number) => this.ground(ax + (bx - ax) * t, az + (bz - az) * t), T: [number, number][] = [[0, G(0)]];
      // Shorter ones where the ground bends, so that it neither floats nor sinks in.
      const bend = (t: number, y: number, u: number, v: number, deep: number) => { if (deep && (u - t) * l > 0.5) { const [m, g] = [0.25, 0.5, 0.75].map((f): [number, number, number] => { const k = t + (u - t) * f, h = G(k); return [k, h, Math.abs(h - y - (v - y) * f)]; }).reduce((p, q) => (q[2] > p[2] ? q : p)); if (Math.abs(g - y - ((v - y) * (m - t)) / (u - t)) > 0.1) { bend(t, y, m, g, deep - 1); bend(m, g, u, v, deep - 1); return; } } T.push([u, v]); };
      for (let i = 1; i <= n; i++) { const [t, y] = T[T.length - 1]; bend(t, y, i / n, G(i / n), 3); }
      this.at(0, 0, 0, 0); this.spot(ax, az); this.part(0);
      const o = this.n;
      T.forEach(([t, y], i) => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; this.put(x, y + up + 0.02, z, N, color, k, tone, h / 2.55, 0, 0.02); this.put(x, y + up + h, z, N, color, k, tone, h / 2.55, 0, h); if (i) { const q = o + i * 2; this.tri(q - 2, q, q + 1, q - 2, q + 1, q - 1); } });
    }
  }
  /** A flat strip of paving along the heading of the current frame, from x0 to x1 and z0 to z1, laid on the ground. Its shade holds the way it runs. */
  slab(x0: number, x1: number, z0: number, z1: number, up: number, h: number, k: number, tone = 0) {
    this.part(0);
    const n = Math.max(1, Math.round((x1 - x0) / 1.1)), o = this.n, turn = ((Math.atan2(this.s, this.c) / Math.PI) % 1 + 1) % 1, y = (x: number, z: number) => { const [X, Z] = this.world(x, z); return this.ground(X, Z) - this.oy + up; };
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, a = y(x, z0), b = y(x, z1); for (const [z, yy, N] of [[z0, a - up - 0.04, [0, 0.2, -1]], [z0, a, [0, 0.2, -1]], [z0, a, [0, 1, 0]], [z1, b, [0, 1, 0]], [z1, b, [0, 0.2, 1]], [z1, b - up - 0.04, [0, 0.2, 1]]] as [number, number, V3][]) this.put(x, yy, z, N, h, k, tone, turn, 0, up); if (i) for (const [p, q] of [[0, 1], [2, 3], [4, 5]]) { const a0 = o + (i - 1) * 6 + p, b0 = o + (i - 1) * 6 + q, a1 = o + i * 6 + p, b1 = o + i * 6 + q; this.tri(a0, b1, a1, a0, b0, b1); } }
  }

  /** Vertices of one's own: begin at a place, in world-aligned axes from the corner of the chunk. */
  open(x: number, z: number, season = 0) { this.at(0, 0, 0, 0); this.spot(x, z); this.part(season); return this.n; }

  done(): PlotGeo | null {
    const H = [...this.heaps].filter(([, h]) => h.ni), sum = (f: (h: Heap) => number) => H.reduce((s, [, h]) => s + f(h), 0), n = sum((h) => h.n);
    if (!n) return null;
    const out: PlotGeo = { pos: new Float32Array(n * 3), nrm: new Int8Array(n * 4), col: new Uint8Array(n * 4), ext: new Uint8Array(n * 4), idx: new Uint32Array(sum((h) => h.ni)), parts: new Float64Array(H.length * 6) };
    let v = 0, i = 0;
    H.forEach(([k, h], q) => {
      out.pos.set(h.pos.subarray(0, h.n * 3), v * 3); out.nrm.set(h.nrm.subarray(0, h.n * 4), v * 4); out.col.set(h.col.subarray(0, h.n * 4), v * 4); out.ext.set(h.ext.subarray(0, h.n * 4), v * 4); out.idx.set(h.idx.subarray(0, h.ni), i);
      const t = k >> 3; out.parts.set([this.x0 + ((t % 16) + 0.5) * TILE, this.z0 + (Math.floor(t / 16) + 0.5) * TILE, k & 7, v, i, i + h.ni], q * 6);
      v += h.n; i += h.ni;
    });
    return out;
  }
}
const bareInWinter = (herb: number) => herb === HERB.HYDRANGEA || herb === HERB.ROSE || herb === HERB.SHRUB;
const seasonOf = (k: number) => (k === K.SUMMER || k === K.LINEN ? 1 : k === K.WINTER || k === K.SNOWMAN ? 2 : 0);
export { HERB };
