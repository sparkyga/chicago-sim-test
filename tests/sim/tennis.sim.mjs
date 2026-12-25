// Tennis and pickleball in the city: somebody at the keys plays every place to the end, and stops at every moment one can stop at. The rules alone are in rackets.sim.mjs.
import { boot, dice, pause, suite, THREE } from './boot.mjs';
import { Keys } from './rackets.mjs';

const t = suite('tennis');
const s = await boot({ radius: 220, save: { best: { tennis: 31 } } }), { game: g, player: P, world: W, input, store } = s, rnd = dice(Number(process.env.SIM_SEED ?? 11)), C = store.data.counts;
const part = (id, k, kind) => { const all = (g.sites.live.get(id)?.root.children ?? []).map((m) => m.userData).filter((u) => u.court && u[k]); return (kind ? all.find((u) => u.court.kind === kind) : all[0])?.[k] ?? null; };
const stand = (x, z, high) => { P.x = x; P.z = z; P.y = W.floor(x, z, high + 1).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; };
const free = () => { const q = W.collision.resolve(P.x, P.z, P.y, P.y + 1.8, 0.34, 0.5); return !q.hx && !q.hz; };
const beside = (c, side = 1) => { stand(...c.world(1.1 * side, c.side * (c.w + 0.3)), c.y(0, 0)); s.run(0.3); };
/** E, and the answer that says so. */
let asked = [];
{ const ask = g.ask.bind(g); g.ask = (who, line, options, leave) => { asked = options; return ask(who, line, options, leave); }; }
/** Stop, with a second E where one is asked for. */
const quit = () => { s.tap('KeyE'); s.run(0.05); if (/again ends/.test(g.act?.title ?? '')) s.tap('KeyE'); };
const begin = async (what) => { asked = []; s.tap('KeyE'); await pause(2); s.run(0.05); if (asked.length) { const i = asked.findIndex((o) => o.includes(what)); s.tap(i < 0 ? 'Backspace' : `Digit${i + 1}`); await pause(2); s.run(0.05); if (i < 0) return false; } return !!g.act; };
const PLACES = [['Irene', 'courts:29', 'tennis'], ['Dana', 'courts:5', 'tennis'], ['Oskar', 'courts:36', 'tennis'], ['Dev', 'courts:hall', 'tennis'], ['Etta', 'courts:34', 'tennis'], ['roof by the ballpark', 'courts:19', 'pickle'], ['Throop Street', 'courts:12', 'pickle'], ['Oz Park', 'courts:27', 'pickle']];

/** Nothing of the game is left: hands, picture, signs, keys, the regular back with the locals, feet on free ground. */
const left = (Y, view) => { s.run(0.4); const o = []; if (g.act) o.push('still playing'); if (Math.abs(g.stage.camera.near - 0.12) > 1e-6) o.push('lens'); if (g.stage.zoom) o.push('zoom'); if (Y.signs.mesh.visible && Y.signs.on?.()) o.push('signs'); for (let i = 0; i < 5; i++) if (Y.cast.at[i * 2].w) o.push(`part ${i}`); if (store.data.camera.foot !== view) o.push('view'); if (!s.garage.riding && !free()) o.push(`stands in something at (${P.x.toFixed(1)}, ${P.z.toFixed(1)})`); return o; };

const ends = [], wrong = [], cards = [];
for (const [name, id, kind] of PLACES) {
  const q = g.sites.list.find((o) => o.id === id);
  if (!q) { if (id !== 'courts:hall') wrong.push(`${name}: no ${id}`); continue; }
  const h = g.locals.list.find((l) => l.name === name), at = h ?? q;
  await s.put(at.x, at.z, 0, h?.y); s.run(1.2);
  const Y = part(id, 'court', kind), T = part(id, 'tennis', kind), view = store.data.camera.foot;
  if (!Y) { wrong.push(`${name}: no court`); continue; }
  beside(Y.mate.spot);
  if (!(await begin('Points'))) { wrong.push(`${name}: ${g.prompts.current?.label ?? 'no prompt'}, and no game begins`); continue; }
  if (T.rally.mode !== 'points') { wrong.push(`${name}: nobody to play points with`); quit(); continue; }
  if (h && T.yard.mate.host?.name !== name) wrong.push(`${name} does not play`);
  const r = T.rally, key = new Keys(s, 'good', rnd), was = C[`row:${kind}`] ?? 0;
  r.pts = [6, 6]; // straight to the end of a close one
  let time = 0, shown = null;
  for (; time < 420 && !(r.done && r.t - r.since > 1.2); time += 1 / 40) { key.frame(T, 1 / 40); s.frame(1 / 40); }
  key.clear();
  const [a, b] = r.pts, won = r.won === 1;
  if (!r.done || Math.abs(a - b) !== (Math.max(a, b) === 9 && Math.min(a, b) === 8 ? 1 : 2)) wrong.push(`${name}: ${a} : ${b} after ${time.toFixed(0)} s, ${r.phase}`);
  if ((C[`row:${kind}`] ?? 0) !== (won ? was + 1 : 0)) wrong.push(`${name}: the row is ${C[`row:${kind}`]} after ${was}`);
  shown = g.act?.keys.map((k) => k.label).join(); if (!/Again/.test(shown ?? '')) wrong.push(`${name}: ${shown} at the end`);
  cards.push(`${name} ${a} : ${b}`);
  s.tap('Space'); s.run(0.3); if (r.done || r.pts[0] + r.pts[1]) wrong.push(`${name}: Space does not begin again`);
  quit(); ends.push(...left(Y, view).map((o) => `${name}: ${o}`));
  s.run(14); if (h && Y.mate.lent) { s.run(12); if (Y.mate.lent) wrong.push(`${name} does not go back`); }
}
t.ok(!wrong.length && cards.length >= 7, `a tie-break to the end at every place: ${cards.join(', ')}${wrong.length ? ` | ${wrong.join('; ')}` : ''}`);
t.ok(!ends.length, `and nothing is left behind${ends.length ? `: ${ends.join('; ')}` : ''}`);
t.ok(store.data.best.tennis === 31 && Object.keys(C).some((k) => k.startsWith('beat:')), `the best rally of an old save stays ${store.data.best.tennis}, first wins are kept: ${Object.keys(C).filter((k) => k.startsWith('beat:')).join(', ')}`);

