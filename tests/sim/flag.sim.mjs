// Four red stars on four roofs: light them in any order, follow the light, ride up at night, and every way to break that off.
import { boot, dice, suite } from './boot.mjs';
import { QUESTS } from '../../src/game/quests';
import { POINTS } from '../../src/game/lamps';
import { flags, OTHERS } from '../../src/landmarks/flag';
import { flagMap, inStar, R, STARS, U, V } from '../../src/landmarks/flag/map';
import { above, DOWN, LINE, TOP } from '../../src/landmarks/flag/ride';
import { REACH, WALK } from '../../src/landmarks/flag/roofs';
import { LIGHTS } from '../../src/render/patch';

const NIGHT = '2026-01-17T01:00:00-06:00', NOON = '2026-01-17T12:00:00-06:00', t = suite('flag'), s = await boot({ radius: 200, time: NIGHT }), { game: G, player: P, store, world: W } = s, F = flags.at(-1), n = store.data.counts;
const some = (l) => (l.length ? `: ${l.slice(0, 5).join('; ')}` : ''), label = () => G.prompts.current?.label ?? '';
const box = async (i) => { const S = STARS[i]; await s.put(S.x + REACH[0], S.z + REACH[1], Math.PI / 2, 40); s.run(0.2); }, middle = async (i) => { const S = STARS[i]; await s.put(S.x, S.z, 0, 40); s.run(0.2); };
const clean = () => { G.spell.end(undefined, 0); for (let i = 1; i <= 5; i++) delete n[`flag:${i}`]; delete n['hint:flag']; delete store.data.quests.flag; delete store.data.quests.five; F.since.fill(-1); }, all = () => { for (let i = 1; i <= 4; i++) n[`flag:${i}`] = i; };
/** Everything as before the ride. */
const calm = () => { const l = []; s.run(4); if (G.act) l.push('still busy'); if (F.ride) l.push('the ride goes on'); if (LIGHTS.uTouched.value || LIGHTS.uPaintE.value.w || LIGHTS.uPaintS.value.lengthSq() || LIGHTS.uPaintT.value.x >= 0 || LIGHTS.uPaintT.value.z) l.push('lamps are still painted'); if (F.lights?.more.visible) l.push('the lamps of the stars still shine'); if (G.spell.on) l.push(`a spell: ${G.spell.on}`); if (G.ambience.hush) l.push('it is still quiet'); if (Math.abs(s.stage.zoom) > 0.3) l.push(`the lens is at ${s.stage.zoom.toFixed(1)}`); if (G.hud.root.classList.contains('adrift')) l.push('the interface is gone'); return l; };

// ---------------------------------------------------------------- the roofs
{
  const l = [];
  for (let i = 0; i < 5; i++) { const S = STARS[i]; await box(i); const f = W.floor(S.x + 4.6, S.z + 5.4, 60); if (Math.abs(f.y - F.y[i]) > 0.05 || f.kind !== 'roof') l.push(`${i + 1}: ${f.kind} at ${f.y.toFixed(2)}`); for (let a = 0; a < 6.28; a += 0.3) for (const r of [1.6, 4, 6.6]) { const x = S.x + Math.cos(a) * r, z = S.z + Math.sin(a) * r; if (W.floor(x, z, 60).y > F.y[i] + 0.6) l.push(`${i + 1}: something stands at ${(x - S.x).toFixed(1)}, ${(z - S.z).toFixed(1)}`); } if (label() !== (i < 4 ? 'Switch on' : '')) l.push(`${i + 1} offers "${label()}"`); }
  t.ok(!l.length, `five flat roofs with nothing in the way, a switch on four of them${some(l)}`);
  const d = [1, 2].map((i) => Math.abs((STARS[i].x - STARS[0].x) * V[0] + (STARS[i].z - STARS[0].z) * V[1])); t.ok(Math.max(...d) < 60, `the stars are in one row, ${Math.max(...d).toFixed(0)} m off it at most`);
  const bad = []; for (let i = 0; i < 4; i++) { const S = STARS[i]; await box(i); P.x = S.x + 7.2; P.z = S.z; s.face(S.x, S.z); s.hold(['KeyW'], 4, () => Math.hypot(P.x - S.x, P.z - S.z) < 0.5); const d = Math.hypot(P.x - S.x, P.z - S.z); if (d > 0.6 || Math.abs(P.y - F.y[i] - WALK) > 0.06) bad.push(`${i + 1}: ${d.toFixed(1)} m from the middle at ${(P.y - F.y[i]).toFixed(2)}`); s.face(S.x + 9, S.z); s.hold(['KeyW'], 5, () => P.x > S.x + 7.5); if (P.x < S.x + 7) bad.push(`${i + 1}: no way back`); }
  t.ok(!bad.length, `one walks to the middle and back${some(bad)}`);
  // Whoever comes down between the points of a star, or of the empty frame, gets out again.
  const shut = []; for (const q of [0, 4]) for (let k = 0; k < 6; k++) { const S = STARS[q], a = (k * Math.PI) / 3; await s.put(S.x + Math.sin(a) * 3.6, S.z - Math.cos(a) * 3.6, 0, 40); s.run(0.2); s.face(S.x, S.z); s.hold(['KeyW'], 4, () => Math.hypot(P.x - S.x, P.z - S.z) < 0.25); s.face(S.x + 9, S.z); s.hold(['KeyW'], 6, () => P.x > S.x + 7); if (P.x < S.x + 6.5) shut.push(`${q + 1}: from the point at ${k * 60} degrees one ends at ${(P.x - S.x).toFixed(1)}, ${(P.z - S.z).toFixed(1)}`); }
  t.ok(!shut.length, `from inside every point there is a way out${some(shut)}`);
}

