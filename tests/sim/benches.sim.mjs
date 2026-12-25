// Every bench of the city: sit down on it, stay, get up again. Nobody in a tree, in the water or in a wall, and whoever sits at the water looks at it.
//   PART=0/3 node tests/sim/run.mjs benches     a third of them, so that three can run side by side (with a SIM_OUT each)
//   WRITE=1 node tests/sim/run.mjs benches      works out anew which way the benches at the water face, and writes src/landmarks/benches/water.ts
import { boot, pause, suite } from './boot.mjs';
import { writeFileSync } from 'node:fs';
import { END } from '../../src/game/edge';
import { bench, sitting } from '../../src/landmarks/benches';
import { brought } from '../../src/landmarks/benches/seats';
import { RADIUS } from '../../src/player/player';
import { People } from '../../src/render/people';
import { C } from '../../src/world/classes';
import { loadPack } from '../../src/world/format';
import { loadManifest } from '../../src/world/manifest';
import { P as KIND } from '../../src/world/build/props';

const t = suite('benches'), man = await loadManifest('data'), all = [], { sin, cos, hypot, abs, PI } = Math, wrap = (a) => Math.atan2(sin(a), cos(a));
for (const [i, j] of man.chunks) { const { a } = await loadPack(`data/c/${i}_${j}.bin`), k = man.chunk / 65535; for (let n = 0; n < (a.px?.length ?? 0); n++) if (a.pt[n] === KIND.BENCH) all.push({ x: man.x0 + i * man.chunk + a.px[n] * k, z: man.z0 + j * man.chunk + a.py[n] * k, was: (a.pa[n] / 128) * PI - PI / 2 }); }

const s = await boot({ radius: 110 }), { game: G, world: W, player: P } = s, cam = s.stage.camera, prompt = () => G.prompts.current?.label ?? '';
// ---------------------------------------------------------------- toward the water
const WET = { [C.LAKE]: 70, [C.POND]: 45, [C.RIVER]: 30 }, SHUT = new Set([C.STREET, C.HIGHWAY, C.PAINT_WHITE, C.PAINT_YELLOW, C.BUILDING, C.PARKING]), cls = (x, z) => W.mapped(x, z) || W.afar(x, z);
/** Where one looks from here to see the water best, or null if there is none close by, or a street before it. */
function water(x, z) {
  let d = 0;
  find: for (let r = 1; r < 70; r++) for (let i = 0; i < 48; i++) { const a = (i * PI) / 24, u = cos(a), v = sin(a); if (!(WET[cls(x + u * r, z + v * r)] > r)) continue; let free = true; for (let k = 1; k < r; k++) if (SHUT.has(cls(x + u * k, z + v * k))) { free = false; break; } if (free) { d = r; break find; } }
  if (!d) return null;
  let wx = 0, wz = 0; const R = d + 24;
  for (let u = -R; u <= R; u += 2) for (let v = -R; v <= R; v += 2) { const h = hypot(u, v); if (h < R && WET[cls(x + u, z + v)]) { wx += u / (h * h + 9); wz += v / (h * h + 9); } }
  return Math.atan2(-wx, -wz);
}
const wet = all.map((b) => ({ ...b, to: water(b.x, b.z) })).filter((b) => b.to !== null);
if (process.env.WRITE) {
  const l = wet.filter((b) => abs(wrap(b.to - b.was)) > 0.35).map((b) => `[${b.x.toFixed(1)}, ${b.z.toFixed(1)}, ${Math.round((b.to * 180) / PI)}]`), rows = []; for (let i = 0; i < l.length; i += 6) rows.push(`  ${l.slice(i, i + 6).join(', ')},`);
  writeFileSync(`${process.env.SIM_ROOT}/src/landmarks/benches/water.ts`, `/** Benches at ponds, harbors, the river and the lake that the map has looking at the street instead: x, z, and in degrees the way they face now. The map has a\n *  direction for four benches only. Worked out by tests/sim/benches.sim.mjs with WRITE=1, which also checks them. */\nexport const WATERSIDE: [x: number, z: number, yaw: number][] = [\n${rows.join('\n')}\n];\n`);
  console.log(`${l.length} of ${wet.length} benches at the water turned round`); process.exit(0);
}