{ // Stopping: by E, by teleport, by calling the bike, by the menu, at every stage of a game.
  const id = 'courts:29', q = g.sites.list.find((o) => o.id === id), bad = [], seen = {};
  const stages = { 'jogging over': (r) => r.t > 0.6, 'before a serve': (r) => r.phase === 'ready' && r.t - r.since > 0.8 && r.t > 4, 'the ball in the air': (r) => r.phase === 'toss' && r.t - r.since > 0.5, 'racket back': (r) => !!r.near.load, 'in the swing': (r) => r.near.stroke?.hit && r.near.stroke.kind !== 'serve', 'their turn': (r) => r.phase === 'live' && r.turn === -1 && r.n > 1, 'after a point': (r) => r.phase === 'over' && r.t - r.since > 0.6 };
  let bikes = 0; const begun = () => { const r = part(id, 'tennis', 'tennis').rally; return r.mode === 'points' && !r.done && r.pts[0] + r.pts[1] + r.n > 0; }; // a match with something to lose
  const ways = { E: () => { const on = begun(); s.tap('KeyE'); s.run(0.05); if (on) { if (!g.act || !/again ends the match/.test(g.act.title)) bad.push(`one E in a match: ${g.act?.title}`); s.tap('KeyE'); } }, teleport: () => { g.goTo(P.x + 60, P.z + 30); }, bike: () => { const on = begun(); for (let i = 0; i < 3; i++) { s.tap('Digit1'); s.run(0.1); } if (on) { bikes++; if (!g.act || !/again ends the match/.test(g.act.title) || s.garage.riding) bad.push(`the bike in a match: ${g.act?.title}`); s.tap('KeyE'); } }, menu: () => { input.active = false; s.run(0.5); input.clear(); input.active = true; s.run(0.3); if (g.act?.title !== 'Tennis') bad.push('a menu ends the game'); quit(); } };
  let k = 0; for (const c of Object.keys(C)) if (/^row:/.test(c)) C[c] = 0; // wins in a row from the matches above would bring up another question than the one looked for here
  for (const mode of ['Points', 'Just hitting']) for (const [stage, when] of Object.entries(stages)) {
    if (mode === 'Just hitting' && stage === 'before a serve') continue;
    const [way, stop] = Object.entries(ways)[k++ % 4], h = g.locals.list.find((l) => l.name === 'Irene');
    if (!g.sites.live.get(id) || Math.hypot(P.x - h.x, P.z - h.z) > 60 || s.garage.riding || s.garage.current) { s.garage.forget(); await s.put(h.x, h.z, 0); s.run(1.1); }
    const Y = part(id, 'court', 'tennis'), T = part(id, 'tennis', 'tennis'), view = store.data.camera.foot;
    for (let i = 0; i < 30 && Y.mate.lent; i++) s.run(1);
    beside(Y.mate.spot, k % 2 ? 1 : -1);
    if (!(await begin(mode))) { bad.push(`${mode}, ${stage}: nothing begins, ${g.prompts.current?.label}`); continue; }
    const key = new Keys(s, 'good', rnd); let time = 0;
    for (; time < 90 && !when(T.rally); time += 1 / 60) { if (T.rally.t > 0.5 || stage !== 'jogging over') key.frame(T); s.frame(); }
    if (time >= 90) { bad.push(`${mode}: never ${stage}`); key.clear(); quit(); continue; }
    key.clear(); stop(); for (let i = 0; i < 400 && !g.settled; i++) { s.frame(); await pause(); }
    seen[way] = (seen[way] ?? 0) + 1;
    if (way === 'bike') { s.run(0.4); if (g.act) bad.push(`${mode}, ${stage}: still there after the bike`); s.garage.forget(); }
    if (g.sites.live.get(id)) bad.push(...left(Y, view).map((o) => `${mode}, ${stage}, ${way}: ${o}`));
  }
  void q;
  t.ok(!bad.length && Object.values(seen).every((n) => n >= 3) && bikes > 0, `stopping at ${k} moments, ${Object.entries(seen).map(([w, n]) => `${w} ${n}`).join(', ')}${bad.length ? `: ${bad.join('; ')}` : ''}`);
}