// ---------------------------------------------------------------- any order, and the light runs to the nearest dark one
{
  const orders = []; for (const a of [0, 1, 2, 3]) for (const b of [0, 1, 2, 3]) for (const c of [0, 1, 2, 3]) if (new Set([a, b, c]).size === 3) orders.push([a, b, c, 6 - a - b - c]);
  const l = []; for (const o of orders) { clean(); o.forEach((i, k) => { F.light(i); if (F.lit(i) !== k + 1) l.push(`${o}: ${i} is number ${F.lit(i)}`); if (k < 3) { const dark = o.slice(k + 1), want = dark.reduce((p, q) => (Math.abs(q - i) < Math.abs(p - i) ? q : p)), got = F.next(i); if (Math.abs(got - i) !== Math.abs(want - i) || !dark.includes(got)) l.push(`${o}: from ${i} to ${got}`); } }); if (F.next(o[3]) !== -1 || F.count !== 4) l.push(`${o}: ${F.count} burn`); }
  t.ok(orders.length === 24 && !l.length, `${orders.length} orders${some(l)}`);
  clean(); await box(1); t.ok(label() === 'Switch on' && n['hint:flag'] === 1 && QUESTS.find((q) => q.id === 'flag').count() === '', 'close to a star the journal gets its hint'); s.tap('KeyE');
  const g = F.glows[1], v = []; s.run(1.75, () => { v.push(g.level.value); }); let flash = 0; for (let i = 1; i < v.length; i++) if (v[i] - v[i - 1] > 0.3) flash++;
  t.ok(F.lit(1) === 1 && flash <= 5 && flash >= 2 && g.level.value === 1 && label() !== 'Switch on', `the tubes stutter ${flash} times in 1.75 s and then stand`);
  s.run(2); const still = g.way.value.z; s.run(1.2); const w = g.way.value, to = STARS[F.next(1)], e = Math.hypot(to.x - STARS[1].x, to.z - STARS[1].z);
  t.ok(still === 0 && w.z === 1 && Math.abs(w.x - (to.x - STARS[1].x) / e) < 1e-6 && w.x * (to.x - STARS[1].x) + w.y * (to.z - STARS[1].z) > 0, `three seconds later the light runs toward ${to.corner}`);
  t.ok(QUESTS.find((q) => q.id === 'flag').count() === '1 of 4', 'the journal counts: 1 of 4');
  await middle(1); t.ok(label() === '' && !G.quests.has('flag'), 'with one star nobody is lifted');
}