// ---------------------------------------------------------------- every one of them
all.sort((a, b) => Math.floor(a.x / 200) - Math.floor(b.x / 200) || a.z - b.z);
// Past the line one gets as far as `END` before one is turned round.
const out = all.filter((b) => W.past(b.x, b.z)[0] > END), past = all.filter((b) => !W.inPlay(b.x, b.z)).length - out.length;
// And those that modules draw themselves: at the ways up to The 606 and where it is widest, with one in the dog run below it, in Walsh Park, round the fountain of
// Wicker Park, on the porch of the Chopin Theatre, on the boards at the South Pond, round the sun of paving near the North Pond, on the plaza of Trebes Park. How many, and within how many metres.
const PLACES = [[-3016, 674, 2], [-2838, 669, 1], [-2358, 634, 1], [-2284, 655, 9], [-2182, 653, 3], [-2491, 637, 2], [-1504, 608, 3], [-2230, 1356, 8], [-1400, 1856, 1], [1438.1, 224.4, 1, 3], [1523.4, 262.5, 1, 3], [1469.6, 385.2, 1, 3], [1017, -1207.1, 4, 5], [-613, -209, 19, 13]], miscounted = [];
const up = [], close = (b, x, z, d) => hypot(b.x - x, b.z - z) < d;
for (const [x, z, n, far = 28] of PLACES) {
  await s.put(x, z, 0); let l = []; for (let i = 0; i < 80 && l.length < n; i++) { s.frame(); await pause(); l = brought.filter((b) => close(b, x, z, far)); }
  if (l.length !== n) miscounted.push(`${l.length} benches instead of ${n} at ${x}, ${z}`);
  up.push(...l.map((b) => ({ ...b, up: true })));
}
// The benches of the map which are not there any more, each with its reason. One that is missing without a reason is a mistake, and so is a reason for one that still stands.
const BUILT = 'The 606 has its own', SHEIL = 'the playground of Sheil Park, with a bench of its own', PENS = 'the dog run of Wicker Park, made anew in 2025, with its own', BOARDS = 'the South Pond: drawn on the boards instead of the ground below them', SUN = 'curved walls to sit on round the sun of paving';
const TAKEN = [[-3018.5, 668.5, BUILT], [-3017.7, 672.4, BUILT], [-2834.4, 664.6, BUILT], [-2357.2, 632.8, BUILT], [-2276.0, 643.8, BUILT], [-2090.2, 1397.9, PENS], [-2087.0, 1400.6, PENS], [-1145.4, -2837.0, SHEIL], [-1137.5, -2830.7, SHEIL], [-1128.4, -2830.7, SHEIL],
  [-610.0, -201.6, 'the corner of Trebes Park, made anew in 2025: walls and chairs'], [1437.8, 224.6, BOARDS], [1523.3, 262.7, BOARDS], [1470.4, 387.2, BOARDS], [1016.3, -1210.4, SUN], [1018.9, -1204.4, SUN], [911.3, -326.4, "Dad's Park at Grant Place, laid out anew, with benches of its own"]].map(([x, z, why]) => [`${x.toFixed(1)}, ${z.toFixed(1)}`, why]);