{ // Oskar lobs. The ball goes higher than the net camera sees, so the picture has to give way: on a wide screen, and on a phone held either way.
  const h = g.locals.list.find((l) => l.name === 'Oskar'), cam = g.stage.camera, lens = g.stage.lens, was = cam.aspect, v = new THREE.Vector3(), out = []; let lobs = 0;
  s.garage.forget(); await s.put(h.x, h.z, 0); s.run(1.2);
  const Y = part('courts:36', 'court', 'tennis'), T = part('courts:36', 'tennis', 'tennis');
  g.stage.lens = () => { cam.fov = s.settings.fov + g.stage.zoom; cam.updateProjectionMatrix(); };
  for (const [name, aspect] of [['wide', 16 / 9], ['phone upright', 390 / 844], ['phone sideways', 844 / 390]]) {
    cam.aspect = aspect; for (let i = 0; i < 30 && Y.mate.lent; i++) s.run(1);
    beside(Y.mate.spot); { const l = g.prompts.current?.label ?? 'nothing'; if (!(await begin('Points'))) { out.push(`${name}: no game, offered was ${l}, asked ${asked.join(' or ') || 'nothing'}, ${g.act ? `busy with ${g.act.title}` : 'free'}, ${Math.hypot(P.x - Y.mate.x, P.z - Y.mate.z).toFixed(1)} m from Oskar`); continue; } }
    const key = new Keys(s, 'good', rnd), r = T.rally; let path = null, high = 0;
    for (let i = 0; i < 60 * 45; i++) {
      r.skill = { ...r.skill, lob: 1 }; if (r.done) s.tap('Space'); key.frame(T); s.frame();
      if (r.phase !== 'live' || r.turn !== 1 || !(r.path?.legs[0].vy > 6) || r.t > r.path.bounce(1)) continue;
      if (r.path !== path) { path = r.path; lobs++; }
      const q = r.ball({}), [x, z] = T.frame.world(q.x, q.z); cam.updateMatrixWorld(); v.set(x, T.frame.y(q.x, q.z) + q.y, z).project(cam); high = Math.max(high, v.y);
    }
    s.store.data.counts['row:tennis'] = 0; /* or whoever is behind is asked first */ key.clear(); s.run(0.9); quit(); s.run(0.5); if (high > 0.9) out.push(`${name}: up to ${high.toFixed(2)} of the way to the edge`);
  }
  g.stage.lens = lens; cam.aspect = was;
  t.ok(!out.length && lobs > 12, `${lobs} lobs stay in the picture${out.length ? `: ${out.join('; ')}` : ''}`);
}

