// The conservatory's front, its rooms as they are planted, the formal garden with the Bates Fountain, and the farmyard: ways in and round, seats, seasons, weight.
import { boot, dice, suite, THREE } from './boot.mjs';
import { BENCHES, paving } from '../../src/landmarks/conservatory/forecourt';
import { RIM, SEATS } from '../../src/landmarks/conservatory/fountain';
import { glass } from '../../src/landmarks/conservatory/envelope';
import { FOUNTAIN, PARTERRE } from '../../src/landmarks/conservatory/parterre';
import { BRIDGE, F, PORCH, SITE, STUMPS } from '../../src/landmarks/conservatory/plan';
import { SHOWS, TREES, UNDERGROWTH } from '../../src/landmarks/conservatory/planting';
import { wet } from '../../src/landmarks/conservatory/scenery';
import { U } from '../../src/render/materials';
import { inRing } from '../../src/world/collision';

const s = await boot({ radius: 260, settings: { life: 0 } }), { game: G, player: P, world: W, stage } = s, t = suite('glassgarden'), rnd = dice(11);
const c = Math.cos(SITE.a), q = Math.sin(SITE.a), at = (x, z) => [SITE.x + x * c + z * q, SITE.z - x * q + z * c], me = () => { const X = P.x - SITE.x, Z = P.z - SITE.z; return { x: X * c - Z * q, z: X * q + Z * c, y: P.y }; };
const prompt = () => { s.frame(); return G.prompts.current?.label ?? ''; };
/** Walks to points one after another; says where it got stuck, and the way it went. */
const walk = (pts, keys = ['KeyW'], limit = 12) => {
  const way = [];
  for (const [x, z] of pts) { let n = 0; while (Math.hypot(P.x - x, P.z - z) > 0.35) { s.face(x, z); s.hold(keys, 0.05); way.push(P.y); if ((n += 0.05) > limit) return { bad: ` stuck at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}, ${P.y.toFixed(2)} on the way to ${x.toFixed(1)}, ${z.toFixed(1)}`, way }; } }
  return { bad: '', way };
};
const jolt = (way) => way.reduce((m, v, i) => (i ? Math.max(m, Math.abs(v - way[i - 1])) : 0), 0);
const tris = (o) => ((o.geometry.index ? o.geometry.index.count : o.geometry.getAttribute('position').count) / 3) * (o.isInstancedMesh ? o.count : 1);
/** Triangles and meshes of a place, all of it or only what shows. */
const weigh = (id, shown = true) => { let n = 0, k = 0; const walkin = (o) => { if (shown && !o.visible) return; if (o.isMesh) { n += tris(o); k++; } o.children.forEach(walkin); }; walkin(G.sites.live.get(id).root); return [Math.round(n), k]; };
const when = (d) => { stage.conditions.time = new Date(d); s.run(1.5); };

// ------------------------------------------------------------- the front ----
await s.put(...at(0.5, 34), 0); s.run(0.5);
{ const doors = () => { const l = []; G.sites.live.get('conservatory').root.traverse((o) => { if (o.isInstancedMesh && o.count === 4) l.push(o); }); const m = new THREE.Matrix4(); return [0, 1, 2, 3].map((i) => { l[1].getMatrixAt(i, m); return Math.abs(Math.atan2(m.elements[8], m.elements[0])); }); };
  const shut = Math.max(...doors()), ways = [];
  for (const x of [1.05, -1.05]) { await s.put(...at(0.5, 33.5), 0); const a = walk([at(0.5, 31.2), at(x, 29.8), at(x, 25.6)]), open = doors().filter((v) => v > 1.2).length, b = walk([at(x, 23.2), at(0, 20)]); ways.push({ bad: a.bad + b.bad, j: jolt([...a.way, ...b.way]), open, y: P.y }); }
  t.ok(shut < 0.01 && ways.every((w) => !w.bad && w.j < 0.09 && w.open === 2 && Math.abs(w.y - F) < 0.03), `the doors are shut until somebody comes; then two leaves swing out, and either pair leads in without a step (greatest jolt ${Math.max(...ways.map((w) => w.j)).toFixed(3)} m)${ways.map((w) => w.bad).join('')}`);
  await s.put(...at(0, 14), 0, 7); s.run(3); t.ok(Math.max(...doors()) < 0.01, 'and they close again'); }
{ const top = paving((x, z) => W.surface(...at(x, z)).y); let steep = 0; for (let x = -18; x <= 18; x += 0.5) for (let z = 25; z <= 28; z += 0.25) steep = Math.max(steep, Math.abs(top(x, z + 0.25) - top(x, z)) / 0.25); t.ok(steep < 0.12 && Math.abs(top(0, 24.7) - F) < 0.03, `the paving climbs to the sill at no more than ${(steep * 100).toFixed(0)} in a hundred`); }
{ const got = []; for (let i = 0; i < 60; i++) { const a = -0.35 + rnd() * (Math.PI + 0.7), r = 9 + rnd() * 5; await s.put(...at(Math.cos(a) * r * 1.25, PORCH.z + Math.sin(a) * r), 0); if (roomy(me())) continue; s.face(...at((rnd() - 0.5) * 16, 19)); let hit = null; s.hold(['KeyW', 'ShiftLeft', ...(i % 3 ? [] : ['Space'])], 2.6, () => { const m = me(); if (!roomy(m) || P.y > F + 1.6) return false; /* outside, or up on the roof, where one can climb */ if (!(Math.abs(m.x) < 2.05 && m.z > 23.5)) hit = m; return true; }); if (hit) got.push(`${hit.x.toFixed(1)},${hit.z.toFixed(1)}`); }
  t.ok(!got.length, `60 runs at the front: nobody gets in but by the doors ${got.slice(0, 4).join(' ')}`); }
