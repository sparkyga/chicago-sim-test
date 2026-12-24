// Winter: fishing through the ice with everything that can happen on it, the four-minute derby from board to card, Casimir's list, and a save from before all this.
import { boot, dice, pause, suite } from './boot.mjs';
import { jigger } from './anglers.mjs';
import { iceAt } from '../../src/landmarks/ice';
import { BOARDS } from '../../src/landmarks/fishing/derby';
import { DARES, finished, news } from '../../src/landmarks/fishing/dares';
import * as K from '../../src/landmarks/fishing/kinds';
import { tidy } from '../../src/landmarks/fishing/log';

const WINTER = '2026-12-23T18:00:00-06:00', SUMMER = '2026-07-04T12:00:00-05:00';
const t = suite('fishing-winter'), s = await boot({ radius: 260, time: WINTER, save: { hoods: ['The lakefront', 'Lake Michigan', 'Lincoln Park'], fish: { casts: 321, landed: 77, lost: 9, days: 5, day: '2026-01-02', kinds: { perch: { n: 30, len: 12.4, lb: 0.9, at: 1.75e12 }, golden: { n: 1, len: 24.5, lb: 8, at: 1.76e12 } }, junk: { boot: 2 }, got: { five: 1.7e12, snow: 1.7e12, golden: 1.76e12 }, rod: 'gold', view: 'third' } } });
const { game: g, player: P, world: W, input } = s, F = g.fishing, A = () => F.angler, L = () => s.store.data.fish, rnd = dice(3), label = () => g.prompts.current?.label ?? '';
const day = (d) => { s.conditions.time = new Date(d); s.run(1.2); };
const until = (f, m = 30) => { let i = 0; for (; i < m * 60 && !f(); i++) s.frame(); return i / 60; }, release = () => { for (const k of ['Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE']) input.set(k, false); };
const kids = () => [...s.stage.scene.children, ...g.avatar.root.children], fish = (id, big = 1) => { const q = K.kind(id); return { kind: q, junk: null, len: q.len[1] * big, lb: q.lb * big ** 3 }; };
F.shoal.who = () => null;

// ------------------------------------------------------------------ an old save --
{
  const l = L();
  t.ok(l.casts === 321 && l.landed === 77 && l.kinds.golden?.len === 24.5 && l.rod === 'gold' && l.tackle === 'bobber' && Array.isArray(l.holes) && !Object.keys(l.dares).length && !l.struck.length, 'a save from before keeps its log, its rod and the golden fish, and gets what is new');
  const x = tidy({ casts: 3, landed: 1, lost: 0, days: 1, day: '', kinds: {}, junk: {}, got: {}, rod: 'spin', tackle: 7, holes: [[1, 2], 'x', [1, 2, NaN], [1296, -1070, 0.2], [1, 2, 3], [4, 5, 6], [7, 8, 9]], dares: { cane: -1, eye: 5, nope: 9 }, struck: ['cane', 'eye', 'eye', 'nope'], view: 'first' });
  t.ok(x.rod === 'cane' && x.tackle === 'bobber' && x.holes.length === 3 && Object.keys(x.dares).join() === 'eye' && x.struck.join() === 'eye' && x.view === 'first', 'and a damaged one is put right');
}

