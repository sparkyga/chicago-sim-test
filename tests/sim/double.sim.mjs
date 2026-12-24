// The other one on Alta Vista Terrace: turned half around the middle of the street, without a delay, on their own ground, and through nothing.
import { boot, dice, suite } from './boot.mjs';
import { BOTTOMS, earned } from '../../src/game/looks';
import { QUESTS } from '../../src/game/quests';
import { sunDay } from '../../src/core/clock';
import { doubles, MIDDLE, NEAR, REACH } from '../../src/landmarks/double';
import { CLAP, FULL, GIVE, mine, PAIR, PALM, SHORT, SHOWN, theirs } from '../../src/landmarks/double/meet';

const t = suite('double'), NIGHT = '2026-06-17T23:00:00-05:00';
const s = await boot({ radius: 200, time: NIGHT }), { game: G, player: P, store, conditions: Q } = s, D = doubles.at(-1), C = store.data.counts;
const said = (w) => s.said.some((l) => l.includes(w)), label = () => G.prompts.current?.label ?? '', at = async (x, z, yaw = 0) => { await s.put(x, z, yaw); s.run(1.2); }, W = -544.6, E = -536.4;
const off = () => { const [x, z] = D.target(); return Math.hypot(D.x - x, D.z - z); };

// ------------------------------------------------------------------ the hour
{
  const seen = []; for (const [w, h] of [['noon', '2026-06-17T12:00:00-05:00'], ['21:59', '2026-06-17T21:59:00-05:00'], ['22:00', '2026-06-17T22:00:00-05:00'], ['3:00', '2026-06-18T03:00:00-05:00']]) { Q.time = new Date(h); await at(W, -3510); seen.push(`${w} ${D.there > 0.9}`); }
  const rise = sunDay(Q.time).rise; Q.time = new Date(rise - 60000); s.run(1); seen.push(`before sunrise ${D.there > 0.9}`); Q.time = new Date(rise + 60000); s.run(1); seen.push(`after ${D.there > 0}`);
  t.ok(seen.join() === 'noon false,21:59 false,22:00 true,3:00 true,before sunrise true,after false', `somebody is there: ${seen.join(', ')}`); Q.time = new Date(NIGHT);
}
{
  const hint = QUESTS.find((q) => q.id === 'double'); t.ok(!G.quests.hinted(hint), 'standing there gives no hint'); Q.time = new Date('2026-06-17T12:00:00-05:00');
  await at(W, -3490, 0); s.hold(['KeyW', 'ShiftLeft'], 14); t.ok(G.quests.hinted(hint) && hint.hint === 'On one street everything is there twice.' && D.there === 0, `whoever walks through at noon gets one: "${hint.hint}"`); Q.time = new Date(NIGHT);
}

