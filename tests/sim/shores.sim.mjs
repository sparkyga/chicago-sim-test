// Fishing from 300 places along all shores: whoever stands within two steps of the water and faces it gets the offer, walks up to the edge or the rail with the rod,
// can cast, and never ends up in the water, inside something or in the street.
import { boot, dice, pause, suite } from './boot.mjs';
import { brink, reach, street, waterAt } from '../../src/landmarks/fishing/water';

const t = suite('shores'), s = await boot({ radius: 220, time: '2026-07-14T12:00:00-05:00', save: { hoods: ['The lakefront', 'Lake Michigan', 'Lincoln Park'] } }), { game: g, player: P, world: W } = s, F = g.fishing, rnd = dice(9);
F.shoal.who = () => null;
/** Boxes that hold a piece of shore: x0, z0, x1, z1, and how many places in it. */
const SHORES = { 'North Avenue Beach': [1800, 60, 1960, 620, 34], 'the hook': [2280, 480, 2450, 640, 16], 'Oak Street Beach': [2090, 1500, 2300, 2050, 24], 'the lake wall at Diversey': [1550, -1250, 1600, -900, 24], 'the lakefront north of Fullerton': [1560, -900, 1760, -600, 24], 'Belmont Harbor': [1040, -2900, 1300, -2400, 28], 'Diversey Harbor': [1230, -1420, 1350, -900, 34], 'the South Lagoon': [1600, -60, 1800, 390, 26], 'South Pond': [1380, 120, 1570, 400, 26], 'North Pond': [950, -1080, 1200, -680, 26], 'the river north of North Avenue': [-1500, 100, -560, 1000, 22], 'the canal at Goose Island': [-260, 1380, -60, 1640, 16] };
let all = 0; const total = { offered: 0, wet: 0, dry: 0, cast: 0 }, bad = [];
for (const [name, [x0, z0, x1, z1, n]] of Object.entries(SHORES)) {
  let got = 0, offered = 0, tries = 0, gone = 0, far = 0; const miss = [];
  while (got < n && tries++ < n * 60) {
    // From some place on land straight on until there is water, then back again.
    const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd(), w = rnd() * 6.2832, sx = -Math.sin(w), sz = -Math.cos(w);
    if (Math.hypot(P.x - x, P.z - z) > 150 || tries === 1) { await s.put(x, z, w); if (tries % 3 === 0) await pause(); }
    if (!W.isReady(x, z, 30)) { await s.put(x, z, w); }
    if (W.surface(x, z).water) continue;
    let d = 0; while (d < 40 && !W.surface(x + sx * d, z + sz * d).water) d += 0.25;
    if (d >= 40) continue;
    const back = 0.5 + 1.2 * rnd(), px = x + sx * (d - back), pz = z + sz * (d - back), y0 = W.surface(px, pz).y, f = W.floor(px, pz, y0 + 1.2);
    if (f.kind === 'water' || W.surface(px, pz).water || !waterAt(W, x + sx * (d + 1), z + sz * (d + 1)) || [0, 1, 2, 3, 4, 5].some((k) => W.collision.blocked(px + Math.cos(k) * 0.3, pz + Math.sin(k) * 0.3, f.y + 0.2, f.y + 1.7)) || street(W, px, pz, f.y)) continue;
    // Is there water enough straight ahead, with nothing in between?
    if (!reach(W, px, f.y, pz, w, 12)) continue;
    got++; all++;
    await s.put(px, pz, w, f.y); s.run(2.7, null, 1 / 30); // a while after the last time the rod was packed up
    const l = g.prompts.current?.label ?? '';
    if (l !== 'Fish here') { if (/Talk|Ride|Skip|Drive|derby|Take|Sit|Board|Swim|Rent|Get|Look|Read|Ring|Feed|Climb/i.test(l)) { offered++; continue; } miss.push(`${px.toFixed(1)}, ${pz.toFixed(1)}, ${w.toFixed(2)}: ${l || 'nothing'}`); continue; }
    offered++;
    s.tap('KeyE'); s.run(3.2, null, 1 / 30);
    if (!F.angler) { bad.push(`${name}: no rod at ${px.toFixed(1)}, ${pz.toFixed(1)}`); continue; }
    const at = W.floor(P.x, P.z, P.y + 0.4), b = brink(W, P.x, P.y, P.z, F.aim, 3), inside = W.collision.blocked(P.x, P.z, P.y + 0.3, P.y + 1.6);
    if (at.kind === 'water' || Math.abs(at.y - P.y) > 0.12 || P.swimming || inside) { total.wet++; bad.push(`${name}: ${at.kind} under the feet, ${inside ? 'inside something, ' : ''}${(at.y - P.y).toFixed(2)} m, at ${P.x.toFixed(1)}, ${P.z.toFixed(1)} from ${px.toFixed(1)}, ${pz.toFixed(1)}, ${w.toFixed(2)}`); }
    if (b.d > 2.2) far++;
    s.input.set('Space', true); s.run(0.7, null, 1 / 30); s.input.set('Space', false); s.run(1.6, null, 1 / 30);
    if (['wait', 'back', 'fight', 'swim'].includes(F.angler?.phase)) total.cast++; else gone++;
    s.tap('KeyE'); s.run(0.2); if (F.angler) { s.tap('KeyE'); s.run(0.2); }
  }
  total.offered += offered;
  t.ok(got > 0 && offered >= got * 0.92 && far <= got * 0.1 && gone <= Math.ceil(got * 0.06), `${name}: ${offered} of ${got} places offer it${far ? `, ${far} stay more than two steps from the edge` : ''}${gone ? `, ${gone} without a cast` : ''}${miss.length ? ` (${miss.slice(0, 4).join('; ')})` : ''}`);
}
t.ok(all >= 270 && total.wet === 0 && !bad.length, `${all} places, ${total.cast} casts, nobody in the water or inside something${bad.length ? `, but ${bad.slice(0, 6).join('; ')}` : ''}`);
t.done();