// ---------------------------------------------------------------- the map of the lamps
{
  { const it = flagMap(W, STARS.slice(0, 4)); while (!it.next().done); } // once to warm up
  let slowest = 0, steps = 0, sum = 0; const it = flagMap(W, STARS.slice(0, 4)); let r; do { const a = performance.now(); r = it.next(); const ms = performance.now() - a; if (ms > slowest) { slowest = ms; } sum += ms; steps++; } while (!r.done);
  const { tex, more } = r.value, M = W.man, m = (M.chunk * M.nx) / POINTS, at = (x, z) => { const q = (Math.floor((z - M.z0) / m) * POINTS + Math.floor((x - M.x0) / m)) * 4; return [...tex.slice(q, q + 4)]; };
  t.ok(tex.length === POINTS * POINTS * 4 && steps > 200, `the map is made in ${steps} steps, ${sum.toFixed(0)} ms in all, the longest took ${slowest.toFixed(1)}`);
  t.ok(STARS.slice(0, 4).every((S) => at(S.x, S.z)[2] === 255 && at(S.x + V[0] * R * 0.85, S.z + V[1] * R * 0.85)[2] > 100 && at(S.x + U[0] * R * 0.85, S.z + U[1] * R * 0.85)[0] > 200), 'red around the four, one point toward the lake, white between the points');
  const red = [], blue = [], white = []; for (let i = 0; i < more.length; i += 3) (more[i + 2] === 3 ? red : more[i + 2] === 2 ? blue : white).push([more[i], more[i + 1]]);
  t.ok(red.length > 700 && red.length < 1400 && red.every(([x, z]) => STARS.slice(0, 4).some((S) => inStar(x - S.x, z - S.z))) && blue.length > 500 && white.length > 9000 && white.length < 16000 && !white.some(([x, z]) => STARS.slice(0, 4).some((S) => inStar(x - S.x, z - S.z, R * 0.85))), `${red.length} more lamps in the stars, ${blue.length} along the river, ${white.length} between the streets`);
  t.ok(at(1100, -1350)[0] + at(-1547, -3219)[0] > 400 && at(-1547, -3219)[2] === 0, 'the empty frame is not on it'); t.ok(tex.filter((_, i) => i % 4 === 1 && tex[i] > 200).length > 40000, 'river and shore are blue');
}

// ---------------------------------------------------------------- up and down
/** Get in the middle of a star with all four lit and press E. */
const begin = async (i = 3, time = NIGHT) => { G.leaveAct(); s.conditions.time = new Date(time); clean(); all(); await middle(i); for (let k = 0; k < 400 && !F.lights; k++) s.frame(); s.run(0.1); const l = label(); s.tap('KeyE'); return l; };
{
  const l = await begin(), from = [P.x, P.y, P.z, P.yaw]; let most = 0, last = 0, jump = 0, fell = 0; const cam = s.stage.camera.position, seen = [];
  for (let i = 0; F.ride && i < 4000; i++) { const y0 = cam.y; s.frame(); if (!F.ride) break; if (F.ride.t < 12 && cam.y < y0 - 1e-6) fell++; jump = Math.max(jump, Math.abs(Math.log((cam.y - P.y) / (y0 - P.y)))); most = Math.max(most, cam.y); last = F.ride.t; if (F.ride.t > 23.9 && F.ride.t < 24.1) seen.push(LIGHTS.uPaintE.value.x, LIGHTS.uPaintT.value.x > 7.5); }
  const top = above(s.stage.camera.aspect, 4); t.ok(l === 'Stand in the middle' && Math.abs(most - top.y) < 30 && last > TOP + 4 && last < TOP + DOWN + 0.1, `"${l}": up to ${most.toFixed(0)} m and back after ${last.toFixed(1)} s`);
  t.ok(!fell && jump < 0.2, `it never drops on the way up, and no picture is more than ${(jump * 100).toFixed(0)} % higher than the one before`); t.ok(seen.includes(1) && seen.includes(true), 'white, blue and red are there when the line comes');
  t.ok(G.quests.has('flag') && Math.hypot(P.x - from[0], P.y - from[1], P.z - from[2]) < 0.05 && Math.abs(P.yaw - from[3]) < 1e-6, 'the quest is done, and the player stands where they stood'); const c = calm(); t.ok(!c.length, `everything is as before${some(c)}`);
  t.ok(label() === 'Look from above', `one may go again: "${label()}"`); s.tap('KeyE'); s.run(9); s.tap('KeyE'); s.run(DOWN + 0.5); t.ok(!F.ride && !G.act, 'E brings one down early');
}
{ const l = await begin(2, NOON); s.run(0.3); t.ok(l === '' && !F.ride && s.said.some((x) => /waiting for the dark/.test(x)), 'by day it only hums'); }
{
  const l = [], rnd = dice(5), away = [['E', () => s.tap('KeyE')], ['a teleport', () => s.go(-100, -700)], ['the end of the act', () => G.leaveAct()], ['daylight', () => { s.conditions.time = new Date(NOON); G.spell.of = null; }], ['another spell', () => G.spell.cast({ id: 'x', hour: 12 }, { fade: 1 })], ['a change of the settings', () => { G.settings.time = G.settings.time === 'live' ? 'noon' : 'live'; }]];
  for (let k = 0; k < 30; k++) { const [name, f] = away[k % away.length], at = 0.1 + k * 1.55 + rnd() * 0.5; await begin(k % 4); s.run(at, null, 1 / 30); await f(); s.run(DOWN + 1.5, null, 1 / 30); G.spell.end('x', 0); const c = calm(); if (c.length) l.push(`${name} at ${at.toFixed(1)} s: ${c.join(', ')}`); if (G.quests.has('flag') !== at > LINE && Math.abs(at - LINE) > 0.3) l.push(`${name} at ${at.toFixed(1)} s: the quest is ${G.quests.has('flag') ? '' : 'not '}done`); }
  t.ok(!l.length, `broken off in 30 ways and moments, nothing stays behind, and the quest counts once the line was there${some(l)}`); s.conditions.time = new Date(NIGHT);
}
{ // A picture held upright has the row from top to bottom, a wide one from left to right; the stars and both blues are in it.
  const l = []; for (const a of [390 / 844, 844 / 390, 16 / 9, 4 / 3, 1, 0.75, 21 / 9]) for (const k of [4, 5]) { const q = above(a, k), h = Math.tan((q.fov * Math.PI) / 360) * q.y, up = [-Math.sin(q.yaw), -Math.cos(q.yaw)], right = [-up[1], up[0]]; for (const S of STARS.slice(0, k)) { const x = S.x - q.x, z = S.z - q.z, u = (x * up[0] + z * up[1]) / h, v = (x * right[0] + z * right[1]) / (h * a); if (Math.abs(u) > 0.9 || Math.abs(v) > 0.93) l.push(`${a.toFixed(2)}, ${k}: ${u.toFixed(2)}, ${v.toFixed(2)}`); } for (const [x, z] of [[1700, -900], [-1350, 100]]) { const u = ((x - q.x) * up[0] + (z - q.z) * up[1]) / h, v = ((x - q.x) * right[0] + (z - q.z) * right[1]) / (h * a); if (Math.abs(u) > 1 || Math.abs(v) > 1) l.push(`${a.toFixed(2)}, ${k}: a stripe is out at ${u.toFixed(2)}, ${v.toFixed(2)}`); } if (q.y > 9500) l.push(`${a}: ${q.y.toFixed(0)} m`); } t.ok(!l.length, `stars and stripes are in the picture on every screen${some(l)}`);
}