// -------------------------------------------------------- ten thousand steps
{
  await at(W, -3512); const r = dice(7); let same = 0, wrong = 0, worst = 0, solid = 0, high = 0, jump = 0, pose = 0, modes = {}, last = [D.x, D.z], n = 0, long = 0, run = 0; const keys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'Space'];
  for (let i = 0; i < 10000; i++) {
    if (i % 25 === 0) { for (const k of keys) s.input.set(k, r() < (k === 'KeyW' ? 0.75 : k === 'Space' ? 0.06 : k === 'ShiftLeft' ? 0.35 : 0.18)); P.yaw += (r() - 0.5) * 1.6; }
    if (Math.abs(P.z - MIDDLE.z) > REACH.z - 6 || Math.abs(P.x - MIDDLE.x) > 6) P.yaw = Math.atan2(P.x - MIDDLE.x, P.z - (MIDDLE.z + (r() - 0.5) * 30)); s.frame();
    if (D.there < 0.9) { last = [D.x, D.z]; continue; } n++; modes[D.mode] = (modes[D.mode] ?? 0) + 1;
    const [tx, tz] = D.target(), ok = D.free(tx, tz); if (D.mode === 'same' && D.open) { same++; run = 0; worst = Math.max(worst, off()); let d = 0; const a = G.avatar.body.q, b = D.him.body.q; for (let k = 0; k < a.length; k++) d = Math.max(d, Math.abs(a[k] - b[k])); if (d < 1e-6) pose++; } else { run++; long = Math.max(long, run); if (ok && D.mode === 'stay') wrong++; }
    if (!D.free(D.x, D.z, 0.27)) solid++; const y = s.world.surface(D.x, D.z).y; high = Math.max(high, Math.abs(D.y - y)); jump = Math.max(jump, Math.hypot(D.x - last[0], D.z - last[1])); last = [D.x, D.z];
  }
  s.input.clear?.(); for (const k of keys) s.input.set(k, false);
  t.ok(worst < 0.01 && same > n * 0.6, `${n} steps: ${Math.round((same / n) * 100)}% of the time exactly opposite, never more than ${(worst * 100).toFixed(2)} cm off (${Object.entries(modes).map(([k, v]) => `${k} ${v}`).join(', ')})`);
  t.ok(solid === 0 && high < 0.36, `through nothing (${solid} times inside something), feet on the ground there (${(high * 100).toFixed(1)} cm)`);
  t.ok(wrong < 5, `they only wait where something is in the way (${wrong})`); t.ok(pose > same * 0.75, `the same pose in the same picture (${Math.round((pose / same) * 100)}%, the rest is a fade of 0.2 s)`);
  t.ok(jump < 0.3, `no leaps: at most ${jump.toFixed(2)} m from one picture to the next`); t.ok(long < 60 * 9, `and never lost for long: ${(long / 60).toFixed(1)} s at most`);
}
{
  await at(W, -3520); s.tap('Space'); let up = 0, mine = 0; s.run(0.9, () => { up = Math.max(up, D.him.root.position.y - D.y); mine = Math.max(mine, P.y - s.world.surface(P.x, P.z).y); }); t.ok(up > 0.3 && Math.abs(up - mine) < 0.08, `who jumps is jumped with (${mine.toFixed(2)} and ${up.toFixed(2)} m)`);
  store.data.look = { ...store.data.look, top: 'navy', hat: 'cap' }; G.avatar.dress(store.data.look); s.frame(); s.frame(); t.ok(D.him.figure.sockets && D.him.worn.includes('navy') && D.him.worn.includes(',cap,'), 'who changes clothes is changed with');
}

// ------------------------------------------------------- who is not on foot
{
  const out = []; await at(W, -3512); s.garage.summon('bike'); s.run(0.8); out.push(`bike ${D.there}`); s.garage.forget?.(); s.garage.leave?.(); await at(W, -3512); out.push(`foot ${D.there}`);
  await s.go(-459, -3018); s.run(0.5); out.push(`teleport ${D.there}`); t.ok(out.join() === 'bike 0,foot 1,teleport 0', out.join(', ')); t.ok(!s.world.collision.moving.includes(D.prism), 'nothing solid is left behind');
  await at(W, -3512); s.input.active = false; s.run(0.5); s.input.active = true; s.run(0.3); t.ok(D.there === 1, 'still there after a menu');
}

