// Coming back to a platform of the L: also when the spot that was written down lies a step beyond its edge, over the track. And when nothing is up there, down to the street.
import { boot, suite } from './boot.mjs';

const t = suite('comeback'), s = await boot({ radius: 200, settings: { life: 0 } }), { game: G, player: P, world: W } = s;
await s.put(-300, -2200); s.run(0.5);
const deck = (x, z) => { const f = W.floor(x, z, 60); return f.kind === 'deck' ? f.y : null; }, found = [];
for (let x = -390; x < -210; x += 1) for (let z = -2290; z < -2110; z += 1) { // a spot on a platform whose neighbor two steps on is no platform any more
  const y = deck(x, z); if (y === null || y - W.surface(x, z).y < 4 || G.perch(x, z, y) === null) continue;
  for (const [u, v] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) if (G.perch(x + u, z + v, y) === null) found.push([x + u, z + v, y]);
}
const back = found.map(([x, z, y]) => [x, z, y, G.perchNear(x, z, y)]), lost = back.filter(([, , , q]) => !q), far = back.filter(([x, z, y, q]) => q && (Math.hypot(q[0] - x, q[1] - z) > 2.9 || Math.abs(q[2] - y) > 0.6));
t.ok(found.length > 20 && !lost.length && !far.length, `${found.length} spots a step beyond a platform lead back up to it${lost.slice(0, 4).map((l) => `; not ${l.slice(0, 3).map((v) => v.toFixed(1))}`).join('')}${far.slice(0, 4).map((l) => `; too far from ${l.slice(0, 3).map((v) => v.toFixed(1))}`).join('')}`);
const down = [];
for (const [x, z, , q] of back.filter((_, i) => i % Math.ceil(back.length / 6) === 0)) { G.arrive(q[0], q[1], 0, 0, q[2]); s.run(1.5); if (P.y - W.surface(P.x, P.z).y < 4) down.push([x, z]); }
t.ok(!down.length, `one stands up there${down.map((d) => `; not after ${d.map((v) => v.toFixed(0))}`).join('')}`);
// Trains go by meanwhile, and take nobody's floor away: whoever stands beside a track up there is moved aside, but not down to the street. Not only on a platform, also on the bed of the tracks,
// which ends a hand before the place where a car would leave them.
{
  const F = G.trains.fleet, was = F.clock, off = []; let n = 0, by = 0; const spots = back.filter((_, i) => i % Math.ceil(back.length / 40) === 0);
  for (let c = 0; c < 600; c += 14) { F.clock = 50000 + c; for (const [x, z, , q] of spots.filter((_, i) => (i + c / 14) % 5 === 0)) { G.arrive(q[0], q[1], 0, 0, q[2]); s.run(1.5); n++; if (Math.hypot(P.x - q[0], P.z - q[1]) > 0.02) by++; if (P.y - W.surface(P.x, P.z).y < 4) off.push([c, x, z]); } }
  F.clock = was; t.ok(n > 200 && by > 10 && !off.length, `trains move ${by} of ${n} aside who stand by the tracks, and none of them down to the street${off.slice(0, 4).map((d) => `; at +${d.map((v) => v.toFixed(0))}`).join('')}`);
}
await s.put(-196, -2205); let clear = null; for (let r = 0; r < 60 && !clear; r += 2) for (let a = 0; a < 16; a++) { const x = P.x + Math.cos(a * 0.3927) * r, z = P.z + Math.sin(a * 0.3927) * r; if (W.surface(x, z).cls === 1 && [0, 1, 2, 3, 4, 5, 6, 7].every((k) => W.floor(x + Math.cos(k * 0.785) * 3.2, z + Math.sin(k * 0.785) * 3.2, 90).kind === 'ground')) { clear = [x, z]; break; } }
t.ok(clear && G.perchNear(...clear, W.surface(...clear).y + 9) === null && G.perchNear(...clear, undefined) === null, `nine metres over an open street there is nothing to stand on (${clear?.map((v) => v.toFixed(0))})`);
t.done();