// ---------------------------------------------------------------- the fifth
{
  const others = QUESTS.filter((q) => q.secret && q.id !== 'flag' && q.id !== 'five'); t.ok(others.length >= OTHERS, `${others.length} other secrets, ${OTHERS} are asked for`);
  clean(); all(); for (const q of others) delete store.data.quests[q.id]; await box(4); const bare = !F.five && label() === '';
  for (const q of others.slice(0, OTHERS - 1)) store.data.quests[q.id] = 1; const nine = F.five; store.data.quests[others[OTHERS - 1].id] = 1; s.run(0.5); t.ok(bare && !nine && F.five && G.quests.has('five') && n['flag:year'] > 2025 && F.plate[0] === `${n['flag:year']}.`, `after ${OTHERS} it burns: ${F.plate.join(' ')}`);
  delete store.data.quests[others[0].id]; t.ok(F.five, 'and stays');
  await middle(4); s.run(0.3); const l = label(); s.tap('KeyE'); for (let i = 0; i < 1500 && F.ride && F.ride.t < 20; i++) s.frame(); const red = [...(F.lights?.tex ?? [])].filter((v, i) => i % 4 === 2 && v > 128).length; G.leaveAct(); t.ok(l === 'Stand in the middle' && red > 5 * 2200, `the ride begins there too, and the flag has five stars (${red} red points)`);
}
{ // The save: another session goes on where this one ended.
  clean(); n['flag:2'] = 1; n['flag:3'] = 2; const b = await boot({ radius: 200, time: NIGHT, save: JSON.parse(JSON.stringify({ counts: n })) }), E = flags.at(-1); await b.put(STARS[1].x + REACH[0], STARS[1].z + REACH[1], 0, 40); b.run(0.5);
  t.ok(E !== F && E.count === 2 && E.lit(1) === 1 && E.next(1) === 0 && E.glows[1].level.value === 1 && E.glows[1].way.value.z === 1, 'two stars still burn in the next session, and the light runs on');
}
t.done();