// --------------------------------------------------------------- down onto the ice --
await s.put(1306, -1070, 0); s.run(1);
t.ok(F.ice.holes.length === 3 && F.ice.holes.every((h) => iceAt(h.x, h.z) === h.y && h.deep > 4), `three open holes in the ice (${F.ice.holes.map((h) => `${h.x}, ${h.z}`).join('; ')})`);
{ // on foot from the wall
  await s.put(1277.6, -1060.9, -1.19); s.run(0.6); let low = 9; input.set('KeyW', true); for (let i = 0; i < 300 && P.y > 0.3; i++) { s.frame(); low = Math.min(low, P.y); } s.run(0.3); release();
  t.ok(P.y > 0.15 && P.y < 0.3 && !P.swimming && low > 0.15, `the wooden steps lead down onto it (${P.x.toFixed(1)}, ${P.z.toFixed(1)}, ${P.y.toFixed(2)} m)`);
  input.set('KeyS', true); s.run(4); release(); t.ok(P.y > 1.9, 'and up again');
}
{ // sitting down from all sides, never through the water
  const bad = [];
  for (const h of F.ice.holes) for (let i = 0; i < 8; i++) {
    const a = i * 0.785; await s.put(h.x + Math.cos(a) * 0.95, h.z + Math.sin(a) * 0.95, a, h.y); s.run(1); if (label() !== 'Sit down and fish') { const near = Math.hypot(h.x + Math.sin(h.yaw) * 0.5 - P.x, h.z + Math.cos(h.yaw) * 0.5 - P.z); if (near < 1.65) bad.push(`${label() || 'nothing'} ${near.toFixed(1)} m away`); continue; }
    s.tap('KeyE'); let close = 9; for (let k = 0; k < 330; k++) { s.frame(); close = Math.min(close, Math.hypot(P.x - h.x, P.z - h.z)); if (Math.abs(P.y - h.y) > 0.02) { bad.push(`feet at ${P.y.toFixed(2)}`); break; } }
    const seat = Math.hypot(P.x - h.x - Math.sin(h.yaw) * 0.62, P.z - h.z - Math.cos(h.yaw) * 0.62); if (A()?.phase !== 'jig' || seat > 0.06 || close < 0.4 || F.actor.id !== 'jig') bad.push(`${A()?.phase}, ${seat.toFixed(2)} m from the seat, ${close.toFixed(2)} m from the hole, ${F.actor.id}`);
    s.tap('KeyE'); s.run(0.4); if (A() || g.act || P.swimming || iceAt(P.x, P.z) === null) bad.push('did not get up');
  }
  t.ok(!bad.length, `one sits down on the bucket from all sides, round the hole, and gets up again${bad.length ? `, but ${[...new Set(bad)].slice(0, 5).join('; ')}` : ''}`);
}
const sit = async (i = 0) => { if (!F.ice.holes.length) { await s.put(1306, -1070, 0); s.run(1); } const h = F.ice.holes[i]; await s.put(h.x + Math.sin(h.yaw) * 1.2, h.z + Math.cos(h.yaw) * 1.2, h.yaw, h.y); s.run(2.7); s.tap('KeyE'); until(() => F.down > 0.9, 6); return h; };
{ // somebody of average skill for three minutes, in the game itself
  await sit(1); const xp = s.store.data.xp, n = L().landed, casts = L().casts, bot = jigger(rnd, 'average'); let phases = new Set();
  for (let i = 0; i < 180 * 60; i++) { const a = A(); phases.add(a.phase); let hold = false; if (a.phase === 'jig') [hold] = bot(a.hole, 1 / 60); else if (a.phase === 'fight') hold = a.tension < a.limit * 0.86 && a.fish.move.name !== 'jump'; input.set('Space', hold); s.frame(); if (i % 600 === 0) await pause(); if (!A()) break; }
  release(); t.ok(A() && L().landed - n >= 3 && s.store.data.xp > xp && phases.has('land') && L().casts > casts, `three minutes on the ice: ${L().landed - n} fish, ${s.store.data.xp - xp} XP`);
  t.ok(L().dares.hole > 0 && news(L()).some((q) => q.id === 'hole'), 'which is one for the list: supper through a hole');
  if (A()) s.tap('KeyE'); s.run(0.3);
}

