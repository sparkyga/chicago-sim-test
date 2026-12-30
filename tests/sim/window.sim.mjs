// Window seat: the rules by themselves against 500 people who play anyhow, then the glass, the seat and the platform at Belmont in the game.
import { boot, dice, pause, suite } from './boot.mjs';
import { place, sheet, side, square, PANE } from '../../src/landmarks/trains/window/hand';
import { Rules, three } from '../../src/landmarks/trains/window/rules';
import { sitting } from '../../src/landmarks/benches';

const t = suite('window'), LOOK = { hat: 'none', hair: 'short', glasses: 'none' };
{
  const legs = [], seen = new Set(); let jam = 0, lost = 0, out = 0, wrong = 0, early = 0, back = 0;
  for (let n = 0; n < 500; n++) {
    const d = dice(n + 1), S = { data: { counts: {} }, touch() {} }; let R = new Rules(S, d), i = 0;
    for (; i < 90 && R.part !== 'bye'; i++) {
      const was = R.part;
      R.next();
      if (i % 7 === 3) R = new Rules({ data: { counts: JSON.parse(JSON.stringify(S.data.counts)) }, touch() {} }, d), S.data.counts = R.store.data.counts; // gone home, back next week
      seen.add(R.part);
      const legs1 = R.legs; const b = R.field, l = sheet(R, 0.4 + d() * 0.5, LOOK);
      for (const s of l) for (let k = 0; k < s.p.length; k += 2) if (!(s.p[k] > -0.03 && s.p[k] < PANE.w + 0.03 && s.p[k + 1] > -0.03 && s.p[k + 1] < PANE.h + 0.03)) { out++; break; }
      if (R.w === 3 && R.h === 3 && three(b, 1)) lost++; // three crosses in a row, and no new rule
      if (R.part === 'rule' && was !== 'third') early++;
      if (!R.plays) continue;
      if (R.done) continue; // it was full
      if (d() < 0.12) { R.next(); if (R.legs !== legs1) back++; continue; } // got off without an answer: nothing new until there is one
      let ok = false; for (let k = 0; k < 400 && !ok; k++) { const c = Math.floor(d() * (R.w + 2)) - 1, r = Math.floor(d() * (R.h + 2)) - 1, w = R.w, h = R.h, off = c < 0 || r < 0 || c >= w || r >= h; ok = R.put(c, r); if (ok && off && !R.grows) wrong++; if (!ok && !off && !b[r * w + c]) wrong++; }
      if (!ok) jam++;
      if (R.put(0, 0)) wrong++; // one answer a stop
    }
    if (R.part !== 'bye') jam++; legs.push(R.legs);
  }
  legs.sort((a, b) => a - b);
  t.ok(!jam && legs[499] <= 18, `500 people who play anyhow all get to the end, in ${legs[0]} to ${legs[499]} stops, ${legs[250]} as a rule`);
  t.ok(!lost, 'nobody ever sees three crosses in a row on a field of nine: that would be a new rule');
  t.ok(early > 20 && !wrong && !back, `for ${early} of them the new rule came a game early; one answer a stop, only where it counts, and none owed twice (${wrong}, ${back})`);
  t.ok(!out, `whatever is written stays on the pane (${out})`);
  t.ok(['first', 'second', 'third', 'rule', 'more', 'draw', 'portrait', 'bye'].every((p) => seen.has(p)), `all of it turns up: ${[...seen].join(', ')}`);
  let miss = 0; for (const [w, h, left, top] of [[3, 3, 0, 0], [4, 3, 0, 0], [5, 3, 1, 0], [7, 5, 1, 1], [7, 5, 2, 2]]) for (const cx of [0.3, 0.67, 1.04]) for (let c = 0; c < w; c++) for (let r = 0; r < h; r++) { const F = { w, h, left, top }, [x, y] = place(F, cx, c, r), q = square(F, cx, x + side(F) * 0.3, y - side(F) * 0.3); if (q?.[0] !== c || q?.[1] !== r || x < 0.05 || x > PANE.w - 0.05 || y < 0.05 || y > PANE.h - 0.05) miss++; }
  t.ok(!miss, `a finger in a square hits that square (${miss})`);
  // Somebody who plays well: wins the first, and nobody wins the second.
  const S = { data: { counts: {} }, touch() {} }, R = new Rules(S, dice(9)); R.next(); const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const parts = []; for (let i = 0; i < 40 && R.part !== 'bye'; i++) { const f = R.field; let b = -1; if (R.plays) { if (R.w === 3) { for (const who of [2, 1]) for (const l of L) if (b < 0 && l.filter((k) => f[k] === who).length === 2 && l.some((k) => !f[k])) b = l.find((k) => !f[k]); if (b < 0) b = [4, 0, 2, 6, 8, 1, 3, 5, 7].find((k) => !f[k]); R.put(b % 3, Math.floor(b / 3)); } else if (!R.put(R.w, 1)) R.put(...(() => { const k = R.field.findIndex((v) => !v); return [k % R.w, Math.floor(k / R.w)]; })()); } parts.push(`${R.part}${three(R.field, 2) && R.w === 3 ? '!' : ''}`); R.next(); }
  t.ok(parts.filter((p) => p === 'first!').length === 1 && !parts.includes('second!') && parts.includes('rule') && parts.length >= 14 && parts.length <= 19, `somebody who plays well wins the first game and no other, ${parts.length} stops: ${parts.join(' ')}`);
}

