// What animals do by the hour and the weather: coats, chases, naps, a seat on a wire.
import { boot, dice, pause, suite } from './boot.mjs'; // first: it brings the pretend browser
import { Flock } from '../../src/landmarks/animals/flock';
import { Cat } from '../../src/landmarks/animals/wild';
import { C } from '../../src/world/classes';

Math.random = dice(+(process.env.SEED ?? 5));
const t = suite('habits'), s = await boot({ radius: 420, save: { tutorial: true } }), { game, player: P, world: W, conditions: sky } = s, F = game.animals, L = F.land;
await pause(300);
const WINTER = '2026-12-27T12:00:00-06:00', DUSK = '2026-12-27T16:35:00-06:00', SUMMER = '2026-06-21T13:00:00-05:00', SNOW = { snowCover: 0.6 };
const go = async (x, z, time, o = {}) => { sky.time = new Date(time); Object.assign(sky, { rain: 0, snow: 0, snowCover: 0 }, o); await s.go(x, z); for (let i = 0; i < 900 && !W.isReady(P.x, P.z, 260); i++) { s.frame(); await pause(2); } F.fresh = true; s.run(1.5); };
const step = (x, z) => { P.x = x; P.z = z; P.y = W.surface(x, z).y; P.vx = P.vy = P.vz = 0; F.last = [x, z]; }, of = (k) => F.bands.filter((b) => b.kind === k), away = (a, b = P) => Math.hypot(a.x - b.x, a.z - b.z);
/** Nobody moves over the ground while it lies or sits there. */
let slid = 0, whose = ''; const seen = new Map(), glide = (q, low, who) => { const o = seen.get(q); if (o && low && o[2]) { const v = Math.hypot(q.x - o[0], q.z - o[1]) * 60; if (v < 20 && v > slid) { slid = v; whose = who; } } seen.set(q, [q.x, q.z, low]); };

// ---------------------------------------------------------- squirrels round a trunk --
{
  await go(1265, 290, WINTER, SNOW); let n = 0, along = 0, gap = 0, fast = 0, runs = 0; const was = new Map(), who = new Set(), rested = new Set();
  s.run(75, () => { for (const b of of('squirrel')) { const q = b.c, w = was.get(b); if (b.pal && !b.chase && b.state === 'ground' && b.pal.state === 'ground' && who.size < 4 && b.dare(F.scene)) runs++;
    if (b.chase > 0 && b.state === 'cling' && b.pal?.state === 'cling') { who.add(b); q.pose(null); if (w) { const v = [q.x - w[0], q.y - w[1], q.z - w[2]], l = Math.hypot(...v); fast = Math.max(fast, l * 60); if (l * 60 > 0.8) { const f = q.body.P.way(q.body.k.chest, 1, 0, 0); along += (f.x * v[0] + f.y * v[1] + f.z * v[2]) / l; n++; } } if (b.leads) gap = Math.max(gap, Math.abs(q.y - b.pal.c.y)); } else if (who.has(b) && !b.chase) rested.add(b);
    was.set(b, [q.x, q.y, q.z]); } });
  t.ok(runs > 0 && who.size > 1 && n > 300 && along / n > 0.7 && gap < 3 && fast < 6 && rested.size > 1, `squirrels chase each other round a trunk, nose first (${(along / n).toFixed(2)}), at up to ${fast.toFixed(1)} m/s, ${who.size} of them, and leave off again (${rested.size})`);
  // ---- geese in the cold
  const lawn = () => of('goose').filter((b) => !b.wet && !b.leaving); for (const [x, z] of [[1575, 340], [1560, -60], [1690, -800], [1575, 340]]) if (!lawn().length) await go(x, z, WINTER, SNOW);
  if (lawn()[0]) { const b = lawn()[0], a = Math.atan2(P.z - b.z, P.x - b.x); step(b.x + Math.cos(a) * 34, b.z + Math.sin(a) * 34); } // they do not care to be stood among
  const G = lawn(), acts = {}; s.run(40, () => { for (const b of G) for (const m of b.all) { acts[m.bird.act] = (acts[m.bird.act] ?? 0) + 1; glide(m.bird, m.bird.body.q.sit > 0.6, 'goose'); } }); const all = Object.values(acts).reduce((a, b) => a + b, 0);
  t.ok(G.length > 0 && acts.sit + (acts.one ?? 0) > 0.15 * all && acts.peck > 0, `on a cold day geese sit in the grass or stand on one leg (${Object.entries(acts).map(([k, v]) => `${k} ${Math.round((100 * v) / all)} %`).join(', ')})`);
}