function roomy(m) { const u = Math.abs(m.x), v = Math.abs(m.z - PORCH.z); return m.z > 17.4 ? Math.max(u - PORCH.b, v - PORCH.b, (u + v - PORCH.a - PORCH.b) * 0.707) < -0.35 : u < 10 && m.z > -9; }
{ const seat = []; for (const [x, z] of BENCHES) for (const e of [1, -1]) { await s.put(...at(x, z + e * 0.9), 0); s.face(...at(x, z)); const l = prompt(); s.tap('KeyE'); s.run(1.2); const eye = P.eyeY - W.floor(...at(x, z + e * 0.6), P.y + 1).y, look = -Math.sin(P.yaw) * q - Math.cos(P.yaw) * c, on = !!G.act; s.tap('KeyE'); s.run(0.4); if (l !== 'Sit down' || !on || G.act || Math.abs(eye - 1.17) > 0.12 || Math.sign(look) !== e) seat.push(`${x},${e}: ${l} ${eye.toFixed(2)} ${look.toFixed(1)}`); }
  t.ok(!seat.length, `six benches on the forecourt, for a look at the house or at the garden ${seat.slice(0, 3).join('; ')}`); }

// ------------------------------------------------------------- the rooms ----
{ const T = TREES.get(), out = []; for (const k of ['palms', 'ferns']) { const p = T[k].getAttribute('position').array; for (let i = 0; i < p.length; i += 3) { const h = glass(p[i], p[i + 2]); if (p[i + 1] > h + 0.06 && p[i + 1] > F + 0.6) out.push(`${p[i].toFixed(1)},${p[i + 1].toFixed(1)},${p[i + 2].toFixed(1)}`); } }
  t.ok(!out.length, `no tree grows through the glass ${out.length} ${out.slice(0, 3).join(' ')}`); }
{ const { S } = UNDERGROWTH.get(), bad = []; for (const [k, l] of Object.entries(S)) if (['orchid', 'basket'].includes(k) === false) for (const [x, , z] of l) if (x > -15.9 && x < -5.4 && z > -38.4 && z < -10 && (wet(x, z) || STUMPS.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.3))) bad.push(`${k} ${x.toFixed(1)},${z.toFixed(1)}`);
  for (const [n, a] of Object.entries(SHOWS)) for (const [x, y, z] of a.get().spots) if (wet(x, z) || y < F + 0.09) bad.push(`${n} ${x.toFixed(1)},${z.toFixed(1)}`);
  t.ok(!bad.length, `nothing is planted in the ponds, on the cascade or in a stump ${bad.slice(0, 4).join(' ')}`); }
{ await s.put(...at(-16.3, -42.55), 0, 7); const a = walk([at(-17.52, -44.5)]), on = P.y, b = walk([at(-16.4, -46.85)]); t.ok(!a.bad && !b.bad && Math.abs(on - BRIDGE.y) < 0.02 && jolt([...a.way, ...b.way]) < 0.1, `over the bridge between pond and cascade${a.bad}${b.bad}`); }
{ const heavy = []; let most = [0, 0]; for (const [n, x, z, y] of [['lobby', 0, 20, F], ['palms', -8.6, 5, F], ['palms, north', -4.5, -7.8, F], ['ferns', 6.6, -21, 5.42], ['orchids', -10.6, -27, F], ['show house', -4.5, -43.8, F]]) { await s.put(...at(x, z), 0, y + 0.05); s.run(0.4); const a = weigh('conservatory'), b = weigh('conservatory-plants'), w = [a[0] + b[0], a[1] + b[1]]; most = [Math.max(most[0], w[0]), Math.max(most[1], w[1])]; if (w[0] > 102000 || w[1] > 26) heavy.push(`${n} ${w.join('/')}`); }
  t.ok(!heavy.length, `no room shows more than ${most[0]} triangles in ${most[1]} meshes ${heavy.join(', ')}`); }

