// Ordinary houses: steps and porches keep off sidewalks, streets and other houses. And beside hand-built places: nothing that the rules put on a wall may
// stick into something another module hung on it.
//   HUNG=1 node tests/sim/run.mjs houses     writes the buildings that carry hand-made things to src/world/hung.ts. Run it when landmarks have changed.
import { boot, pause, suite, THREE } from './boot.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { HeightGrid } from '../../src/world/build/ground';
import { PEN } from '../../src/world/build/grow';
import { cutCorners, dress, settle } from '../../src/world/build/look';
import { buildProps } from '../../src/world/build/props';
import { STOOP, inRing } from '../../src/world/collision';
import { loadPack } from '../../src/world/format';
import { HUNG as LIST } from '../../src/world/hung';
import { pages } from '../../src/world/book/shelf';

// Gardens take half of the time and do not matter here, so every block is ordered without them (`PEN`, as in the enclosures of the zoo).
const post = Worker.prototype.postMessage;
Worker.prototype.postMessage = function (m) { post.call(this, m.type === 'near' ? { ...m, clear: [...(m.clear ?? []), { what: PEN, ring: new Float32Array([-9, -9, 999, -9, 999, 999, -9, 999]) }] } : m); };
const PAGES = await pages(), HUNG = [...LIST, ...PAGES.filter((p) => p.made).map((p) => p.at)];
const t = suite('houses'), s = await boot({ radius: 170, settings: { life: 0 } }), { game, world: W } = s, sites = game.sites.list, parts = new Map(), seen = new Set(), found = new Map(), v = new THREE.Vector3();
// Hand-made things first: every corner of every site, sorted by the chunk it lies in. What moves, such as people at work, does not count: `was` is where everything stood a second ago.
const stand = (id) => { const b = game.sites.live.get(id), at = new Map(); if (b?.root) { b.root.updateMatrixWorld(true); b.root.traverse((o) => { if (o.isMesh) at.set(o, o.matrixWorld.clone()); }); } return at; };
const gather = (id, was) => {
  const b = game.sites.live.get(id); if (!b?.root || seen.has(id)) return; seen.add(id);
  b.root.updateMatrixWorld(true);
  b.root.traverse((o) => {
    const p = o.isMesh && !o.isInstancedMesh && o.geometry?.attributes.position, w = was.get(o); if (!p || !w || w.elements.some((v, i) => Math.abs(v - o.matrixWorld.elements[i]) > 0.002)) return;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      const a = Math.floor((v.x - W.man.x0) / W.man.chunk), c = Math.floor((v.z - W.man.z0) / W.man.chunk), k = `${a} ${c}`, l = parts.get(k) ?? parts.set(k, new Map()).get(k);
      (l.get(id) ?? l.set(id, []).get(id)).push(v.x, v.y, v.z);
    }
  });
};
// A site is complete when one stands beside it: from further away some have only the parts whose ground is there already. Some, such as those at the edge of
// the map, are only added while the game goes on, so look again until none is left. A fence or a platform beside a house matters less than what hangs on
// its front, so those are left to HUNG=1, which takes minutes.
const all = !!process.env.HUNG, beside = (id) => /^(station|mouth|courts|line|guard|edge|plate|quay|ext:606)/.test(id), been = new Set();
for (let rest; (rest = sites.filter((q) => !seen.has(q.id) && !been.has(q.id) && (all || !beside(q.id)))).length;) for (const q of rest.sort((a, b) => Math.floor(a.x / 500) - Math.floor(b.x / 500) || a.z - b.z)) {
  been.add(q.id); if (seen.has(q.id)) continue;
  const [X, Z] = W.clampToPlay(q.x, q.z); await s.put(X, Z);
  const was = new Map(sites.filter((o) => !seen.has(o.id) && (o === q || Math.hypot(o.x - X, o.z - Z) < 60) && !game.sites.live.get(o.id)?.waits?.()).map((o) => [o.id, stand(o.id)]));
  s.run(1); for (const [id, at] of was) gather(id, at);
}
// Then the mapped buildings beside them, chunk by chunk, each with everything around it loaded.
for (const [key, list] of [...parts].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true }))) {
  const [i, j] = key.split(' ').map(Number), x0 = W.man.x0 + i * W.man.chunk, z0 = W.man.z0 + j * W.man.chunk, X = x0 + W.man.chunk / 2, Z = z0 + W.man.chunk / 2;
  for (let n = 0; n < 4000 && !W.isReady(X, Z, W.man.chunk / 2 + 8); n++) { W.update(X, Z); await pause(); }
  const cells = new Map(), near = (x, z) => { const k = `${Math.floor(x / 8)},${Math.floor(z / 8)}`; let L = cells.get(k); if (!L) { L = []; for (const p of W.collision.near((Math.floor(x / 8) + 0.5) * 8, (Math.floor(z / 8) + 0.5) * 8, 7, [])) if (p.style >= 0 && p.style < 15 && p.z1 - p.z0 > 3) L.push({ p, r: p.rings[0], k: `${p.rings[0][0].toFixed(1)},${p.rings[0][1].toFixed(1)},${p.rings[0].length},${p.z1.toFixed(1)}` }); cells.set(k, L); } return L; };
  for (const [id, P] of list) for (let q = 0; q < P.length; q += 3) {
    const x = P[q], y = P[q + 1], z = P[q + 2];
    for (const b of near(x, z)) {
      if (y < W.surface(x, z).y + 0.6 || y > b.p.z1 + 1.2) continue;
      const r = b.r;
      for (let a = r.length - 2, c = 0; c < r.length; a = c, c += 2) {
        const dx = r[c] - r[a], dz = r[c + 1] - r[a + 1], l = Math.hypot(dx, dz); if (l < 1) continue;
        const u = ((x - r[a]) * dx + (z - r[a + 1]) * dz) / l, d = Math.abs(((x - r[a]) * dz - (z - r[a + 1]) * dx) / l);
        if (d < 0.7 && u > 0.1 && u < l - 0.1) { const e = found.get(b.k) ?? found.set(b.k, { r, n: 0, ids: new Set(), walls: new Map() }).get(b.k); e.n++; e.ids.add(id); e.walls.set(c, (e.walls.get(c) ?? 0) + 1); break; }
      }
    }
  }
}
/** A point well inside an outline. */
const inside = (r) => { let best = [r[0], r[1]], far = -1; const X = [], Z = []; for (let i = 0; i < r.length; i += 2) { X.push(r[i]); Z.push(r[i + 1]); } const x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z); for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = x0 + ((x1 - x0) * i) / 12, z = z0 + ((z1 - z0) * j) / 12; if (!inRing(r, x, z)) continue; let d = 1e9; for (let a = r.length - 2, c = 0; c < r.length; a = c, c += 2) { const dx = r[c] - r[a], dz = r[c + 1] - r[a + 1], u = Math.max(0, Math.min(1, ((x - r[a]) * dx + (z - r[a + 1]) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - r[a] - dx * u, z - r[a + 1] - dz * u)); } if (d > far) { far = d; best = [x, z]; } } return best; };
// Beside a platform, a stair to the subway or a fence, such as those at the edge of the map, only the wall next to it has to stay flat. Everything else
// was made for the whole building. Few corners may be chance, such as an animal that leans on a wall: they are written down, but not missed.
// Whole houses of the west of Lake View and the blocks there stand on lots of their own, so for their neighbors the same holds. They are looked at in every run, unlike fences.
const flat = (id) => beside(id) || /^ext:(sph-|lw-block)/.test(id), round = (c) => Math.round(c * 10) / 10, list = [];
for (const { r, n, ids: I, walls } of found.values()) {
  const ids = [...I].filter((id) => !/^ext:(now:|td-)/.test(id)); if (!ids.length) continue; // names of shops, flat on the wall between awning and bay: the house keeps both
  if (!ids.every(flat)) { if (n >= 12) list.push({ at: inside(r).map(round), n, ids, r }); }
  else for (const [c, k] of walls) if (k >= 4) { const a = (c + r.length - 2) % r.length; list.push({ at: [round((r[a] + r[c]) / 2), round((r[a + 1] + r[c + 1]) / 2), 1], n: k * 3, ids, r }); }
}
// What lies over a wall without being a site: the game on the windows of a tower (landmarks/arcade/wall.ts) counts on its windows.
for (const [x, z, id] of [[1925, 1000, 'fourteen']]) list.push({ at: [x, z], n: 99, ids: [id], r: [x - 1, z - 1, x + 1, z - 1, x + 1, z + 1, x - 1, z + 1] });
list.sort((a, b) => a.at[0] - b.at[0]);