{ // Somebody who has never held a racket, at the first court they come to: the regular offers three balls, hints stay until it works, soles show where to stand, and Stop does not lie in wait.
  const id = 'courts:29', h = g.locals.list.find((l) => l.name === 'Irene'), bad = [], kept = { ...C }, best = { ...store.data.best };
  for (const k of Object.keys(C)) if (/^tennis:|^row:/.test(k)) delete C[k];
  delete store.data.best.tennis; s.garage.forget(); await s.put(h.x, h.z, 0); s.run(1.2);
  const Y = part(id, 'court', 'tennis'), T = part(id, 'tennis', 'tennis'), S = T.yard?.signs ?? Y.signs, r = () => T.rally, key = new Keys(s, 'good', dice(8)), card = () => [...document.querySelectorAll('.result, .card')].some((c) => !c.hidden && c.textContent);
  for (let i = 0; i < 30 && Y.mate.lent; i++) s.run(1);
  beside(Y.mate.spot);
  if (!(await begin('Just hitting')) || !/Three balls/.test(asked[0] ?? '')) bad.push(`offered: ${asked.join(', ')}`);
  const hints = new Set(); let soles = 0, seen = 0;
  for (let i = 0; i < 60 * 40 && !C['tennis:stands']; i++) { key.frame(T); s.frame(); if (r().phase === 'live' && g.act.note) hints.add(g.act.note); if (r().phase === 'live' && r().turn === 1) { seen++; if (r().tip) soles++; } }
  key.clear(); void S; void card;
  if (![...hints][0]?.startsWith('Hold')) bad.push(`the first note is "${[...hints][0]}"`); if (![...hints].some((n) => /^Rally/.test(n))) bad.push('the hint stays for ever');
  if (!C['tennis:stands'] || soles < seen * 0.5) bad.push(`soles in ${soles} of ${seen} pictures, ${C['tennis:hits']} hits`);
  quit(); s.run(1);
  for (let i = 0; i < 30 && Y.mate.lent; i++) s.run(1);
  beside(Y.mate.spot); C['row:tennis'] = 0; if (!(await begin('Points'))) bad.push('no points');
  // The own serve: thrown up and not hit, it says what to do.
  for (let i = 0; i < 60 * 60 && !(r().server === 1 && r().phase === 'ready' && r().t - r().since > 1.4 && r().set !== false); i++) { if (r().server !== 1 || r().phase !== 'ready') key.frame(T); s.frame(); }
  key.clear(); s.tap('Space'); s.run(0.5); if (!/^Space again/.test(g.act?.note ?? '')) bad.push(`at the serve it says "${g.act?.note}"`); s.run(1.6); if (r().phase !== 'ready' || !/^Space throws/.test(g.act?.note ?? '')) bad.push(`after the catch it says "${g.act?.note}" (${r().phase})`);
  // A point is over: E and walking off do nothing now, and with wins at stake there is a question.
  C['row:tennis'] = 3; const over = () => { for (let i = 0; i < 60 * 90 && r().phase !== 'over'; i++) { key.frame(T); s.frame(); } key.clear(); };
  over(); s.tap('KeyE'); s.run(0.2); if (!g.act) bad.push('E right after a point stops the game');
  s.hold('KeyS', 2.2); if (!g.act) bad.push('walking back stops the game');
  r().pts = [1, 4]; s.run(1); asked = []; s.tap('KeyE'); await pause(2); s.run(0.05); if (!g.act || asked[0] !== 'Play on') bad.push(`with 3 wins at stake: ${asked.join()}`);
  s.tap('Digit1'); await pause(2); s.run(0.3); if (!g.act || C['row:tennis'] !== 3) bad.push('Play on does not go on');
  r().pts = [1, 4]; asked = []; s.tap('Digit2'); await pause(2); s.run(0.05); if (!g.act || asked[0] !== 'Play on') bad.push(`a vehicle key with 3 wins at stake: ${asked.join()}`); s.tap('Digit2'); s.tap('Digit1'); await pause(2); s.run(0.3); if (!g.act || C['row:tennis'] !== 3 || s.garage.riding) bad.push('a vehicle key costs the run');
  r().pts = [1, 4];
  s.tap('KeyE'); await pause(2); s.run(0.05); s.tap('Backspace'); await pause(2); s.run(0.3); if (g.act || C['row:tennis']) bad.push(`leaving: ${g.act ? 'still there' : ''} ${C['row:tennis']}`);
  Object.assign(C, kept); store.data.best = best;
  t.ok(!bad.length, `a beginner at Irene's court: hints ${[...hints].slice(0, 2).join(' > ')}, soles until five in a row${bad.length ? ` | ${bad.join('; ')}` : ''}`);
}

{ // Dana's three balls: hold, aim, let go. Afterwards the pastimes know the place, and the hunt still has its basket.
  const h = g.locals.list.find((l) => l.name === 'Dana'); s.garage.forget(); await s.put(h.x, h.z, 0); s.run(1.2);
  const Y = part('courts:5', 'court', 'tennis'), T = part('courts:5', 'tennis', 'tennis'); delete C['tennis:lesson'];
  beside(Y.mate.spot); const on = await begin('Three balls'), key = new Keys(s, 'good', rnd); let time = 0; const from = s.said.length;
  for (; time < 90 && T.lesson; time += 1 / 60) { key.frame(T); s.frame(); }
  key.clear(); const lines = s.said.slice(from).filter((l) => l.startsWith('Dana:')); s.run(0.5);
  t.ok(on && !T.lesson && C['tennis:lesson'] === 1 && lines.length >= 3 && g.act?.title === 'Tennis', `Dana throws three balls, ${time.toFixed(0)} s: ${lines.map((l) => l.slice(6, 40)).join(' / ')}`);
  quit(); s.run(1);
  const at = ['tennis', 'tennis-points', 'pickle'].map((id) => g.games.list.find((p) => p.id === id).spots?.length ?? 0);
  t.ok(at[0] >= 4 && at[1] >= 4 && at[2] >= 5 && typeof h.then === 'function', `pins: ${at.join(', ')} places, and Dana asks after a talk`);
}
t.done();
