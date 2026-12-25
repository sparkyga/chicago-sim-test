/** Turns as four numbers (x, y, z, w) inside flat arrays, without making objects. `o`, `a`, `b` are where in the array they start. */
export type Nums = Float32Array | Float64Array | number[];
const { sin, cos, sqrt, atan2, min, max, abs } = Math;
/** Length of something. `Math.hypot` does the same, but makes garbage with every call and takes several times as long. */
export const hypot = (x: number, y: number, z = 0, w = 0) => sqrt(x * x + y * y + z * z + w * w);

/** out = a · b (first b, then a). */
export function mul(out: Nums, o: number, A: Nums, a: number, B: Nums, b: number) {
  const x = A[a], y = A[a + 1], z = A[a + 2], w = A[a + 3], X = B[b], Y = B[b + 1], Z = B[b + 2], W = B[b + 3];
  out[o] = w * X + x * W + y * Z - z * Y; out[o + 1] = w * Y - x * Z + y * W + z * X; out[o + 2] = w * Z + x * Y - y * X + z * W; out[o + 3] = w * W - x * X - y * Y - z * Z;
}
/** out = a⁻¹ · b */
export function mulInv(out: Nums, o: number, A: Nums, a: number, B: Nums, b: number) {
  const x = -A[a], y = -A[a + 1], z = -A[a + 2], w = A[a + 3], X = B[b], Y = B[b + 1], Z = B[b + 2], W = B[b + 3];
  out[o] = w * X + x * W + y * Z - z * Y; out[o + 1] = w * Y - x * Z + y * W + z * X; out[o + 2] = w * Z + x * Y - y * X + z * W; out[o + 3] = w * W - x * X - y * Y - z * Z;
}
/** out = a · b⁻¹ */
export function mulBy(out: Nums, o: number, A: Nums, a: number, B: Nums, b: number) {
  const x = A[a], y = A[a + 1], z = A[a + 2], w = A[a + 3], X = -B[b], Y = -B[b + 1], Z = -B[b + 2], W = B[b + 3];
  out[o] = w * X + x * W + y * Z - z * Y; out[o + 1] = w * Y - x * Z + y * W + z * X; out[o + 2] = w * Z + x * Y - y * X + z * W; out[o + 3] = w * W - x * X - y * Y - z * Z;
}
/** Turn a vector: v = q · (x, y, z). */
export function spin(v: Nums, i: number, Q: Nums, q: number, x: number, y: number, z: number) {
  const X = Q[q], Y = Q[q + 1], Z = Q[q + 2], W = Q[q + 3], tx = 2 * (Y * z - Z * y), ty = 2 * (Z * x - X * z), tz = 2 * (X * y - Y * x);
  v[i] = x + W * tx + Y * tz - Z * ty; v[i + 1] = y + W * ty + Z * tx - X * tz; v[i + 2] = z + W * tz + X * ty - Y * tx;
}
/** A small or large turn given as axis times angle. */
export function fromVec(out: Nums, o: number, x: number, y: number, z: number) {
  const a = sqrt(x * x + y * y + z * z), s = a < 1e-5 ? 0.5 : sin(a / 2) / a;
  out[o] = x * s; out[o + 1] = y * s; out[o + 2] = z * s; out[o + 3] = cos(a / 2);
}
/** Axis times angle of a turn, the short way round. */
export function toVec(v: Nums, i: number, Q: Nums, q: number) {
  const s = Q[q + 3] < 0 ? -1 : 1, x = Q[q] * s, y = Q[q + 1] * s, z = Q[q + 2] * s, n = sqrt(x * x + y * y + z * z), k = n < 1e-6 ? 2 : (2 * atan2(n, Q[q + 3] * s)) / n;
  v[i] = x * k; v[i + 1] = y * k; v[i + 2] = z * k;
}
/** Turn `q` by `a` about an axis of the frame it lives in (0 x, 1 y, 2 z): q = axis(a) · q. Nearly all turns are small, and a few terms of the series are right to seven places there and quicker than a sine. */
export function before(Q: Nums, q: number, axis: 0 | 1 | 2, a: number) {
  const h = a / 2, g = h * h, few = g < 0.16, s = few ? h * (1 - g * (1 / 6) * (1 - g * (1 / 20) * (1 - g * (1 / 42)))) : sin(h), c = few ? 1 - g * 0.5 * (1 - g * (1 / 12) * (1 - g * (1 / 30))) : cos(h), x = Q[q], y = Q[q + 1], z = Q[q + 2], w = Q[q + 3];
  if (axis === 0) { Q[q] = c * x + s * w; Q[q + 1] = c * y - s * z; Q[q + 2] = c * z + s * y; Q[q + 3] = c * w - s * x; }
  else if (axis === 1) { Q[q] = c * x + s * z; Q[q + 1] = c * y + s * w; Q[q + 2] = c * z - s * x; Q[q + 3] = c * w - s * y; }
  else { Q[q] = c * x - s * y; Q[q + 1] = c * y + s * x; Q[q + 2] = c * z + s * w; Q[q + 3] = c * w - s * z; }
}
/** The same about all three axes at once, for small turns: one product instead of three. */
export function sway3(Q: Nums, q: number, ax: number, ay: number, az: number) {
  const g = (ax * ax + ay * ay + az * az) / 4, k = 0.5 * (1 - (g / 6) * (1 - g / 20)), X = ax * k, Y = ay * k, Z = az * k, W = 1 - (g / 2) * (1 - g / 12), x = Q[q], y = Q[q + 1], z = Q[q + 2], w = Q[q + 3];
  Q[q] = W * x + X * w + Y * z - Z * y; Q[q + 1] = W * y - X * z + Y * w + Z * x; Q[q + 2] = W * z + X * y - Y * x + Z * w; Q[q + 3] = W * w - X * x - Y * y - Z * z;
}
/** The same about an axis of its own: q = q · axis(a). */
export function after(Q: Nums, q: number, axis: 0 | 1 | 2, a: number) {
  const h = a / 2, g = h * h, few = g < 0.16, s = few ? h * (1 - g * (1 / 6) * (1 - g * (1 / 20) * (1 - g * (1 / 42)))) : sin(h), c = few ? 1 - g * 0.5 * (1 - g * (1 / 12) * (1 - g * (1 / 30))) : cos(h), x = Q[q], y = Q[q + 1], z = Q[q + 2], w = Q[q + 3];
  if (axis === 0) { Q[q] = c * x + s * w; Q[q + 1] = c * y + s * z; Q[q + 2] = c * z - s * y; Q[q + 3] = c * w - s * x; }
  else if (axis === 1) { Q[q] = c * x - s * z; Q[q + 1] = c * y + s * w; Q[q + 2] = c * z + s * x; Q[q + 3] = c * w - s * y; }
  else { Q[q] = c * x + s * y; Q[q + 1] = c * y - s * x; Q[q + 2] = c * z + s * w; Q[q + 3] = c * w - s * z; }
}
/** Turn made of three columns: where x, y and z of the bone point. */
export function fromAxes(Q: Nums, q: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number) {
  const t = ax + by + cz;
  let x, y, z, w;
  if (t > 0) { const s = sqrt(t + 1) * 2; w = s / 4; x = (bz - cy) / s; y = (cx - az) / s; z = (ay - bx) / s; }
  else if (ax > by && ax > cz) { const s = sqrt(1 + ax - by - cz) * 2; w = (bz - cy) / s; x = s / 4; y = (bx + ay) / s; z = (cx + az) / s; }
  else if (by > cz) { const s = sqrt(1 + by - ax - cz) * 2; w = (cx - az) / s; x = (bx + ay) / s; y = s / 4; z = (cy + bz) / s; }
  else { const s = sqrt(1 + cz - ax - by) * 2; w = (ay - bx) / s; x = (cx + az) / s; y = (cy + bz) / s; z = s / 4; }
  Q[q] = x; Q[q + 1] = y; Q[q + 2] = z; Q[q + 3] = w;
}
/** Q = Q toward B by k, the short way. */
export function toward(Q: Nums, q: number, B: Nums, b: number, k: number) {
  const x = Q[q], y = Q[q + 1], z = Q[q + 2], w = Q[q + 3], s = x * B[b] + y * B[b + 1] + z * B[b + 2] + w * B[b + 3] < 0 ? -k : k, r = 1 - k, X = x * r + B[b] * s, Y = y * r + B[b + 1] * s, Z = z * r + B[b + 2] * s, W = w * r + B[b + 3] * s, l = 1 / sqrt(X * X + Y * Y + Z * Z + W * W);
  Q[q] = X * l; Q[q + 1] = Y * l; Q[q + 2] = Z * l; Q[q + 3] = W * l;
}
/** Leave only a part of a turn: 1 all, 0 none. */
export function weaken(Q: Nums, q: number, k: number) { const s = Q[q + 3] < 0 ? -1 : 1, X = Q[q] * k * s, Y = Q[q + 1] * k * s, Z = Q[q + 2] * k * s, W = Q[q + 3] * s * k + 1 - k, l = 1 / sqrt(X * X + Y * Y + Z * Z + W * W); Q[q] = X * l; Q[q + 1] = Y * l; Q[q + 2] = Z * l; Q[q + 3] = W * l; }

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
/** What is behind the point: 0.25 of 3.25, for anything that goes round. The same as `% 1` for what is above zero, and many times quicker. */
export const frac = (v: number) => v - Math.floor(v);
/** 0 before a, 1 after b, smooth between. */
export const ease = (v: number, a: number, b: number) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
/** An angle between -π and π. */
export const wrap = (a: number) => { if (a < 3.141592653589793 && a > -3.141592653589793) return a; /* nearly always, and a remainder is slow */ a %= 6.283185307179586; return a > 3.141592653589793 ? a - 6.283185307179586 : a < -3.141592653589793 ? a + 6.283185307179586 : a; };
/** Soft limit: like v while small, never more than m. */
export const soft = (v: number, m: number) => (v * m) / sqrt(v * v + m * m);
export { min, max, abs };
