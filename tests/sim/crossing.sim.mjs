// The level crossing north of Belmont: the timetable keeps Brown and Red Line trains apart there, with time to spare.
import { boot, suite } from './boot.mjs';

const t = suite('crossing'), s = await boot(), T = s.game.trains, H = T.HEADWAY, HW = 1.4, HL = 7.3, HERE = [-289, -2554];
await s.put(-289, -2520, 0, 0);
const span = (q, ux, uz) => { const c = q.x * ux + q.z * uz, e = HL * Math.abs(q.c * ux - q.n * uz) + HW * Math.abs(q.n * ux + q.c * uz); return [c - e, c + e]; };
const gap = (a, d) => { let g = -1e9; for (const q of [a, d]) for (const [ux, uz] of [[q.c, -q.n], [q.n, q.c]]) { const [a0, a1] = span(a, ux, uz), [b0, b1] = span(d, ux, uz); g = Math.max(g, b0 - a1, a0 - b1); } return g; };
/** All cars of a line within 700 m of the crossing, `clock` seconds after its first train set out. */
const cars = (l, clock) => {
  const r = [], n = /Brown/.test(l.route.line) ? 6 : 8;
  for (let k = Math.ceil((clock - l.total) / H); k <= Math.floor(clock / H); k++) { const p = l.pos(clock - k * H); for (let i = 0; i < n; i++) { const u = p + ((n - 1) / 2 - i) * 14.95; if (u < l.from || u > l.till) continue; const q = l.car(u, {}); if (Math.hypot(q.x - HERE[0], q.z - HERE[1]) < 700) r.push({ ...q, c: Math.cos(q.a), n: Math.sin(q.a) }); } }
  return r;
};
const all = [0, 1, 2, 3].map((i) => Array.from({ length: H }, (_, c) => cars(T.lines[i], c))), mod = (v) => ((v % H) + H) % H;
for (const [i, j] of [[0, 2], [0, 3], [1, 2], [1, 3]]) {
  /** How close cars of both come when the second line runs `d` seconds behind the first. */
  const near = (d) => { let m = 9; for (let c = 0; c < H; c++) for (const a of all[i][c]) for (const q of all[j][mod(c - d)]) if (Math.abs(a.x - q.x) < 16 && Math.abs(a.z - q.z) < 16 && Math.abs(a.y - q.y) < 4) m = Math.min(m, gap(a, q)); return m; };
  const A = Array.from({ length: H }, (_, d) => near(d) > 0.15), now = mod(T.lines[j].phase - T.lines[i].phase), bad = A.flatMap((ok, d) => (ok ? [] : [d]));
  t.ok([-4, -3, -2, -1, 0, 1, 2, 3, 4].every((k) => A[mod(now + k)]), `lines ${i} and ${j} are ${now} s apart and never meet, nor would they four seconds sooner or later${bad.length ? ` (they would at ${bad[0]} to ${bad.at(-1)})` : ''}`);
}
t.done();
