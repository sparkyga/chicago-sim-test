// The wedding on Roscoe Street: the plot by itself (feet, reach, elbow room, the tune under his feet), then the way there, the seat, getting up at any second, and what is left afterwards.
import { boot, suite, work } from './boot.mjs';
import { audio } from '../../src/core/audio';
import { day } from '../../src/core/days';
import { CLOSED } from '../../src/landmarks/street/closed';
import { HUSHED } from '../../src/landmarks/animals/land';
import { SHRINE } from '../../src/landmarks/exteriors/parks';
import { U } from '../../src/render/materials';
import { BRIDE, CAST, COIN, GROOM, GUEST, GUESTS, HARP, ORGANIST, play, PUP, SCENES, sceneOf, SIZE, T, TRIP } from '../../src/landmarks/wedding/plot';
import { Body, BONES } from '../../src/landmarks/wedding/rat';
import { AGAIN, MARCH } from '../../src/landmarks/wedding/score';
import { STEP } from '../../src/landmarks/wedding';
import { AISLE, at } from '../../src/landmarks/wedding/walk';
import { catAt } from '../../src/landmarks/wedding/stage';
import { SHOTS } from '../../src/landmarks/wedding/camera';

const t = suite('wedding'), { hypot, max, min, abs } = Math, some = (l) => (l.length ? `: ${l.slice(0, 5).join('; ')}${l.length > 5 ? ` and ${l.length - 5} more` : ''}` : '');

