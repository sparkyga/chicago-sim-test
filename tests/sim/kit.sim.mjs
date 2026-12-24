// The small parts that shows, quests and games share: cues and seats, speech, real days, what the player can see, claims on places, the paper, "come back tonight".
import { boot, dice, pause, suite, THREE } from './boot.mjs';
import { readFileSync } from 'node:fs';
import { day, since, stamp } from '../../src/core/days';
import { murmur, reading, talk, tones } from '../../src/core/murmur';
import { Claims, PLACE } from '../../src/game/claims';
import { dark, later } from '../../src/game/news';
import { seen } from '../../src/game/seen';
import { QUESTS } from '../../src/game/quests';
import { lantern } from './lantern';
import { Cues, lean, show } from '../../src/landmarks/shows/cues';
import { inRing } from '../../src/world/collision';
import { HOME } from '../../src/landmarks/wrigley/plan';

const t = suite('kit'), s = await boot({ radius: 200 }), { game: G, world: W, player: P, store, said, stage, settings } = s, cam = stage.camera, prompt = () => G.prompts.current?.label ?? '';
const quietly = (f) => { const e = console.error, l = []; console.error = (...a) => l.push(a); try { f(); } finally { console.error = e; } return l.length; };

// ---------------------------------------------------------------- cues
{
  const plan = [[2.5, 'c'], [0, 'a'], [0, 'b'], [2.5, 'd'], [9.99, 'e'], [1, '-']];
  const play = (hz, f) => { const got = [], q = new Cues(plan.map(([at, n]) => [at, () => got.push([n, q.t])])); f?.(q, got); for (let i = 0; i < hz * 10.5; i++) q.run(1 / hz); return got; };
  for (const hz of [30, 144]) { const g = play(hz), late = Math.max(...g.map(([n, at]) => at - plan.find((p) => p[1] === n)[0])); t.ok(g.map((q) => q[0]).join('') === 'ab-cde' && late < 1 / hz + 1e-6, `${hz} pictures a second: every cue once, in order, at most ${(late * 1000).toFixed(1)} ms late`); }
  let q = new Cues(plan.map(([, n], i) => [plan[i][0], () => got.push(n + (q.skipping ? '!' : ''))])), got = [];
  q.run(3.5); t.ok(got.join('') === 'ab-cd', 'a slow frame of 3.5 s leaves nothing out');
  got = []; q.rewind(); q.skip(2.5); const a = got.join(''); q.run(0); const b = got.join(''); q.skip(1); t.ok(a === 'a!b!-!' && b === 'a!b!-!cd' && q.t === 2.5, `skip runs what lies before, not what lies at it, and never back (${b})`);
  q.rewind(); got = []; q.run(0.1); t.ok(got.join('') === 'ab' && q.t === 0.1, 'rewind begins again');
  got = []; q = new Cues([[1, () => { throw new Error('test'); }], [1, () => got.push('x')], [2, () => got.push('y')]]); const bad = quietly(() => { for (let i = 0; i < 30; i++) q.run(0.1); }); t.ok(got.join('') === 'xy' && bad === 1, 'one that breaks does so once, and the others go on');
}