const s = await boot({ radius: 160, time: '2026-01-20T14:00:00-06:00' }), { game: G, player: P, world: W, input } = s, T = G.trains, seat = T.seat, ride = T.ride, F = T.fleet, C = s.conditions, counts = () => s.store.data.counts;
s.store.data.camera.foot = 'first';
/** Until the ground is there and the stations that belong to it have been built: a train waits at the platform for that, and nothing comes while a test lets time pass without a pause. */
const load = async () => { for (let i = 0; i < 4000 && !(W.isReady(P.x, P.z, 60) && G.sites.ready(P.x, P.z)); i++) { W.update(P.x, P.z); G.sites.update(0, P.x, P.z); await pause(); } };
/** Aboard a train of route r at a station, in seat `no`. */
const board = async (id, r, no = 2) => {
  const st = T.stations.find((q) => q.plan.id === id), l = T.lines[r], h = l.halts.findIndex((q) => q.id === id);
  await s.put(...st.world(...st.plan.door)); F.late.clear(); F.known.clear(); F.clock = l.phase + 3 * T.HEADWAY + l.halts[h].from + 3;
  { const q = {}; l.car(l.halts[h].s, q); P.x = q.x; P.z = q.z; } s.stage.camera.position.set(P.x, 10, P.z); F.update(0);
  const tr = F.list.find((q) => q.line === l && q.halt === h); ride.board(tr, 3, 0, 0); const at = ride.trip; for (const j of [0, 1]) T.crowd.vacate(tr, 3, no ^ j);
  at.x = [-1.62, -0.8, 0.02, 0.84, 1.66][(no % 16) >> 1]; at.z = no < 16 ? 0.9 : -0.9; s.tap('Space'); s.run(0.1); return tr;
};
/** The clock of the trains goes on by itself: to a second on the way of this one. */
const to = async (tr, sec) => { const q = tr.line.at(tr.line.pos(sec), {}); s.stage.camera.position.set(q.x, q.y + 3, q.z); F.clock += sec - tr.t; s.frame(1 / 30); await load(); s.run(0.2); };
const leg = async (tr) => { const i = tr.halt >= 0 ? tr.halt : tr.line.next(tr.t) - 1; await to(tr, tr.line.halts[i].to + 6); s.run(10, null, 1 / 30); };
const stop = async (tr) => { await to(tr, tr.line.halts[tr.line.next(tr.t)].from + 3); s.run(3, null, 1 / 30); };
const keys = () => G.act?.keys?.map((k) => `${k.name} ${k.label}`).join(', ');