// ------------------------------------------------------------------ the plot
{
  const H = 1 / 60, table = new Float32Array(CAST * BONES * 16), B = SIZE.map((k, i) => new Body(table, i * BONES, k)), P = [], was = [], slide = [], far = [], close = [], fast = [], nan = []; let worst = 0, stretch = 0, tight = 9;
  const danced = (i, s) => (i === GROOM || i === BRIDE) && s > T.dance - 1.05 && s < 109.4, odd = (i, s) => (i === GROOM && s > 33.2 && s < 37.6) || (i === PUP + 2 && s > TRIP - 0.1 && s < 56) || i === ORGANIST || danced(i, s);
  const about = (i, s) => (i === GROOM ? s > 21.4 : i === BRIDE || (i >= PUP && i < GUEST) ? s > T.bride : i === 2 ? s > 44 : i === ORGANIST ? s > 12.4 : true);
  for (let s = 0; s < T.end; s += H) {
    play(s, P);
    for (let i = 0; i < CAST; i++) {
      if (!about(i, s)) { was[i] = null; continue; }
      const p = P[i], b = B[i]; b.put(p); const w = was[i], v = w ? hypot(p.x - w.x, p.z - w.z) / H : 0;
      if (v > 1.5) fast.push(`${i} at ${s.toFixed(2)}: ${v.toFixed(1)} m/s`);
      if (!odd(i, s)) { stretch = max(stretch, b.off); if (b.off > 1.1) far.push(`${i} at ${s.toFixed(2)}: ${b.off.toFixed(2)} cm`); }
      if (w && !odd(i, s)) for (const f of [0, 1]) { const a = p.feet[f], c = w.feet[f]; if (a && c && a.y < 0.02 && c.y < 0.02) { const d = hypot(a.x - c.x, a.z - c.z); worst = max(worst, d); if (d > 0.0009) slide.push(`${i} at ${s.toFixed(2)}: ${(d * 1000).toFixed(1)} mm`); } }
      was[i] = { x: p.x, z: p.z, feet: p.feet.map((f) => f && { ...f }) };
    }
    if (Math.round(s * 60) % 6 === 0) for (let i = 0; i < CAST; i++) for (let j = i + 1; j < CAST; j++) if (about(i, s) && about(j, s) && !(danced(i, s) && danced(j, s)) && P[i].x * AISLE.gx + P[i].z * AISLE.gz < 3.4) { const d = hypot(P[i].x - P[j].x, P[i].z - P[j].z), need = 0.022 * (SIZE[i] + SIZE[j]); if (d / need < tight) tight = d / need; if (d < need) close.push(`${i} and ${j} at ${s.toFixed(1)}: ${(d * 100).toFixed(1)} cm`); }
    if (!table.every(Number.isFinite)) nan.push(s.toFixed(2));
  }
  t.ok(!slide.length, `${CAST} rats, ${T.end} seconds: a foot on the ground stays where it is (worst ${(worst * 1000).toFixed(2)} mm a frame)${some(slide)}`);
  t.ok(!far.length, `legs reach the feet (at most ${stretch.toFixed(2)} cm short)${some(far)}`);
  t.ok(!fast.length, `nobody jumps from one place to another${some(fast)}`);
  t.ok(!close.length, `nobody walks through anybody (closest ${(tight * 100).toFixed(0)} % of two bellies)${some(close)}`);
  t.ok(!nan.length, `every bone has a place${some(nan)}`);

  const off = []; for (const [N, t0] of [[MARCH, T.organ], [AGAIN, T.bride + 0.15]]) for (const n of N) { const Q = []; play(t0 + n.t + 1e-4, Q); const [x, z] = at(HARP.s + 0.026 + n.step * 0.0205, HARP.q), p = Q[ORGANIST], d = hypot(p.x - x, p.z - z); if (d > 0.004 || p.feet.some((f) => f.y > 0.35)) off.push(`note at ${(t0 + n.t).toFixed(2)}: ${(d * 100).toFixed(1)} cm, ${p.feet.map((f) => f.y.toFixed(1))}`); }
  t.ok(!off.length, `for each of ${MARCH.length + AGAIN.length} notes he stands on the key, with both feet${some(off)}`);
  t.ok(MARCH.filter((n) => n.wrong).length === 1 && !AGAIN.some((n) => n.wrong), 'one wrong note the first time, none for the bride');
  const lit = (s) => play(s, []).candles.filter((c) => c.lit > 0.5).length; t.ok(lit(5) === GUESTS && lit(T.eyes - 0.05) === GUESTS && lit(T.eyes + 0.01) === 0 && lit(T.cat + 5) === 0 && lit(T.open) === GUESTS, 'fourteen candles, out in one moment, on again when the cat is gone');
  { const Q = [], a = play(T.dance + 9, Q), b = play(T.dance + 15.5, []), c = play(T.dance + 15.9, []), g = Q[GROOM], r = Q[BRIDE], [x, z] = at(COIN.s, 0); t.ok(hypot(g.x - x, g.z - z) < COIN.r && hypot(r.x - x, r.z - z) < COIN.r && a.coin.turn > 9 && c.coin.turn - b.coin.turn < 0.12, `both dance on a coin of ${(COIN.r * 2000).toFixed(0)} mm, ${(b.coin.turn / 6.283).toFixed(1)} turns, and it comes to rest`); }
  { let step = 0; for (let s = T.eyes; s < T.nod + 8; s += H) { const a = catAt(s), b = catAt(s + H); step = max(step, hypot(a.x - b.x, a.z - b.z) / H); } t.ok(step < 1.1, `the cat walks (at most ${step.toFixed(2)} m/s)`); }
  t.ok(SHOTS.every((q, i) => !i || q.t > SHOTS[i - 1].t) && SCENES.every((s) => sceneOf(s + 0.01) === s), 'pictures and scenes are in order');
}