// ---------------------------------------------------------------- shows
await s.go(1290, -2380); s.run(0.3);
const spot = [P.x, P.z], seat = () => ({ x: spot[0], y: W.surface(...spot).y, z: spot[1], yaw: 0.4, title: 'Bench' });
{
  let log, ends;
  const begin = (o = {}) => { log = []; ends = []; return show(G, { ...seat(), length: 6, cues: [[1, () => log.push(1)], [3, () => log.push(3)], [5, () => log.push(5)]], done: (full) => ends.push(full), ...o }); };
  const calm = () => !G.act && Math.abs(P.eyeY - P.y - 1.66) < 0.02 && Math.abs(stage.zoom) < 0.05;
  for (const hz of [30, 144]) { await s.go(...spot); const a = begin(); t.ok(a.music === 'none' && a.keys.some((k) => k.code === 'KeyE'), 'the soundtrack is silent, and there is a way out'); s.run(5.9, null, 1 / hz); const on = !!G.act; s.run(1, null, 1 / hz); t.ok(on && log.join() === '1,3,5' && ends.join() === 'true' && calm(), `seen to the end at ${hz} pictures a second: ${log}, then done(${ends}) and on one's feet again`); }
  begin(); s.run(3.2); s.tap('KeyE'); s.run(4); t.ok(log.join() === '1,3' && ends.join() === 'false' && calm(), 'E in the middle: no more cues, done(false) once');
  begin(); s.run(3.2); await s.go(spot[0] + 40, spot[1] + 30); s.run(4); t.ok(log.join() === '1,3' && ends.join() === 'false' && calm() && Math.hypot(P.x - spot[0], P.z - spot[1]) > 20, 'a teleport in the middle: done(false) once, and the player is where they wanted to be');
  await s.go(...spot); begin(); s.run(2); s.input.active = false; s.run(20); const still = log.join(); s.input.active = true; s.run(1.5); t.ok(still === '1' && log.join() === '1,3' && !!G.act && !ends.length, 'with a menu open it waits'); s.tap('KeyE');
  begin({ stay: true }); s.run(9); const sat = !!G.act && !ends.length; s.tap('KeyE'); t.ok(sat && ends.join() === 'true', '`stay`: seated until one gets up, and it still counts as seen');
  begin({ update: (_, at) => at > 2 }); s.run(3); t.ok(ends.join() === 'false' && calm() && log.join() === '1', 'its own `update` can end it early');
  { const a = begin(); s.run(0.5); a.cues.skip(4.5); s.run(1.6); t.ok(log.join() === '1,3,5' && ends.join() === 'true', 'skipping in it brings the end nearer'); }
  begin({ cues: [[1, () => G.goTo(spot[0] + 60, spot[1])]], length: 1 }); s.run(1.1); for (let i = 0; i < 400 && !G.settled; i++) { s.frame(); await pause(); } s.run(0.5); t.ok(ends.join() === 'false' && Math.abs(P.x - spot[0] - 60) < 25 && Math.abs(P.x - spot[0]) > 20, 'a cue may send the player somewhere else');
  await s.go(...spot); begin({ done: (full) => { ends.push(full); if (ends.length < 2) begin2(); } }); const begin2 = () => show(G, { ...seat(), length: 2, done: (f) => ends.push(f) }); s.run(6.5); const next = G.act?.title; s.run(3); t.ok(next === 'Bench' && ends.join() === 'true,true' && calm(), 'one show can begin when another ends');
  await s.go(...spot); await s.put(spot[0] + 1.2, spot[1] + 0.5, 0); { const at = [P.x, P.z]; begin(); s.run(2); const moved = Math.hypot(P.x - at[0], P.z - at[1]); G.act = { update() {} }; s.run(0.1); const l = `${ends}`; G.act = null; s.run(0.2); t.ok(l === 'false' && moved > 1 && Math.hypot(P.x - at[0], P.z - at[1]) < 0.05 && calm() && log.join() === '1', 'another act ends it, and the player stands where they stood before'); }
  await s.go(...spot); store.data.xp = 777; begin({ done: (full) => { ends.push(full); store.data.xp += 50; store.touch(); } }); s.run(2); G.restart(); t.ok(ends.join() === 'false' && store.data.xp === 0 && !G.act, 'starting over from the menu ends it too, and leaves nothing in the new save');
  Object.assign(store.data, { tutorial: true });
}

