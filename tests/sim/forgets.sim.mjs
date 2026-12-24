// What is let go when nobody needs it any more, and that it comes back the same: a phone's browser throws a page away that holds too much.
import { boot, pause, suite } from './boot.mjs';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Shape } from '../../src/world/build/shape';
import { parsePack } from '../../src/world/format';
import { buildPlan, sheet } from '../../src/world/build/beyond';
import { SHEET } from '../../src/landmarks/elks/paint';
import { RELIEF } from '../../src/landmarks/elks/frieze';
import { HALL } from '../../src/landmarks/elks/plan';

const t = suite('forgets');
// Models: no triangle without a size, and the skin of a ball still closed.
const flat = (S) => { const { pos: p, idx: I } = S.done(); let n = 0; for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], u = [0, 1, 2].map((e) => p[b + e] - p[a + e]), v = [0, 1, 2].map((e) => p[c + e] - p[a + e]); if (Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) < 1e-9) n++; } return [n, I.length / 3]; };
const open = (S) => { const { pos: p, idx: I } = S.done(), k = (i) => [0, 1, 2].map((e) => Math.round(p[i * 3 + e] * 1e4) + 0).join(), E = new Map(); for (let i = 0; i < I.length; i += 3) for (let e = 0; e < 3; e++) { const a = k(I[i + e]), b = k(I[i + ((e + 1) % 3)]); if (a === b) continue; const f = `${b}|${a}`; if (E.get(f)) E.set(f, E.get(f) - 1); else E.set(`${a}|${b}`, (E.get(`${a}|${b}`) ?? 0) + 1); } return [...E.values()].reduce((s, v) => s + v, 0); };
const ball = new Shape(), half = new Shape(), cone = new Shape(); ball.ball(0, 0, 0, 1, 0.7, 1.2, 8, 0); half.ball(0, 0, 0, 1, 1, 1, 8, 0, 0, -0.3, 1); cone.cyl(0, 0, 0, 1, 0.4, 0, 9, 0);
t.ok(flat(ball)[0] === 0 && flat(half)[0] === 0 && flat(cone)[0] === 0 && open(ball) === 0, `balls and cones without empty triangles (${flat(ball)[1]}, ${flat(half)[1]} and ${flat(cone)[1]} are left), the ball closed`);

// The picture of the ground around the map can be painted again from what the map keeps.
const f = readFileSync(`${process.env.SIM_ROOT}/public/data/beyond/plan.bin`), raw = f[0] === 0x1f ? gunzipSync(f) : f;
for (const lite of [true, false]) {
  const p = buildPlan(parsePack(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), lite), same = ['near', 'far'].map((k) => { const s = p[k], px = sheet(p.cls[k], s.of[0], s.of[1], s.box, s.of[2]).px; return px.length === s.px.length && Buffer.compare(Buffer.from(px.buffer), Buffer.from(s.px.buffer, s.px.byteOffset, s.px.length)) === 0; });
  t.ok(same.every(Boolean), `both pictures of the ground come out the same a second time, ${lite ? 'on phones' : 'on computers'} (${((p.near.px.length + p.far.px.length) / 1e6).toFixed(0)} MB)`);
}

const s = await boot({ settings: { life: 0 }, radius: 200 }), { game: g, player: P } = s, run = async (n, ok) => { for (let i = 0; i < n && !ok?.(); i++) { s.frame(1 / 30); if (i % 10 === 9) await pause(); } };
// A station that was made ahead, and the player goes elsewhere.
const st = g.trains.stations.map((q) => [Math.hypot(q.plan.x, q.plan.z + 2200), q]).sort((a, b) => a[0] - b[0])[0][1], held = () => st.job !== null || st.made !== null;
await s.go(st.plan.x + 700, st.plan.z); await run(600, held); const had = g.trains.stations.filter((q) => q.job || q.made).length;
await s.go(1900, 1100); await run(60); const left = g.trains.stations.filter((q) => (q.job || q.made) && Math.hypot(q.plan.x - P.x, q.plan.z - P.z) > 1200).length;
t.ok(had > 0 && left === 0, `${had} station made ahead, ${left} kept from afar`);
// The drawings of the memorial.
await s.go(HALL.x + 600, HALL.z); await run(900, () => RELIEF.begun); const near = RELIEF.begun; await s.go(-1800, -2900); await run(60);
t.ok(near && !RELIEF.begun && !SHEET.begun, 'the drawings of the memorial are begun on the way there and let go from afar');
await s.go(HALL.x + 600, HALL.z); await run(900, () => RELIEF.begun); t.ok(RELIEF.begun, 'and begun again on the way back');
t.done();
