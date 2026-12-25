// The poles of the alleys and what hangs on them (world/build/alleys.ts): the rows of the whole map, and a dozen alleys looked at closely: solid, nothing before a door, one walks past, no wire where a truck or a head would be.
import { boot, suite } from './boot.mjs';
import { HAS, POLE, WIRE, along, tall } from '../../src/world/build/alleys';
import { C } from '../../src/world/classes';

const s = await boot({ radius: 160, settings: { life: 0 } }), { world: W, player: P } = s, t = suite('alleys');
for (let i = 0; i < 400 && !W.lines; i++) await new Promise((r) => setTimeout(r, 25));
const L = W.lines, A = L.all; t.ok(A.n > 5000, `${A.n} poles on the map`);
const gaps = [], cans = [], low = []; let lone = 0;
for (let i = 0; i < A.n; i++) { if (A.f[i] & HAS.CAN) cans.push(i); if (A.f[i] & HAS.NEXT) gaps.push(Math.hypot(A.x[i + 1] - A.x[i], A.z[i + 1] - A.z[i])); }
const hung = new Set(A.more.flat()); for (let i = 0; i < A.n; i++) if (!hung.has(i)) lone++;
gaps.sort((a, b) => a - b); t.ok(gaps[0] > 15 && gaps.at(-1) < 48.5 && gaps[gaps.length >> 1] > 30, `${gaps.length} spans from ${gaps[0].toFixed(0)} to ${gaps.at(-1).toFixed(0)} m, half of them over ${gaps[gaps.length >> 1].toFixed(0)}`);
t.ok(lone < A.n * 0.03, `${lone} poles without a wire`); t.ok(cans.length > A.n / 6 && cans.length < A.n / 2.5, `${cans.length} transformers`);
// The L: no pole within 15 m of the way of a train, no wire between poles within 12, and none to a house from a pole within 42. The browser suite trains-clear looks at the same as drawn.
{ const R = s.game.trains.lines, by = [], near = (x, z) => { let d = 1e9; for (const l of R) { const k = l.nearest(x, z), a = l.from > 20 ? l.from + 17 : l.from, e = l.till < l.length - 20 ? l.till - 17 : l.till; if (k.s >= a && k.s <= e) d = Math.min(d, k.d); } return d; }, D = Array.from({ length: A.n }, (_, i) => near(A.x[i], A.z[i]));
  D.forEach((d, i) => { if (d < 14.8 || d < 41.5 && !(A.f[i] & HAS.ALONE)) by.push(`pole ${A.x[i].toFixed(0)},${A.z[i].toFixed(0)} ${d.toFixed(0)} m`); });
  for (const [i, j] of A.more) if (Math.min(D[i], D[j]) < 60) for (let f = 0.1; f < 1; f += 0.1) { const x = A.x[i] + (A.x[j] - A.x[i]) * f, z = A.z[i] + (A.z[j] - A.z[i]) * f; if (near(x, z) < 11.8) { by.push(`wire ${x.toFixed(0)},${z.toFixed(0)}`); break; } }
  t.ok(R.length === 6 && !by.length, `all of them keep clear of the six ways of the L, the nearest pole by ${Math.min(...D).toFixed(1)} m${by.length ? `: not ${by.length}, such as ${by.slice(0, 5).join('; ')}` : ''}`); }
