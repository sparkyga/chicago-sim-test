/** A gesture on top of a body that sits: head and trunk go along, an arm that has something to do with it takes part, and one that only hangs there stays where it was, on a knee or in the grass. */
import type { Motion } from './clips';
import { ramp, span } from './cut';
import { B, Body } from './rig';
import { pose, stand } from './solve';

const top = new Body(); let lax: Body | null = null;
/** 0 for an arm that hangs, 1 for one that is used. */
function busy(b: Body, upper: number) {
  const r = (lax ??= pose(new Body(), stand())).q; let far = 2;
  for (let o = upper * 4, k = 0; k < 2; k++, o += 4) far -= Math.abs(b.q[o] * r[o] + b.q[o + 1] * r[o + 1] + b.q[o + 2] * r[o + 2] + b.q[o + 3] * r[o + 3]);
  return ramp(far, 0.03, 0.14);
}
/** Which way round each bone turns: settled at the beginning, or an arm that comes from behind the head would change its mind half way. */
export interface Turns { way: Int8Array; /** An arm that has taken part goes on doing so until the gesture is over. */ arms: [number, number]; /** Both sides of the blend as they were in the last picture: the same turn can be written with either sign, and may change from one to the other. */ last: [Float32Array, Float32Array] }
export const turns = (): Turns => ({ way: new Int8Array(B.thighR), arms: [0, 0], last: [new Float32Array(B.thighR * 4), new Float32Array(B.thighR * 4)] });
/** Put `m` at `t` seconds on a body that is posed already, `w` of it. */
export function layer(b: Body, m: Motion, t: number, w: number, T: Turns, trunk = 0.35) {
  const way = T.way, arms = T.arms; if (w <= 0) { way.fill(0); arms[0] = arms[1] = 0; return; }
  m.sample(t, top); for (const i of [0, 1] as const) arms[i] = Math.max(arms[i], busy(top, i ? B.upperL : B.upperR)); const q = b.q, o = top.q, same = (l: Float32Array, n: Float32Array, a: number) => { const d = l[a] * n[a] + l[a + 1] * n[a + 1] + l[a + 2] * n[a + 2] + l[a + 3] * n[a + 3]; for (let c = a; c < a + 4; c++) l[c] = n[c]; return d < 0 ? -1 : 1; };
  for (let e = B.spine; e < B.thighR; e++) {
    const k = w * (e < B.neck ? trunk : e < B.collarR ? 1 : arms[e < B.collarL ? 0 : 1]), a = e * 4; way[e] *= same(T.last[0], q as Float32Array, a) * same(T.last[1], o as Float32Array, a); if (k <= 0) continue;
    let d = q[a] * o[a] + q[a + 1] * o[a + 1] + q[a + 2] * o[a + 2] + q[a + 3] * o[a + 3]; const s = way[e] && k > 0.03 && k < 0.97 ? way[e] : d < 0 ? -1 : 1; way[e] = s; d = Math.max(-1, Math.min(1, d * s));
    const h = Math.acos(d), n = Math.sin(h), x = n < 0.02 ? 1 - k : Math.sin((1 - k) * h) / n, y = (n < 0.02 ? k : Math.sin(k * h) / n) * s;
    let l = 0; for (let c = a; c < a + 4; c++) { q[c] = q[c] * x + o[c] * y; l += q[c] * q[c]; } l = 1 / Math.sqrt(l || 1); for (let c = a; c < a + 4; c++) q[c] *= l;
  }
  b.solve();
}
/** How much of it, for one that ends after `long` seconds. */
export const share = (t: number, long: number) => span(t, 0, 0.5, long - 0.5, long);

/** `trunk`: how much back and chest go along, 0 for somebody whose back is on the ground.
 *  Somebody who sits as in `under`, `from` seconds on, stays like that and makes the gesture `m` meanwhile. */
export function seated(under: Motion, from: number, m: Motion, long: number, trunk?: number): Motion {
  const grips: [number, number] = [0.3, 0.3], points: [number, number] = [0, 0], way = turns();
  return { length: long, loop: false, grips, points, sample(t, o) {
    under.sample(from, o); const w = share(t, long); layer(o as Body, m, t, w, way, trunk);
    for (const i of [0, 1] as const) { const k = w * way.arms[i], a = under.grips?.[i] ?? 0.3, p = under.points?.[i] ?? 0; grips[i] = a + ((m.grips?.[i] ?? 0.3) - a) * k; points[i] = p + ((m.points?.[i] ?? 0) - p) * k; }
  } };
}