// ------------------------------------------------------------- the way there
const s = await boot({ radius: 160, time: '2026-07-10T22:30:00-05:00', save: { xp: 500 }, settings: { life: 1 } }), { game: G, player: P, world: W, store, conditions } = s, C = () => store.data.counts, [cx, cz] = [STEP.x - 1.9, STEP.z + 1.85], show = G.wedding;
const label = () => G.prompts.current?.label ?? '', stand = async (x, z) => { await s.put(x, z, 0); s.run(0.3); }, scene = s.stage.scene, noon = new Date('2026-07-10T12:00:00-05:00'), dark = conditions.time;
const gone = () => [G.act && 'an act', CLOSED.box && 'a closed street', HUSHED.at && 'no animals', SHRINE.busy && 'no coin', SHRINE.dark && 'no candles', G.ambience.hush && 'no city', show.stage && 'actors', show.t >= 0 && 'a clock', abs(s.stage.zoom) > 0.5 && `zoom ${s.stage.zoom.toFixed(1)}`].filter(Boolean);
await s.go(cx, cz + 0.8); await stand(cx, cz + 0.8);
t.ok(label() === 'Leave a coin', `the coin, as ever (${label()})`);
s.tap('KeyE'); s.run(1); t.ok(C()['ext:coin'] === 1 && C()['wedding:due'] > 590 && C()['hint:wedding'] === 1, 'the coin is down, the journal has a hint, the mail takes ten minutes');
s.run(2); t.ok(label() === '', 'nothing there yet'); C()['wedding:due'] = 1; s.run(2); t.ok(C()['wedding:due'] === 0 && label() === 'Open the tiny envelope', `ten minutes later there is mail (${label()})`);
conditions.time = noon; s.run(0.5); t.ok(label() !== 'Open the tiny envelope', 'not by day'); conditions.time = dark; s.run(0.5);
await stand(STEP.x, STEP.z + 0.5); t.ok(label() !== 'Sit down on the step', 'nobody is invited who has not read the card'); await stand(cx, cz + 0.8);
s.tap('KeyE'); s.run(0.3); t.ok(G.act?.title === 'Mail' && G.act.keys.length === 2, 'the card'); s.tap('Space'); s.run(0.4); s.tap('KeyE'); s.run(0.5); t.ok(!G.act && C()['wedding:read'] === 1 && G.quests.at('wedding') === 1 && label() !== 'Open the tiny envelope', 'read, and the journal knows');
await stand(STEP.x + 0.2, STEP.z + 0.5); conditions.time = noon; s.run(0.5); t.ok(label() === '', 'by day it is only a step'); conditions.time = dark; s.run(3); t.ok(label() === 'Sit down on the step', `after dark a seat (${label()})`);

// ------------------------------------------------------- up at any second, and on
{
  const bad = []; let n = 0; const from = [P.x, P.z];
  for (let q = 1.5; q < T.end - 2; q += 6.1) {
    C()['wedding:at'] = 0; show.sit(); s.run(0.2); show.t = q; s.run(0.5, null, 1 / 30); const at0 = show.t; s.tap('KeyE'); if (G.act) bad.push(`${q}: still sitting`);
    if (!show.stage || show.scared < 0) bad.push(`${q}: nobody is startled`); s.run(3.3, null, 1 / 30); const l = gone(); if (l.length) bad.push(`${q}: left behind ${l}`); if (hypot(P.x - from[0], P.z - from[1]) > 0.3) bad.push(`${q}: not back on one's feet`);
    s.run(0.3); if (label() !== 'Sit down on the step') bad.push(`${q}: no seat (${label()})`); else { s.tap('KeyE'); s.run(0.1); if (abs(show.t - sceneOf(at0)) > 0.4) bad.push(`${q}: goes on at ${show.t}`); s.tap('KeyE'); s.run(3.3, null, 1 / 30); } n++;
  }
  t.ok(!bad.length, `up at ${n} different seconds: they freeze, they are gone, they wait, and go on with the scene${some(bad)}`);
  t.ok(s.said.some((l) => /They will wait/.test(l)), 'and it says so');
}
{
  const bad = [], ways = { teleport: async () => { await s.go(-1880, -640); }, sunrise: async () => { conditions.time = noon; s.run(4); }, act: async () => { const { sit } = await import('../../src/landmarks/shows/kit'); sit(G, { x: P.x, y: P.y, z: P.z, yaw: 0, title: 'x' }); s.run(3.5); G.leaveAct(); s.run(0.3); }, 'far away': async () => { G.leaveAct(); P.x += 200; s.run(4); } };
  for (const [k, f] of Object.entries(ways)) for (const q of [20, 99]) { conditions.time = dark; await s.go(cx, cz + 0.8); await stand(STEP.x + 0.2, STEP.z + 0.5); show.sit(); s.run(0.2); show.t = q; s.run(1.2, null, 1 / 30); if (!G.act) bad.push(`${k}: never sat`); await f(); const l = gone(); if (l.length) bad.push(`${k} at ${q}: ${l}`); }
  conditions.time = dark; t.ok(!bad.length, `broken off by ${Object.keys(ways).join(', ')}: nothing stays behind${some(bad)}`);
  t.ok(!G.animals.guests.length, 'no cat either');
}
{ // a menu, and another season in the middle
  await s.go(cx, cz + 0.8); await stand(STEP.x + 0.2, STEP.z + 0.5); C()['wedding:at'] = 0; show.sit(); show.t = 30; s.run(0.3); s.input.active = false; s.run(1); const a = show.t; s.input.active = true; const was = U.uSnow.value; U.uSnow.value = 1; s.run(1, null, 1 / 30); U.uSnow.value = was; t.ok(G.act && a < 31.5, 'a menu and a change of season do no harm'); G.leaveAct(); s.run(3.4, null, 1 / 30);
}