// ----------------------------------------------------------- leaving at every moment --
{
  const bad = [], a = () => A(), bite = (id) => { a().o.rnd = dice(5); const H = a().hole; H.marks = [{ d: 3, m: 1, t: 20, v: 0, what: fish(id) }]; H.y = 3; H.next = 60; until(() => H.bite, 2); s.run(0.1); };
  const wall = async (tackle = 'bobber') => { await s.put(1893.9, 214.5, -2.75); L().rod = 'gold'; L().tackle = tackle; s.run(2.7); s.tap('KeyE'); s.run(1.6); }, cast = () => { input.set('Space', true); s.run(0.8); input.set('Space', false); until(() => ['wait', 'swim'].includes(a()?.phase), 5); }, hook = (id) => { a().o.rnd = dice(5); a().plan = { what: fish(id), at: a().t + 0.3, nibbles: [], window: 1.6, again: false }; until(() => a().biting, 3); s.run(0.15); input.set('Space', true); until(() => a().phase === 'fight', 1); a().fish.slips = 1e9; a().fish.energy = 0; a().o.rnd = () => 0.5; /* no hook is shaken off here */ }, win = () => until(() => { input.set('Space', a()?.tension < a()?.limit * 0.7); return a()?.phase !== 'fight'; }, 40);
  const bring = {
    async 'on the way to the bucket'() { const h = F.ice.holes[0]; await s.put(h.x + Math.sin(h.yaw) * 1.4, h.z + Math.cos(h.yaw) * 1.4, h.yaw, h.y); s.run(2.7); s.tap('KeyE'); s.run(0.25); return a()?.phase === 'jig' && F.down < 0; },
    async 'tapping'() { await sit(0); s.tap('Space'); s.run(0.2); return a().phase === 'jig'; },
    async 'a bite under the ice'() { await sit(0); bite('perch'); return a().biting; },
    async 'a fight under the ice'() { await sit(0); bite('brown'); input.set('Space', true); s.run(0.6); return a().phase === 'fight'; },
    async 'a trout on the knees'() { await sit(0); bite('brown'); input.set('Space', true); s.run(0.1); a().fish.energy = 0; a().fish.slips = 1e9; win(); s.run(0.9); return a().phase === 'land'; },
    async 'the lure on its way'() { await wall('lure'); cast(); s.run(0.4); return a().phase === 'swim'; },
    async 'once around'() { await wall('lure'); cast(); const w = a().swim; w.who = { what: fish('pike'), taste: 'stop', keen: 0.1 }; w.at = 0; w.f = 0.8; w.d = 3.2; input.set('Space', true); until(() => a().phase === 'round', 3); input.set('Space', false); s.run(0.2); return a().phase === 'round'; },
    async 'the open tackle box'() { await wall(); s.tap('KeyC'); s.run(0.2); return F.box.on; },
    async 'sitting on the box'() { await wall(); cast(); a().plan.at = a().t + 60; a().plan.nibbles = []; F.dull = 16; s.run(4); return F.seat > 0; },
    async 'on one knee'() { await wall(); cast(); hook('coho'); win(); s.run(1.2); s.tap('KeyC'); s.run(0.7); return F.release > 0.3; },
    async 'putting it back'() { await wall(); cast(); hook('coho'); win(); s.run(1.2); s.tap('KeyC'); s.run(1.5); return F.freed; },
    async 'a derby'() { await s.put(...BOARDS[1].stand); s.run(1); s.tap('KeyE'); s.run(2.4); cast(); return !!F.derby?.on; },
    async 'the card of a derby'() { await s.put(...BOARDS[1].stand); s.run(1); s.tap('KeyE'); s.run(2.4); cast(); F.derby.left = 0.05; s.run(0.6); return F.derby.over; },
    async 'drilling'() { await s.put(1290, -1069.5, -1.2); s.run(1); s.tap('KeyE'); input.set('Space', true); s.run(1.4); return g.act?.title === 'A hole of your own'; },
  };
  const ways = {
    E: () => { release(); s.tap('KeyE'); s.run(0.2); if (F.angler) { s.tap('KeyE'); s.run(0.3); } },
    teleport: async () => { release(); await s.go(1850, 420); },
    'journal and on': async () => { s.game.onMenu?.(); g.input.active = false; input.set('Space', false); s.run(1); g.input.active = true; s.run(0.4); release(); s.tap('KeyE'); s.run(0.3); if (F.angler || g.act) { s.tap('KeyE'); s.run(0.3); } },
    'a phone call': () => { for (const k of ['Space', 'KeyA', 'KeyD']) input.cancel?.(k); s.run(0.8); release(); s.tap('KeyE'); s.run(0.3); if (F.angler || g.act) { s.tap('KeyE'); s.run(0.3); } },
    'a bike': () => { release(); s.tap('Digit1'); s.run(0.3); if (g.act && s.garage.current) bad.push('a bike fell from the sky'); if (g.act) { s.tap('KeyE'); s.run(0.3); if (g.act) { s.tap('KeyE'); s.run(0.3); } } s.garage.forget(); },
  };
  let done = 0; await s.go(1850, 420); await s.put(1893.9, 214.5, -2.75); s.run(1); await s.put(...BOARDS[1].stand); s.run(1); // what stands there is there from now on
  for (const [name, go] of Object.entries(bring)) for (const [way, leave] of Object.entries(ways)) {
    release(); s.garage.forget(); await s.put(1290, -1066, 0); s.run(0.3); const had = new Set(kids());
    if (!(await go())) { bad.push(`could not bring about: ${name} (${A()?.phase}, ${label()})`); release(); if (A()) s.tap('KeyE'); continue; }
    done++;
    await leave(); release(); s.run(0.4);
    const left = kids().filter((c) => !had.has(c) && !(c.material && F.ice.holes.some((h) => Math.hypot(h.x - c.position.x, h.z - c.position.z) < 0.01))), shown = ['gauge', 'sounder', 'tally', 'box'].filter((k) => !F[k].root.hidden);
    const marks = new Set([...g.sites.live.values()].map((b) => b.root)), junk = left.filter((c) => !marks.has(c));
    if (A() || g.act || shown.length || junk.length || P.swimming || ![P.x, P.y, P.z].every(Number.isFinite) || g.avatar.figure.ghost && !g.first) bad.push(`${name}, ${way}: ${[A() && 'still fishing', g.act?.title, shown.join(' '), junk.length && `${junk.length} things left`, P.swimming && 'in the water'].filter(Boolean).join(', ')}`);
    await pause();
  }
  t.ok(!bad.length && done === Object.keys(bring).length * Object.keys(ways).length, `${done} ways to leave: E, a teleport, the journal, a call and a bike at ${Object.keys(bring).length} moments${bad.length ? `, but ${bad.slice(0, 6).join('; ')}` : ''}`);
}