// ---------------------------------------------------------------- lens
{
  const eye = () => new THREE.Vector3().copy(cam.position), usual = settings.fov;
  /** How much of the picture's width and height the thing fills, seen by the camera now. */
  const fill = (to, w, h) => { cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const side = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), up = new THREE.Vector3(0, 1, 0), c = new THREE.Vector3(...to); let x = 0, y = 0; for (const a of [-1, 1]) for (const b of [-1, 1]) { const q = c.clone().addScaledVector(side, (a * w) / 2).addScaledVector(up, (b * h) / 2).project(cam); x = Math.max(x, Math.abs(q.x)); y = Math.max(y, Math.abs(q.y)); } return [x, y]; };
  for (const [name, aspect] of [['desktop', 16 / 9], ['phone upright', 390 / 844], ['phone sideways', 844 / 390]]) for (const place of [true, false]) {
    await s.go(...spot); cam.aspect = aspect; store.data.camera.foot = 'first';
    const y = seat().y, to = [spot[0] - Math.sin(0.4) * 14, y + 1.19, spot[1] - Math.cos(0.4) * 14];
    let k = 0;
    show(G, { ...seat(), length: 1e9, view: (_, c) => { if (place) G.rig.first(P.x, P.eyeY, P.z, P.yaw, P.pitch); lean(G, c, to, 4, 3, k); return place; } });
    s.run(1); const before = cam.fov; k = 1; s.run(3); const [x, v] = fill(to, 4, 3), near = cam.fov; P.yaw += 1.6; s.run(2); const away = cam.fov; P.yaw -= 1.6; s.run(2); const again = cam.fov; s.tap('KeyE'); s.run(0.8);
    t.ok(Math.abs(before - usual) < 0.1 && near < usual - 15 && Math.max(x, v) > 0.83 && Math.max(x, v) < 0.93 && Math.abs(away - usual) < 0.5 && Math.abs(again - near) < 0.3 && Math.abs(cam.fov - usual) < 0.1, `${name}, ${place ? 'own' : 'usual'} camera: ${usual} to ${near.toFixed(0)} degrees, the picture fills ${(Math.max(x, v) * 100).toFixed(0)} percent, lets go when one looks away, back at the end`);
  }
  cam.aspect = 16 / 9; await s.go(...spot); store.data.camera.foot = 'third';
  show(G, { ...seat(), length: 1e9, view: (_, c) => { lean(G, c, [spot[0], 6, spot[1] - 14], 4, 3, 1); return false; } }); s.run(2); t.ok(Math.abs(cam.fov - usual) < 0.1 && G.avatar.root.visible, 'behind the player the lens stays as it is, and one sees them sitting'); s.tap('KeyE');
  store.data.camera.foot = 'first'; show(G, { ...seat(), length: 1e9 }); s.run(1); const hid = G.avatar.root.visible && G.avatar.hidden === 'own' && Math.hypot(cam.position.x - P.x, cam.position.y - P.eyeY, cam.position.z - P.z) < 0.01; s.tap('KeyV'); s.run(1); const out = G.avatar.root.visible && eye().distanceTo(new THREE.Vector3(P.x, P.eyeY, P.z)) > 1; t.ok(hid && out, 'V steps out of the sitter and back in');
  s.tap('KeyV'); s.tap('KeyE');
}

// ---------------------------------------------------------------- speech
{
  const n = (w) => tones(w).notes.length, words = { cat: 1, make: 1, table: 2, people: 2, houses: 2, walked: 1, wanted: 2, Chicago: 3, theatre: 2, the: 1, whole: 1, every: 3, goat: 1, 1929: 4 }, wrong = Object.entries(words).filter(([w, k]) => n(w) !== k).map(([w, k]) => `${w} ${n(w)} for ${k}`);
  t.ok(!wrong.length, `one tone for every syllable ${wrong}`);
  const q = tones('Did you see the goat?').notes, a = tones('That was the goat.').notes, two = tones('Is it on? It is.').notes;
  t.ok(q.at(-1).to > q.at(-1).from * 1.3 && a.at(-1).to < a.at(-1).from * 0.8 && two[2].to > two[2].from * 1.3 && two[4].to < two[4].from * 0.8, 'up at a question mark, down at a full stop, also in the middle');
  t.ok(tones('Down by the river, after dark.').seconds > tones('Down by the river after dark').seconds && JSON.stringify(tones('Same as ever.')) === JSON.stringify(tones('Same as ever.')), 'a comma is a breath, and the same line sounds the same');
  const line = 'The clouds on the ceiling move. Nobody has ever been rained on.', m = murmur(line, { hz: 120 }), odd = ['', '...', '?!', '– –', '12'].map((x) => murmur(x, { hz: 100 }));
  t.ok(m > 2 && m < reading(line) && murmur(line, { hz: 120, quick: 1.5 }) < m * 0.72 && odd.every((x) => Number.isFinite(x) && x >= 0), `${m.toFixed(1)} s for ${line.length} letters, shorter than the ${reading(line).toFixed(1)} s it stays on the screen`);
  said.length = 0; const s1 = talk(G, 'Ana', 'Hello.', { hz: 180 }, [P.x, P.z]), s2 = talk(G, 'Ana', line, { hz: 180, rough: 0.5 });
  t.ok(s1 === 2.4 && Math.abs(s2 - (1.2 + 0.055 * line.length)) < 1e-9 && said.join('|') === `Ana: Hello.|Ana: ${line}`, `the line is shown for ${s1} and ${s2.toFixed(1)} s`);
}

