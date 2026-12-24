// Nothing to nothing: the chair in center field, the story as numbers, every way to break it off. That the board is afterwards what it was before, pixel for pixel, is tried in tests/browser/zero.cjs.
import { boot, pause, suite } from './boot.mjs';
import { audio } from '../../src/core/audio';
import { QUESTS } from '../../src/game/quests';
import { GLOW } from '../../src/landmarks/wrigley/faces';
import { DOWN } from '../../src/landmarks/wrigley/light';
import { CHAIR, WALL } from '../../src/landmarks/wrigley/zero/chair';
import * as S from '../../src/landmarks/wrigley/zero/story';

const NIGHT = '2026-01-17T22:30:00-06:00', t = suite('zero'), some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}${l.length > 6 ? ` and ${l.length - 6} more` : ''}` : '');

// ---------------------------------------------------------------- the story by itself
{
  const bad = []; let hands = 0, low = 1;
  for (let k = 0; k <= S.LENGTH * 60; k++) {
    const s = k / 60, l = S.cast(s), h = S.hands(s); hands = Math.max(hands, h.length);
    if (h.filter((q) => q.left).length > 3 || h.filter((q) => !q.left).length > 3) bad.push(`${s.toFixed(1)} s: more than three pairs of hands`);
    for (const a of l) if (Object.values(a).some((v) => typeof v === 'number' && !Number.isFinite(v)) || a.x < 40 || a.x > 1240 || a.y < 120 || a.y > 240) bad.push(`${s.toFixed(1)} s: ${a.s} at ${a.x}, ${a.y}`);
    for (const q of h) if (![q.x, q.y, q.a, q.out].every(Number.isFinite) || q.x < 40 || q.x > 1262) bad.push(`${s.toFixed(1)} s: a hand at ${q.x.toFixed(0)}`);
    if (s > S.MOMENTS.hung && s < S.WAVES.ten[0]) low = Math.min(low, l.filter((a) => a.gold && a.s === '0').length);
  }
  t.ok(!bad.length, `every sixtieth of ${S.LENGTH} s: everybody stands on the board, at most ${hands} hands${some(bad)}`);
  t.ok(low === 1, 'from its first second to the great ten there is always one golden zero');
  // Nobody jumps: from picture to picture nothing on the board moves farther than a leap allows.
  let worst = 0, who = ''; const was = new Map();
  for (let k = 0; k <= S.WAVES.ten[0] * 60; k++) { const s = k / 60, seen = new Map(); S.cast(s).forEach((a) => { const id = `${a.s}${a.gold && a.s === '0' ? 'z' : ''}`; if (S.cast(s).filter((b) => b.s === a.s).length === 1) seen.set(id, a); }); for (const [id, a] of seen) { const b = was.get(id); if (b && !(s > S.AT.years && s < 62.7)) { const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > worst) { worst = d; who = `${a.s} at ${s.toFixed(2)} s`; } } } was.clear(); for (const [id, a] of seen) was.set(id, a); }
  t.ok(worst < 13, `no jumps: ${worst.toFixed(1)} pixels at most between two pictures (${who})`);
  const shown = (s) => S.cast(s).filter((a) => a.down < 0.05 && a.flip > 0.9).map((a) => a.s).join('');
  t.ok(shown(S.yearAt(0) + 1).startsWith('1908') && shown(S.yearAt(37) + 0.5).startsWith('1945') && shown(S.YEARS_END + 0.4).startsWith('2015'), 'the years run from 1908 to 2015');
  const count = (s) => S.PLACES.filter((i) => { const v = S.plate(i, s); return ((v >> 4) & 15) === S.PIC.zeros && !(v & 15); }).length, goats = (s) => S.PLACES.filter((i) => !S.GOATS.includes(i) && ((S.plate(i, s) >> 4) & 15) === S.PIC.goat).length;
  t.ok(new Set(S.PLACES).size === 107 && count(S.YEARS_END + 0.6) === 107 && count(S.yearAt(0) + 1) === 0, `${count(S.YEARS_END + 0.6)} zeros in the end, one for every season`);
  t.ok(goats(S.yearAt(37) + 0.5) === 1 && goats(S.yearAt(37) - 0.1) === 0 && goats(S.yearAt(38) + 0.1) === 0, 'one plate is a goat in 1945, for one beat');
  { const g = (s) => S.GOATS.filter((i) => S.plate(i, s) === S.PIC.goat * 272).length; t.ok(g(S.yearAt(37) + 0.5) === 32 && g(S.yearAt(37) - 0.05) === 0 && g(S.yearAt(38) + 0.1) === 0 && S.GOATS.every((i) => !S.PLACES.slice(0, 37).includes(i)), 'and below it, just as long, one looks out of 32 plates'); }
  let most = 0; for (let s = 0; s < S.LENGTH; s += 1 / 60) { const w = S.wave(s); if (!w) continue; const [a, d] = S.WAVES[w]; let n = 0; for (let i = 0; i < 240; i++) { const u = (s - a - S.order(w, Math.floor(i / 30), i % 30) * d) / S.TURN; if (u > 0 && u < 1) n++; } most = Math.max(most, n); }
  t.ok(most <= 60, `in the great waves at most ${most} plates turn at once`);
  const read = (s) => S.cast(s).sort((a, b) => a.x - b.x).map((a) => a.s).join('');
  t.ok(read(97.8) === '10' && read(108.2) === 'THEEDN' && read(112) === 'THEEND', `one and zero are ten (${read(97.8)}); ${read(108.2)} becomes ${read(112)}`);
}

// ---------------------------------------------------------------- in the park
let s = await boot({ radius: 200, time: NIGHT, save: { xp: 5000, quests: { goat: 1 }, counts: { 'kit:old': 2 } } }), { game: G, player: P, world: W, store, stage, conditions } = s;
const Z = () => stage.scene.getObjectByName('ballgame').userData.zero, B = () => stage.scene.getObjectByName('ballgame').userData.batting, offered = () => G.prompts.current?.label ?? '', glow = GLOW.value;
/** Beside the chair. */
const chair = async () => { await s.put(CHAIR.x + 0.9, CHAIR.z + 0.5, CHAIR.yaw); s.run(0.3); };
const sit = async () => { await chair(); s.tap('KeyE'); await pause(2); s.run(0.1); return !!G.act; };
/** Everything as before. */
const calm = () => {
  s.run(2.2, null, 1 / 30); const l = [];
  if (G.act) l.push('still busy'); if (Z().t !== null || Z().closing) l.push('the story runs on'); if (DOWN.value) l.push('the floodlights are down'); if (GLOW.value !== glow) l.push(`the board glows by ${GLOW.value}`);
  if (document.body.classList.contains('story') || document.body.classList.contains('still')) l.push('no interface'); if (G.claims.by('wrigley')) l.push(`${G.claims.by('wrigley')} has the park`);
  const C = Z().cast; if (C && (C.mast.visible || C.root.children.some((o) => o.visible))) l.push('hands or a flag are out'); if (Math.abs(stage.zoom) > 0.5) l.push(`the lens is at ${stage.zoom.toFixed(1)}`);
  const f = W.floor(P.x, P.z, P.y + 0.6); if (Math.abs(P.y - f.y) > 0.3 || Math.abs(P.eyeY - P.y - 1.66) > 0.05) l.push('off the ground');
  const q = [P.x, P.z]; let far = 0; for (let k = 0; k < 4 && far < 0.5; k++) { [P.x, P.z] = q; P.yaw = k * 1.571; s.hold(['KeyW'], 0.5); far = Math.max(far, Math.hypot(P.x - q[0], P.z - q[1])); } if (far < 0.5) l.push('cannot walk'); [P.x, P.z] = q; s.run(0.05);
  return l;
};
{
  const pin = QUESTS.find((q) => q.id === 'zero'); await chair();
  t.ok(Math.hypot(pin.x - CHAIR.x, pin.z - CHAIR.z) < 3 && Z().state === 'night' && offered() === 'Sit down', `the pin is at the chair, and it says "${offered()}"`);
  t.ok(Math.hypot(WALL.x - CHAIR.x, WALL.z - CHAIR.z) > 8 && Math.hypot(WALL.x - CHAIR.x, WALL.z - CHAIR.z) < 40, `folded it leans on the wall ${Math.hypot(WALL.x - CHAIR.x, WALL.z - CHAIR.z).toFixed(0)} m ahead`);
}
{
  const heard = []; for (const f of ['tone', 'hiss']) { const was = audio[f].bind(audio); audio[f] = (...a) => { heard.push(a); was(...a); }; }
  const ok = await sit(), xp = store.data.xp; let at = 0, music = G.act?.music, people = 0; const claps = [];
  t.ok(ok && Z().t !== null && G.claims.by('wrigley') === 'zero' && music === 'none', `sat down: "${G.act?.title}", the soundtrack is silent and the park is taken`);
  s.run(1); people = stage.scene.getObjectByName('ballgame').userData.crowd.fans.length; t.ok(people === 0, 'nobody else is in the seats');
  while (G.act && at < 140) { s.frame(1 / 30); at += 1 / 30; if (claps.length < 40 && Math.floor(at / 3) > claps.length) { const n = heard.length; s.tap('Space'); claps.push(heard.length > n || heard.length === n); } if (Math.round(at * 30) % 300 === 0) await pause(); }
  t.ok(Math.abs(at - S.LENGTH) < 3 && G.quests.has('zero') && store.data.xp - xp >= 150, `seen to the end after ${at.toFixed(0)} s, clapping all the way: ${store.data.xp - xp} XP`);
  t.ok(heard.length > 400 && heard.flat().every((v) => typeof v !== 'number' || Number.isFinite(v)), `${heard.length} noises, all of them sound numbers`);
  const l = calm(); s.run(5); t.ok(!l.length && s.said.some((q) => String(q).includes('Most people leave after nine')), `afterwards everything is as before, and Emmett has a word to say${some(l)}`);
}
{
  // Up again at every second, by E.
  const wrong = [];
  for (let k = 0; k < S.LENGTH; k += 3) { if (!(await sit())) { wrong.push(`${k} s: no chair (${offered()})`); continue; } G.act.cues.skip(k); s.run(0.35, null, 1 / 30); s.tap('KeyE'); if (G.act) wrong.push(`${k} s: does not get up`); const l = calm(); if (l.length) wrong.push(`${k} s: ${l.join(', ')}`); }
  t.ok(!wrong.length, `up again at 38 different seconds, nothing is left behind${some(wrong)}`);
}
{
  const wrong = [], ways = { teleport: async () => { G.goTo(-1880, -640); await s.go(-1880, -640); }, menu: async () => { s.input.active = false; const a = Z().t; s.run(3); if (Math.abs(Z().t - a) > 0.1) wrong.push('the story runs behind a menu'); s.input.active = true; s.tap('KeyE'); }, dawn: async () => { conditions.time = new Date('2026-01-18T09:00:00-06:00'); s.run(2); if (Z().t === null) wrong.push('the sun ends the story'); s.tap('KeyE'); conditions.time = new Date(NIGHT); s.run(1); } };
  for (const [n, f] of Object.entries(ways)) { await sit(); G.act.cues.skip(75); s.run(0.4); await f(); const l = calm(); if (l.length) wrong.push(`${n}: ${l.join(', ')}`); }
  t.ok(!wrong.length, `a teleport, a menu and a sunrise in the middle${some(wrong)}`);
}
{
  conditions.time = new Date('2026-06-21T13:00:00-05:00'); await chair(); s.run(1.5); const label = offered(), state = Z().state; let asked = null; const ask = G.ask; G.ask = async (who, line) => { asked = `${who}: ${line}`; return null; }; s.tap('KeyE'); await pause(5); s.run(0.3); G.ask = ask;
  t.ok(state === 'day' && label === 'Sit down' && asked?.includes('After dark') && !G.act, `by day there is a tag on it: "${asked}"`); conditions.time = new Date(NIGHT); s.run(1);
  G.claims.take('wrigley', 'hawk'); await chair(); s.run(0.5); const away = Z().state, none = offered(); G.claims.give('wrigley', 'hawk'); await s.put(-470, -3115, 2); s.run(1); await chair(); s.run(1);
  t.ok(away === 'away' && none !== 'Sit down' && offered() === 'Sit down', 'while somebody else has the park it is folded at the wall, and back afterwards');
}
{
  // V in the middle: one looks at the board and not at the grass.
  store.data.camera.foot = 'third'; await sit(); G.act.cues.skip(20); s.run(0.4); s.tap('KeyV'); s.run(0.5); const first = G.first, pitch = P.pitch; s.tap('KeyV'); s.run(0.3); s.tap('KeyE'); s.run(2.4); t.ok(first && pitch > 0.3 && pitch < 0.55 && P.pitch < 0.1, `V looks up at the board (${pitch.toFixed(2)}), and whoever gets up looks ahead again`);
}
{
  await chair(); G.claims.take('waveland', 'siren'); s.run(0.2); const n = s.said.length; s.tap('KeyE'); await pause(2); s.run(0.2); const no = !G.act && s.said.slice(n).some((l) => String(l).includes('Not now')); G.claims.give('waveland', 'siren');
  t.ok(no, 'while the siren howls next door a hand says not now');
}
{
  // Batting after the story: everybody is back.
  await sit(); s.run(2); s.tap('KeyE'); s.run(2.5); const crowd = stage.scene.getObjectByName('ballgame').userData.crowd; const gone = crowd.away; await s.put(-1880, -640); s.run(0.5); await s.put(CHAIR.x - 20, CHAIR.z + 20); s.run(1);
  t.ok(gone && !crowd.away && !B().on, 'the seats stay empty until one has been away');
}
t.done();
