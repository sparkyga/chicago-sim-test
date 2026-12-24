// Getting around: a jump lands where one can see something, the search puts the right thing first, one gets out of the water again,
// nobody walks through a local, and a run starts even while the tutorial is still open.
import { boot, pause, suite } from './boot.mjs';
import { PLACES } from '../../src/game/places';
import { QUESTS } from '../../src/game/quests';
import { RINGS } from '../../src/landmarks/jobs/rings';

const t = suite('visit'), s = await boot({ radius: 220, settings: { life: 0 } }), { game: G, world: W, player: P, input: I } = s, A = G.atlas;
const land = async (x, z, o) => { G.goTo(x, z, o); for (let i = 0; i < 1500 && !G.settled; i++) { G.frame(0); await pause(1); } s.run(0.3); };
/** Metres to the first wall straight ahead, at eye height. */
const ahead = (a = P.yaw) => { let r = 0.5; const y = P.y + 1.6; while (r < 40 && !W.collision.blocked(P.x - Math.sin(a) * r, P.z - Math.cos(a) * r, y - 0.2, y + 0.2)) r += 0.5; return r; };
const some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}` : '');

// Every neighborhood, as the map and the journal go there.
const walls = [], off = [];
for (const h of A.hoods) {
  const q = A.closest(h.x, h.z); P.yaw = 1; await land(q.x, q.z, { along: [q.dx, q.dz] });
  if (ahead() < 25) walls.push(`${h.name} ${ahead().toFixed(0)} m`);
  if (W.surface(P.x, P.z).cls === 1) off.push(h.name);
}
t.ok(!walls.length, `${A.hoods.length} neighborhoods: one looks along a street${some(walls)}`);
t.ok(off.length < 3, `and stands beside the traffic, not in it${some(off)}`);

// A pin dropped anywhere keeps the direction, unless that is a wall.
let blind = 0; const n = 40; for (let i = 0; i < n; i++) { const p = PLACES[(i * 7) % PLACES.length]; P.yaw = i; await land(p.x + 30, p.z - 25, {}); if (!P.swimming && !G.garage.riding && ahead() < 4) blind++; }
t.ok(blind <= 2, `${n} pins between houses: ${blind} times a wall right in front`);

// Quests and games: what one came for is in view.
const back = [];
for (const q of [...QUESTS, ...G.games.list]) {
  if (q.x === undefined) continue;
  P.yaw = 2.2; await land(q.x, q.z, { face: q.look ?? [q.x, q.z] });
  if (q.look) { let d = Math.atan2(P.x - q.look[0], P.z - q.look[1]) - P.yaw; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (d > 0.3) back.push(`${q.id} ${d.toFixed(1)}`); }
}
t.ok(!back.length, `quests and games are in front of the player on arrival${some(back)}`);

// The search.
const first = (text) => A.search(text, PLACES, (x, z) => W.inPlay(x, z)), want = [['old town', 'Old Town'], ['lincoln park', 'Lincoln Park'], ['lake view', 'Lake View'], ['northalsted', 'Northalsted'], ['fullerton station', 'Fullerton station'], ['wrigley field', 'Wrigley Field'], ['hotdog', 'The Wieners Circle'], ['clark', 'Clark St'], ['damen ave', 'Damen Ave']];
const wrong = want.filter(([q, l]) => first(q)[0]?.label !== l).map(([q]) => `${q} gives ${first(q)[0]?.label}`);
t.ok(!wrong.length, `the search puts the very name first${some(wrong)}`);
const red = first('red line'), any = first('l station');
t.ok(red.length >= 4 && red.every((h) => /station$/.test(h.label)) && any.filter((h) => /station$/.test(h.label)).length > 5, `it knows the stations: ${red.map((h) => h.label.replace(' station', '')).join(', ')}`);
t.ok(A.stations.every((a, i) => A.stations.every((b, j) => i === j || a.n !== b.n || Math.hypot(a.x - b.x, a.z - b.z) > 400)), `${A.stations.length} stations, none of them twice`);

// Out of the lagoon, where its bank is a wall.
let out = 0, tried = 0;
for (let z = 190; z > -100; z -= 12) for (const [side, yaw] of [[0, Math.PI / 2], [1, -Math.PI / 2]]) {
  let x = 1660; await s.put(x, z, 0); while (Math.abs(x - 1660) < 90 && W.surface(x, z).water) x += side ? 0.5 : -0.5;
  if (Math.abs(x - 1660) > 88 || !W.surface(x + (side ? -5 : 5), z).water) continue;
  tried++; Object.assign(P, { x: x + (side ? -5 : 5), z, vx: 0, vy: 0, vz: 0, yaw }); P.y = W.surface(P.x, z).y - 1.3; s.run(0.2); s.hold(['KeyW', 'Space'], 4); if (!W.surface(P.x, P.z).water) out++;
}
t.ok(tried > 25 && out > tried * 0.85, `${out} of ${tried} places on the banks of the south lagoon let a swimmer out`);

// Locals hold one off. Whoever is being pushed takes a step to the side if there is room, and stands where they belong again afterwards.
const through = [], astray = []; let aside = 0; for (const l of G.locals.list) {
  l.hours = undefined; if (l.when) continue;
  await s.put(l.x + 1.6, l.z, 0, l.y === undefined ? undefined : l.y + 0.6); s.run(1.3); const q = G.locals.figure(l); if (!q) continue;
  let near = 9, far = 0;
  for (const a of [0, 1.57, 3.14, 4.71]) { const x = q.x + Math.sin(a) * 1.4, z = q.z + Math.cos(a) * 1.4, f = W.floor(x, z, q.y + 0.5); Object.assign(P, { x, z, y: f.y, vx: 0, vy: 0, vz: 0, grounded: true, yaw: a }); s.hold(['KeyW'], 1, () => { near = Math.min(near, Math.hypot(P.x - q.x, P.z - q.z)); far = Math.max(far, Math.hypot(l.x - q.x, l.z - q.z)); }); }
  if (near < 0.4) through.push(`${l.name} ${near.toFixed(2)}`); if (far > 0.1) aside++;
  Object.assign(P, { x: l.x + 5, z: l.z, vx: 0, vz: 0 }); s.run(2.5); const home = Math.hypot(l.x - q.x, l.z - q.z); if (home > 0.05 || far > 0.7) astray.push(`${l.name} ${home.toFixed(2)} ${far.toFixed(2)}`);
}
t.ok(!through.length, `nobody walks through a local${some(through)}`);
t.ok(aside > 5 && !astray.length, `${aside} of them take a step to the side when pushed, and all stand in their place again afterwards${some(astray)}`);

// During the tutorial.
G.store.data.tutorial = false; G.tutorial.begin(); await s.put(1475.5, 270.6, 0); s.run(0.4); s.tap('KeyE'); s.run(0.3);
const pack = G.garage.def?.id, [rx, ry, rz] = RINGS[0], v = G.garage.current;
if (v) { Object.assign(v, { x: rx + 6, z: rz, y: ry - 1, grounded: false }); for (let i = 0; i < 60; i++) { v.x -= 0.2; v.y = ry - 1; s.run(1 / 60); } }
t.ok(pack === 'jetpack' && !G.tutorial.running, `the ring run starts although the tutorial was open, and closes it (${pack}, tutorial ${G.tutorial.running ? 'still open' : 'closed'})`);
t.done();