// ----------------------------------------------------------------- all of it
{
  const notes = []; const tone = audio.tone; audio.tone = function (...a) { notes.push(a); if (!a.slice(0, 3).every(Number.isFinite) || a[1] > 0.12 || a[1] < 0) notes.bad = a; return undefined; };
  C()['wedding:at'] = 0; const xp = store.data.xp; await stand(STEP.x + 0.2, STEP.z + 0.5); show.sit(); let most = 0, cam = 9, n = 0; const E = s.stage.camera;
  s.run(T.end + 4, () => { if (show.t > 3 && show.t < T.end) { n++; cam = min(cam, E.position.y - W.surface(E.position.x, E.position.z).y); if (!Number.isFinite(E.position.x)) cam = -1; most = max(most, G.animals.guests.length); } return !G.act; }, 1 / 30); audio.tone = tone; s.run(0.5);
  t.ok(G.quests.has('wedding') && store.data.xp >= xp + 200, `seen to the end: ${n} pictures, 200 XP (${xp}, then ${store.data.xp})`); t.ok(!notes.bad && notes.length > 300, `${notes.length} tones, none too loud${notes.bad ? `: ${notes.bad}` : ''}`);
  t.ok(cam > 0.03, `the lens never goes into the ground (${(cam * 100).toFixed(0)} cm)`); t.ok(most === 1 && !gone().length, `one cat, and an empty street afterwards${some(gone())}`);
  t.ok(label() !== 'Sit down on the step', 'it is not given twice'); let hat = null; for (const l of Object.values(await import('../../src/game/looks'))) if (Array.isArray(l)) hat ??= l.find((q) => q.id === 'bottlecap'); t.ok(hat?.need?.quest === 'wedding' && hat.need.text === '???', 'a bottle cap to wear');
}
{ // afterwards: the pram, one night in five, and scratches on the coin
  const root = G.sites.live.get('wedding').root, find = (n) => root.getObjectByName(n) ?? root.children.find((o) => o.name === n), pram = find('wedding-pram'); t.ok(find('wedding-scratches').visible, 'the coin has scratches');
  C()['wedding:pram'] = 0; await stand(cx + 4, cz + 1); s.run(20, null, 1 / 30); const own = (day() * 7 + 3) % 5 === 0; t.ok(!pram.visible, 'they do not come out on the night itself'); C()['wedding:day'] = -1; let nights = 0; for (let d = 0; d < 100; d++) nights += ((d * 7 + 3) % 5 === 0) ? 1 : 0; t.ok(nights === 20, `a pram on one night in five${own ? ', this one among them' : ''}`);
  C()['wedding:pram'] = -1; let seen = 0; s.run(70, () => { if (pram.visible) seen++; }, 1 / 30); t.ok(seen > 1200 && !pram.visible, `they come by, nod and go home (${(seen / 30).toFixed(0)} s)`); C()['wedding:pram'] = 0;
}
{ // what it costs
  C()['wedding:at'] = 0; delete store.data.quests.wedding; await stand(STEP.x + 0.2, STEP.z + 0.5); s.run(1); show.sit(); show.t = 88; s.run(0.5); const g = show.stage, tris = g.triangles, calls = g.root.children.filter((o) => o.visible).length + 2; let k = 0; const ms = work(() => { for (; k < 300; k++) g.set(20 + k / 5, 0.016, k); }) / 300; t.ok(tris < 28600 && calls <= 14, `${tris} triangles and the cat, ${calls} draw calls`); t.ok(ms < 4, `${ms.toFixed(2)} ms a frame`); G.leaveAct(); s.run(3.4, null, 1 / 30); t.ok(!gone().length, 'and away');
}
t.done();