const bad = { gone: [], works: [], none: [], sit: [], body: [], up: [], view: [] }, say = (k, b, why = '') => bad[k].push(`${b.x.toFixed(1)}, ${b.z.toFixed(1)}${why ? ` (${why})` : ''}`);
/** What stands in the way of a bench that offers nothing. */
const why = (b, at) => { const y = b.up ? b.y : W.surface(b.x, b.z).y, l = []; for (const [n, f, r] of [['seat', -0.03, 0.16], ['front', 0.325, 0.2], ['step', 0.66, 0.3]]) for (const w of [0, 0.55, -0.55]) { const [x, z] = at(f, w), p = W.collision.resolve(x, z, y, y + 1.7, r, 0.55), d = W.floor(x, z, y + 0.55).y - y, near = W.collision.near(x, z, r).filter((q) => q.z1 > y + 0.55 && q.z0 < y + 1.7).map((q) => `prism ${q.style}`), posts = W.collision.posts.near(x, z, r, []).filter((q) => q.y1 > y + 0.55).map((q) => `post ${q.r.toFixed(2)} at ${hypot(q.x - b.x, q.z - b.z).toFixed(2)}`), segs = W.collision.segs.near(x, z, r, []).filter((q) => q.y1 > y + 0.55).map(() => 'fence'); if (W.surface(x, z).water) l.push(`${n} ${w}: water`); else if (p.hx || p.hz) l.push(`${n} ${w}: ${[...near, ...posts, ...segs].join(', ')}`); else if (abs(d) > 0.5) l.push(`${n} ${w}: floor ${d.toFixed(2)}`); } return l.join(' | '); };
let done = 0, high = [9, 0], shy = 0, late = 0; const waited = [];
/** In the water, and not on boards above it. */
const afloat = (x, z, y) => { const q = W.surface(x, z); return q.water && W.floor(x, z, y + 0.55).y < q.y + 0.25; };
const T0 = Date.now();
const [part, parts] = (process.env.PART ?? '0/1').split('/').map(Number), whole = [...all.filter((q) => !out.includes(q)), ...up], round = whole.slice(Math.floor((whole.length * part) / parts), Math.floor((whole.length * (part + 1)) / parts)), name = (b) => `${b.x.toFixed(1)}, ${b.z.toFixed(1)}`;
for (const b of round) {
  await s.put(b.x, b.z, 0);
  const c = W.chunkAt(b.x, b.z), k = W.man.chunk / 65535; let yaw = null;
  for (let n = 0; n < (c?.raw.px?.length ?? 0); n++) if (c.raw.pt[n] === KIND.BENCH && hypot(c.x0 + c.raw.px[n] * k - b.x, c.z0 + c.raw.py[n] * k - b.z) < 0.05) yaw = (c.raw.pa[n] / 128) * PI - PI / 2;
  if (b.up) { yaw = b.yaw; for (let i = 0; i < 80 && !brought.some((q) => close(q, b.x, b.z, 0.01)); i++) { s.frame(); await pause(); } }
  if (yaw === null) { say(W.inPlay(b.x, b.z) ? 'gone' : 'works', b); continue; }
  b.yaw = yaw;
  const Y = b.up ? b.y : W.surface(b.x, b.z).y;
  const at = (f, w) => [b.x - sin(yaw) * f + cos(yaw) * w, b.z - cos(yaw) * f - sin(yaw) * w];
  // From the front, from its ends or from behind, wherever there is room for a person, and whatever is offered first.
  let got = '', r = null, other = '';
  // Whoever walks by may stand in the way or be sitting there, and is as solid as a wall: then wait until they have gone on. A bench that offers nothing without them is a mistake.
  const guests = () => [...People.crowds].flatMap((c) => c.all).filter((p) => !p.hidden && hypot(p.x - b.x, p.z - b.z) < 2.2).length;
  for (let turn = 0; turn < 5 && !r && (!turn || guests()); turn++) {
    if (turn) { [P.x, P.z] = at(5, 0); P.y = W.floor(P.x, P.z, Y + 1.5).y; waited.push(name(b)); s.run(5); }
    for (const [f, w] of [[0.5, 0], [0.8, 0], [0.8, 0.5], [0.8, -0.5], [0.2, 1.3], [0.2, -1.3], [-0.75, 0]]) {
      const [x, z] = at(f, w); P.x = x; P.z = z; P.y = W.floor(x, z, Y + 0.6).y; { const q = W.collision.resolve(x, z, P.y, P.y + 1.8, RADIUS, 0.55); if (q.hx || q.hz) continue; }
      P.eyeY = P.y + 1.66; P.yaw = yaw + 2.5; P.vx = P.vz = 0; P.grounded = true; s.run(0.56); got = prompt(); if (got !== 'Sit down') continue;
      s.tap('KeyE'); const t0 = performance.now(); s.run(6, () => sitting(G)); s.run(0.4); late += performance.now() - t0; r = sitting(G);
      if (r && hypot(r.x - b.x, r.z - b.z) < 0.05 && abs(wrap(r.yaw - yaw)) < 0.01) break;
      // Round a table the next chair may be nearer: then from another side.
      other = r ? `sits at ${name(r)}` : `${G.act?.title}`; r = null; G.leaveAct(); s.run(1.6);
    }
  }
  if (!r) { if (other) say('sit', b, other); else say('none', b, got || `${guests()} people there; ${why(b, at)}`); G.leaveAct(); continue; }
  // The figure as it sits there: head and hips in the open, over the bench, feet on the ground.
  const A = G.avatar, R = A.root, a = R.rotation.y, spot = (j) => { const [x, y, z] = A.joint(j); return [R.position.x + x * cos(a) + z * sin(a), R.position.y + y, R.position.z - x * sin(a) + z * cos(a)]; }, hips = spot('hips'), head = spot('head'), foot = [spot('footR'), spot('footL')];
  const trunk = W.collision.resolve(hips[0], hips[2], hips[1] - 0.03, head[1] + 0.2, 0.13, 0), off = hypot(hips[0] - b.x, hips[2] - b.z), ground = foot.map((q) => q[1] - 0.075 - W.floor(q[0], q[2], q[1] + 0.3).y), h = hips[1] - 0.1 - foot[0][1] + 0.075;
  high = [Math.min(high[0], h), Math.max(high[1], h)];
  if (trunk.hx || trunk.hz || afloat(hips[0], hips[2], Y) || off > 0.62 || ground.some((g) => g < -0.08 || g > 0.5)) say('body', b, `${trunk.hx || trunk.hz ? 'in something ' : ''}${off.toFixed(2)} from the middle, feet ${ground.map((g) => (g * 100).toFixed(0))} cm off the ground`);
  if (abs(cam.position.y - Y - 1.25) > 0.2 || abs(wrap(P.yaw - yaw)) > 0.15) say('view', b, `eyes ${(cam.position.y - Y).toFixed(2)} m up, ${wrap(P.yaw - yaw).toFixed(2)} aside`);
  if (done % 2) { s.tap('KeyE'); s.run(1.6); } else { s.hold(['KeyW'], 1); s.run(0.4); }
  const p = W.collision.resolve(P.x, P.z, P.y, P.y + 1.8, 0.3, 0.55);
  if (G.act || sitting(G) || p.hx || p.hz || afloat(P.x, P.z, P.y) || !P.grounded || abs(P.eyeY - P.y - 1.66) > 0.05) { if (!G.act && afloat(P.x, P.z, P.y) && done % 2 === 0) shy++; else say('up', b, `${done % 2 ? 'E' : 'step'} ${G.act?.title ?? ''} ${afloat(P.x, P.z, P.y) ? 'water' : p.hx || p.hz ? 'wall' : ''} grounded ${P.grounded} eye ${(P.eyeY - P.y).toFixed(2)} swims ${P.swimming}`); }
  done++;
}
const MANY = process.env.ALL ? 99 : 6, list = (l) => `${l.slice(0, MANY).join('; ')}${l.length > MANY ? ` and ${l.length - MANY} more` : ''}`;
const mine = round.filter((b) => b.up).length, rest = round.length - mine - bad.works.length - bad.gone.length, here = new Set(round.filter((b) => !b.up).map(name));
const WORKS = ['-3171.8, 675.4', '-3173.8, 675.8', '-2403.2, -3818.5'], lost = bad.gone.filter((b) => !TAKEN.some(([q]) => q === b)), back = TAKEN.filter(([q]) => (parts === 1 || here.has(q)) && !bad.gone.includes(q)).map(([q]) => q);
t.ok(all.length === 297 && out.length === 26 && !lost.length && !back.length && bad.works.every((b) => WORKS.includes(b)) && WORKS.every((q) => bad.works.includes(q) || parts > 1 && !here.has(q)), `the map has ${all.length} benches: ${bad.gone.length} are left out, each for a reason${lost.length ? `, but not ${lost.join('; ')}` : ''}${back.length ? `, and still there: ${back.join('; ')}` : ''} (${[...new Set(TAKEN.map(([, w]) => w))].join('; ')}), ${past} past the line, of which the road works and the trail have taken away ${bad.works.length} (${bad.works.join('; ')}), and ${out.length} where nobody gets`);
t.ok(!miscounted.length && done === rest + mine && !bad.none.length && !bad.sit.length, `one can sit on ${done} of the ${rest} others and the ${mine} that modules draw${waited.length ? ` (waited for passers-by at ${[...new Set(waited)].join('; ')})` : ''} ${list([...miscounted, ...bad.none, ...bad.sit])}`);
t.ok(!bad.body.length, `on the bench and in the open, feet on the ground or just above it; seats ${(high[0] * 100).toFixed(0)} to ${(high[1] * 100).toFixed(0)} cm high ${list(bad.body)}`);
t.ok(!bad.view.length, `eyes at the height of somebody who sits, looking ahead ${list(bad.view)}`);
t.ok(!bad.up.length, `E or a step gets up again, on free ground (${shy} walked on into the water) ${list(bad.up)}`);
const away = wet.filter((b) => b.yaw !== undefined && abs(wrap(b.yaw - b.to)) > 0.45);
t.ok(wet.length > 60 && !away.length, `${wet.length} stand at the water, and all of them look at it ${list(away.map((b) => `${b.x.toFixed(1)}, ${b.z.toFixed(1)} (${((wrap(b.yaw - b.to) * 180) / PI).toFixed(0)}°)`))}`);

