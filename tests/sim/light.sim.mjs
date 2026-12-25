// Sky, sun, clouds, water and lamps by the numbers: nothing jumps from one minute to the next, evenings are warm, nights can be walked in, and waves only break where there is something to break on.
import { boot, dice, suite, THREE } from './boot.mjs';
import { Atmosphere, CLEAR } from '../../src/render/atmosphere';
import { U } from '../../src/render/materials';
import { Breakers } from '../../src/game/breakers';
import { buildCover, COVER } from '../../src/world/build/cover';
import { C } from '../../src/world/classes';
import { P } from '../../src/world/build/props';
import { HAS } from '../../src/world/build/alleys';

const t = suite('light'), sun = new THREE.DirectionalLight(), air = new Atmosphere(sun), eye = new THREE.Vector3(0, 5, 0), at = (time, o = {}, dt = 0) => { air.flash = 0; air.apply({ ...CLEAR, cloud: 0.12, ...o, time: new Date(time) }, eye, dt); };
const lum = (c) => c.r * 0.3 + c.g * 0.6 + c.b * 0.1, SKIES = { clear: {}, broken: { cloud: 0.5 }, grey: { cloud: 1 }, rain: { cloud: 1, rain: 0.65, wet: 1, visibility: 7000 }, storm: { cloud: 1, rain: 1, wet: 1, visibility: 4500, wind: [9, 7] }, snow: { cloud: 1, snow: 0.7, snowCover: 0.9, visibility: 3000 }, fog: { cloud: 0.85, visibility: 260 } };
const watch = () => [U.uSkyTop, U.uSkyMid, U.uSkyLow, U.uSkyWarm].flatMap((u) => u.value.toArray()).concat(sun.color.clone().multiplyScalar(sun.intensity).toArray(), air.hemi.color.clone().multiplyScalar(air.hemi.intensity).toArray(), U.uTone.value.toArray(), U.uPal.value[27].toArray(), U.uShoal.value.toArray(), U.uBank.value.toArray(), U.uMist.value, U.uRain.value, air.clouds.u.uLitC.value.toArray(), air.clouds.u.uShadeC.value.toArray(), air.clouds.u.uTall.value);