// ------------------------------------------------------------ the garden ----
const mid = [FOUNTAIN.x, FOUNTAIN.z], round = (a, r) => [mid[0] + Math.cos(a) * r, mid[1] + Math.sin(a) * r];
await s.put(...round(1.57, 14), 0); s.run(0.5);
{ const seen = {}; for (const [n, d] of [['tulips', '2026-05-05T12:00:00-05:00'], ['summer', '2026-07-20T12:00:00-05:00'], ['fall', '2026-10-20T12:00:00-05:00'], ['winter', '2026-01-20T12:00:00-06:00']]) { when(d); for (let i = 0; i < 400; i++) s.frame(); seen[n] = weigh('conservatory-garden'); }
  t.ok(seen.tulips[1] >= 13 && seen.summer[1] >= 13 && seen.fall[1] >= 13 && seen.winter[1] === 1, `tulips, summer flowers, chrysanthemums and bare earth: ${Object.entries(seen).map(([k, v]) => `${k} ${v.join('/')}`).join(', ')}`);
  when('2026-07-20T12:00:00-05:00'); for (let i = 0; i < 400; i++) s.frame(); const spots = []; for (const [x, z] of [[1226, -300], [1226, -268], [1226, -344], [1240, -330], [1208, -280], [1226, -245]]) { await s.put(x, z, 0); s.run(0.3); spots.push(weigh('conservatory-garden')); }
  t.ok(spots.every(([n, k]) => n < 90000 && k <= 15), `standing among the beds: ${spots.map((v) => v.join('/')).join(', ')}`); }
{ const stuck = []; for (const [o] of PARTERRE) { const X = o.map((v) => v[0]), Z = o.map((v) => v[1]), R = new Float32Array(o.flat()); let p = null; for (let i = 0; i < 200 && !p; i++) { const x = Math.min(...X) + rnd() * (Math.max(...X) - Math.min(...X)), z = Math.min(...Z) + rnd() * (Math.max(...Z) - Math.min(...Z)); if (inRing(R, x, z)) p = [x, z]; } await s.put(p[0] - 6, p[1], 0); const w = walk([p, [p[0] + 6, p[1]]]); if (w.bad) stuck.push(w.bad); } t.ok(!stuck.length, `no bed holds anybody up${stuck.join(';')}`); }
{ const inn = [], out = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; await s.put(...round(a, 9), 0); s.face(...mid); s.hold(['KeyW', 'ShiftLeft'], 2); const r = Math.hypot(P.x - mid[0], P.z - mid[1]); if (r < RIM.wall - 0.1) inn.push(`${((a * 57.3) | 0)}: ${r.toFixed(1)}`); }
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + 0.2; await s.put(...round(a, 4), 0, W.surface(...round(a, 4)).y + 1.4); s.run(0.4); s.face(...round(a, 9)); s.hold(['KeyW', 'Space'], 3); if (Math.hypot(P.x - mid[0], P.z - mid[1]) < 6) out.push((a * 57.3) | 0); }
  t.ok(!inn.length && !out.length, `the basin stops a run from 16 sides, and whoever is in it can climb out ${inn} ${out}`); }
{ const no = []; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3; await s.put(...round(a, 6.5), 0); s.face(...mid); const l = prompt(); s.tap('KeyE'); s.run(1.2); const r = Math.hypot(P.x - mid[0], P.z - mid[1]), eye = P.eyeY - W.surface(P.x, P.z).y, on = !!G.act, away = -Math.sin(P.yaw) * Math.cos(a) - Math.cos(P.yaw) * Math.sin(a); s.tap('KeyE'); s.run(0.4); if (l !== 'Sit on the edge' || !on || G.act || Math.abs(r - RIM.seat) > 0.1 || Math.abs(eye - 1.15) > 0.1 || away < 0.95) no.push(`${i}: ${l} ${r.toFixed(2)} ${eye.toFixed(2)} ${away.toFixed(2)}`); }
  for (const a of SEATS) { await s.put(...round(a, RIM.bench - 1), 0); s.face(...round(a, RIM.bench)); const l = prompt(); s.tap('KeyE'); s.run(1); const facing = Math.sin(P.yaw) * Math.cos(a) + Math.cos(P.yaw) * Math.sin(a); if (l !== 'Sit down' || !G.act || facing < 0.95) no.push(`bench ${l} ${facing.toFixed(2)}`); s.tap('KeyE'); s.run(0.4); }
  t.ok(!no.length, `one can sit anywhere on the step of the fountain and on four benches ${no.slice(0, 3).join('; ')}`); }
{ const f = weigh('ext:storks'), g = weigh('ext:glassfront'); U.uLeaf.value = 0; s.run(0.5); const w = weigh('ext:storks'); U.uLeaf.value = 1; s.run(0.5); t.ok(f[0] < 18000 && g[0] < 18000 && f[1] <= 2 && g[1] <= 3 && w[1] === f[1] - 1, `the fountain weighs ${f.join('/')}, the forecourt ${g.join('/')}; in winter the water is off`); }

