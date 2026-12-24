// What tests/tools/sealions.mjs draws: see there.
import { POSTURES, Sealion } from '../../src/anim/sealion';
import { sealion } from '../../src/landmarks/seventeen/body';
import { skin } from './creatures.mjs';
import { sheet } from './strips.mjs';

const [file, ...specs] = process.argv.slice(2), LOOKS = { m: { size: 0.85, hex: 0x6b4a35 }, bull: { size: 1.08, hex: 0x5a3e2e, bull: 1 }, pup: { size: 0.6, hex: 0x8d6a48 }, wet: { size: 0.85, hex: 0x6b4a35, wet: true } };
const W = 1500, rows = specs.map((q) => {
  const [who, what] = q.includes(':') ? q.split(':') : ['m', q], [act, num] = what.split('@'), v = +num || 0, look = LOOKS[who], { model, bones } = sealion(look), many = act[0] === '=' ? act.slice(1).split(',') : null;
  const film = (id, seconds, plan) => {
    const S = new Sealion(bones, look.size), F = []; let x = 0, z = 0, a = 0; const dt = 1 / 120;
    for (let i = -240; i <= seconds * 120; i++) { const t = i * dt; S.want = POSTURES[id]; const o = plan(t, S) ?? {}, u = o.v ?? 0; a += (o.spin ?? 0) * dt; x += Math.cos(a) * u * dt; z -= Math.sin(a) * u * dt; S.update(dt, x, z, a, u); if (i >= 0) F.push({ t, x, y: 0, z, a, feet: S.spots.map((p, i) => [p[0], p[1], p[2], S.down[i]]), marks: [[x + S.nose[0], S.nose[1], z + S.nose[2]]], skin: skin(model, S.P, x, 0, z), say: o.say }); }
    return F;
  };
  const cell = { reach: 2.5 * look.size, high: 1.65 * look.size, low: 0.16 * look.size, names: ['RF', 'LF', 'RH', 'LH'], title: `${q}  ${model.triangles} triangles` };
  const water = (id) => id === 'swim' || id === 'bob' || id === 'back';
  if (many) { const F = many.map((n) => { const [id, x] = n.split('+'); return { ...film(id, 0.02, (t, S) => { S.free = water(id); S.eye = 0; S.tongue = id === 'lick' ? 1 : 0; S.sleeps = id === 'lie'; if (x === 'bark' && t < -0.1 && t > -0.12) S.bark(); if (x === 'left') S.eye = 1.8; if (x === 'up') S.eyeUp = 0.4; return water(id) ? { v: id === 'swim' ? 1.2 : 0 } : {}; })[0], say: n }; }); return { ...cell, trail: false, bars: false, dots: false, ...(many.some((n) => /chair|fold|statue|arch/.test(n)) ? { high: 2 * look.size } : {}), frames: F.map((f, i) => ({ ...f, t: 0, x: f.x })), n: F.length, ...(many.some(water) ? { low: 0.5 * look.size, high: 1.2 * look.size, air: true } : {}) }; }
  if (act === 'bark') return { ...cell, trail: false, bars: false, frames: film('stand', 0.8, (t, S) => { S.eye = 0; if (t >= 0 && t < 1 / 121) S.bark(0.3, 1); }), n: 9, title: `${q} bark` };
  if (act === 'swim') return { ...cell, frames: film('swim', 1.8, (t, S) => { S.free = true; return { v: v || 1.4 }; }), n: 8, low: 0.6, high: 0.8, air: true, trail: false, bars: false };
  if (act === 'start') return { ...cell, frames: film('stand', 1.6, (t) => ({ v: Math.max(0, Math.min(v || 1.6, t * 2.4)) })), n: 9 };
  if (act === 'turn') return { ...cell, frames: film('stand', 2, () => ({ spin: 1.2 })), n: 8 };
  if (act === 'go') return { ...cell, frames: film('stand', (look.size * (0.62 + 0.24 * (v || 1.6))) / (v || 1.6), () => ({ v: v || 1.6 })), n: 8, loop: true };
  throw new Error(q);
});
sheet(file, rows, W);
