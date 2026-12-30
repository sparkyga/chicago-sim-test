/** What tools/tight.mjs does to the map files when the game is built, the other way round. A number that says how far it is to the next one packs better than the number itself, and so do all first
 *  bytes together, then all second ones. Nothing is lost. The files in the repository are not written that way: there an array has no fourth word in the head of its file. */
type Whole = Uint8Array | Uint16Array | Uint32Array;
const WHOLE = { 1: Uint8Array, 2: Uint16Array, 4: Uint32Array } as const;

/** `how`: b bytes in planes; d3 the way from the number three places before; c3 the same, and all firsts of three together, then all seconds; m897 what a surface 897 numbers wide would have there, and the way from that. The last two in planes as well, small steps up and down in turn. */
export function loose(b: Uint8Array, n: number, size: 1 | 2 | 4, how: string): ArrayBuffer {
  const out: Whole = new WHOLE[size](n), k = Number(how.slice(1));
  if (how[0] === 'c') { const L = n / k; for (let s = 0; s < size; s++) for (let c = 0, q = s * n; c < k; c++) for (let i = c, e = q + L * c, o = 0; o < L; o++, i += k) out[i] |= b[e + o] << (s * 8); }
  else if (size === 1) out.set(b.subarray(0, n)); else if (size === 2) for (let i = 0; i < n; i++) out[i] = b[i] | (b[i + n] << 8); else for (let i = 0; i < n; i++) out[i] = b[i] | (b[i + n] << 8) | (b[i + n * 2] << 16) | (b[i + n * 3] << 24);
  if (how[0] === 'd' || how[0] === 'c') { for (let i = 0; i < Math.min(k, n); i++) out[i] = (out[i] >>> 1) ^ -(out[i] & 1); for (let i = k; i < n; i++) out[i] = out[i - k] + ((out[i] >>> 1) ^ -(out[i] & 1)); }
  if (how[0] === 'm') for (let i = 0; i < n; i++) out[i] = guess(out, i, k) + ((out[i] >>> 1) ^ -(out[i] & 1));
  return out.buffer as ArrayBuffer;
}
/** What to expect at place i of a surface: the plane through the three neighbors, but no more and no less than the two next to it. */
export function guess(a: ArrayLike<number>, i: number, w: number) {
  const l = i % w ? a[i - 1] : 0, u = i < w ? 0 : a[i - w], p = l + u - (i % w && i >= w ? a[i - w - 1] : 0);
  return Math.max(Math.min(l, u), Math.min(Math.max(l, u), p));
}

/** The light of the street lamps on the ground, on a square of n x n cells of 4 m: x and z of each lamp in 65535ths of a block, of which there are 64 cells to a side, and in the last bit but one whether it is a small one.
 *  In whole numbers, so that every browser gets the same. */
export function lamplight(at: Uint32Array, n: number): Uint8Array {
  const sum = new Uint32Array(n * n), out = new Uint8Array(n * n), X = new Uint32Array(13), Z = new Uint32Array(13), S = 64 / 65535, fall = (d: number) => Math.round(4096 * Math.exp((-d * d * 16) / 78));
  for (let i = 0; i < at.length; i += 2) {
    const u = (at[i] >>> 1) * S - 0.5, v = (at[i + 1] >>> 1) * S - 0.5, k = at[i] & 1 ? 3 : 4, p = Math.round(u) - 6, q = Math.round(v) - 6;
    for (let e = 0; e < 13; e++) { X[e] = fall(p + e - u); Z[e] = fall(q + e - v) * k; }
    for (let b = Math.max(0, -q); b < 13 && q + b < n; b++) for (let a = Math.max(0, -p), o = (q + b) * n + p; a < 13 && p + a < n; a++) sum[o + a] += X[a] * Z[b];
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.min(255, Math.floor(sum[i] / 335544.32)); // 200 of 255 right below a large one
  return out;
}
/** Puts the light into the first of four channels, where only what differs from it was kept. */
export function relight(aux: Uint8Array, at: Uint32Array) { const L = lamplight(at, Math.sqrt(aux.length / 4)); for (let i = 0; i < L.length; i++) aux[i * 4] += L[i]; }
