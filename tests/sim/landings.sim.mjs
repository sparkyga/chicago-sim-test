// Where bridges begin and end. The Lakefront Trail goes on over the one at Diversey Harbor: its ends were a step with a parapet right across both lanes,
// for bikes and on foot. And no bridge has a bar across its road.
import { boot, suite } from './boot.mjs';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parsePack } from '../../src/world/format';
import { C } from '../../src/world/classes';
import { LANDINGS, land } from '../../src/world/landings';

const t = suite('landings'), s = await boot({ settings: { life: 0 } }), { world: W, player: P, garage: G, input: I } = s;
await s.go(1500, -1390);
// Along a line from north to south and back, always steering for the line. How far one gets, and the largest step in height from one frame to the next.
const cross = async (what, x, z0, z1) => {
  await s.put(x, z0, z1 > z0 ? Math.PI : 0); if (what === 'bike') G.summon('bike');
  const me = what === 'bike' ? G.current : P, side = z1 > z0 ? 1 : -1; let step = 0, y = me.y;
  const there = s.hold('KeyW', 45, () => { me.yaw = (side > 0 ? Math.PI : 0) + side * Math.atan2(x - me.x, 6); step = Math.max(step, Math.abs(me.y - y)); y = me.y; return Math.abs(me.z - z1) < 2; });
  const at = `${what} at x ${x} from ${z0}: ${there ? `a step of ${step.toFixed(2)} m` : `stuck at ${me.x.toFixed(1)}, ${me.z.toFixed(1)}`}`; if (G.riding) G.forget(); return there && step < 0.3 ? null : at;
};
{
  const bad = []; for (const x of [1512.6, 1513.9, 1515.9, 1517.3]) for (const [a, b] of [[-1428, -1350], [-1350, -1428]]) { const r = await cross('bike', x, a, b); if (r) bad.push(r); }
  t.ok(!bad.length, `a bike crosses in both lanes and both directions${bad.length ? `; ${bad.join('; ')}` : ''}`);
}
{
  const bad = []; for (const x of [1513, 1516.5, 1474.6]) for (const [a, b] of [[-1420, -1360], [-1360, -1420]]) { const r = await cross('foot', x, a, b); if (r) bad.push(r); }
  t.ok(!bad.length, `on foot too, and on the path beyond the Drive${bad.length ? `; ${bad.join('; ')}` : ''}`);
}
// The ground is drawn in larger pieces than it is walked on: it has to reach the deck to the eye as well.
{
  const [x0, z0] = [Math.floor((1514 - W.man.x0) / 256) * 256 + W.man.x0, Math.floor((-1400 - W.man.z0) / 256) * 256 + W.man.z0], c = [...W.chunks.values()].find((q) => q.x0 === x0 && q.z0 === z0); let g; c.group.traverse((o) => { if (!g && o.isMesh && o.geometry.getAttribute('cls')) g = o.geometry; });
  const p = g.getAttribute('position'), n = g.getAttribute('normal'), ix = g.index.array;
  const drawn = (x, z, below) => { let y = -Infinity; for (let k = 0; k < ix.length; k += 3) { const [a, b, d] = [ix[k], ix[k + 1], ix[k + 2]], cx = p.getX(d), cz = p.getZ(d), ax = p.getX(a) - cx, az = p.getZ(a) - cz, bx = p.getX(b) - cx, bz = p.getZ(b) - cz, D = ax * bz - bx * az; if (Math.abs(D) < 1e-6 || n.getY(a) < 0.3) continue; const X = x - x0 - cx, Z = z - z0 - cz, u = (X * bz - bx * Z) / D, v = (ax * Z - X * az) / D; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue; const h = u * p.getY(a) + v * p.getY(b) + (1 - u - v) * p.getY(d); if (h < below) y = Math.max(y, h); } return y; };
  const bad = []; let most = 0, spots = 0;
  for (const [x, z, ux, uz, half] of LANDINGS) for (const d of [-0.6, -0.4, 0.4, 0.6]) {
    const at = (q) => [x + ux * q - uz * d * half, z + uz * q + ux * d * half]; let deck = null, end = 0; for (let q = -2; q < 2; q += 0.02) W.decks(...at(q), (h) => { deck = h; end = q; }); if (deck === null) continue;
    spots++; const gap = Math.max(...[0.04, 0.4, 1].map((q) => deck - drawn(...at(end + q), deck + 0.4))); most = Math.max(most, gap); if (gap > 0.3) bad.push(`${gap.toFixed(2)} m at ${at(end).map((v) => v.toFixed(1)).join(', ')}`);
  }
  t.ok(spots > 12 && !bad.length, `the drawn ground reaches the deck at ${spots} spots, ${(most * 100).toFixed(0)} cm lower at most${bad.length ? `; ${bad.slice(0, 5).join('; ')}` : ''}`);
  // The face below the end of the deck stood a curb's height above the road, right across all lanes of the Drive.
  const k3 = g.getAttribute('cls'), flat = [], bars = []; let faces = 0;
  for (let k = 0; k < ix.length; k += 3) if (n.getY(ix[k]) > 0.5) flat.push(k);
  const top = (x, z, y) => { let best = null; for (const k of flat) { const [a, b, d] = [ix[k], ix[k + 1], ix[k + 2]], cx = p.getX(d), cz = p.getZ(d), ax = p.getX(a) - cx, az = p.getZ(a) - cz, bx = p.getX(b) - cx, bz = p.getZ(b) - cz, D = ax * bz - bx * az; if (Math.abs(D) < 1e-6) continue; const u = ((x - cx) * bz - bx * (z - cz)) / D, v = (ax * (z - cz) - (x - cx) * az) / D; if (u < 0 || v < 0 || u + v > 1) continue; const h = u * p.getY(a) + v * p.getY(b) + (1 - u - v) * p.getY(d); if (Math.abs(h - y) < 0.3 && (best === null || h > best)) best = h; } return best; };
  for (let k = 0; k < ix.length; k += 3) {
    if (Math.abs(n.getY(ix[k])) > 0.1 || k3.getX(ix[k]) !== C.WALL) continue;
    const q = [ix[k], ix[k + 1], ix[k + 2]].sort((a, b) => p.getY(b) - p.getY(a)), [a, b] = q, l = Math.hypot(p.getX(a) - p.getX(b), p.getZ(a) - p.getZ(b)); if (l < 0.3 || p.getY(a) - p.getY(b) > 0.3) continue; // the triangle with the upper edge
    const y = (p.getY(a) + p.getY(b)) / 2, x = (p.getX(a) + p.getX(b)) / 2, z = (p.getZ(a) + p.getZ(b)) / 2, nx = n.getX(a) / 127 || 0, nz = n.getZ(a) / 127 || 0, u = Math.hypot(nx, nz) || 1, both = [-1, 1].map((s) => top(x + (nx / u) * 0.08 * s, z + (nz / u) * 0.08 * s, y));
    if (both.some((h) => h === null)) continue; faces++; if (Math.max(...both) < y - 0.05) bars.push(`${(y - Math.max(...both)).toFixed(2)} m at ${(x + x0).toFixed(1)}, ${(z + z0).toFixed(1)}`);
  }
  t.ok(faces > 10 && !bars.length, `the Drive is even where its bridge begins (${faces} pieces)${bars.length ? `; ${bars.length} bars, ${bars.slice(0, 4).join('; ')}` : ''}`);
}
// Ground that is right already stays as it is, so that better map data simply wins.
{
  const [i, j] = [(1514 - W.man.x0) / 256, (-1400 - W.man.z0) / 256].map(Math.floor), b = gunzipSync(readFileSync(`${process.env.SIM_ROOT}/public/data/c/${i}_${j}.bin`)), a = parsePack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)).a, was = a.hgt.slice(), ends = LANDINGS.map(([x, z, ...e]) => [x - W.man.x0 - i * 256, z - W.man.z0 - j * 256, ...e]);
  land(a, ends, 256); const once = a.hgt.slice(), edges = a.dek.length; land(a, ends, 256);
  const lower = once.filter((v, k) => v < was[k]).length, far = once.filter((v, k) => v !== was[k] && !ends.some(([x, z]) => Math.hypot((k % 129) * 2 - x, Math.floor(k / 129) * 2 - z) < 20)).length;
  t.ok(!lower && !far && once.some((v, k) => v > was[k]) && a.hgt.every((v, k) => v === once[k]) && a.dek.length === edges, `ground is only ever raised, only beside the bridge, and a second time nothing changes (${lower} lower, ${far} far away)`);
}
t.done();