const seen = [], undrawn = [], soft = [], doors = [], stuck = [], bare = []; let wires = 0, drops = 0, spans = 0;
for (let k = 0; k < 12; k++) {
  const o = Math.floor(((k + 0.5) / 12) * A.n), x = A.x[o], z = A.z[o], a = A.a[o], ox = Math.cos(a), oz = -Math.sin(a), name = `${x.toFixed(0)},${z.toFixed(0)}`;
  if (!W.inPlay?.(x, z) && W.past(x, z)[0] > 0) continue;
  await s.go(x + ox * 1.7, z + oz * 1.7); const c = W.chunkAt(x, z), q = 256 / 65535, y = W.surface(x + ox, z + oz).y; seen.push(name);
  if (![...c.raw.pt].some((v, i) => v === POLE && Math.hypot(c.x0 + c.raw.px[i] * q - x, c.z0 + c.raw.py[i] * q - z) < 0.05)) { bare.push(name); continue; }
  const r = W.collision.resolve(x + ox * 0.2, z + oz * 0.2, y + 0.2, y + 1.7, 0.3, 0.3); if (Math.hypot(r.x - x, r.z - z) < 0.4) soft.push(name);
  for (let i = 0; i < c.doors.length; i += 4) for (let e = 0.3; e < Math.min(3, c.doors[i + 3]); e += 0.3) if (Math.hypot(c.x0 + c.doors[i] + Math.cos(c.doors[i + 2]) * e - x, c.z0 + c.doors[i + 1] - Math.sin(c.doors[i + 2]) * e - z) < 0.45) { doors.push(name); break; }
  // Along the middle of the alley, twelve metres from before the pole to behind it.
  const ux = -oz, uz = ox, go = (e) => [x + ox * 1.9 + ux * e, z + oz * 1.9 + uz * e];
  if (W.classAt(...go(-6)) === C.ALLEY && W.classAt(...go(6)) === C.ALLEY) { await s.put(...go(-6), 0); s.run(0.2); for (let n = 0; n < 12 && Math.hypot(P.x - go(6)[0], P.z - go(6)[1]) > 0.8; n += 0.1) { s.face(...go(6)); s.hold(['KeyW'], 0.1); } if (Math.hypot(P.x - go(6)[0], P.z - go(6)[1]) > 0.9) stuck.push(name); }
  // As drawn: every corner of a wire, over whatever lies below it.
  const G = c.props.geometry, p = G.attributes.position.array, m = G.attributes.pcol.array;
  for (let i = 0; i < p.length / 3; i++) if (m[i * 4 + 3] === WIRE[0]) { wires++; const X = c.x0 + p[i * 3], Z = c.z0 + p[i * 3 + 2]; if (X < c.x0 + 1 || Z < c.z0 + 1 || X > c.x0 + 255 || Z > c.z0 + 255) { drops++; continue; } const k = W.classAt(X, Z), up = p[i * 3 + 1] - c.H.at(X, Z); if (up < (k === C.STREET ? 4.7 : k === C.ALLEY ? 4.1 : 2.8) /* the highest trucks have 4.1 m */) low.push(`${X.toFixed(0)},${Z.toFixed(0)} ${up.toFixed(1)}`); }
  // Every wire that the map of the wires has in this block is there: its middle lies between two corners as drawn.
  const T = new Set(); for (let i = 0; i < p.length / 3; i++) if (m[i * 4 + 3] === WIRE[0]) T.add(`${Math.round(p[i * 3] * 2)},${Math.round(p[i * 3 + 1] * 2)},${Math.round(p[i * 3 + 2] * 2)}`);
  const drawn = (v) => { const X = (v[0] - c.x0) * 2, Y = v[1] * 2, Z = (v[2] - c.z0) * 2; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const d of [-1, 0, 1]) if (T.has(`${Math.round(X) + a},${Math.round(Y) + b},${Math.round(Z) + d}`)) return true; return false; };
  for (const i of [0, 1]) for (const j of [0, 1]) for (const w of L.near(c.x0 + 64 + i * 128, c.z0 + 64 + j * 128)) if ([w.a, w.b].every((v) => v[0] > c.x0 && v[2] > c.z0 && v[0] < c.x0 + 256 && v[2] < c.z0 + 256)) { spans++; if (![w.a, along(w, 0.5), w.b].every(drawn)) undrawn.push(`${w.a[0].toFixed(0)},${w.a[2].toFixed(0)}`); }
  // Near and far: the index has a part for each.
  const { far, near, tiny, words, all } = c.layers; if (!(far > 0 && near > far && tiny > 0 && all > far + near + tiny + words && G.drawRange.start === far && G.drawRange.count === all - far - (W.lite ? words : 0) /* no letters on a phone */)) bare.push(`${name} ${far}/${near}/${all}`);
}
t.ok(seen.length > 8 && !bare.length, `${seen.length} poles stand where the map says${bare.length ? `, not ${bare.join('; ')}` : ''}`); t.ok(!soft.length, `solid${soft.length ? `, except ${soft.join('; ')}` : ''}`);
t.ok(!doors.length, `before no door${doors.length ? `: ${doors.join('; ')}` : ''}`); t.ok(!stuck.length, `and one walks past${stuck.length ? `, not at ${stuck.join('; ')}` : ''}`);
t.ok(spans > 300 && !undrawn.length, `${spans} wires from pole to pole, all drawn${undrawn.length ? `, except ${undrawn.length}, such as from ${undrawn.slice(0, 5).join('; ')}` : ''}`);
t.ok(wires > 500 && !low.length, `${wires} corners of wires, none too low${low.length ? `: ${low.length}, such as ${low.slice(0, 6).join('; ')}` : ''}`);
{ const i = A.more[100][0], w = L.near(A.x[i], A.z[i]).find((v) => Math.hypot(v.a[0] - A.x[i], v.a[2] - A.z[i]) < 2.2), m = w && along(w, 0.5); t.ok(w && w.a[1] < A.y[i] + tall(A.id[i]) + 0.3 && m[1] < (w.a[1] + w.b[1]) / 2, 'birds find the wires where they are drawn'); }
t.done();