// ---------------------------------------------------------------- real days
{
  const now = Date.now, at = (iso) => { Date.now = () => new Date(iso).getTime(); };
  at('2026-12-31T23:59:30-06:00'); const a = day(); at('2027-01-01T00:00:10-06:00'); const b = day(); at('2027-03-14T12:00:00-05:00'); const c = day(); at('2027-03-15T00:30:00-05:00'); const d = day(), noon = settings.time; settings.time = 'noon'; const e = day(); settings.time = noon;
  t.ok(b === a + 1 && d === c + 1 && c - b === 72 && e === d, 'a new number at midnight in Chicago, through New Year and summer time, whatever the clock of the world says');
  const never = since(store, 'kit:x'); stamp(store, 'kit:x'); const zero = since(store, 'kit:x'); at('2027-03-15T06:30:00-05:00'); const six = since(store, 'kit:x');
  at('2025-01-01T00:00:00-06:00'); const back = since(store, 'kit:x'); at('2025-01-01T05:00:00-06:00'); const on = since(store, 'kit:x');
  Date.now = now;
  t.ok(never === Infinity && zero === 0 && Math.abs(six - 6) < 1e-6 && back === 0 && Math.abs(on - 5) < 1e-6, `hours since: never ${never}, then ${zero}, ${six}; with the clock set back ${back}, and from there it goes on: ${on}`);
}

// ---------------------------------------------------------------- what one can see
{
  await s.put(-1060, -2706, Math.PI / 2); s.run(0.3); store.data.camera.foot = 'first'; s.run(0.2);
  // Two points with a house between them, found on the map.
  const houses = []; for (const c of W.chunks.values()) for (const p of c.solids.prisms) if (p.style >= 0 && p.style < 15 && p.z1 - p.z0 > 6 && p.maxX - p.minX < 14 && p.maxZ - p.minZ < 30 && Math.hypot((p.minX + p.maxX) / 2 - P.x, (p.minZ + p.maxZ) / 2 - P.z) < 160) houses.push(p);
  let behind = 0, over = 0, front = 0, n = 0;
  for (const p of houses) for (const along of [0, 1]) {
    // From the street side to the yard side, or from gap to gap, wherever there is room to stand.
    const mx = (p.minX + p.maxX) / 2, mz = (p.minZ + p.maxZ) / 2, at = (d, h) => { const x = along ? mx : d < 0 ? p.minX + d : p.maxX + d, z = along ? (d < 0 ? p.minZ + d : p.maxZ + d) : mz; return [x, W.surface(x, z).y + h, z]; }, a = at(-4, 1.6), b = at(4, 1), f = at(-0.8, 1);
    if (!inRing(p.rings[0], mx, mz) || [a, at(-3, 1), at(-2, 1), f, b].some((q) => W.collision.blocked(q[0], q[2], q[1] - 0.6, q[1] + 1))) continue;
    n++; cam.position.set(...a); cam.lookAt(...b); cam.updateMatrixWorld();
    if (!seen(G, ...b)) behind++;
    if (seen(G, ...f, 0.3)) front++;
    const top = Math.max(p.z1, p.roof?.top ?? 0); cam.position.set(a[0], top + 30, a[2]); cam.lookAt(...b); if (seen(G, mx, top + 0.8, mz)) over++;
  }
  // On foot, with the camera of the game: open ground at the lake.
  await s.put(2120, 900, 0); s.run(0.5);
  const y = P.y + 1.2, there = seen(G, P.x, y, P.z - 12), side = seen(G, P.x + 14, y, P.z - 3), back = seen(G, P.x, y, P.z + 1.6, 0.2), edge = seen(G, P.x + 9.8, y, P.z - 7, 0.3), just = seen(G, P.x + 9.8, y, P.z - 7, 1.4);
  store.data.camera.foot = 'third'; s.run(1); const back3 = seen(G, P.x, y, P.z + 1.6, 0.2), far3 = seen(G, P.x, y, P.z + 6, 0.2); store.data.camera.foot = 'first'; s.run(0.3);
  t.ok(there && !side && !back && back3 && !far3, `ahead yes, beside the picture no, behind one's back only in third person, when it stands in front of the camera (${[there, side, back, back3, far3]})`);
  t.ok(!edge && just, 'at the edge of the picture a larger ball shows sooner');
  const down = seen(G, P.x, P.y - 1.5, P.z - 6), under = W.hidden(P.x, P.y + 1.6, P.z, P.x, P.y - 1.5, P.z - 6); t.ok(!down && under, 'nothing is seen through the ground');
  // The bridge at Cortland Street from below and from its deck.
  { const [x, z] = PLACE.cortland; await s.put(x, z, 0); s.run(0.3); const deck = P.y; let through = 0, open = 0; for (let i = 0; i < 12; i++) { const a = i * 0.52, X = x + Math.cos(a) * 3, Z = z + Math.sin(a) * 3; if (!W.hidden(x, deck + 1.6, z, X, deck - 2.5, Z)) through++; if (!W.hidden(x, deck + 1.6, z, X, deck + 1, Z)) open++; } t.ok(deck > 3 && !through && open === 12, `on the bridge at Cortland Street the deck hides the river below (${through}), and nothing above it is hidden (${12 - open})`); }
  // Every wall of a neighborhood against slow small steps.
  await s.put(-742, -3240, 0); s.run(0.2);
  const rnd = dice(11), slow = (a, b) => { const m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.05); for (let i = 1; i < m; i++) { const k = i / m, x = a[0] + (b[0] - a[0]) * k, q = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k; if (W.collision.blocked(x, z, q, q + 1e-4)) return true; } return false; };
  let same = 0, hid = 0, all = 0; const odd = [];
  for (let i = 0; i < 700; i++) { const p = () => { const x = P.x + (rnd() - 0.5) * 150, z = P.z + (rnd() - 0.5) * 150; return [x, W.surface(x, z).y + 0.3 + rnd() ** 2 * 22, z]; }, a = p(), b = p(); if (W.collision.blocked(b[0], b[2], b[1], b[1] + 1e-4) || W.collision.blocked(a[0], a[2], a[1], a[1] + 1e-4)) continue; all++; const u = W.collision.between(...a, ...b), v = slow(a, b); if (u) hid++; if (u === v) same++; else odd.push([u, a, b]); }
  t.ok(all > 200 && hid > 60 && hid < all && same >= all - 3, `${all} lines through Wrigleyville, ${hid} of them blocked: ${all - same} differ from steps of 5 cm`);
  // Time, where there is most to look at.
  // The quickest of several batches, because another program may be busy meanwhile.
  const quick = (l, f) => { let best = 1e9; for (let i = 0; i + 40 <= l.length; i += 40) { const t0 = performance.now(); for (let k = i; k < i + 40; k++) f(l[k]); best = Math.min(best, (performance.now() - t0) / 40); } return best; };
  let ms = 0, worst = 0; const T = []; for (let k = 0; k < 12; k++) { P.yaw = k * 0.52; s.run(0.05); for (let i = 0; i < 300; i++) T.push([P.x + (rnd() - 0.5) * 160, P.y + rnd() * 4, P.z + (rnd() - 0.5) * 160]); ms = quick(T, (q) => seen(G, ...q)); worst = Math.max(worst, k > 2 ? ms : 0); T.length = 0; }
  { const long = []; for (let i = 0; i < 400; i++) { const a = rnd() * 6.283; long.push([P.x + Math.cos(a) * 110, P.y + 2, P.z + Math.sin(a) * 110]); } const l = quick(long, (q) => W.hidden(P.x, P.y + 60, P.z, ...q)); t.ok(worst < 0.05 && l < 0.05, `takes ${(worst * 1000).toFixed(1)} µs a time, ${(l * 1000).toFixed(1)} µs over 125 m with nothing in between`); }
}