// -------------------------------------------------------------------- coats --
{
  const coats = {}, count = async (name, time, o) => { coats[name] = []; for (const [x, z] of [[-307, -2215], [1480, 480]]) { await go(x, z, time, o); s.run(4); const D = F.dogs, f = game.street.walkers.all.filter((w) => w.p.mode === 'walk' && !w.way); for (const w of f.slice(0, 16)) if (!D.all.some((d) => d.who === w)) D.all.push(D.join(w)); s.run(0.1); coats[name].push(...D.all.map((d) => d.c.p[11])); } }; await count('winter', WINTER, SNOW); await count('summer', SUMMER); await count('rain', SUMMER, { rain: 0.6 });
  const on = (l) => l.filter((v) => v > 0).length; t.ok(coats.winter.length > 5 && on(coats.winter) > 0 && on(coats.winter) < coats.winter.length && !on(coats.summer) && coats.rain.every((v) => !v || v === 5), `some dogs wear a coat in winter (${on(coats.winter)} of ${coats.winter.length}), none in summer (${on(coats.summer)}), a yellow one in the rain (${on(coats.rain)})`);
}

// ------------------------------------------------------- snow banks in the gutter --
{
  const at = [], road = new Set([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]), share = async (o) => { await go(-307, -2215, WINTER, o); let n = 0, m = 0; const since = new Map(); for (let r = 0; r < 3; r++) { const f = game.street.walkers.all.filter((w) => w.p.mode === 'walk' && !w.way && !F.dogs.all.some((d) => d.who === w)); for (const w of f.slice(0, 7)) F.dogs.all.push(F.dogs.join(w)); s.run(9, () => { for (const d of F.dogs.all) { const on = !d.post && !d.who.way && !road.has(L.cls(d.who.p.x, d.who.p.z)), in_ = on && road.has(L.cls(d.c.x, d.c.z)); since.set(d, in_ ? (since.get(d) ?? 0) + 1 : 0); if (on) n++; if (since.get(d) > 90) { m++; if (since.get(d) === 91) at.push(`${d.mind} ${d.c.x.toFixed(1)}, ${d.c.z.toFixed(1)} on ${L.cls(d.c.x, d.c.z)}`); } } }); } /* whoever has just come off a crossing is on the way */ return [m / Math.max(1, n), n]; }; const [bare] = await share({}), dry = at.length, [deep, n] = await share(SNOW);
  t.ok(n > 2000 && deep < 0.02, `with snow lying dogs stay out of the gutter, where the banks are, while their people are on the sidewalk (${(100 * deep).toFixed(1)} % of ${n} looks; ${(100 * bare).toFixed(1)} % on bare ground)${deep >= 0.02 ? `: ${at.slice(dry, dry + 5).join('; ')}` : ''}`);
}