// -------------------------------------------------------------- the farm ----
{ await s.put(1311, 255.8, 0); s.run(0.5); const a = walk([[1318, 260.9], [1322.6, 264.3], [1331, 268.6], [1339, 272.9]]); t.ok(!a.bad && jolt(a.way) < 0.12, `the way in between the two shelters is free${a.bad}`);
  // The painting looks at those who arrive.
  let front = 0; G.sites.live.get('ext:farmyard').root.traverse((o) => { if (!o.isMesh || !o.geometry.getAttribute('cut')) return; const p = o.geometry.getAttribute('position').array, n = o.geometry.getAttribute('normal').array, R = o.parent.position; for (let i = 0; i < p.length; i += 12) { const x = R.x + (p[i] + p[i + 6]) / 2, z = R.z + (p[i + 2] + p[i + 8]) / 2; if (Math.hypot(x - 1316.8, z - 266.5) < 2) front = ((1311 - x) * n[i] + (258 - z) * n[i + 2]) / Math.hypot(1311 - x, 258 - z); } });
  t.ok(front > 0.6, `the painted sign faces arriving visitors (${front.toFixed(2)})`); }
{ await s.put(1342.6, 295.8, 0); const a = walk([[1347, 295.9], [1354.4, 295.6], [1363.5, 295.0], [1367.5, 294.8]]), b = walk([[1363.5, 295.0], [1355.2, 295.6], [1355.9, 303.5], [1356.0, 307.4]]); t.ok(!a.bad && !b.bad, `the kitchen garden has a gap in its fence to the west, the east and the south${a.bad}${b.bad}`); }
{ const e = W.enclosed(1325, 290); await s.put(1338.5, 290.8, 0); const a = walk([[1336.4, 290.8]]); s.hold(['KeyW'], 1.5); t.ok(!a.bad && !e && P.x > 1334.4, `the path leads to the door of the farm house, which stays shut (${P.x.toFixed(1)})${a.bad}`); }
{ const stuck = []; for (let n = 0; n < 60; n++) { const [x, z] = [[1354.5, 291], [1354.8, 301], [1322.5, 274.5], [1329.5, 316], [1353.5, 309.5], [1329.8, 276], [1357, 281], [1337, 285], at(-8, 24), at(9, 24.4), round(1, 7), at(-13, 18)][n % 12]; await s.put(x, z, 0); for (let k = 0; k < 4; k++) { P.yaw = rnd() * 6.283; s.hold(rnd() < 0.7 ? ['KeyW', 'Space'] : ['KeyW'], 0.5 + rnd()); } s.run(0.4); const p = [P.x, P.y, P.z]; let far = 0; for (let d = 0; d < 12 && far < 1.2; d++) { [P.x, P.y, P.z] = p; P.vx = P.vy = P.vz = 0; P.grounded = true; P.yaw = d * 0.5236; s.hold(['KeyW', 'Space'], 1.2); far = Math.max(far, Math.hypot(P.x - p[0], P.z - p[2])); } if (far < 1.2) stuck.push(`${p[0].toFixed(1)},${p[2].toFixed(1)},${p[1].toFixed(1)}`); }
  t.ok(!stuck.length, `60 wild walks over beds, fences, tables and hay: nobody stuck ${stuck.slice(0, 5)}`); }
{ await s.put(1346, 280, 0); s.run(0.4); const a = weigh('ext:farmyard'), k = weigh('ext:farmgarden'), b = weigh('ext:farmhouse'); t.ok(a[0] + k[0] < 34000 && a[1] <= 3 && k[1] <= 3 && b[0] < 9000 && b[1] <= 2, `the farmyard weighs ${a.join('/')}, the kitchen garden ${k.join('/')}, the farm house ${b.join('/')}`); }
t.done();