// ---------------------------------------------------------------- claims
{
  const C = G.claims, claim = (o = {}) => { const ok = C.take('newport', 'show'); show(G, { ...seat(), length: 3, ...o }); return ok; };
  const HERE = [-1050, -2706]; await s.go(...HERE); spot[0] = P.x; spot[1] = P.z; s.run(0.2);
  t.ok(C.take('newport', 'a') && C.take('newport', 'a') && !C.take('newport', 'b') && C.by('newport') === 'a' && C.free('newport', 'a') && !C.free('newport', 'b') && C.free('farm', 'b'), 'one has it, the other does not');
  C.give('newport', 'b'); const kept = C.by('newport'); s.run(5); const stays = C.by('newport'); C.give('newport', 'a'); t.ok(kept === 'a' && stays === 'a' && C.by('newport') === null, 'without an act it stays until it is given back, and only by whoever has it');
  const ends = {};
  ends.first = claim() && C.by('newport') === 'show'; s.run(3.5); ends.over = !G.act && C.by('newport') === null;
  claim(); s.run(1); s.tap('KeyE'); s.frame(); ends.key = C.by('newport') === null;
  claim(); s.run(1); G.goTo(...HERE); s.frame(); ends.teleport = C.by('newport') === null; await s.go(...HERE);
  claim(); s.run(1); G.act = { update() {} }; s.frame(); ends.another = C.by('newport') === null; G.act = null;
  C.take('newport', 'ride'); G.act = { easy: true, update() {} }; s.run(0.2); const had = C.by('newport'); s.garage.summon('bike'); s.run(0.3); ends.vehicle = had === 'ride' && C.by('newport') === null && !G.act; s.garage.retire(true);
  claim({ update: () => true }); s.run(0.1); ends.itself = C.by('newport') === null;
  C.take('newport', 'walk'); await s.go(HERE[0] + 290, HERE[1]); s.frame(); const still = C.by('newport'); await s.go(HERE[0] + 380, HERE[1]); s.frame(); ends.away = still === 'walk' && C.by('newport') === null; await s.go(...HERE);
  C.take('somewhere', 'q'); s.run(0.1); const own = C.by('somewhere'); await s.go(HERE[0] - 340, HERE[1] + 40); s.frame(); ends.unnamed = own === 'q' && C.by('somewhere') === null; await s.go(...HERE);
  { let again = false; C.take('newport', 'two'); show(G, { ...seat(), length: 1, done: () => { if (!again) { again = C.take('newport', 'two'); show(G, { ...seat(), length: 1 }); } } }); s.run(1.5); const mid = C.by('newport'); s.run(1); ends.chain = again && mid === 'two' && C.by('newport') === null; }
  // A show that starts while one sits on a bench, and at once another of the same; and one that asks again in the very frame in which all ends.
  { const sits = { easy: true, update() {} }; G.act = sits; s.run(0.1); C.take('newport', 'flock'); show(G, { ...seat(), length: 1 }); s.run(0.5); const one = C.by('newport'); C.take('newport', 'flock'); show(G, { ...seat(), length: 1 }); s.run(0.5); const two = C.by('newport'); s.run(1); ends.handed = one === 'flock' && two === 'flock' && !G.act && C.by('newport') === null;
    G.act = sits; s.run(0.1); C.take('newport', 'flock'); s.run(0.2); const held = C.by('newport'); C.take('newport', 'flock'); G.act = null; s.frame(); ends.last = held === 'flock' && C.by('newport') === null; }
  t.ok(Object.values(ends).every(Boolean), `given back in every way an act can end ${JSON.stringify(ends)}`);
  // V1: the batter's box and the film.
  await s.put(HOME.x + 1, HOME.z, 0); for (let i = 0; i < 300 && !G.sites.live.has('wrigley:field'); i++) { s.frame(); await pause(); } s.run(0.5);
  const bat = {}; C.take('wrigley', 'opera'); s.run(0.2); bat.hidden = prompt() !== 'Step up to the plate'; C.give('wrigley', 'opera'); s.run(0.2); bat.offered = prompt() === 'Step up to the plate'; s.tap('KeyE'); s.run(1); bat.mine = C.by('wrigley') === 'batting' && !C.take('wrigley', 'opera'); s.tap('KeyE'); s.run(0.2); bat.back = !G.act && C.by('wrigley') === null;
  s.run(0.3); s.tap('KeyE'); s.run(1); const on = C.by('wrigley'); G.goTo(HOME.x, HOME.z); s.frame(); bat.teleport = on === 'batting' && C.by('wrigley') === null; await s.go(HOME.x, HOME.z);
  t.ok(Object.values(bat).every(Boolean), `batting practice takes the ballpark, and makes way for others ${JSON.stringify(bat)}`);
  // The lawn chair of "Dibs", from where the wind left it.
  delete store.data.quests.dibs; await s.go(-979.6, -2701.5); await s.put(-979.6, -2700.6, 0); s.run(0.5); const chair = {}; C.take('newport', 'july'); s.run(0.2); chair.hidden = prompt() !== 'Pick up the lawn chair'; C.give('newport', 'july'); s.run(0.2); chair.offered = prompt() === 'Pick up the lawn chair';
  s.tap('KeyE'); s.run(0.5); chair.held = C.by('newport') === 'dibs' && !!G.avatar.carrying; s.hold(['KeyS'], 1); s.tap('KeyE'); s.run(0.3); chair.down = C.by('newport') === null && !G.avatar.carrying;
  t.ok(Object.values(chair).every(Boolean), `so does whoever carries the lawn chair ${JSON.stringify(chair)}`);
}