// ---------------------------------------------------------------- one of them, closely: North Pond, looking east over the water
{
  const B = { x: 965.8, z: -1024.7, yaw: (-94 * PI) / 180 }, at = (f, w) => [B.x - sin(B.yaw) * f + cos(B.yaw) * w, B.z - cos(B.yaw) * f - sin(B.yaw) * w], near = () => { const r = sitting(G); return !!r && hypot(r.x - B.x, r.z - B.z) < 0.1; };
  const stand = async (f, w, first = 'first') => { if (G.act) { s.tap('KeyE'); s.run(1.6); } s.store.data.camera.foot = first; const [x, z] = at(f, w); await s.put(x, z, B.yaw + 2); s.run(0.6); };
  let when = 0;
  /** Sit down and keep the largest leap of the camera between two pictures, in metres and radians. */
  const smooth = (secs) => { let far = 0, turn = 0, was = [cam.position.x, cam.position.y, cam.position.z, cam.rotation.y]; when = 0; s.run(secs, (at) => { const c = cam.position, r = cam.rotation; if (was) { const d = hypot(c.x - was[0], c.y - was[1], c.z - was[2]); if (d > far) { far = d; when = at; } turn = Math.max(turn, abs(wrap(r.y - was[3]))); } was = [c.x, c.y, c.z, r.y]; }); return [far, turn]; };
  const places = []; for (const w of [0.55, 0, -0.55]) { await stand(0.8, w); s.tap('KeyE'); s.run(3); const R = G.avatar.root.position, d = (R.x - B.x) * cos(B.yaw) - (R.z - B.z) * sin(B.yaw); places.push(near() ? d.toFixed(2) : 'none'); }
  t.ok(places.every((v, i) => abs(v - [0.55, 0, -0.55][i]) < 0.03), `three places: ${places} m from the middle`);
  const ways = {}; for (const [n, f, w, eye] of [['front', 0.9, 0.2, 'first'], ['behind', -0.7, 0.1, 'first'], ['its end', 0, 1.3, 'third'], ['behind, seen from outside', -0.7, -0.4, 'third']]) { await stand(f, w, eye); const l = prompt(); s.input.set('KeyE', true); const [far, turn] = smooth(4), w1 = when, on = near(); s.input.set('KeyE', false); s.input.set('KeyE', true); const [up] = smooth(1.6); s.input.set('KeyE', false); ways[n] = l === 'Sit down' && on && !G.act && far < (eye === 'third' ? 0.24 : 0.09) && turn < 0.06 && up < 0.09 ? 'ok' : `${l} ${on} ${far.toFixed(2)} m at ${w1.toFixed(2)} s, ${turn.toFixed(2)} rad, up ${up.toFixed(2)} m at ${when.toFixed(2)} s`; }
  t.ok(Object.values(ways).every((v) => v === 'ok'), `from every side, and the camera never leaps: ${JSON.stringify(ways)}`);
  // Leaving at any second, by key, step, teleport and vehicle: on one's feet, on the ground, not in anything.
  const trouble = []; for (const how of ['KeyE', 'KeyS', 'Space', 'teleport', 'bike', 'another act']) for (const when of [0.05, 0.3, 0.6, 0.9, 1.3, 1.8, 3]) {
    await stand(0.8, 0.3); s.tap('KeyE'); s.run(when); const on = !!G.act;
    if (how === 'teleport') { G.goTo(905, -1120); for (let i = 0; i < 300 && !G.settled; i++) { s.frame(); await pause(); } } else if (how === 'bike') s.garage.summon('bike'); else if (how === 'another act') { G.act = { update() {} }; s.run(0.1); G.act = null; } else if (how === 'KeyS') s.hold([how], 1.2); else s.tap(how);
    s.run(1.8); const q = s.garage.riding ? { hx: 0, hz: 0 } : W.collision.resolve(P.x, P.z, P.y, P.y + 1.8, 0.3, 0.55), far = hypot(P.x - B.x, P.z - B.z);
    if (!on || G.act || sitting(G) || q.hx || q.hz || !s.garage.riding && (!P.grounded || abs(P.eyeY - P.y - 1.66) > 0.03) || (how === 'bike') !== s.garage.riding || (how === 'teleport' ? far < 5 : far > 12)) trouble.push(`${how} after ${when}`);
    if (s.garage.riding) { s.garage.leave(true); s.run(0.3); } s.garage.forget();
  }
  t.ok(!trouble.length, `leaving at any second: E, a step, a jump, a teleport, a vehicle, another act ${trouble}`);
  await stand(0.8, 0); s.tap('KeyE'); s.run(4); const a = sitting(G).seconds; s.input.active = false; s.run(3); const b = sitting(G)?.seconds; s.input.active = true; s.run(2); const c = sitting(G).seconds; s.input.turn(300, -40); s.run(0.3); const looked = abs(wrap(P.yaw - B.yaw)) > 0.4; s.run(1); t.ok(a > 1 && a < 3.5 && b === a && abs(c - a - 2) < 0.05 && looked && abs(wrap(P.yaw - B.yaw)) > 0.4, `the seconds count (${a.toFixed(1)}, ${c.toFixed(1)}), stand still behind a menu, and one looks around freely`);
  // Somebody sits there already.
  s.tap('KeyE'); s.run(1.6); const body = (w) => { const [x, z] = at(0, w), y = W.surface(B.x, B.z).y; return { x, z, r: 0.24, y0: y, y1: y + 1.4 }; }, put = (l, on) => W.collision[on ? 'add' : 'remove']({ prisms: [], segs: [], posts: l }), one = [body(0)], all3 = [body(0), body(0.55), body(-0.55)];
  put(one, true); await stand(0.8, 0.1); s.tap('KeyE'); s.run(3); const other = near() && hypot(G.avatar.root.position.x - at(0.325, 0)[0], G.avatar.root.position.z - at(0.325, 0)[1]) > 0.5; s.tap('KeyE'); s.run(1.6); put(one, false); put(all3, true); await stand(0.8, 0.1); const full = prompt(); put(all3, false); t.ok(other && full !== 'Sit down', 'next to somebody who sits there, but not on their lap');
  // The same with passers-by, who are not solid. They sit nearer to the middle; and one of them is faster.
  const crowd = new People(4), here = W.surface(B.x, B.z).y, guest = (w) => { const [x, z] = at(0.06, w); return crowd.add({ x, y: here, z, yaw: B.yaw, mode: 'sit', seat: 0.44 }); }, side = () => { const R = G.avatar.root.position; return (R.x - B.x) * cos(B.yaw) - (R.z - B.z) * sin(B.yaw); };
  const first = guest(0.45); await stand(0.8, 0.1); s.tap('KeyE'); s.run(3); const beside = near() && abs(side() + 0.55) < 0.03; s.tap('KeyE'); s.run(1.6); const second = guest(-0.45); await stand(0.8, 0.1); const both = prompt(); crowd.remove(first); s.run(0.6); const again = prompt();
  crowd.remove(second); await stand(-0.7, 0); s.tap('KeyE'); s.run(0.15); const goes = !!G.act; for (const w of [0.5, 0, -0.5]) guest(w); s.run(3); const lost = goes && !G.act && !sitting(G) && P.grounded && abs(P.eyeY - P.y - 1.66) < 0.03; crowd.dispose(); s.run(0.6); const free = prompt();
  t.ok(beside && both !== 'Sit down' && again === 'Sit down' && lost && free === 'Sit down', `nor on that of a passer-by ${JSON.stringify([beside, both, again, lost, free])}`);
  // From a module, and what it costs.
  const [mx, mz] = [B.x - 6, B.z + 3]; bench(G, 'test', [[mx, mz, 1]]); await s.put(mx - sin(1) * 0.8, mz - cos(1) * 0.8, 0); s.run(0.7); s.tap('KeyE'); s.run(3); const r = sitting(G), own = !!r && hypot(r.x - mx, r.z - mz) < 0.01; s.tap('KeyE'); s.run(1.6);
  const i = G.each.findIndex((f) => /near = look\(\)/.test(f.toString())), f = G.each[i], t0 = performance.now(); for (let k = 0; k < 6000; k++) f(1 / 60); const us = ((performance.now() - t0) / 6000) * 1000; t.ok(own && i >= 0 && us < 20, `a module can put up one of its own; all of them take ${us.toFixed(1)} µs a frame`);
}
console.log(`     ${((Date.now() - T0) / 1000).toFixed(0)} s`);
t.done();