// ------------------------------------------------------------------ holes of one's own --
{
  L().holes = []; while (F.ice.mine.length) F.ice.fill(F.ice.mine[0]);
  const spots = [[1290, -1069.5], [1303, -1068], [1314, -1079], [1330, -1084]], made = [];
  for (const [x, z] of spots) { await s.put(x, z, -1.2, 0.18); s.run(1); const l = label(); s.tap('KeyE'); input.set('Space', true); until(() => !!A(), 7); input.set('Space', false); made.push(`${l}${A() ? '' : ' failed'}`); until(() => F.down > 0.8, 5); if (A()) s.tap('KeyE'); s.run(0.4); await pause(); }
  const own = F.ice.holes.filter((h) => h.own);
  t.ok(made.every((l) => l === 'Drill a hole') && own.length === 3 && L().holes.length === 3 && Math.hypot(own[0].x - spots[0][0], own[0].z - spots[0][1]) > 5, `four holes drilled, the last three stay open (${made.filter((l) => /failed/.test(l)).length} failed)`);
  const h = own[2]; await s.put(h.x + 1.5, h.z + 1.2, 0, 0.18); s.run(1); const beside = label(); await s.put(1296.5, -1070.5, 0, 0.18); s.run(1);
  t.ok(beside !== 'Drill a hole' && label() !== 'Drill a hole', 'nobody drills right beside another hole');
  { // through the eyes, and then back over the shoulder
    const h0 = F.ice.holes[0], fig = g.avatar.figure; await s.put(h0.x + Math.sin(h0.yaw) * 1.3, h0.z + Math.cos(h0.yaw) * 1.3, h0.yaw); s.run(1); s.tap('KeyE'); until(() => F.down > 1, 6); s.tap('KeyV'); s.run(0.4);
    const seen = [0, 1.2, -1.2, 1.8, 3.1, -2.2].map((k) => { P.yaw = F.aim + k; s.frame(); s.frame(); return fig.ghost; }), all = seen[3]; s.tap('KeyV'); s.run(0.3); const whole = fig.ghost; s.tap('KeyE'); s.run(0.8);
    t.ok(seen[0] && seen[0] === seen[1] && seen[0] === seen[2] && all !== seen[0] && all === seen[4] && all === seen[5] && (seen[0] & ~all) === 0 && !whole, 'through the eyes one sees arms and legs, looking back no empty collar, and from outside a whole person');
  }
  { // hands on the crank, measured from the wrists, all the way down
    const AV = g.avatar, v = AV.root.position.clone(), w = v.clone(), off = { R: 0, L: 0 }; await s.put(...spots[0]); s.run(1.2); s.tap('KeyE'); const bit = AV.root.children.at(-1), drilling = g.act?.title === 'A hole of your own'; input.set('Space', true); let n = 0;
    for (let i = 0; i < 190 && g.act?.title === 'A hole of your own'; i++) { s.frame(); if (i < 45) continue; n++; AV.root.updateMatrixWorld(true); for (const [k, o] of [['R', [0.15, 0.89, 0]], ['L', [0, 1.035, 0]]]) { AV.figure.sockets[`hand${k}`].getWorldPosition(v); w.set(...o).applyMatrix4(bit.matrixWorld); off[k] = Math.max(off[k], v.distanceTo(w)); } }
    release(); s.tap('KeyE'); s.run(0.4); if (A()) s.tap('KeyE'); s.run(0.4);
    t.ok(drilling && n > 60 && off.R < 0.15 && off.L < 0.1, `whoever drills has both hands on the auger: wrists at most ${(off.R * 100).toFixed(0)} cm from the crank and ${(off.L * 100).toFixed(0)} cm from the knob`);
  }
  await s.put(1010, -960, 0); s.run(1.2); const pond = label(), y = iceAt(1010, -960); s.tap('KeyE'); input.set('Space', true); until(() => !!A(), 7); release(); t.ok(y !== null && pond === 'Drill a hole' && A() && F.water === 'pond' && F.hole.deep < 4, 'North Pond takes a hole as well, and has the fish of a pond'); if (A()) s.tap('KeyE');
}
{ // a thaw while one sits there
  const h = await sit(0); s.tap('Space'); day(SUMMER); s.run(0.5);
  const melted = iceAt(1306, -1074) === null, dry = !P.swimming && !W.surface(P.x, P.z).water;
  t.ok(melted && dry && !A() && !g.act && !F.ice.holes.length, `the ice goes while one sits on it: back on shore, dry, and nothing is left of it (${Math.hypot(P.x - h.x, P.z - h.z).toFixed(0)} m away)`);
  await s.put(1306, -1074, 0); s.run(0.8); t.ok(P.swimming && label() !== 'Sit down and fish' && label() !== 'Drill a hole', 'in July one lands in the water there');
  day(WINTER); s.run(1); t.ok(iceAt(1306, -1074) !== null && F.ice.holes.length === 3 && !L().holes.length, 'and in winter the open holes are back; one\'s own have frozen over');
}

