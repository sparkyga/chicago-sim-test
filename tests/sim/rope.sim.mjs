// Double Dutch in Stanton Park: the rules, the ropes and the legs between them, and everything that can happen to a round.
import { boot, dice, pause, suite, THREE } from './boot.mjs';
import { fresh, rope } from './scenes.mjs';
import { ASLANT, BEAT, HOWARD, Judge, RHYME, Skip, SLAPS, WIDE } from '../../src/landmarks/arcade/rope/rules';
import { ropes } from '../../src/landmarks/arcade/rope';
import { spot } from '../../src/landmarks/arcade/rope/chalk';
import { PAD } from '../../src/landmarks/arcade/rope/scene';
import { C as K } from '../../src/world/classes';
import { fromGrid, numbers } from '../../src/game/grid';
import { B as BONE } from '../../src/anim/rig';

const t = suite('rope');
// ---- the rules
{
  const end = SLAPS.at(-1), n = SLAPS.length; t.ok(end.at === HOWARD && n === 128 + 4 && end.t > 55 && end.t < 75, `${n} slaps and ${end.t.toFixed(0)} seconds to Howard Street, the last one ${(60 / end.gap).toFixed(0)} a minute`);
  t.ok(SLAPS.every((s, i) => !i || Math.abs(s.t - SLAPS[i - 1].t - SLAPS[i - 1].gap) < 1e-9) && SLAPS.filter((s) => s.extra).length === 4, 'one more slap for each of four streets that run aslant');
  /** Somebody who presses `late` seconds after every slap, give or take. */
  const round = (seed, scatter, late = 0, fps = 0, judge = new Judge()) => { const r = dice(seed), g = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.2832 * r()), k = new Skip(judge); for (const s of SLAPS) { const at = s.t + late + scatter * g(); if (k.over) break; if (fps) for (let f = Math.floor(s.t * fps); f < at * fps; f++) if (f / fps > (k.last ?? 0)) k.run(Math.min(at, f / fps)); k.press(at); } if (!k.over) k.run(1e9); return k; };
  const mid = (s, l = 0, fps = 0) => { const a = Array.from({ length: 41 }, (_, i) => round(i * 17 + 3, s, l, fps).address).sort((x, y) => x - y); return a[20]; };
  const m = [0, 0.03, 0.045, 0.06, 0.09].map((s) => mid(s)); t.ok(round(1, 0).done && m[0] === HOWARD, 'whoever never errs gets to Howard Street');
  t.ok(m[1] >= 4000 && m[2] >= 2800 && m[3] >= 1500 && m[4] < 1600, `half of the rounds get to ${m.join(', ')} with 0, 30, 45, 60 and 90 ms of scatter`);
  t.ok(mid(0.03, 0.07) >= 2800, `a device that is 70 ms late still gets to ${mid(0.03, 0.07)}`);
  t.ok([30, 60, 144].every((f) => mid(0.05, 0, f) === mid(0.05)), 'the same at 30, 60 and 144 frames');
  const twice = new Skip(); twice.press(0); t.ok(!twice.press(0.03) && !twice.over, 'a key that bounces is one press'); twice.press(0.3); t.ok(twice.over && twice.fault === 'early' && twice.address === 1250, 'a second hop between two slaps ends it');
  let mash = 0; for (let i = 0; i < 60; i++) { const k = new Skip(), r = dice(i); for (let q = r() * 0.1; !k.over && q < 80; q += 0.14 + 0.02 * r()) k.press(q); mash = Math.max(mash, k.address); } t.ok(mash <= 1300, `hammering the button gets to ${mash}`);
  const slow = new Skip(); slow.run(WIDE - 0.001); t.ok(!slow.over, 'a slap waits'); slow.run(WIDE + 0.001); t.ok(slow.over && slow.address === 1200, 'but not for long');
  t.ok(RHYME.every(([s, l]) => l.toLowerCase().includes(s.toLowerCase())), 'every line names its street');
}
// ---- the place
const s = await boot({ settings: { life: 0 } }), { game: G, player: P, store, conditions: C, input: I, world: W } = s, R = ropes.it, day = C.time, night = new Date('2026-06-21T22:40:00-05:00');
{
  // Where the slanting streets cross Halsted, on the map.
  const A = G.atlas, id = (w) => A.names.findIndex((q) => q.includes(w)), off = Object.entries(ASLANT).map(([n, w]) => { const l = A.corners(id('Halsted'), id(w)).map(([x, z]) => numbers(x, z).n), k = l.reduce((q, v) => (Math.abs(v - n) < Math.abs(q - n) ? v : q), 0); return [w, k, Math.abs(k - n)]; });
  t.ok(off.every(([, , d]) => d <= 50), `on the map they cross Halsted where the ropes say: ${off.map(([w, k]) => `${w} at ${k.toFixed(0)}`).join(', ')}`);
  await fresh(s, 402, 1584); s.run(1); t.ok(R.two.length === 2 && R.pair.names[0] === 'Nia' && R.two[0].scale < 0.9, 'two girls turn by day'); t.ok(G.prompts.current?.label === 'Jump in', 'and there is a gap'); t.ok(G.quests.at('rope') === 0 && !G.quests.has('rope'), 'an open quest');
  let slaps = 0, was = 0; for (let i = 0; i < 600; i++) { s.frame(); const k = Math.floor(R.p); if (k !== was) slaps++; was = k; } t.ok(Math.abs(slaps - 10 / BEAT) < 2, `${slaps} slaps in ten seconds`);
  let inside = 9; for (let a = 0; a < 12; a++) { const x = PAD.x + 3.2 * Math.cos(a * 0.5236), z = PAD.z + 3.2 * Math.sin(a * 0.5236); await fresh(s, x, z, Math.atan2(x - PAD.x, z - PAD.z)); s.hold('KeyW', 2, () => { const u = (PAD.z - P.z) / 2, v = (P.x - PAD.x) / 1.32; inside = Math.min(inside, Math.hypot(u, v)); }); } t.ok(inside > 0.93, `nobody walks through the ropes (${inside.toFixed(2)})`);
  await s.go(700, 1583); C.time = night; await fresh(s, 402, 1584); s.run(1); t.ok(R.pair.names[0] === 'Denise' && R.two[0].scale > 0.9, 'after eight in the evening two women'); t.ok(s.said.some((l) => l.includes('girls are in bed')), 'who say why'); await s.go(700, 1583); C.time = day;
}
// ---- ropes and legs
/** How near the ropes come to the player: to the soles, and to everything else, in metres. Points along the bones against the pieces of the ropes. */
const bones = [['thighR', 'shinR'], ['shinR', 'footR'], ['thighL', 'shinL'], ['shinL', 'footL'], ['hips', 'spine'], ['spine', 'neck'], ['neck', 'head'], ['upperR', 'foreR'], ['foreR', 'handR'], ['upperL', 'foreL'], ['foreL', 'handL']], a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Vector3(), n = [0, 0, 0], inv = new THREE.Matrix4();
const near = () => {
  const A = G.avatar, M = A.root; M.updateMatrixWorld(true); R.cords.root.updateWorldMatrix(true, false); inv.copy(R.cords.root.matrixWorld).invert().multiply(M.matrixWorld); let best = 9, foot = 9; const J = (name, o) => { A.joint(name, n); return o.set(...n).applyMatrix4(inv); };
  for (const L of R.cords.pts) for (const p of L) { for (const [u, v] of bones) { J(u, a); J(v, b); const l = b.clone().sub(a), k = Math.min(1, Math.max(0, p.clone().sub(a).dot(l) / l.lengthSq())); best = Math.min(best, q.copy(a).addScaledVector(l, k).distanceTo(p)); } for (const f of ['footR', 'footL', 'toeR', 'toeL']) { J(f, a); foot = Math.min(foot, a.distanceTo(p)); } }
  return [best, foot];
};
{
  const names = Object.keys(BONE); t.ok(bones.flat().every((k) => names.includes(k)), `bones ${bones.flat().filter((k) => !names.includes(k)).join() || 'found'}`);
  for (const [off, to, label] of [[0, 1900, 'on the slap'], [0.09, 1900, '90 ms late'], [-0.09, 1900, '90 ms early'], [0, 5400, 'fast']]) {
    R.judge.late = 0; R.judge.first.length = 0; await rope(s, to === 5400 ? 4600 : 0, off); let m = 9, f = 9, worst = ''; const each = () => { const [x, y] = near(); if (x < m) { m = x; worst = `${R.stage} at ${R.p.toFixed(2)}`; } f = Math.min(f, y); };
    for (let i = 0; i < 1500 && (R.stage === 'in' || R.stage === 'jump'); i++) { const Z = R.skip; if (Z && Z.address >= to) break; if (Z && R.stage === 'jump' && !Z.over && R.t + 1 / 60 >= SLAPS[Z.i].t + off + 0.03) { R.button.fake = 0; I.set('Space', true); s.frame(); I.set('Space', false); } else s.frame(); each(); if (i % 60 === 0) await pause(); }
    t.ok(R.stage === 'jump' && m > 0.075 && f > 0.055, `${label}: the ropes stay ${(m * 100).toFixed(0)} cm from every bone and ${(f * 100).toFixed(0)} cm from the feet (nearest ${worst}), ${R.stage}`); G.leaveAct(); s.run(0.3);
  }
}
// ---- a round
const till = async (f, most = 20) => { for (let i = 0; i < most * 60; i++) { if (f()) return true; s.frame(); if (i % 60 === 0) await pause(); } return f(); }, tap = () => { R.button.fake = 0; I.set('Space', true); s.frame(); I.set('Space', false); };
{
  R.judge.late = 0; R.judge.first.length = 0; store.data.best = {}; store.data.counts = {}; delete store.data.quests.rope;
  await rope(s, 1700); t.ok(R.stage === 'jump' && G.act.note.includes('North'), `jumping, at ${G.act.note}`); await till(() => R.stage === 'rest'); const n = store.data.best.rope; t.ok(n === 1700 && store.data.counts['rope:last'] === n && G.quests.has('rope') && G.games.medal('rope') === 1, `a miss ends it at ${n}: bronze, and the quest`); t.ok(s.said.some((l) => l.includes("That's the rope.")), "that's the rope"); t.ok(G.act.keys[0].label === 'Again', 'again?');
  tap(); t.ok(await till(() => R.stage === 'wait'), 'once more, from where one waits'); s.run(0.31); { const w = R.turn(); for (let i = 0; i < 200 && Math.abs(((R.turn() / 2) % 1) - 0.5) > 0.05; i++) s.frame(); void w; } tap(); await till(() => R.stage === 'trip'); t.ok(R.caught && !R.skip, 'at the wrong moment a rope is in the way'); await till(() => R.stage === 'rest'); t.ok(store.data.best.rope === n && G.games.rounds('rope') === 1, 'and that is no round');
  s.tap('KeyE'); s.run(0.4); t.ok(!G.act && Math.hypot(P.x - PAD.x, P.z - PAD.z) > 1.4, 'E leaves, beside the ropes');
  await rope(s, HOWARD); await till(() => R.stage === 'rest', 8); t.ok(store.data.best.rope === HOWARD && s.said.some((l) => l.includes('Evanston')), 'all the way: Evanston, and no farther'); s.tap('KeyE'); s.run(0.3);
}
{
  const bad = []; const clean = () => !G.act && R.stage === 'idle' && s.stage.zoom === 0 && !document.body.classList.contains('playing');
  for (const way of ['teleport', 'leave', 'menu']) for (const at of ['out', 'wait', 'in', 'jump', 'trip', 'rest']) {
    if (at === 'out') { await fresh(s, 402, 1584); s.run(0.3); s.tap('KeyE'); } else if (at === 'wait') { await rope(s, 0); G.leaveAct(); await fresh(s, 402, 1584); s.run(0.3); s.tap('KeyE'); await till(() => R.stage === 'wait'); } else { await rope(s, at === 'in' ? 0 : 1400); await till(() => R.stage === at); }
    if (R.stage !== at) bad.push(`no ${at}, ${R.stage}`);
    if (way === 'teleport') { await s.go(700, 1583); s.run(0.3); } else if (way === 'leave') s.tap('KeyE'); else { const p = R.p; I.active = false; s.run(2); I.active = true; if (at !== 'wait' && at !== 'trip' && at !== 'rest' && at !== 'out' && R.p - p > 6) bad.push(`the ropes went on in the menu, ${at}`); G.leaveAct(); }
    s.run(0.3); if (!clean()) bad.push(`${way} at ${at}: ${R.stage}`);
  }
  t.ok(!bad.length, `teleport, E and a menu at six moments${bad.length ? `: ${bad.join('; ')}` : ''}`);
}
// ---- the chalk on Halsted Street
{
  const miss = []; let found = 0;
  for (let n = 1250; n <= 3750; n += 250) { store.data.counts['rope:last'] = n; await s.go(...fromGrid(n, 'N', 790, 'W')); const p = spot(G, n); if (!p) { miss.push(n); continue; } await fresh(s, p[0], p[2]); s.run(1.2); const q = numbers(p[0], p[2]); if (W.surface(p[0], p[2]).cls !== K.SIDEWALK || Math.abs(q.n - n) > 40 || q.w < 748 || q.w > 812) miss.push(`${n} (class ${W.surface(p[0], p[2]).cls}) is at ${q.n.toFixed(0)} N ${q.w.toFixed(0)} W`); else found++; }
  t.ok(found === 11 && !miss.length, `${found} of 11 numbers are on the sidewalk of Halsted Street${miss.length ? `, not ${miss.join(', ')}` : ''}`); t.ok(s.said.some((l) => l.includes('how far you jumped')), 'and whoever finds the mark is told');
}
t.done();
