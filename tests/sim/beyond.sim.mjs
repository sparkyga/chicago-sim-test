// The city around the map: no doubles and no gaps where it takes over, heights that meet, one kind of house at a time, and what it costs.
import { boot, dice, pause, suite, THREE } from './boot.mjs';
import { C } from '../../src/world/classes';

const t = suite('beyond'), t0 = Date.now(), s = await boot({ radius: 200, settings: { life: 0 }, beyond: true }), { world: W } = s, B = W.beyond, man = W.man, rnd = dice(5);
console.log(`     loaded in ${Date.now() - t0} ms`);
const meshes = (name) => { const out = []; B.root.traverse((o) => { if (o.isMesh && o.material.name === name) out.push(o); }); return out; };
t.ok(B.ready && B.sheets.length === 2, `the city around the map is there: ${B.patches.length} tiles, ${meshes('beyond-land').length} pieces of ground`);

// ---------------------------------------------------------------- the ground
/** Upward triangles of the ground around the map in a grid of 64 m: three corners and the class. */
const CELL = 64, grid = new Map();
for (const o of meshes('beyond-land')) {
  const p = o.geometry.attributes.position, k = o.geometry.attributes.cls, I = o.geometry.index;
  for (let i = 0; i < I.count; i += 3) {
    const v = [0, 1, 2].map((e) => I.getX(i + e)), c = k.getX(v[0]);
    if (c === C.WALL) continue;
    const f = v.flatMap((q) => [p.getX(q) + o.position.x, p.getY(q), p.getZ(q) + o.position.z]);
    for (let x = Math.floor(Math.min(f[0], f[3], f[6]) / CELL); x <= Math.floor(Math.max(f[0], f[3], f[6]) / CELL); x++) for (let z = Math.floor(Math.min(f[2], f[5], f[8]) / CELL); z <= Math.floor(Math.max(f[2], f[5], f[8]) / CELL); z++) {
      if (Math.abs(x) > 90 || Math.abs(z) > 90) continue; // farther out nobody looks this closely
      const q = x * 4096 + z, l = grid.get(q); if (l) l.push([f, c]); else grid.set(q, [[f, c]]);
    }
  }
}
/** Ground around the map at a point: height and class, or null where there is none. */
const under = (x, z) => {
  for (const [f, c] of grid.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)) ?? []) {
    const d = (f[5] - f[8]) * (f[0] - f[6]) + (f[6] - f[3]) * (f[2] - f[8]); if (Math.abs(d) < 1e-6) continue;
    const a = ((f[5] - f[8]) * (x - f[6]) + (f[6] - f[3]) * (z - f[8])) / d, b = ((f[8] - f[2]) * (x - f[6]) + (f[0] - f[6]) * (z - f[8])) / d;
    if (a > -1e-3 && b > -1e-3 && a + b < 1.001) return { y: a * f[1] + b * f[4] + (1 - a - b) * f[7], c };
  }
  return null;
};
const inside = (x, z) => W.mapped(x, z) > 0;
let none = [], twice = 0, land = 0, n = 0;
for (let i = 0; i < 40000; i++) {
  const x = man.x0 - 1400 + rnd() * (man.nx * man.chunk + 2300), z = man.z0 - 1400 + rnd() * (man.nz * man.chunk + 2300), a = inside(x, z), b = under(x, z);
  n++; if (b && b.c !== C.LAKE && b.c !== C.RIVER) land++;
  const edge = [[4, 0], [-4, 0], [0, 4], [0, -4]].some(([u, v]) => inside(x + u, z + v) !== a); // the raster is 2 m coarse
  if (!a && !b && !edge) none.push(`${x.toFixed(0)},${z.toFixed(0)}`);
  if (a && b && !edge) { twice++; if (twice < 6) console.log(`     ${x.toFixed(0)},${z.toFixed(0)} is class ${W.mapped(x, z)} on the map and ${b.c} around it`); }
}
t.ok(none.length === 0, `ground without a hole at ${n} spots on and around the map${none.length ? `: ${none.length}, ${none.slice(0, 5).join(' ')}` : ''}`);
t.ok(twice === 0 && land > 5000, `the two grounds do not lie on each other (${twice} of ${n})`);

