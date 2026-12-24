// The big park: everything made for it is there, one gets out of every playground and off every deck in it, and nothing stands on the ways.
import { boot, suite } from './boot.mjs';
import { WA, WB, WC } from '../../src/landmarks/hoods/parks-trail';
import { Way } from '../../src/landmarks/exteriors/lakefront';
import { C } from '../../src/world/classes';

const s = await boot({ radius: 200, settings: { life: 0 } }), { game: g, player: P, world: W } = s, t = suite('bigpark');
const R = 0.3, free = (x, z, y) => !W.collision.blocked(x, z, y + 0.35, y + 1.7) && !W.collision.blocked(x + R, z, y + 0.35, y + 1.7) && !W.collision.blocked(x - R, z, y + 0.35, y + 1.7) && !W.collision.blocked(x, z + R, y + 0.35, y + 1.7) && !W.collision.blocked(x, z - R, y + 0.35, y + 1.7);
/** Everywhere one gets to over the ground from a place, in steps of half a metre: does it lead `far` metres away? */
const out = (x0, z0, far) => { const q = [[0, 0]], been = new Set(['0,0']); while (q.length) { const [i, j] = q.pop(); if (Math.hypot(i, j) * 0.5 > far) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${i + a},${j + b}`; if (been.has(k)) continue; been.add(k); const x = x0 + (i + a) * 0.5, z = z0 + (j + b) * 0.5; if (free(x, z, W.surface(x, z).y)) q.push([i + a, j + b]); } } return false; };
const PLAY = { mages: [522, -3686], roscoe: [914, -2555], telscer: [1073, -2025], diversey: [1322, -1552], sunshine: [1012, -1203], cummings: [1156, -110] };
for (const [n, [x, z]] of Object.entries(PLAY)) { await s.go(x, z); s.run(1); t.ok(g.sites.live.has(`ext:play${n}`) && out(x, z, 70), `${n}: one gets in and out through its gates`); }
// Up the steps of each big tower, across its deck and down the slide, with the keys.
for (const [n, x, z, a] of [['mages', 521, -3708, 1.15], ['telscer', 1070, -2037, -0.75], ['sunshine', 1034, -1199, 0.95], ['cummings', 1167, -92, 1.57]]) {
  const at = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)], walk = (q, most = 8) => { for (let n = 0; Math.hypot(P.x - q[0], P.z - q[1]) > 0.35 && n < most; n += 0.05) { s.face(...q); s.hold(['KeyW'], 0.05); } return Math.hypot(P.x - q[0], P.z - q[1]) < 0.5; };
  await s.put(...at(3.6, 4.2), 0); s.run(0.3); const y0 = P.y, up = walk(at(3.6, 0.1)), top = P.y - y0, down = walk(at(8.2, 0)); s.run(0.3);
  t.ok(up && top > 1.2 && down && Math.abs(P.y - W.surface(P.x, P.z).y) < 0.3, `${n}: up the steps ${top.toFixed(1)} m and down the slide${up ? '' : ', stuck on the way up'}${down ? '' : `, stuck at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`}`);
}
{ // The bike trail from Irving Park Road to Fullerton: nothing stands in the lane.
  const shut = []; let n = 0; for (const w of [new Way(WA), new Way(WB), new Way(WC)]) for (let u = 3; u < w.length - 3; u += 1.5) { const [x, z] = w.off(u, 0); if (Math.hypot(P.x - x, P.z - z) > 90) await s.go(x, z); n++; const y = W.floor(x, z, 1e3).y; if ([0, 1, -1].some((o) => { const [a, b] = w.off(u, o); return W.collision.blocked(a, b, y + 0.4, y + 1.7); })) shut.push(`${x.toFixed(0)},${z.toFixed(0)}`); }
  t.ok(n > 1500 && !shut.length, `the bike lane is free, looked at in ${n} places${shut.length ? `: not at ${shut.slice(0, 8).join('; ')}` : ''}`);
}
// Statues, fields and the rest are built where one comes near.
const bad = [], miss = [], wet = [], ground = [], NAME = Object.fromEntries(Object.entries(C).map(([k, v]) => [v, k])), heavy = [], size = (id) => { let n = 0; g.sites.live.get(id)?.root?.traverse((o) => { if (o.isMesh && o.geometry.index) n += o.geometry.index.count / 3; }); return Math.round(n); }; const own = g.sites.list.filter((q) => /^ext:(diamond|archery|soccer|masts|southstands|play(mages|roscoe|telscer|diversey|sunshine|cummings)|lp-\w+|grove|kiosk|mile|bubbler|hide|parkname|gym|crane|shoreline|lane\d|foot\d|sharen|pin\d|tee\d|clockcafe|parktacos|parkbikes|southhouse|\w+wc$|archeryclub)/.test(q.id));
for (const q of own) { await s.go(q.x + 6, q.z + 6); s.run(0.4); if (!g.sites.live.has(q.id)) miss.push(q.id); const c = W.classAt(q.x, q.z); if (W.surface(q.x, q.z).water || [C.STREET, C.HIGHWAY, C.POND, C.RIVER, C.LAKE].includes(c)) wet.push(`${q.id} ${NAME[c]}`); if (/parkname|kiosk|lane\d|foot|mile|bubbler|sharen/.test(q.id)) ground.push(`${q.id.slice(4)} ${NAME[c]}`); heavy.push([size(q.id), q.id]); if (!out(P.x, P.z, 40)) bad.push(q.id); }
t.ok(own.length > 70 && !miss.length, `${own.length} places of the park are built when one comes near${miss.length ? `: not ${miss.join(', ')}` : ''}`);
t.ok(!bad.length, `one gets away from each of them${bad.length ? `: not from ${bad.join(', ')}` : ''}`);
const twice = g.sites.list.map((q) => q.id).filter((id, i, l) => l.indexOf(id) !== i); t.ok(!twice.length, `no two places have the same name, or only one of them is ever built${twice.length ? `: ${twice.join(', ')}` : ''}`);
if (process.env.OLD) for (const [id, x, z] of [['goethe', 944, -1400], ['hamilton', 959, -1301], ['signal', 1542, -1465], ['alarm', 1449, -1806], ['oglesby', 1071, -1127]]) { await s.go(x + 6, z + 6); s.run(0.4); console.log('     ', id, size(`ext:${id}`)); }
heavy.sort((a, b) => b[0] - a[0]); t.ok(heavy[0][0] < 24000, `the largest have ${heavy.slice(0, 14).map(([n, id]) => `${(n / 1000).toFixed(1)}k ${id.slice(4).replace('lp-', '')}`).join(', ')} triangles; all together ${Math.round(heavy.reduce((a, q) => a + q[0], 0) / 1000)}k`);
// Everything of ours that is there at once, whether one looks at it or not. The budget is 150,000 for what is around one place.
{
  const mine = new RegExp(`^ext:(paths|trailn|trailsigns|play|diamond|archery|soccer|masts|gym|grove|mile|kiosk|parkname|hide|pin|tee|crane|bubbler|lp-|southhouse)`), sum = [];
  for (const [n, x, z] of [['south field', 1690, 560], ['franklin', 1575, 700], ['garden', 1210, -240], ['cummings', 1160, -80], ['mages', 530, -3672], ['telscer', 1070, -2040], ['sunshine', 1012, -1203], ['archery', 905, -3000]]) { await s.go(x, z); s.run(1.5); let k = 0; for (const [id] of g.sites.live) if (mine.test(id)) k += size(id); sum.push([k, n]); }
  t.ok(sum.every(([k]) => k < 90000), `triangles of the park's own things loaded at once: ${sum.map(([k, n]) => `${n} ${Math.round(k / 1000)}k`).join(', ')}`);
}
// Nothing on streets or in water, asked while the ground was there.
t.ok(!wet.length, `none of them stands on a street or in water${wet.length ? `: ${wet.join(', ')}` : ''}`);
if (process.env.OLD) console.log('     ', ground.join('  '));
t.done();