// ------------------------------------------------------------------------ the derby --
{
  const seen = [], wrong = [];
  for (const b of BOARDS) { await s.put(...b.stand); s.run(1); const l = label(); seen.push(l); if (l !== 'Fish the derby') wrong.push(`${b.name}: ${l || 'nothing'}`); }
  t.ok(!wrong.length, `five boards invite to a derby${wrong.length ? `, but ${wrong.join('; ')}` : ''}`);
  delete s.store.data.best.fishderby; L().rod = 'gold'; L().tackle = 'bobber';
  await s.put(...BOARDS[1].stand); s.run(1); s.tap('KeyE'); s.run(2.6); const before = [F.derby.left, F.derby.on, g.act.title, g.act.game];
  let react = 0, time = 0, fixed = false; const xp = s.store.data.xp;
  while (F.derby && !F.derby.over && time < 330) { // somebody plays it through
    const a = A(); let hold = false; time += 1 / 60;
    if (a.phase === 'ready') hold = true; else if (a.phase === 'load') hold = a.power < 0.7; else if (a.phase === 'wait') { react = a.biting ? react + 1 / 60 : 0; hold = react > 0.4; } else if (a.phase === 'fight') { hold = a.tension < a.limit * 0.86 && a.fish.move.name !== 'jump'; input.set('KeyA', a.fish.dir > 0); input.set('KeyD', a.fish.dir < 0); if (F.derby.left < 0.6 && !fixed) { fixed = true; a.fish.energy = 1; a.fish.slips = 1e9; } }
    if (!fixed && F.derby.left < 3 && F.derby.left > 2.9 && a.phase !== 'fight') { fixed = true; } // may end without a fish on the line
    input.set('Space', hold); s.frame(); if (Math.floor(time * 60) % 900 === 0) await pause();
  }
  release(); s.run(0.4); const D = F.derby, card = g.hud.root.querySelector?.('.result');
  t.ok(before[0] === 240 && !before[1] && before[2] === 'Derby' && before[3] === 'fishderby' && D?.over && D.inches > 20 && s.store.data.best.fishderby === D.inches && time > 236, `a derby takes four minutes from the first cast: ${D?.inches} inches out of ${D?.all} fish, ${s.store.data.xp - xp} XP`);
  s.run(1); s.tap('Space'); s.run(0.3); t.ok(F.derby && !F.derby.over && F.derby.left === 240 && A().phase === 'ready' && F.derby.inches === 0, 'Space begins another one'); void card;
  // A fish that is on the line when time is up still counts.
  input.set('Space', true); s.run(0.6); input.set('Space', false); until(() => A().phase === 'wait', 5); A().o.rnd = dice(5); A().plan = { what: fish('coho'), at: A().t + 0.3, nibbles: [], window: 2, again: false }; until(() => A().biting, 3); s.run(0.15); input.set('Space', true); until(() => A().phase === 'fight', 1); A().fish.slips = 1e9; F.derby.left = 0.5; s.run(1); const on = !F.derby.over && A().phase === 'fight'; A().fish.energy = 0; until(() => { input.set('Space', A().tension < A().limit * 0.7); return F.derby.over; }, 60); release();
  t.ok(on && F.derby.inches === 20, `a fish that is on when time is up still counts (${F.derby.inches} inches)`);
  s.tap('KeyE'); s.run(0.5); t.ok(!A() && !g.act && !F.derby, 'E goes home');
  // On the ice: chosen at the board, begun at a hole.
  await s.put(...BOARDS[0].stand); s.run(1); s.tap('KeyE'); s.run(0.3); const asked = !!g.asking; g.question.onPick(1); await pause(); s.run(0.2); await sit(2); const name = F.derby?.name, idle = F.derby?.on; s.tap('Space'); s.run(0.2);
  t.ok(asked && name === 'Diversey Harbor' && !idle && F.derby.on, 'from the board in the harbor one may also take it to a hole in the ice'); if (A()) s.tap('KeyE'); s.run(0.3);
}