// ---------------------------------------------------------------- who may call
{
  await s.go(2067, 655); const D = store.data, fresh = () => { D.counts = {}; D.quests = {}; D.tutorial = true; return (G.claims = new Claims(G)); };
  G.each.splice(G.each.length - 1, 0); // (each new session below adds its own clock)
  // At night, when the first of them can call at all. Both are in the game by now; at the end they are taken out for a moment.
  const noon = s.conditions.time; s.conditions.time = new Date('2026-06-21T23:40:00-05:00'); s.run(0.5);
  const ask = () => ['fourteen', 'bottle'].map((q) => (G.claims.calls('beach', q) ? 1 : 0)).join('');
  fresh(); D.tutorial = false; s.run(100, null, 0.1); const learning = ask(); D.tutorial = true; s.run(80, null, 0.1); const soon = ask(); s.run(11, null, 0.1); const first = ask(); s.run(300, null, 0.1); const later1 = ask();
  t.ok(learning === '00' && soon === '00' && first === '10' && later1 === '10', `a new game: quiet in the tutorial (${learning}) and for 90 s after it (${soon}), then the first one only (${first}, ${later1})`);
  G.quests.step('fourteen'); t.ok(ask() === '11', 'once the first is answered, the next');
  fresh(); s.run(91, null, 0.1); ask(); const old = JSON.stringify(D.counts); G.claims = new Claims(G); const start = ask(); s.run(91, null, 0.1); t.ok(start === '00' && ask() === '11', `or in the next session (${old})`);
  fresh(); await s.go(2067, 200); s.run(95, null, 0.1); ask(); G.claims = new Claims(G); s.run(91, null, 0.1); t.ok(ask() === '10', 'a turn far from the beach was none'); await s.go(2067, 655);
  fresh(); D.quests = { homerun: 1, dibs: 1 }; D.xp = 5000; s.run(91, null, 0.1); t.ok(ask() === '10' && G.claims.calls('elsewhere', 'x') && !G.claims.calls('beach', 'third'), 'an old save: the same order; other places have no queue, and whoever is not in it waits at its end');
  G.claims.answer('fourteen'); G.claims.answer('bottle'); t.ok(ask() === '11' && G.claims.calls('beach', 'third'), 'answered without a quest');
  s.conditions.time = noon; fresh(); s.run(91, null, 0.1); t.ok(G.claims.calls('beach', 'bottle'), 'by day nobody blinks on the 14th floor, and the next one need not wait for that');
  const both = QUESTS.filter((q) => ['fourteen', 'bottle'].includes(q.id)); for (const q of both) QUESTS.splice(QUESTS.indexOf(q), 1);
  fresh(); s.run(91, null, 0.1); G.claims.passes('fourteen', false); t.ok(both.length === 2 && G.claims.calls('beach', 'bottle'), 'one that is not in the game keeps nobody waiting'); QUESTS.push(...both);
}