{ // the whole year in every weather
  let bad = 0, n = 0, top = 0;
  for (let d = 0; d < 365; d += 13) for (let h = 0; h < 24; h += 1.5) for (const q of Object.values(SKIES)) { at(Date.UTC(2026, 0, 1 + d, 0, h * 60), q); n++; for (const v of watch()) { if (!Number.isFinite(v)) bad++; } top = Math.max(top, ...U.uSkyLow.value.toArray(), ...U.uSkyWarm.value.toArray()); }
  t.ok(!bad && top < 1.3, `${n} skies of a year hold only sound numbers, none glaring (${top.toFixed(2)})`);
}
{ // minute by minute
  let worst = 0, when = '';
  for (const [y, m, d] of [[2026, 5, 21], [2026, 5, 29], [2026, 11, 24], [2026, 2, 20]]) for (const [name, q] of Object.entries(SKIES)) { let last = null; for (let k = 0; k < 1440; k += 1) { at(Date.UTC(y, m, d, 5, k), q); const v = watch(); if (last) v.forEach((x, i) => { const j = Math.abs(x - last[i]) / (i >= 12 && i < 15 ? 3.5 : 1); if (j > worst) { worst = j; when = `${name} ${m + 1}/${d} minute ${k}, number ${i}`; } }); last = v; } }
  t.ok(worst < 0.06, `no jump from one minute to the next (largest, as a share of what sunlight or colour can be, ${worst.toFixed(3)}: ${when})`);
}
{ // evening
  at('2026-06-21T12:50:00-05:00'); const noon = sun.color.r / sun.color.b, tone = U.uTone.value.x;
  at('2026-06-21T19:35:00-05:00'); const gold = sun.color.r / sun.color.b, flat = U.uSunDir.value.y;
  t.ok(gold > noon * 1.8 && U.uTone.value.x > tone + 0.05 && flat > 0.2 && flat < 0.35, `evening light is warm and long: ${gold.toFixed(1)} times as much red as blue, ${noon.toFixed(1)} at noon`);
  at('2026-06-21T20:20:00-05:00'); const w = U.uSkyWarm.value, l = U.uSkyLow.value;
  t.ok(w.r / w.b > 1.8 * (l.r / l.b) && U.uDawn.value.x < -0.5, 'the horizon glows where the sun goes down, in the west, and is cool across from it');
  at('2026-06-21T05:20:00-05:00'); t.ok(U.uDawn.value.x > 0.5, 'and in the morning over the lake');
}
{ // night
  let low = 9; for (const q of Object.values(SKIES)) { at('2026-06-14T23:59:00-05:00', q); low = Math.min(low, lum(air.hemi.color) * air.hemi.intensity); }
  t.ok(low > 0.25, `a night without a moon is still light enough to walk in (${low.toFixed(2)})`);
}
{ // clouds
  const n = (q, lite = false) => { air.lite = lite; at('2026-07-20T16:30:00-05:00', q); return air.clouds.mesh.visible ? air.clouds.mesh.geometry.instanceCount : 0; };
  const none = n({ cloud: 0 }), few = n({ cloud: 0.12 }), many = n({ cloud: 0.5 }), lid = n({ cloud: 1 }), phone = n({ cloud: 0.5 }, true), tall = air.clouds.u.uTall.value; air.lite = false;
  at('2026-01-15T14:00:00-06:00', { cloud: 0.5 });
  t.ok(!none && few > 0 && many > few * 1.5 && !lid && phone < many * 0.7, `clouds by the weather: ${none}, ${few}, ${many} lumps, ${lid} under a lid, ${phone} on a phone`);
  t.ok(tall > air.clouds.u.uTall.value * 1.4, `they tower on a summer afternoon and lie flat in winter (${tall.toFixed(2)}, ${air.clouds.u.uTall.value.toFixed(2)})`);
}
{ // water
  at('2026-07-10T13:00:00-05:00'); const s = U.uPal.value[27].toArray(); at('2026-01-10T13:00:00-06:00'); const w = U.uPal.value[27].toArray();
  t.ok(s[2] - s[0] > (w[2] - w[0]) * 1.5, 'the lake is blue in summer and slate in winter');
  at('2026-05-10T06:05:00-05:00', { wind: [0.5, 0.2] }); const still = U.uMist.value; at('2026-05-10T06:05:00-05:00', { wind: [6, 2] }); const windy = U.uMist.value; at('2026-05-10T14:00:00-05:00', { wind: [0.5, 0.2] });
  t.ok(still > 0.25 && windy < 0.02 && U.uMist.value < 0.02, 'mist lies on the water on still mornings only');
}
{ // the light of a shop window, and the dark under a deck: a block of walk with a lawn on it
  const N = 512, cls = new Uint8Array(N * N).fill(C.SIDEWALK), none = { n: 0, m: new Float32Array(0) }; for (let j = 0; j < 40; j++) cls.fill(C.BUILDING, j * N, j * N + N); for (let j = 60; j < 200; j++) cls.fill(C.LAWN, j * N + 300, j * N + 400);
  const m = buildCover(cls, none, 256, [100, 200, 140, 200, 100, 240], [40, 20, 60, 20, 0, 1]), PAGE = COVER * COVER * 4, px = (x, z, k) => m[PAGE + (z * COVER + x) * 4 + k], plain = buildCover(cls, none, 256);
  t.ok(px(50, 21, 2) > 150 && px(50, 24, 2) < px(50, 21, 2) && px(50, 30, 2) === 0 && px(90, 21, 2) === 0, 'a shop window lights the walk before it, less with every metre, and nothing else');
  t.ok(px(108, 208, 3) > 200 && px(200, 208, 3) === 0, 'it is dim under a deck');
  let soft = 0; for (let j = 0; j < COVER; j++) for (let i = 0; i < COVER; i++) if (cls[j * 2 * N + i * 2] === C.LAWN && px(i, j, 2) !== plain[PAGE + (j * COVER + i) * 4 + 2]) soft++;
  t.ok(!soft, 'no lawn takes it for a wood');
}
{ // breakers
  const s = await boot({ radius: 200, time: '2026-10-02T14:00:00-05:00' }), W = s.world, puffs = { burst() {}, foam: { add() {} } }, was = Math.random, tries = (x, z, wind, feet, ice, y = 3) => { const b = new Breakers(); Math.random = dice(7); for (let i = 0; i < 1200; i++) b.update(1 / 30, W, puffs, { x, y, z }, wind, feet, ice); Math.random = was; return b.n; };
  await s.put(2180, 590, 0); s.run(0.3);
  const storm = tries(2199, 590, [9, 8], undefined, 0), swell = tries(2199, 590, [1, 0], 8, 0), calm = tries(2199, 590, [2, 1], undefined, 0), ice = tries(2199, 590, [9, 8], undefined, 1);
  t.ok(storm > 20 && swell > 10 && !calm && !ice, `waves break on the wall off the beach: ${storm} in 40 s of storm, ${swell} in a swell, ${calm} when it is calm, ${ice} in ice`);
  await s.put(-67, 296, 0); s.run(0.3);
  // Every lamp of the blocks that are there, and the tall ones on expressways twice: they have two arms, and the lights on the poles of the alleys.
  const heads = [...W.halos.lots.values()].reduce((n, l) => n + l.length / 3, 0), lamps = [...W.chunks.values()].reduce((n, c) => { const { pt, pv } = c.raw; let k = 0; if (pt) for (let i = 0; i < pt.length; i++) if (pt[i] === P.LAMP) k += pv[i] === 3 ? 2 : 1; else if (pt[i] === P.POLE && pv[i] & HAS.LIGHT) k++; return n + k; }, 0);
  t.ok(!tries(-67, 296, [9, 8], undefined, 0), 'none in a street');
  t.ok(heads > 0 && heads === lamps && heads < 1600, `${heads} heads of lamps glow around a side street, all of the ${lamps} in the map, fewer than there is room for`);
}
t.done();