// ----------------------------------------------------------------- Casimir's list --
{
  const l = L(); l.dares = {}; l.struck = []; for (const d of DARES.slice(0, 9)) l.dares[d.id] = 1; l.struck = DARES.slice(0, 8).map((d) => d.id); s.store.data.counts['fish:hand'] = 9;
  const talk = async () => { await s.put(1280, -1057.2, -2.5); s.run(1.5); s.said.length = 0; s.tap('KeyE'); s.run(6.5); return s.said.join(' | '); }, xp = s.store.data.xp;
  const one = await talk(), paid = s.store.data.xp - xp, n1 = l.struck.length;
  await s.put(1893.9, 214.5, -2.75); s.run(2.7); s.tap('KeyE'); s.run(1.6); const no = F.flask.visible; input.set('Space', true); s.run(0.8); input.set('Space', false); until(() => A().phase === 'wait', 5); A().o.rnd = dice(5); A().plan = { what: fish('perch'), at: A().t + 0.3, nibbles: [], window: 2, again: false }; until(() => A().biting, 3); s.run(0.15); input.set('Space', true); until(() => A().phase === 'fight', 1); A().fish.slips = 1e9; A().fish.energy = 0; until(() => { input.set('Space', A().tension < A().limit * 0.7); return A().phase === 'land'; }, 30); release(); s.run(0.8); s.tap('KeyC'); s.run(3); s.tap('KeyE'); s.run(0.3);
  const ten = !!l.dares.board || !!l.dares.hands, all = await talk();
  t.ok(n1 === 9 && paid >= 40 && ten, `he strikes out what is done, one at a time, ${paid} XP: ${one.slice(0, 70)}`);
  l.dares.board = 1; const last = l.struck.length < 10 ? await talk() : all;
  await s.put(1893.9, 214.5, -2.75); s.run(2.7); s.tap('KeyE'); s.run(3); const flask = F.flask.visible; s.tap('KeyE'); s.run(0.3); await sit(0); const iced = F.flask.visible; s.tap('KeyE'); s.run(0.3);
  t.ok(finished(l) && /thermos/.test(last) && !no && flask && iced, 'and for all ten there is his second thermos, beside the box and beside the bucket');
}