{ // -------------------------------------------------------- the first ride
  C.snow = 0; C.rain = 0;
  let tr = await board('sedgwick', 0, 2);
  t.ok(ride.trip?.seat === 2 && /Breathe on it/.test(keys()), `a window seat offers it: ${keys()}`);
  t.ok(seat.mist.k === 0 && !counts()['window:part'], 'at the station the glass is clear');
  await leg(tr);
  t.ok(seat.mist.k > 0.9 && seat.rules.part === 'first' && counts()['hint:window'] === 1, 'between two stations it fogs up, and something is on it. The journal has a hint from then on');
  const yaw = P.yaw; s.tap('Digit1'); s.run(1.2);
  t.ok(seat.rules.field[0] === 2 && seat.rules.done && Math.abs(P.yaw - yaw) > 0.6, `1 puts a ring into the first square, and one looks at the glass (${(P.yaw - yaw).toFixed(1)})`);
  t.ok(!s.said.some((q) => /You are on a train/.test(q)), 'and the 1 does not call the bike');
  s.run(3.2); t.ok(!seat.on, 'after two seconds without a stroke the view is free again');
  s.tap('Digit2'); s.run(0.5); t.ok(seat.rules.field[1] !== 2 && !seat.on, 'there is one answer a stop');
  await stop(tr); t.ok(seat.mist.k < 0.05, 'the doors open and the draught clears the glass');
  await leg(tr); const crosses = () => seat.rules.field.filter((v) => v === 1).length;
  t.ok(crosses() === 2 && !seat.rules.done, 'the drawing comes back with one more cross');
  // Another seat before the next stop: the same thing on the glass, not another move.
  s.tap('Space'); s.run(0.2); ride.trip.x = 1.66; ride.trip.z = -0.9; T.crowd.vacate(tr, 3, 18); for (const j of [8, 9, 24, 25]) T.crowd.vacate(tr, 3, j); s.tap('Space'); s.run(8, null, 1 / 30);
  t.ok(crosses() === 2 && seat.mist.k > 0.7 && ride.trip.seat === 24, `another window has the same on it (${ride.trip.seat})`);
  // Drawn by hand: hold the mouse and go round.
  s.tap('KeyF'); s.run(1); const sq = seat.rules.field.findIndex((v) => !v), [x, y] = place(seat.rules, seat.cx, sq % 3, Math.floor(sq / 3)), r = 0.045;
  seat.fx = x + r; seat.fy = y; input.set('Mouse0', true); for (let i = 0; i <= 40; i++) { seat.fx = x + r * Math.cos(i * 0.157); seat.fy = y + r * Math.sin(i * 0.157); s.frame(); } input.set('Mouse0', false); s.run(0.2);
  t.ok(seat.rules.field[sq] === 2 && seat.rings.size === 1, 'a ring drawn with the finger counts, and stays the way it was drawn');
  s.run(3); s.tap('KeyF'); s.run(1); seat.fx = 1.2; seat.fy = 0.1; input.set('Mouse0', true); for (let i = 0; i < 20; i++) { seat.fx = 1.2 - i * 0.01; s.frame(); } input.set('Mouse0', false); s.run(0.1);
  t.ok(seat.drawn.get(seat.at)?.l.length === 1, 'and one may simply draw');
  // With a controller: the right stick turns the view, here that moves the finger, and A draws.
  s.run(3); s.tap('KeyF'); s.run(1.2); { const f = [seat.fx, seat.fy], y = P.yaw, n = seat.drawn.get(seat.at)?.l.length ?? 0; input.set('Space', true); for (let i = 0; i < 20; i++) { P.yaw += 0.012; P.pitch -= 0.004; s.frame(); } input.set('Space', false); s.run(0.1); t.ok(seat.on && ride.trip.seat === 24 && Math.abs(seat.fx - f[0]) > 0.08 && seat.fy < f[1] - 0.02 && Math.abs(P.yaw - y) < 0.05 && seat.drawn.get(seat.at).l.length === n + 1, `the right stick moves the finger and not the view, and A draws (${(seat.fx - f[0]).toFixed(2)} m)`); s.hold(['KeyA'], 0.3); t.ok(!seat.on && ride.trip.seat === 24, 'a step ends it, and nobody stands up by accident'); s.run(0.3); s.tap('KeyF'); s.run(1); }
  // Away in the middle of a stroke.
  input.set('Mouse0', true); s.run(0.3); await s.go(-307, -3000); input.set('Mouse0', false); s.run(0.5);
  t.ok(!G.act && !seat.on && !seat.mist.mesh.visible, 'a teleport with the finger on the glass leaves nothing behind');
}
{ // ---------------------------------------- warm weather, another train, next week
  const legs = counts()['window:legs']; s.conditions.time = new Date('2026-05-20T14:00:00-05:00');
  let tr = await board('fullerton', 1, 5 * 0 + 4); await leg(tr);
  t.ok(seat.mist.k === 0 && counts()['window:legs'] === legs, 'on a mild day nothing happens');
  s.tap('KeyF'); s.run(0.4); t.ok(seat.on && seat.mist.breath > 0.8 && seat.mist.mesh.visible, 'but one may breathe on the glass'); s.tap('KeyF');
  s.conditions.time = new Date('2026-07-20T14:00:00-05:00'); s.run(0.3); await leg(tr); s.run(10, null, 1 / 30);
  t.ok(seat.mist.k > 0.9 && s.said.some((q) => /January in here/.test(q)) && counts()['window:legs'] === legs + 1, 'in the heat the air conditioning does it');
  s.conditions.time = new Date('2026-01-27T18:30:00-06:00'); s.tap('KeyE'); await s.go(-307, -3000);
}
{ // ------------------------------------------------------- on to the end, on many trains
  const R = seat.rules, routes = [[0, 'sedgwick'], [1, 'diversey'], [2, 'fullerton'], [3, 'sheridan']]; let rides = 0, legs = 0, bad = [];
  const answer = () => { const f = R.field, i = f.findIndex((v) => !v); if (R.plays && !R.done) { if (R.w === 3) s.tap(`Digit${i + 1}`); else seat.start(ride.trip), seat.mark(i % R.w, Math.floor(i / R.w)); s.run(1.6); if (!R.done) bad.push(`${R.part}: no answer`); } };
  while (R.part !== 'bye' && rides < 12) {
    const [r, id] = routes[rides % 4]; rides++; if (!T.lines[r].halts.some((h) => h.id === id)) continue;
    const tr = await board(id, r, [2, 20, 6, 18][rides % 4]), n = 2 + (rides % 3);
    for (let i = 0; i < n && R.part !== 'bye'; i++) { await leg(tr); legs++; if (seat.mist.k < 0.6) bad.push(`${id}: no fog ${seat.mist.k.toFixed(2)} ${tr.v.toFixed(1)} ${tr.t | 0} ${tr.halt} ${seat.cold} ${R.part} ${F.list.includes(tr)} ${ride.trip?.seat} ${JSON.stringify(seat.n)}`); answer(); if (tr.line.next(tr.t) >= tr.line.halts.length - 1 || tr.line.next(tr.t) < 0) break; await stop(tr); }
    if (ride.trip) { await s.go(-307, -3000); }
  }
  t.ok(R.part === 'bye' && !bad.length, `over ${rides} rides and ${legs} stops to the goodbye${bad.length ? `: ${bad.join('; ')}` : ''}`);
  // Belmont, once from each side, from windows and not from them. Whoever does not look has not seen it.
  for (const [r, id, no] of [[0, 'wellington', 2], [1, 'southport', 18], [2, 'fullerton', 2], [3, 'addison-red', 18]]) {
    const l = T.lines[r], h = l.halts.findIndex((q) => q.id === id); if (h < 0) { t.ok(false, `${id} is not on ${r}`); continue; }
    counts()['window:part'] = 8; delete s.store.data.quests.window; seat.after = 0;
    const tr = await board(id, r, no); await leg(tr); await stop(tr); if (tr.line.halts[tr.halt]?.id !== 'belmont') { t.ok(false, `${id}: next is ${tr.line.halts[tr.halt]?.name}`); continue; }
    const b = tr.line.halts[tr.halt]; await to(tr, b.to - 1.4); P.pitch = 0; let hand = 0, near = 99, there = 0, on = true;
    // Look out of the window at whoever is there.
    s.run(22, () => { const f = seat.friend.person; if (f) { there += 1 / 30; const c = s.stage.camera.position; P.yaw = Math.atan2(c.x - f.x, c.z - f.z); P.pitch = Math.atan2(f.y + 1.4 - c.y, Math.hypot(c.x - f.x, c.z - f.z)); near = Math.min(near, Math.hypot(c.x - f.x, c.z - f.z)); if (seat.friend.up > 0.5) hand += 1 / 30; if (Math.abs(W.floor(f.x, f.z, f.y + 0.5).y - f.y) > 0.1) on = false; } }, 1 / 30);
    t.ok(there > 3 && on && near < 8 && hand > 2.4 && hand < 4 && !seat.friend.person && R.part === 'gone' && !!s.store.data.quests.window, `${id} to Belmont on ${l.route.line}: on the platform, ${near.toFixed(1)} m away, a hand for ${hand.toFixed(1)} s, gone, and the quest is done (${R.part})`);
    await s.go(-307, -3000);
  }
}
{ // ----------------------------------------------------------- the umbrella
  const R = seat.rules, tr = await board('wellington', 0, 20); s.run(0.3);
  t.ok(R.part === 'umbrella' && !!seat.stick && /Take the umbrella/.test(keys()), `it leans in the corner: ${keys()}`);
  await leg(tr); s.tap('KeyF'); s.run(0.3); t.ok(R.has && !seat.stick && R.part === 'free' && /Breathe on it/.test(keys()), 'one takes it along');
  await s.go(-1880, -640); s.run(16); t.ok(s.conditions.rain > 0.5, 'and it does rain'); s.said.length = 0;
  const i = (await import('../../src/game/emotes')).EMOTES.findIndex((e) => e.id === 'umbrella'); G.gesture(i); s.run(1.5);
  t.ok(G.emote?.e.id === 'umbrella' && G.first && G.roof === 1.5, 'the gesture opens it, seen through one\'s own eyes');
  s.hold(['KeyW'], 2); t.ok(G.emote?.e.id === 'umbrella', 'one walks along under it'); s.conditions.wind = [14, 2]; let flip = 1; s.run(20, () => { flip = Math.min(flip, G.avatar.hand(0).getObjectByName('umbrella')?.children[0]?.children[1]?.scale.y ?? 1); });
  t.ok(flip < -0.5, `a gale turns it inside out (${flip.toFixed(2)})`);
  G.gesture(i); s.run(0.3); t.ok(!G.emote && G.roof === 0 && !G.avatar.hand(0).getObjectByName('umbrella'), 'made again it is put away');
  s.run(230, null, 0.1); t.ok(s.conditions.rain === 0 && s.conditions.cloud < 0.3, 'the rain is over after three and a half minutes, and the weather is what it was');
  const again = await board('fullerton', 0, 2); await leg(again); t.ok(seat.mist.k === 0 && !seat.stick, 'after that the window is just a window'); await s.go(-1880, -640);
}
t.done();
