// What a minute of tricks is worth, flown by people who know little, some and all of it.   node .v2/tools/plane/run.mjs .v2/tools/plane/minute.mjs
import { boot, dice } from '@/tests/sim/boot.mjs';
import { SHOW, over } from '@/src/landmarks/seaplanes/crowd';
const s = await boot({ save: { xp: 0 }, settings: { life: 0 } }), { game, garage: G, input: I } = s, settle = async (ok) => { for (let i = 0; i < 4000 && !ok(); i++) { s.frame(); await new Promise((r) => setImmediate(r)); } };
const who = game.locals.list.find((l) => l.id === 'seaplane-mechanic'); await s.put(who.x + 0.6, who.z - 1.4); who.then(game); await new Promise((r) => setImmediate(r)); s.run(0.3); s.tap('Digit3'); await new Promise((r) => setImmediate(r)); await settle(() => !!game.act);
const key = (k, on) => I.set(k, on), KEYS = ['Space', 'KeyC', 'KeyQ', 'KeyW'];
/** The tricks as key presses: [name, seconds, keys at t]. */
const T = { roll: [1.5, (t) => [t < 0.1 && 'KeyQ']], loop: [4.6, (t) => [t < 0.12 && 'KeyQ', t < 0.12 && 'Space']], half: [4.2, (t, v) => [(t < 0.12 || (v.pitch > 2.6 && v.pitch < 3.4 && v.flight.trick && Math.floor(t * 20) % 2)) && 'KeyQ', t < 0.12 && 'Space']], edge: [2.8, (t) => [t < 2.2 && 'KeyQ']], back: [3, (t) => [t < 2.2 && 'KeyQ', t < 0.12 && 'KeyC']], low: [3.4, () => ['KeyC', 'KeyW']] };
const fly = async (list, gap, seed) => {
  const r = dice(seed); I.set('KeyR', true); s.run(0.6); I.set('KeyR', false); s.run(0.1); const v = G.current, f = v.flight, n0 = game.store.data.counts['rounds:stunts'] ?? 0; let i = 0, t = 0, wait = 1 + r();
  game.store.data.best.stunts = 0;
  for (let q = 0; q < 75 * 60 && (game.store.data.counts['rounds:stunts'] ?? 0) === n0; q++) {
    const s0 = (v.x - SHOW.x) * SHOW.tx + (v.z - SHOW.z) * SHOW.tz, d0 = (v.x - SHOW.x) * SHOW.nx + (v.z - SHOW.z) * SHOW.nz, away = Math.hypot(s0, d0 - 60);
    for (const k of KEYS) key(k, false); key('KeyW', true);
    if (wait > 0) { wait -= 1 / 60; if (!f.trick && away > 150) { const [x, z] = over(0, 60); f.aimYaw = Math.atan2(v.x - x, v.z - z); f.aimPitch = v.y > 70 ? -0.2 : v.y < 22 ? 0.2 : 0; } if (wait <= 0) { t = 0; f.aimYaw = f.aimPitch = null; if (list[i % list.length] === 'low' && v.y > 60) i++; } }
    else { const [len, press] = T[list[i % list.length]]; for (const k of press(t, v)) if (k) key(k, true); if (!f.trick && away > 260) { const [x, z] = over(0, 60); f.aimYaw = Math.atan2(v.x - x, v.z - z); } if ((t += 1 / 60) > len && !f.trick) { i++; wait = gap * (0.6 + 0.8 * r()); } }
    s.frame();
  }
  for (const k of KEYS) key(k, false); return game.store.data.best.stunts ?? 0;
};
for (const [name, list, gap] of [['only rolls', ['roll'], 1.5], ['rolls and loops, slowly', ['roll', 'loop'], 3], ['four kinds, some pause', ['loop', 'roll', 'edge', 'back'], 2], ['all six, little pause', ['loop', 'roll', 'half', 'edge', 'back', 'low'], 1], ['all six, no pause', ['half', 'edge', 'loop', 'back', 'roll', 'low'], 0.25]]) { const l = []; for (let k = 1; k <= 4; k++) l.push(await fly(list, gap, k * 13)); console.log(name.padEnd(26), l.join(' ')); }
process.exit(0);
