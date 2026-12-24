// Feet, roofs, tracks and walls.
import { boot, dice, suite } from './boot.mjs';
import { C } from '../../src/world/classes';
import { inPrism } from '../../src/world/collision';

const t = suite('falls'), s = await boot(), { player: P, world: W, input } = s, rnd = dice(3);

// Fall onto flat roofs from up to 90 m, at 60 and at 30 pictures a second.
for (const fps of [60, 30]) {
  const miss = [];
  let n = 0;
  for (const [x, z] of [[-1870, 640], [-300, -3400], [600, 1700]]) {
    await s.put(x, z);
    for (const p of W.chunkAt(x, z).solids.prisms.filter((q) => q.style >= 0 && !q.roof && q.z1 - q.z0 > 3).slice(0, 12)) {
      const cx = (p.minX + p.maxX) / 2, cz = (p.minZ + p.maxZ) / 2;
      if (!inPrism(p, cx, cz)) continue;
      const top = W.floor(cx, cz, 1e4).y;
      P.x = cx; P.z = cz; P.y = top + 15 + rnd() * 75; P.vx = P.vz = P.vy = 0; P.grounded = false;
      n++;
      for (let i = 0; i < 6 * fps && !P.grounded; i++) s.frame(1 / fps);
      if (Math.abs(P.y - top) > 0.2) miss.push(`(${cx.toFixed(0)}, ${cz.toFixed(0)}) ${P.y.toFixed(1)} instead of ${top.toFixed(1)}`);
    }
  }
  t.ok(n > 20 && !miss.length, `${n} falls onto roofs at ${fps} pictures a second all end on the roof${miss.length ? `; not ${miss.slice(0, 4).join('; ')}` : ''}`);
}

// The tracks of the L have no holes where two chunks meet.
const holes = [];
let n = 0;
for (const [x, z] of [[1067, 1536], [-2048, 1338], [-561, -3839], [1107, 2048], [-256, 511], [1060, 1279], [-1161, 1024]]) {
  await s.put(x, z);
  for (const c of W.chunks.values()) {
    const T = c.decks?.d;
    if (!T) continue;
    let o = 0;
    while (o < T.tri.length && T.tri[o + 10] !== C.TIES) o += 11; // the tracks come last, two triangles to a piece
    for (; o < T.tri.length; o += 22) {
      const mx = c.x0 + (T.tri[o] + T.tri[o + 6]) / 2, mz = c.z0 + (T.tri[o + 1] + T.tri[o + 7]) / 2;
      if (!W.isReady(mx, mz, 8)) continue;
      n++;
      const y = (T.tri[o + 2] + T.tri[o + 8]) / 2;
      const dx = T.tri[o + 3] - T.tri[o], dz = T.tri[o + 4] - T.tri[o + 1];
      for (const k of [-0.45, 0, 0.45]) { const f = W.floor(mx + dx * k, mz + dz * k, y + 1); if (f.y < y - 1.5) { holes.push(`(${mx.toFixed(0)}, ${mz.toFixed(0)})`); break; } }
    }
  }
}
t.ok(n > 100 && !holes.length, `the tracks can be walked across chunk borders (${n} pieces${holes.length ? `, holes at ${holes.slice(0, 5).join('; ')}` : ''})`);

// Walls on a slope reach down to the ground.
const inside = () => W.chunkAt(P.x, P.z).solids.prisms.some((p) => p.style >= 0 && inPrism(p, P.x, P.z) && P.y < p.z1 - 0.5);
for (const [name, x, z, tx, tz] of [['Nature Museum', 1225, -725.7, 1222, -730.3], ['Nature Museum, straight on', 1225, -725.7, 1205, -756], ['the hospital on a slope', -2750.5, 1984, -2752, 1960]]) {
  await s.put(x, z);
  s.face(tx, tz);
  let jump = 0, last = [P.x, P.z], through = false;
  input.set('KeyW', true);
  s.run(6, () => { jump = Math.max(jump, Math.hypot(P.x - last[0], P.z - last[1])); last = [P.x, P.z]; through ||= inside(); });
  input.set('KeyW', false);
  t.ok(!through && jump < 0.5, `${name}: the wall stops the player${through ? ', but it did not' : ''}`);
}

// Ground everywhere a pit used to be.
for (const [name, x, z] of [['Goose Island warehouse', -784, 1946], ['Triangle Square', -1700, -55], ['Optima Lakeview', 315, -2775]]) { await s.put(x, z); const f = W.floor(x, z, 1e4); t.ok(f.kind !== 'ground' || W.surface(x, z).cls > 0, `${name}: there is ground or a roof (${f.kind})`); }
// Gaps one can jump into and not walk out of: after a moment of pushing one steps back by oneself. The one at Irving Park is on the roof of the stairs, where it meets the canopy.
for (const [name, x, z, y, u, v] of [['on a fare machine at Sedgwick', 935.3, 1067.2, 7.74, 935.3, 1064.7], ['behind a railing at Irving Park', -2062.09, -3773.3, 15.0, -2061.8, -3775.3]]) {
  await s.put(u, v, 0, y); s.run(0.5); s.hold(['KeyA'], 0.6);
  const T = P.trail.slice(); Object.assign(P, { x, y, z, vx: 0, vy: 0, vz: 0, grounded: true, trail: T, was: { x, y, z } });
  s.hold(['KeyW'], 1); const held = Math.hypot(P.x - x, P.z - z) < 0.3; s.hold(['KeyW'], 1.4);
  t.ok(held && Math.hypot(P.x - x, P.z - z) > 0.5, `wedged in ${name}: held for a second, then ${Math.hypot(P.x - x, P.z - z).toFixed(1)} m away`);
}
t.done();
