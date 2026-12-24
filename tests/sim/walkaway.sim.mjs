// Walk, with bad manners: the lamp goes out at the worst moments, one walks away, day breaks, one is gone in the middle of it.
import { boot, suite } from './boot.mjs';
import { tales } from '../../src/landmarks/walk';
import { follow, keyed } from './walkbot.mjs';

const t = suite('walkaway'), s = await boot({ radius: 200, time: '2026-06-21T22:40:00-05:00' }), { game: g, player: P } = s, T = tales[0], n = s.store.data.counts;
const TALK = process.env.WALK_TALK;
const start = async (stage = 0) => { g.garage.lamp(false); delete s.store.data.quests.walk; for (const k of Object.keys(n)) if (/walk/.test(k)) delete n[k]; if (stage) n['walk:at'] = stage; await s.put(-1150, -2850, 0); s.run(0.3); };
const us = { player: P, garage: g.garage, world: s.world, quests: g.quests, frame: (dt) => s.frame(dt) }, walk = (o = {}) => follow(us, T, { tell: TALK ? (l) => console.log(...l) : undefined, ...o });

const { max } = Math;
const DAY = new Date('2026-06-21T13:00:00-05:00'), NIGHT = new Date('2026-06-21T22:40:00-05:00'), OPEN = () => T.on && T.M.show;
const begin = { 0: [-1157, -3003], 2: [-1156, -3100], 3: [-1157, -3146], 4: [-1158.5, -3218], 5: [-1158.5, -3280] };
const from = async (stage) => { await start(stage); await s.put(...begin[stage], 0); s.run(1); };
{ // With the keys, round trunks and people, E where it says Light: as somebody plays it.
  await start(); await s.put(-1153, -3003, 0); s.run(1); const r = keyed(s, T, { tell: TALK ? (l) => console.log(...l) : undefined }); t.ok(r.done, `with W, the mouse and one E from the crossing to the seventh row in ${r.time.toFixed(0)} s (${r.log.at(-1)})`);
}
{ // Off at the worst moments: 50 times on open ground. He is back at the wall, and the walk goes on.
  let off = 0, back = 0, ok = true; await from(0); let until_ = -1; const r = walk({ most: 900, lamp: (time) => { if (off < 50 && T.M.at.mode === 'free' && T.now === 'in the light' && time > until_ + 1.6 + (off % 7) * 0.4) { off++; until_ = time + (off % 3 ? 1.8 : 0.5); } return time > until_; }, until: () => { if (T.now === 'gone') back++; if (!(T.M.fade >= 0 && T.M.fade <= 1) || !Number.isFinite(T.man.S + T.M.at.x + T.M.at.z)) ok = false; return off >= 50 && T.stage >= 2; } });
  t.ok(off >= 50 && back > 0 && ok && T.stage >= 2, `the lamp goes out ${off} times, and he gets over the lot all the same after ${r.time.toFixed(0)} s`);
}
{ // Left alone in every stretch: he sits down, and gets up again when somebody comes. The next evening he is where he was.
  const res = [];
  for (const stage of [0, 2, 3, 4, 5]) {
    await from(stage); walk({ most: stage === 2 ? 14 : 9 }); const was = T.stage, x = P.x, z = P.z; let ok = OPEN(); P.x = -1215; P.z = z; s.run(45); ok &&= T.on; const S1 = T.man.S + T.M.at.off, sat = T.now;
    s.conditions.time = DAY; s.run(5); ok &&= !T.on && !T.M.show && !T.H.show; s.conditions.time = NIGHT; s.run(3); ok &&= T.on && T.stage >= was; P.x = x; P.z = z; const r = walk({ most: 200, until: () => T.stage > max(1, was) || T.now === 'doors' }); res.push(`${stage}: ${sat} at ${S1.toFixed(0)}${ok && r.time < 199 ? '' : ' FAILED ' + r.log.at(-1) + ok}`); 
  }
  t.ok(res.every((q) => !/FAILED/.test(q)), `walked away from, then a day, then on to the next stretch (${res.join('; ')})`);
}
{ // Gone from one moment to the next, in the middle of everything: nothing stays, nothing is lost.
  let bad = ''; for (const [stage, now] of [[0, 'seen'], [0, 'in the light'], [0, 'ride'], [2, 'chase'], [2, 'letter'], [3, 'curb'], [5, 'doors'], [5, 'two']]) {
    await from(stage); const r = walk({ until: () => T.now === now }); s.run(0.4); await s.put(400, -2200, 0); s.run(1);
    if (T.now !== 'nothing' && T.now !== now || T.root.visible || g.claims.by('musicbox') === 'walk' || g.stage.scene.getObjectByName('walk')) bad += ` ${now}(${T.now}, ${T.root.visible}, ${g.claims.by('musicbox')})`;
    if (T.finishing || T.lit || T.perch) bad += ` ${now} leaves a flag`;
    if (r.time > 400) bad += ` ${now} never came`;
  }
  t.ok(!bad, `a teleport out of eight moments leaves nothing behind${bad}`);
}
t.done();