Worker.prototype.postMessage = post;

// Every stoop and porch of the city, the way a worker makes them.
{
  const { man } = W, S = man.chunk, looks = (await loadPack('data/houses.bin')).a, bad = []; let stoops = 0, porches = 0, steep = 0;
  for (const [i, j] of man.chunks) {
    const p = await loadPack(`data/c/${i}_${j}.bin`), a = p.a; if (!a.bstyle) continue;
    dress(a, looks, j * man.nx + i, [man.x0 + (i + 0.5) * S, man.z0 + (j + 0.5) * S], PAGES); cutCorners(a); settle(a, S);
    const steps = [], pads = [], x0 = man.x0 + i * S, z0 = man.z0 + j * S; buildProps(p, S, new HeightGrid(a.hgt), [], steps, [], pads);
    const rings = Array.from(a.bstyle, (st, b) => { const r = [], n = a.pr0[a.bp0[b]]; for (let k = a.rv0[n]; k < a.rv0[n + 1]; k++) r.push(S / 2 + a.vxy[k * 2] / 100, S / 2 + a.vxy[k * 2 + 1] / 100); const X = r.filter((_, k) => k % 2 === 0), Z = r.filter((_, k) => k % 2); return { r, st, box: [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)] }; }).filter((q) => q.st !== 15); // canopies are open
    const at = (x, z) => { if (x < 0 || z < 0 || x >= S || z >= S) return ''; const k = a.cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]; return k >= 1 && k <= 6 ? 'pavement' : rings.some(({ r, box: b }) => x > b[0] && x < b[1] && z > b[2] && z < b[3] && inRing(r, x, z)) ? 'a house' : ''; };
    const look = (what, x, z, spots) => { for (const [X, Z] of spots) { const h = at(X, Z); if (h) { bad.push(`${what} on ${h} at ${(x0 + x).toFixed(0)},${(z0 + z).toFixed(0)}`); return; } } };
    for (let q = 0; q < steps.length; q += STOOP.n) { const [x, z, w, , h, n, D, T, W] = steps.slice(q, q + STOOP.n), c = Math.cos(w), s = Math.sin(w), d = D + (n - 1) * T; stoops++; if (h / n > 0.36) steep++; look('steps', x, z, [0.15 - W / 2, 0, W / 2 - 0.15].map((o) => [x + c * d + s * o, z - s * d + c * o])); }
    for (let q = 0; q < pads.length; q += 9) { const [x, z, w, u0, u1, w0, w1] = pads.slice(q, q + 7), c = Math.cos(w), s = Math.sin(w); porches++; look('a porch', x, z, [[u1, w0], [u1, w1], [(u0 + u1) / 2, w0], [(u0 + u1) / 2, w1]].map(([u, o]) => [x + u * c + o * s, z - u * s + o * c])); }
  }
  t.ok(stoops > 15000 && porches > 1000 && bad.length <= 4, `${stoops} stoops and ${porches} porches keep off sidewalks, streets and other houses, but for ${bad.length}${bad.length ? `: ${bad.slice(0, 6).join('; ')}` : ''}`);
  t.ok(steep < stoops * 0.004, `their steps can be climbed: ${steep} have steps of more than 36 cm`);
}
if (process.env.HUNG) {
  const lines = [...new Set(list.map((q) => `  [${q.at.join(', ')}], // ${q.ids.sort().join(', ')}`))]; // two houses can share a wall
  // The far houses at the edge of the map come and go with the place one looks from. A wall that was once found beside them stays in the list.
  for (const l of readFileSync(`${process.env.SIM_ROOT}/src/world/hung.ts`, 'utf8').split('\n')) if (/, 1\], \/\/ edge:\d+(, edge:\d+)*$/.test(l) && !lines.includes(l)) lines.push(l);
  writeFileSync(`${process.env.SIM_ROOT}/src/world/hung.ts`, `/** A spot inside every mapped building that carries hand-made signs, doors or ornament. The rules for ordinary houses leave these alone: nothing\n *  sticks out of their walls. With a 1 behind it, it is the middle of a single wall with something close to it. Made by \`HUNG=1 node tests/sim/run.mjs houses\`; run that again when landmarks have changed. */\nexport const HUNG: number[][] = [\n${lines.join('\n')}\n];\n`);
  console.log(`     ${lines.length} spots written`);
}
const known = (q) => HUNG.some((h) => (q.at[2] && Math.hypot(h[0] - q.at[0], h[1] - q.at[1]) < 0.4) || !h[2] && inRing(q.r, h[0], h[1])), open = list.filter((q) => q.n >= 30 && !known(q));
t.ok(process.env.HUNG || !open.length, `buildings with hand-made things on them are known (${list.length} spots at ${seen.size} of ${sites.length} sites, seen from ${been.size})${open.map((q) => `; ${q.at} ${q.ids}`).join('').slice(0, 1500)}`);
t.done();