// ---------------------------------------------------------------- the paper, and "come back tonight"
{
  const had = G.news.list.length; // games of the city write there too
  G.news.add({ id: 'dibs', ad: 'Lost: one lawn chair, Newport Avenue.', head: 'CHAIR FOUND' }, { id: 'homer', ad: 'Batters wanted.', head: (d) => `BALL FLIES ${d.best.homer} FEET`, when: (d) => d.xp > 10 }); G.news.add({ id: 'dibs', ad: 'Still lost.', head: 'CHAIR FOUND' });
  store.data.best.homer = 431; const own = G.news.list.filter((n) => n.id === 'dibs' || n.id === 'homer'), [a, b] = own; t.ok(own.length === 2 && a.ad === 'Still lost.' && b.head(store.data) === 'BALL FLIES 431 FEET' && b.when(store.data), 'small ads and headlines, a new one with the same id replaces the old');
  const asked = []; { const open = G.question.open.bind(G.question); G.question.open = (who, line, options, leave, k) => { asked.push([who, line, ...options, leave]); open(who, line, options, leave, k); }; }
  const answer = async (need, key, walk) => { let r; const n = asked.length; const p = later(G, 'Walt', 'It opens when it is dark.', need).then((v) => { r = v; }); s.frame(); if (key) s.tap(key); if (walk) { P.x += 5; s.frame(); } for (let i = 0; i < 20 && r === undefined; i++) { s.frame(); await pause(); } await p; return [r, asked.length - n]; };
  settings.time = 'live'; settings.weather = 'live'; stage.conditions.time = new Date('2026-06-21T15:40:00-05:00'); const l = G.each.length; said.length = 0;
  let r = await answer({ night: true }, 'Backspace'); t.ok(r[0] === false && settings.time === 'live' && asked.at(-1).slice(2).join(' / ') === 'Make it night / I will come back', `asks "${asked.at(-1)[1]}": ${asked.at(-1).slice(2).join(' / ')}`);
  r = await answer({ night: true }, null, true); t.ok(r[0] === false && settings.time === 'live', 'whoever walks away has not said yes');
  r = await answer({ night: true }, 'Digit1'); const note = said.at(-1); G.daylight(); t.ok(r[0] === true && /N goes back to Chicago time/.test(note) && settings.time === 'live' && said.at(-1) === 'Back to Chicago time' && G.each.length === l, `the first makes it night ("${note}"), and N undoes it`);
  r = await answer({ snow: true }, 'Digit1'); const snow = settings.weather; G.daylight(); t.ok(r[0] === true && snow === 'snow' && settings.weather === 'live' && settings.time === 'live', `snow comes and goes the same way ("${said.at(-2)}" "${said.at(-1)}")`);
  Object.assign(stage.conditions, { cloud: 0.9 }); r = await answer({ night: true, clear: true }, 'Digit1'); const sky = [settings.time, settings.weather, asked.at(-1)[2]].join(); G.daylight(); const undone = [settings.time, settings.weather].join(); r = await answer({ night: true, say: 'Make it evening' }, 'Backspace'); Object.assign(stage.conditions, { cloud: 0.18 }); const asks = asked.length; stage.conditions.time = new Date('2026-06-21T23:40:00-05:00'); const fine = await answer({ night: true, clear: true }); stage.conditions.time = new Date('2026-06-21T15:40:00-05:00');
  t.ok(sky === 'night,clear,Make it a clear night' && undone === 'live,live' && asked.at(-1)[2] === 'Make it evening' && fine[0] === true && asked.length === asks, `a clear sky too, and words of one's own: ${asked.at(-1)[2]}`);
  settings.weather = 'rain'; r = await answer({ snow: true, night: true }, 'Digit1'); const both = [settings.time, settings.weather]; G.daylight(); t.ok(r[0] && both.join() === 'night,snow' && settings.time === 'live' && settings.weather === 'rain', `both at once: ${asked.at(-1)[2]}`); settings.weather = 'live';
  G.daylight(); t.ok(settings.time === 'noon', 'and N still switches to daylight'); G.daylight();
  stage.conditions.time = new Date('2026-06-21T22:30:00-05:00'); r = await answer({ night: true }); t.ok(r[0] === true && r[1] === 0 && dark(G), 'at night nobody asks');
}