// --------------------------------------------------------------------- cats --
{
  await go(-1050, -2590, SUMMER); const put = () => { let b = null; for (let i = 0; i < 200 && !b; i++) { const a = Math.random() * 6.28, r = 5 + 20 * Math.random(), x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if (L.free(x, z, 0.3, new Set([11, 12, 20, 22, 3, 4, 5, 6, 7, 8]))) { b = new Cat({ x, y: L.ground(x, z), z }, Math.random); b.tame = true; F.bands.push(b); } } return b; };
  const moods = new Set(); let came = 9, fled = 0, off = 0; const cats = [put(), put(), put()].filter(Boolean);
  const watch = () => { for (const b of cats) { moods.add(b.c.mood); glide(b.c, b.c.body.down > 0.5, `cat, ${b.c.mood}`); if (b.shown > 0.9) off = Math.max(off, Math.abs(b.c.y - L.ground(b.c.x, b.c.z, b.c.y + 0.1))); } };
  for (const b of cats) { b.nap = true; b.left = 0; } step(P.x + 12, P.z); s.run(45, watch);
  for (const b of cats) { for (let i = 0; i < 24; i++) { const x = b.c.x + Math.cos(i * 0.26) * 3.2, z = b.c.z + Math.sin(i * 0.26) * 3.2; if (L.free(x, z, 0.35) && L.clear(b.c.x, b.c.z, x, z, 0.2)) { step(x, z); break; } } b.near = 0; s.run(24, () => { watch(); came = Math.min(came, away(b.c)); }); }
  const b = cats[0], x0 = b.c.x, z0 = b.c.z; b.near = 0; for (let i = 0; i < 40; i++) { step(x0 - 8 + i * 0.2, z0 + 0.3); P.vx = 6; s.run(1 / 60, watch); } step(x0, z0); s.run(4, watch); fled = Math.hypot(b.c.x - x0, b.c.z - z0);
  t.ok(cats.length === 3 && moods.has('sit') && ['side', 'curl', 'lie'].some((m) => moods.has(m)) && off < 0.12, `cats nap, sit and wash (${[...moods].join(', ')}), with their feet on the ground`);
  t.ok(came < 1.4 && fled > 2, `somebody who stands still gets a visit (${came.toFixed(1)} m), somebody who runs sees it go (${fled.toFixed(1)} m)`);
}
t.ok(slid < 0.35, `everybody is up on its feet before it goes anywhere (${slid.toFixed(2)} m/s at most, ${whose || 'nobody'})`);

// ------------------------------------------------------- the edge of a winter day --
{
  let dusk = 0, noon = 0; for (const [x, z] of [[1700, 600], [990, -1180], [860, -3210]]) { await go(x, z, DUSK, SNOW); dusk += of('rabbit').length; await go(x, z, WINTER, SNOW); noon += of('rabbit').length; }
  t.ok(dusk > 0 && !noon, `rabbits come out on a winter evening (${dusk}), not at noon (${noon})`);
}

// -------------------------------------------------------------- birds on a wire --
{
  await go(-1050, -2590, SUMMER); F.bands.length = 0; const x0 = P.x - 9, y0 = W.surface(P.x, P.z).y + 8.6, had = L.wires; let z0 = P.z - 4; for (let k = 0; k < 40; k++) { const z = P.z + (k % 2 ? 1 : -1) * k * 0.8; let ok = true; for (let i = 0; i < 180 && ok; i += 5) ok = L.sky(x0 + i * 0.1, y0 + 0.1, z, 0.3, 0.5); if (ok) { z0 = z; break; } } // not through a tree
  L.wires = () => [Array.from({ length: 180 }, (_, i) => ({ x: x0 + i * 0.1, y: y0 - 4 * 0.3 * (i / 180) * (1 - i / 180), z: z0, yaw: 0 }))];
  const row = L.row(P.x, P.z, 30, 9, 0.17, Math.random), b = new Flock('pigeon', L, row, 9, Math.random, true); F.bands.push(b); let off = 0, up = 0; const near = row.every((p, i) => !i || Math.hypot(p.x - row[i - 1].x, p.z - row[i - 1].z) > 0.15);
  step(x0 + 9, z0); s.run(14, () => { for (const m of b.all) if (!m.trip) { const q = m.bird, u = (q.x - x0) / 18; off = Math.max(off, Math.abs(q.y + q.low - (y0 - 1.2 * u * (1 - u)))); } else up++; });
  const calm = up === 0, hang = b.all.every((m) => m.bird.body.perched); s.run(6); P.y = y0 - 1.2; b.startle(F.scene, P.x, P.z); s.run(1); const gone = b.gone || b.flying || b.all.some((m) => m.bird.air > 0);
  const lines = W.lines; W.lines = null; const none = had.call(L, P.x, P.z, 30).length === 0; W.lines = lines;
  t.ok(none && row.length > 5 && near && off < 0.03 && calm && hang && gone, `${row.length} pigeons sit on a wire, a hand's breadth apart (${(off * 100).toFixed(1)} cm off it), somebody below does not bother them (${up}), a clap does (${gone})${hang && near ? "" : ", but they do not sit as they should"}`); L.wires = had;
}
t.done();