// Along the border, just outside: how far apart the two grounds are.
let worst = 0, sum = 0, m = 0, at = '';
for (let z = man.z0; z < man.z0 + man.nz * man.chunk; z += 9) for (let x = man.x0 + 2, was = inside(x, z); x < man.x0 + man.nx * man.chunk; x += 2) {
  const is = inside(x, z);
  if (is !== was) {
    const u = is ? x - 3 : x + 1, v = is ? x + 1 : x - 3, b = under(u, z), a = W.surface(v, z);
    if (b && !a.water && b.c !== C.LAKE && b.c !== C.RIVER) { const d = Math.abs(b.y - W.roughHeight(v, z)); m++; sum += d; if (d > worst) { worst = d; at = `${x.toFixed(0)},${z}`; } }
  }
  was = is;
}
t.ok(m > 200 && sum / m < 0.25 && worst < 2.5, `heights meet at the border: ${(sum / m).toFixed(2)} m apart on average at ${m} spots, ${worst.toFixed(1)} m at most (${at})`);

// ------------------------------------------------------------------ the houses
/** Middle of every block and house around the map, from the corners of its roof. */
const tops = [];
for (const o of meshes('beyond-blocks')) { const p = o.geometry.attributes.position, q = o.geometry.attributes.normal, f = o.geometry.attributes.fst; for (let i = 0; i < p.count; i++) if (q.getY(i) > 0.9) tops.push([p.getX(i) + o.position.x, p.getY(i), p.getZ(i) + o.position.z, f.getX(i) > 63]); }
const single = tops.filter((q) => !q[3]), over = single.filter((q) => [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]].every(([u, v]) => inside(q[0] + u, q[2] + v)));
t.ok(single.length > 20000 && over.length === 0, `none of ${single.length} roof corners around the map stands on the map (${over.length}${over.length ? `: ${over.slice(0, 4).map((q) => `${q[0].toFixed(0)},${q[2].toFixed(0)}`).join(' ')}` : ''})`);
let sunk = 0, wet = 0;
for (const q of single) { const b = under(q[0], q[2]); if (!b) continue; if (q[1] < b.y + 1.2) sunk++; if (b.c === C.LAKE) wet++; }
t.ok(sunk < single.length * 0.004 && wet < single.length * 0.004, `roofs lie above the ground (${sunk} do not) and not in the lake (${wet})`);

// ------------------------------------------------------------- near and far
const eye = new THREE.Vector3(), settle = async () => { for (let i = 0; i < 4000; i++) { W.see(eye); if (B.settled()) break; await pause(); } W.see(eye); };
let both = 0, neither = 0, asked = 0;
for (const [x, up, z] of [[-3160, 2, -2140], [-1200, 2, -3790], [1540, 60, 2100], [-3100, 320, 200], [0, 320, 0], [1700, 12, -3800], [-3000, 30, 2250]]) {
  eye.set(x, W.roughHeight(x, z) + up, z); await settle();
  for (const p of B.patches) {
    if (!p.solid || !p.url && !p.mapped || B.at(p) > 7500) continue; // farther out only what is tall
    const rows = p.solid.geometry.drawRange.count > p.wide, own = !!p.own?.houses.visible, far = p.mapped && W.fars.find((f) => Math.abs(f.x - p.x) < 1 && Math.abs(f.z - p.z) < 1), map = !!far && far.g.drawRange.count > far.tall;
    asked++;
    if (rows && (own || map)) both++;
    if (!rows && !(p.url ? own : map)) { neither++; if (neither < 8) console.log(JSON.stringify({ x: p.x, z: p.z, url: p.url, state: p.state, failed: p.failed, single: p.single, own: !!p.own, vis: p.own?.houses.visible, mapped: p.mapped, count: p.solid.geometry.drawRange.count, wide: p.wide, all: p.solid.geometry.index.count, d: B.at(p), D: B.reach(B.up), far: !!far, fc: far && far.g.drawRange.count, ft: far && far.tall, fa: far && far.all })); }
  }
}
t.ok(both === 0 && neither === 0, `every tile shows its houses once: ${both} twice, ${neither} not at all, of ${asked}`);
t.done();