// ------------------------------------------------------------------- and in April --
{
  const APRIL = '2027-04-22T21:10:00-05:00', W2 = [1578.9, -1104, -1.57], has = () => label() === 'Lift the net';
  await s.put(...W2); s.run(1); const winter = has(); day(APRIL); await s.put(...W2); s.run(1.5); const there = has(), xp = s.store.data.xp; s.tap('KeyE'); s.run(0.4);
  const D = g.sites.live.get('smelt').root.userData.dip, asks = []; let lifts = 0;
  for (let i = 0; i < 70 * 60 && lifts < 5; i++) { const lifting = D.up > 0 && D.hang < 0, now = D.schools.some((q) => { const k = (-q.x * q.to) / 1.15; return k > 0.3 && k < 0.6; }), was = L().smelt.n; input.set('Space', now || lifting); s.frame(); if (L().smelt.n > was) lifts++; if (g.asking && !asks.length) { asks.push(g.asking.n); g.question.onPick(null); await pause(); } if (i % 600 === 0) await pause(); }
  release(); const n = L().smelt.n, paid = s.store.data.xp - xp;
  t.ok(!winter && there && lifts === 5 && n > 60 && n === L().smelt.best && paid === 30 && asks.join() === '1' && s.store.data.counts['smelt:first'] === 1, `in April the smelt run at the lake wall: ${n} in five lifts, 30 XP once, and somebody asks about a tradition, once`);
  s.tap('KeyE'); s.run(0.3); const home = !g.act; s.tap('KeyE'); s.run(0.6); input.set('Space', true); s.run(0.4); await s.go(1850, 420); release(); const away = !g.act;
  { // away in the middle of the question
    const C = s.store.data.counts, said = [], line = s.game.hud.line; s.game.hud.line = (who, t) => { said.push(t); };
    delete C['smelt:first']; await s.put(...W2); s.run(1.5); s.tap('KeyE'); s.run(0.4); const Q = g.sites.live.get('smelt').root.userData.dip; Q.schools = [{ x: 0, to: 1, n: 40 }]; Q.next = 60; input.set('Space', true); until(() => g.asking, 4); release(); const asked = !!g.asking; await s.go(1850, 420); s.run(0.5); await pause(); const free = !g.asking && !g.act, silent = !said.length && !C['smelt:first'];
    await s.put(...W2); s.run(1.5); s.tap('KeyE'); s.run(0.4); const Z = g.sites.live.get('smelt').root.userData.dip; Z.schools = [{ x: 0, to: 1, n: 40 }]; Z.next = 60; input.set('Space', true); until(() => g.asking, 4); release(); g.question.onPick(0); await pause(); s.run(1.5); s.game.hud.line = line;
    t.ok(asked && free && silent && C['smelt:first'] === 1 && /Crunchy/.test(said.join()), 'a teleport during the question leaves nothing behind, they ask again the next time, and whoever says yes hears about it'); s.tap('KeyE'); s.run(0.4);
  }
  await s.put(...W2); s.run(1.5); const again = has(); day('2027-04-23T01:10:00-05:00'); s.run(1.2); const late = has(); t.ok(home && away && again && !late && !g.sites.live.get('smelt')?.root, 'E and a teleport end it, and at one in the morning everybody has gone home');
  day(WINTER);
}
// Two games with the same name for their record would overwrite each other's best.
{ const twice = (l) => { const n = l.map((q) => q.id); return n.filter((q, i) => n.indexOf(q) !== i); }, both = [...twice(g.games.list), ...twice(g.sites.list), ...twice(g.locals.list)]; t.ok(!both.length && g.games.list.length > 8, `no two games, places or people share a name (${g.games.list.length} games)${both.length ? `: ${both.join(', ')}` : ''}`); }
t.done();