// --------------------------------------------------------------- the middle
const meet = async (dir = [0, 1]) => { await at(MIDDLE.x + dir[0] * 3, MIDDLE.z + dir[1] * 3); s.face(MIDDLE.x, MIDDLE.z); s.hold(['KeyW'], 3.4); };
{
  const l = []; for (const dir of [[0, 1], [0, -1], [0.7, 0.7]]) { await meet(dir); l.push(D.gap); } t.ok(l.every((d) => d > 0.55 && d < 1.3) && label() === 'High five', `one step apart, nobody walks through anybody: ${l.map((d) => d.toFixed(2)).join(', ')} m, "${label()}"`);
}
const watch = () => { const log = { t: 0, reach: 9 }, H = [0, 0, 0]; for (let i = 0; i < 700 && G.act; i++) { s.frame(); log.t += 1 / 60; const m = D.meeting; if (m && Math.abs(m.t - CLAP) < 0.02) { const A = [G.avatar, D.him].map((f) => { const p = f.joint('handR', H).slice(), a = f.root.rotation.y, c = Math.cos(a), q = Math.sin(a); return [f.root.position.x + p[0] * c + p[2] * q, f.root.position.y + p[1], f.root.position.z - p[0] * q + p[2] * c]; }); log.reach = Math.min(log.reach, Math.hypot(A[0][0] - A[1][0], A[0][1] - A[1][1], A[0][2] - A[1][2])); } if (m?.own) log.own = true; if (m?.other) log.other = true; if (m?.other && m.other.parent === G.avatar.root) log.given = true; } return log; };
{
  s.said.length = 0; const xp = store.data.xp; s.tap('KeyE'); t.ok(!!G.act, 'E begins it'); const l = watch(); t.ok(l.reach < 0.16, `the wrists are ${(l.reach * 100).toFixed(0)} cm apart when the hands meet`);
  t.ok(l.other && !l.own && !l.given && !G.quests.has('double') && store.data.xp === xp && Math.abs(l.t - SHORT) < 0.2, `without the left one: they show theirs, nothing changes hands, ${l.t.toFixed(1)} s`); t.ok(said('Come back with the other') && G.quests.at('double') === 1 && /somewhere in the lake/.test(QUESTS.find((q) => q.id === 'double').hint), 'and the journal keeps it');
  s.run(0.6); t.ok(D.mode === 'same' && off() < 0.01, 'afterwards they do what you do again');
}
{ // broken off at any second
  const bad = []; for (let k = 0; k < 14; k++) { await meet(); s.tap('KeyE'); s.run(0.35 + k * 0.5); if (k % 2) s.tap('KeyE'); else { G.act?.cancel?.(); G.act = null; } s.run(0.5); if (G.act || D.meeting || Math.abs(P.eyeY - P.y - 1.66) > 0.02 || G.avatar.root.children.some((c) => c.geometry && !c.userData.bent) || Math.abs(P.y - s.world.surface(P.x, P.z).y) > 0.3) bad.push(k); } t.ok(!bad.length, `broken off at 14 moments, nothing stays behind${bad.length ? `: ${bad}` : ''}`);
}
{
  store.data.fish.junk.boot = 1; const xp = store.data.xp; await meet(); s.tap('KeyE'); const l = watch(); t.ok(l.own && l.given && G.quests.has('double') && store.data.xp - xp === 100 && Math.abs(l.t - FULL) < 0.2, `with the left one: both are held out, one goes over, ${store.data.xp - xp} XP after ${l.t.toFixed(1)} s`);
  const pair = BOTTOMS.find((b) => b.id === 'pair'); t.ok(pair && earned(pair.need, store.data), `"${pair?.name}" in the Look tab`);
}
{ // from now on only when it snows
  await at(W, -3512); const dry = D.there; Q.snow = 0.6; s.run(1); let waved = 0; const there = D.there; s.run(1.5); await at(W, -3528); s.run(3.2, () => { if (D.mode === 'wave') waved++; }); t.ok(dry === 0 && there === 1 && waved > 60, `on a clear night nobody, in the snow they are there and wave first (${(waved / 60).toFixed(1)} s)`);
  s.run(4); t.ok(D.mode === 'same' && off() < 0.01, 'and then go on as before'); await meet(); s.tap('KeyE'); const l = watch(); t.ok(l.t < 2.4 && !l.other, `a high five and nothing else (${l.t.toFixed(1)} s)`); Q.snow = 0;
}
{ // only one of them does the second thing
  let first = 0, then = 0; for (let q = 0; q < SHORT; q += 1 / 30) { const a = mine(q, 'short', 0).hands[0], b = theirs(q, 'short', 0).hands[0], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (q < 1.7) first = Math.max(first, d); else then = Math.max(then, d); } t.ok(first < 1e-9 && then > 0.3, 'the same until the hands have met, and not after');
}
void [E, NEAR, PAIR, PALM, SHOWN, GIVE];
t.done();