// ---------------------------------------------------------------- the example of docs/building.md, played
{
  lantern(G); stage.conditions.time = new Date('2026-06-21T15:40:00-05:00'); settings.time = 'live'; said.length = 0;
  await s.go(1290, -2380); await s.put(1290, -2380, 0.4); s.run(0.5); const l = prompt(); s.tap('KeyE'); s.tap('Digit1'); for (let i = 0; i < 20 && !G.act; i++) { s.frame(); await pause(); }
  const on = G.act?.title, held = G.claims.by('sheet'), usual = cam.fov; s.run(8); const near = cam.fov; s.run(9);
  t.ok(l === 'Sit down' && on === 'Light on a sheet' && held === 'vera' && near < usual - 20 && !G.act && G.claims.by('sheet') === null && G.quests.has('lantern') && said.filter((x) => x.startsWith('Vera')).length === 2, `the example plays: ${said.join(' | ')}`);
  settings.time = 'live';
  const read = (f) => readFileSync(`${process.env.SIM_ROOT}/${f}`, 'utf8'), code = read('tests/sim/lantern.ts').replaceAll("'../../src/landmarks/shows/", "'./shows/").replaceAll("'../../src/", "'../").trim(); t.ok(read('docs/building.md').includes(code), 'and it is the one that is printed there');
}

// ---------------------------------------------------------------- cost of all this in a frame
{ const C = G.claims, t0 = performance.now(); for (let i = 0; i < 20000; i++) C.update(0); const a = (performance.now() - t0) / 20000; t.ok(a < 0.005, `claims take ${(a * 1000).toFixed(2)} µs a frame`); }

// ---------------------------------------------------------------- a secret keeps its name
{ store.data.best = {}; const names = QUESTS.filter((q) => q.secret && !G.quests.has(q.id)).map((q) => q.name), told = names.filter((n) => G.games.list.some((q) => q.name === n) || G.finder.search(n).some((h) => h.label.startsWith(n)));
  t.ok(names.length > 5 && !told.length, `neither the list of games nor the search names one of ${names.length} secrets${told.length ? `, except ${told.join(', ')}` : ''}`); }
t.done();
