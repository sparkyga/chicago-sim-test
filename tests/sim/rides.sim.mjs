// Every vehicle: calling it, driving it about, parking, getting on again, changing in the air.
import { boot, dice, suite } from './boot.mjs';
import { VEHICLES } from '../../src/game/vehicles';
import { C } from '../../src/world/classes';

const t = suite('rides'), s = await boot({ save: { xp: 1e6, door: true } }), { game, garage: G, player: P, world: W } = s, rnd = dice(7);
const KEYS = ['KeyW', 'KeyW', 'KeyW', 'KeyS', 'KeyA', 'KeyD', 'ShiftLeft', 'Space', 'ArrowLeft', 'ArrowRight'];

/** Count the sub-steps of one frame: they must never run away. */
let steps = 0, most = 0;
const watch = (v) => { if (v.seen) return; v.seen = true; const f = v.step.bind(v); v.step = (h, q) => { steps++; f(h, q); }; };
const frame = (dt) => { steps = 0; if (G.current) watch(G.current); s.frame(dt); most = Math.max(most, steps); };
const run = (sec, dt = 1 / 60) => { for (let i = 0; i < sec / dt; i++) frame(dt); };

const SPOTS = [[2034.4, 1768.2, 2.36], [-1870, 640, 0], [-150, -3300, 1.2], [520, -1200, 0.4], [1500, 900, 2], [-2600, -2000, 1], [900, 300, 3], [-900, 1500, 0.2], [1700, -400, 1.5], [-400, -900, 4]];
const jumps = [], off = [], bad = [], none = [];
let rides = 0;
for (const [x, z, yaw] of SPOTS) for (const d of VEHICLES) {
  if (d.kind === 'water') continue;
  await s.put(x, z, yaw);
  const o = game.openSpot(x, z);
  if (o) game.arrive(o[0], o[1], yaw); // on the street, not on a roof
  if (!G.summon(d.id)) { none.push(d.name); continue; }
  rides++;
  for (let i = 0; i < 6; i++) { const k = [KEYS[Math.floor(rnd() * KEYS.length)], KEYS[Math.floor(rnd() * KEYS.length)]]; for (const q of k) s.input.set(q, true); run(0.6, i % 2 ? 1 / 60 : 1 / 12); for (const q of k) s.input.set(q, false); }
  if (![P.x, P.y, P.z, P.vx, P.vy, P.vz].every(Number.isFinite)) { bad.push(d.name); continue; }
  // Come down and stop, then get off.
  for (let i = 0; i < 40 && G.riding && G.flying; i++) { s.input.set('KeyC', true); run(0.5); s.input.set('KeyC', false); }
  run(1.5);
  const v = G.current;
  if (!v || !G.riding) continue; // it sank, and put its rider ashore
  G.leave();
  if (G.riding || d.kind === 'pack') continue;
  const at = [v.x, v.y, v.z];
  let jump = 0, last = at;
  for (let i = 0; i < 90; i++) { frame(); jump = Math.max(jump, Math.hypot(v.x - last[0], v.z - last[2])); last = [v.x, v.y, v.z]; }
  if (jump > 0.3) jumps.push(`${d.name} at (${x}, ${z}) ${jump.toFixed(1)} m in a frame, left at (${at.map((q) => q.toFixed(1)).join(', ')}), yaw ${v.yaw.toFixed(2)}`);
  if (Math.hypot(v.x - at[0], v.z - at[2]) > 3) off.push(`${d.name} at (${x}, ${z}) rolls ${Math.hypot(v.x - at[0], v.z - at[2]).toFixed(1)} m`);
  if (G.current === v) { G.mount(); if (!G.riding) bad.push(`${d.name} cannot be ridden again`); }
}
console.log(`     ${rides} rides, at most ${most} steps in a frame; no room for: ${[...new Set(none)].join(', ') || 'none'}`);
t.ok(most <= 24, `the number of steps per frame stays small (${most})`);
t.ok(!bad.length, `positions stay sound${bad.length ? `: ${bad.join('; ')}` : ''}`);
t.ok(!jumps.length, `a parked vehicle is not thrown about${jumps.length ? `: ${jumps.slice(0, 5).join('; ')}` : ''}`);
t.ok(!off.length, `a parked vehicle stays where it was left${off.length ? `: ${off.slice(0, 5).join('; ')}` : ''}`);

// A car of the street traffic that brushes a parked vehicle does not push it away.
await s.put(-1870, 640); G.summon('cab'); s.run(0.6); G.leave(); s.run(0.3);
const cab = G.current, spot = [cab.x, cab.z], fx = -Math.sin(cab.yaw), fz = -Math.cos(cab.yaw), ring = [[4, 0.2], [4, 2.2], [-4, 2.2], [-4, 0.2]].map(([a, b]) => [cab.x + fx * a - fz * b, cab.z + fz * a + fx * b]); // beside it, 0.2 m from its middle
const xs = ring.map((q) => q[0]), zs = ring.map((q) => q[1]), car = { minX: Math.min(...xs), minZ: Math.min(...zs), maxX: Math.max(...xs), maxZ: Math.max(...zs), z0: cab.y - 1, z1: cab.y + 1.5, rings: [new Float32Array(ring.flat())], style: 0 };
W.collision.moving.push(car); s.run(1); W.collision.moving.splice(W.collision.moving.indexOf(car), 1);
t.ok(!G.riding && Math.hypot(cab.x - spot[0], cab.z - spot[1]) < 0.05, `traffic does not push a parked cab (${Math.hypot(cab.x - spot[0], cab.z - spot[1]).toFixed(2)} m)`);

// Aircraft can be changed without landing.
await s.put(-1870, 640);
G.summon('jetpack'); s.hold('Space', 4);
const y = P.y, swaps = ['heli', 'lcar', 'jetpack'].filter((i) => VEHICLES.some((d) => d.id === i)).map((i) => { const ok = G.summon(i) && G.current.def.id === i && G.flying; s.run(0.2); return ok; });
t.ok(y > 30 && swaps.length === 3 && swaps.every(Boolean), `changes aircraft in the air at ${y.toFixed(0)} m (${swaps.join(', ')})`);

// Boats: called from the beach, taken out, left by R only with ground near.
await s.put(1950, 230);
const boat = G.summon('boat');
P.x = G.current.x; s.hold('KeyW', 12);
t.ok(boat && G.riding && G.current.def.kind === 'water', 'a boat can be called from the beach');
const offshore = !game.openSpot(P.x, P.z);
s.tap('KeyR');
t.ok(!offshore || G.riding, 'R far out on the lake does not take the boat away');

// The first press on the lamp switch does something, whatever the lamp did by itself.
s.conditions.time = new Date('2026-06-21T23:40:00-05:00');
await s.put(-1870, 640); G.summon('bike'); s.run(0.3);
const { U } = await import('../../src/render/materials');
U.uNight.value = 1; s.run(0.1);
const before = G.lit; s.tap('KeyF');
t.ok(before && !G.lit, 'one press switches the headlight off at night');

// Wedged between two houses: R brings the driver to open ground.
s.conditions.time = new Date('2026-06-21T15:40:00-05:00');
G.forget(); await s.put(-711, -2360);
if (G.summon('cab')) { s.tap('KeyR'); s.run(0.2); }
t.ok(!G.riding && W.classAt(P.x, P.z) !== C.LAKE, 'R frees the driver of a wedged cab');
t.done();
