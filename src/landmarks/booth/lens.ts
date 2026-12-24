import type * as THREE from 'three';
import type { ShapeGeo } from '../../world/build/shape';

/** The camera inside the booth. It draws by itself, corner by corner, without the graphics card: a flash photo needs one lamp and one shadow and nothing of the
 *  weather. So a strip looks the same on every machine and in every light, it can be drawn again years later from a line of text, and the game never stands
 *  still for a shader. Space: x toward the lens, y up, z to the right of whoever sits there, which is the left side of the picture. */

/** Something to be photographed: corners with normals and a gray, already in their place. */
export interface Solid { P: Float32Array; N: Float32Array; /** How light it is, 0 to 1. */ G: Float32Array; I: ArrayLike<number>; /** How much it shines. */ shine?: number; /** A picture on it, `uv` two numbers a corner. */ uv?: ArrayLike<number>; map?: Gray; /** It throws no shadow. */ flat?: boolean }
/** A picture in gray, 0 to 1, with how solid it is. */
export interface Gray { w: number; h: number; g: Float32Array; a?: Float32Array }
export interface View { /** Where the lens is and what it looks at. */ at: V; to: V; /** Height of the picture in radians. */ fov: number; lamp: V; /** Light from everywhere. */ fill?: number; /** Distance at which the lamp gives a full white. */ reach?: number; /** Turned about the line of sight. */ roll?: number }
type V = [number, number, number];
const { sqrt, min, max, floor, ceil, tan, cos, sin } = Math;

/** How film sees a colour: reds come out darker than blues of the same strength. */
export const gray = (r: number, g: number, b: number) => { const l = (v: number) => (v / 255) ** 2.2; return 0.97 * (0.28 * l(r) + 0.52 * l(g) + 0.2 * l(b)) ** 0.84; };
const grayOf = (h: number) => gray(h >> 16 & 255, h >> 8 & 255, h & 255);

/** From a Shape. `at` puts it into its place: matrix as three.js has it, column by column. */
export function solidOf(s: ShapeGeo, at?: ArrayLike<number>): Solid {
  const n = s.pos.length / 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3), G = new Float32Array(n), k = s.nrm.length / n, c = s.col.length / n;
  for (let i = 0; i < n; i++) {
    put(P, i, s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2], at, 1); put(N, i, s.nrm[i * k] / 127, s.nrm[i * k + 1] / 127, s.nrm[i * k + 2] / 127, at, 0);
    G[i] = gray(s.col[i * c], s.col[i * c + 1], s.col[i * c + 2]);
  }
  return { P, N, G, I: s.idx };
}
function put(o: Float32Array, i: number, x: number, y: number, z: number, m: ArrayLike<number> | undefined, w: number) {
  const e = i * 3; if (!m) { o[e] = x; o[e + 1] = y; o[e + 2] = z; return; }
  o[e] = m[0] * x + m[4] * y + m[8] * z + m[12] * w; o[e + 1] = m[1] * x + m[5] * y + m[9] * z + m[13] * w; o[e + 2] = m[2] * x + m[6] * y + m[10] * z + m[14] * w;
}
/** The same thing somewhere else: turned by `a` to the left and moved. */
export function moved(s: Solid, x: number, y: number, z: number, a = 0, k = 1): Solid {
  const n = s.G.length, P = new Float32Array(n * 3), N = new Float32Array(n * 3), c = cos(a), d = sin(a), m = [c, 0, -d, 0, 0, 1, 0, 0, d, 0, c, 0, x, y, z, 1];
  for (let i = 0; i < n; i++) { put(P, i, s.P[i * 3] * k, s.P[i * 3 + 1] * k, s.P[i * 3 + 2] * k, m, 1); put(N, i, s.N[i * 3], s.N[i * 3 + 1], s.N[i * 3 + 2], m, 0); }
  return { ...s, P, N };
}
/** Colours of a skin of anim/skin.ts as grays. */
export function graysOf(g: THREE.BufferGeometry): Float32Array { const c = g.getAttribute('pcol'), n = g.getAttribute('position').count, G = new Float32Array(n); if (c) for (let i = 0; i < n; i++) G[i] = gray(c.getX(i) * 255, c.getY(i) * 255, c.getZ(i) * 255); return G; }
/** A flat piece with corners given from below left, counter-clockwise seen from its front. */
export function sheet(a: V, b: V, c: V, d: V, map: Gray | undefined, color = 0xffffff): Solid {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2) || 1;
  return { P: new Float32Array([...a, ...b, ...c, ...d]), N: new Float32Array([0, 1, 2, 3].flatMap(() => [n[0] / l, n[1] / l, n[2] / l])), G: new Float32Array(4).fill(grayOf(color)), I: [0, 1, 2, 0, 2, 3], uv: [0, 1, 1, 1, 1, 0, 0, 0], map };
}
const READ = new WeakMap<HTMLCanvasElement, Gray>();
/** The gray of what is drawn on a canvas, read once. Nothing where nothing can be read from one. */
export function grayMap(e: HTMLCanvasElement | null | undefined): Gray | undefined { const was = e && READ.get(e); if (was) return was; const g = read(e); if (e && g) READ.set(e, g); return g; }
function read(e: HTMLCanvasElement | null | undefined): Gray | undefined {
  try {
    if (!e?.width) return undefined;
    const d = e.getContext('2d')!.getImageData(0, 0, e.width, e.height).data, n = e.width * e.height, g = new Float32Array(n), a = new Float32Array(n);
    if (!(d?.length >= n * 4)) return undefined;
    for (let i = 0; i < n; i++) { g[i] = gray(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); a[i] = d[i * 4 + 3] / 255; }
    return { w: e.width, h: e.height, g, a };
  } catch { return undefined; }
}

