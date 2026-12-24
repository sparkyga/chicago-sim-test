// What landings on the star are worth, by how well somebody judges the start, the braking and the middle of the lane.   node .v2/tools/plane/run.mjs .v2/tools/plane/lands.mjs
import { boot, dice } from '@/tests/sim/boot.mjs';
import { ENTRY, MARK } from '@/src/landmarks/seaplanes/landing';
const s = await boot({ save: { xp: 0 }, settings: { life: 0 } }), { game, garage: G, input: I } = s, settle = async (ok) => { for (let i = 0; i < 4000 && !ok(); i++) { s.frame(); await new Promise((r) => setImmediate(r)); } }, gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28319 * r());
const who = game.locals.list.find((l) => l.id === 'seaplane-mechanic'); await s.put(who.x + 0.6, who.z - 1.4); who.then(game); await new Promise((r) => setImmediate(r)); s.run(0.3); s.tap('Digit2'); await new Promise((r) => setImmediate(r)); await settle(() => !!game.act);
const land = (o, seed) => {
  const r = dice(seed), at = ENTRY + o.bias + gauss(r) * o.start, eye = 1 + gauss(r) * o.brake, side = gauss(r) * o.side; I.set('KeyR', true); s.run(0.6); I.set('KeyR', false); s.run(0.1); game.store.data.best.landing = 0; const n0 = game.store.data.counts['rounds:landing'] ?? 0, v = G.current, f = v.flight; let look = 0, on = false;
  for (let q = 0; q < 70 * 60 && (game.store.data.counts['rounds:landing'] ?? 0) === n0; q++) { const d = MARK.z - v.z; if (!v.grounded) { I.set('KeyC', d < at); I.set('KeyS', d < at); f.aimYaw = Math.PI + Math.max(-0.35, Math.min(0.35, (v.x - MARK.x - side) * -0.012)); } else { I.set('KeyC', false); if ((look -= 1 / 60) < 0) { look = o.think; const stop = (f.v * f.v) / (2 * 5.6) * eye * (1 + gauss(r) * o.brake); on = o.smart ? stop > d - 1 || d < 1 : true; } I.set('KeyS', on); } s.frame(); if (d < -340) break; }
  I.set('KeyC', false); I.set('KeyS', false); return game.store.data.best.landing ?? 0;
};
for (const [name, o] of [['first try, brakes all the time', { bias: -20, start: 70, brake: 0.3, side: 5, think: 0.4, smart: false }], ['some feeling for it', { bias: 0, start: 35, brake: 0.2, side: 3, think: 0.25, smart: true }], ['practised', { bias: 0, start: 15, brake: 0.09, side: 1.5, think: 0.15, smart: true }]]) { const l = []; for (let k = 1; k <= 12; k++) l.push(land(o, k * 17)); l.sort((a, b) => a - b); console.log(name.padEnd(32), l.join(' '), ' median', l[6]); }
process.exit(0);