const SHADE = 512;
/** Axes of a camera: ahead, to the right, up. */
function axes(at: V, to: V, roll = 0): [V, V, V] {
  const f: V = [to[0] - at[0], to[1] - at[1], to[2] - at[2]], l = sqrt(f[0] ** 2 + f[1] ** 2 + f[2] ** 2); f[0] /= l; f[1] /= l; f[2] /= l;
  const h = sqrt(f[0] ** 2 + f[2] ** 2) || 1, r: V = [-f[2] / h, 0, f[0] / h], u: V = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], c = cos(roll), s = sin(roll);
  return [f, [r[0] * c + u[0] * s, r[1] * c + u[1] * s, r[2] * c + u[2] * s], [u[0] * c - r[0] * s, u[1] * c - r[1] * s, u[2] * c - r[2] * s]];
}

/** Dots looked at between two pauses. */
const REST = 45000;
/** One plate: `w` by `h` dots of light, 0 black, 1 white and more where it burns. In steps of a few milliseconds, or the game would stutter with every flash. */
export function* expose(w: number, h: number, V: View, list: readonly Solid[], dark = 0): Generator<void, Float32Array> {
  let work = 0;
  const out = new Float32Array(w * h).fill(dark), Z = new Float32Array(w * h).fill(1e9), [f, r, u] = axes(V.at, V.to, V.roll), k = h / 2 / tan(V.fov / 2), fill = V.fill ?? 0.12, reach = V.reach ?? 1.2, L = V.lamp;
  // What the lamp sees first.
  const [lf, lr, lu] = axes(L, V.to), lk = SHADE / 2 / tan(min(1.25, V.fov * 0.95)); const LOW = new Float32Array(SHADE * SHADE).fill(1e9);
  for (const s of list) if (!s.flat) {
    const { P, I } = s, n = P.length / 3, X = new Float32Array(n), Y = new Float32Array(n), D = new Float32Array(n); if ((work += n * 6) > REST) { work = 0; yield; }
    for (let i = 0; i < n; i++) { const x = P[i * 3] - L[0], y = P[i * 3 + 1] - L[1], z = P[i * 3 + 2] - L[2], d = x * lf[0] + y * lf[1] + z * lf[2]; D[i] = d; X[i] = SHADE / 2 + ((x * lr[0] + y * lr[1] + z * lr[2]) / d) * lk; Y[i] = SHADE / 2 - ((x * lu[0] + y * lu[1] + z * lu[2]) / d) * lk; }
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t], b = I[t + 1], c = I[t + 2]; if (!(D[a] > 0.05 && D[b] > 0.05 && D[c] > 0.05)) continue;
      const ax = X[a], ay = Y[a], bx = X[b], by = Y[b], cx = X[c], cy = Y[c], e = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (!e) continue;
      const x0 = max(0, ceil(min(ax, bx, cx) - 0.5)), x1 = min(SHADE - 1, floor(max(ax, bx, cx) - 0.5)), y0 = max(0, ceil(min(ay, by, cy) - 0.5)), y1 = min(SHADE - 1, floor(max(ay, by, cy) - 0.5));
      work += 12;
      for (let y = y0; y <= y1; y++) { if ((work += max(0, x1 - x0 + 1)) > REST) { work = 0; yield; } for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, wb = ((px - ax) * (cy - ay) - (cx - ax) * (py - ay)) / e, wc = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / e; if (wb < 0 || wc < 0 || wb + wc > 1) continue; const d = D[a] + (D[b] - D[a]) * wb + (D[c] - D[a]) * wc, q = y * SHADE + x; if (d < LOW[q]) LOW[q] = d; } }
    }
  }
  const lit = (x: number, y: number, z: number, slope: number) => { // 1 in the light, 0 in the shadow, soft at its edge
    x -= L[0]; y -= L[1]; z -= L[2]; const d = x * lf[0] + y * lf[1] + z * lf[2], sx = SHADE / 2 + ((x * lr[0] + y * lr[1] + z * lr[2]) / d) * lk - 0.5, sy = SHADE / 2 - ((x * lu[0] + y * lu[1] + z * lu[2]) / d) * lk - 0.5, i = floor(sx), j = floor(sy), e = d - 0.006 - 0.012 * slope;
    if (i < 2 || j < 2 || i > SHADE - 4 || j > SHADE - 4) return 1;
    let v = 0; const fx = sx - i, fy = sy - j;
    for (let b = -1; b <= 2; b++) for (let a = -1; a <= 2; a++) if (LOW[(j + b) * SHADE + i + a] > e) v += (a < 0 ? 1 - fx : a > 1 ? fx : 1) * (b < 0 ? 1 - fy : b > 1 ? fy : 1);
    return v / 9;
  };
  for (const s of list) {
    const { P, N, G, I, uv, map } = s, n = P.length / 3, X = new Float32Array(n), Y = new Float32Array(n), D = new Float32Array(n), shine = s.shine ?? 0.06; if ((work += n * 6) > REST) { work = 0; yield; }
    for (let i = 0; i < n; i++) { const x = P[i * 3] - V.at[0], y = P[i * 3 + 1] - V.at[1], z = P[i * 3 + 2] - V.at[2], d = x * f[0] + y * f[1] + z * f[2]; D[i] = d; X[i] = w / 2 + ((x * r[0] + y * r[1] + z * r[2]) / d) * k; Y[i] = h / 2 - ((x * u[0] + y * u[1] + z * u[2]) / d) * k; }
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t], b = I[t + 1], c = I[t + 2]; if (!(D[a] > 0.08 && D[b] > 0.08 && D[c] > 0.08)) continue;
      const ax = X[a], ay = Y[a], bx = X[b], by = Y[b], cx = X[c], cy = Y[c], e = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (e >= 0) continue; // seen from behind: y runs down here
      const x0 = max(0, ceil(min(ax, bx, cx) - 0.5)), x1 = min(w - 1, floor(max(ax, bx, cx) - 0.5)), y0 = max(0, ceil(min(ay, by, cy) - 0.5)), y1 = min(h - 1, floor(max(ay, by, cy) - 0.5));
      work += 12;
      if (x1 < x0 || y1 < y0) continue;
      const ia = 1 / D[a], ib = 1 / D[b], ic = 1 / D[c];
      for (let y = y0; y <= y1; y++) { if ((work += (x1 - x0 + 1) * 2) > REST) { work = 0; yield; } for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5; let wb = ((px - ax) * (cy - ay) - (cx - ax) * (py - ay)) / e, wc = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / e, wa = 1 - wb - wc; if (wa < 0 || wb < 0 || wc < 0) continue;
        const inv = wa * ia + wb * ib + wc * ic, d = 1 / inv, q = y * w + x; if (d >= Z[q]) continue;
        wa *= ia * d; wb *= ib * d; wc *= ic * d;
        let g = G[a] * wa + G[b] * wb + G[c] * wc;
        if (map && uv) { const mx = min(map.w - 1, max(0, floor((uv[a * 2] * wa + uv[b * 2] * wb + uv[c * 2] * wc) * map.w))), my = min(map.h - 1, max(0, floor((uv[a * 2 + 1] * wa + uv[b * 2 + 1] * wb + uv[c * 2 + 1] * wc) * map.h))), m = my * map.w + mx; if (map.a && map.a[m] < 0.5) continue; g = map.g[m]; }
        Z[q] = d;
        let nx = N[a * 3] * wa + N[b * 3] * wb + N[c * 3] * wc, ny = N[a * 3 + 1] * wa + N[b * 3 + 1] * wb + N[c * 3 + 1] * wc, nz = N[a * 3 + 2] * wa + N[b * 3 + 2] * wb + N[c * 3 + 2] * wc; const nl = sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const wx = P[a * 3] * wa + P[b * 3] * wb + P[c * 3] * wc, wy = P[a * 3 + 1] * wa + P[b * 3 + 1] * wb + P[c * 3 + 1] * wc, wz = P[a * 3 + 2] * wa + P[b * 3 + 2] * wb + P[c * 3 + 2] * wc;
        let lx = L[0] - wx, ly = L[1] - wy, lz = L[2] - wz; const ld = sqrt(lx * lx + ly * ly + lz * lz); lx /= ld; ly /= ld; lz /= ld;
        let ex = V.at[0] - wx, ey = V.at[1] - wy, ez = V.at[2] - wz; const el = sqrt(ex * ex + ey * ey + ez * ez); ex /= el; ey /= el; ez /= el;
        const nd = max(0, nx * lx + ny * ly + nz * lz), face = max(0, nx * ex + ny * ey + nz * ez);
        let v = fill * (0.55 + 0.45 * ny) * (0.35 + 0.65 * face);
        if (nd > 0) { const sh = lit(wx, wy, wz, 1 - nd); if (sh > 0) { const far = (reach / ld) ** 2; let hx = lx + ex, hy = ly + ey, hz = lz + ez; const hl = sqrt(hx * hx + hy * hy + hz * hz); hx /= hl; hy /= hl; hz /= hl; const sp = max(0, nx * hx + ny * hy + nz * hz) ** 26; v += nd * far * sh; out[q] = g * v + shine * sp * far * sh; continue; } }
        out[q] = g * v;
      } }
    }
  }
  return out;
}
