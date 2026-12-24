// Why is a place still closed although the list has a ladder for it?   left.mjs SWEEPFILE [N]
import { readFileSync } from 'node:fs';
import { boot } from '@/tests/sim/boot.mjs';
import { CELL, Field, load, search, Walker } from '@/tests/sim/ways.mjs';
const [file, most = 12] = process.argv.slice(2), s = await boot({ radius: 200, settings: { life: 0 } }), W = s.world, L = s.game.ladders, w = new Walker(s), J = JSON.parse(readFileSync(`${file}.json`)).closed.filter((c) => !c.pen).slice(0, +most);
for (const c of J) {
  await load(s, c.x, c.z, 90);
  const listed = [...L.courts.values()].flat().filter((l) => Math.hypot(l.x - c.x, l.z - c.z) < Math.max(c.w, c.d) + 6), up = L.around(c.x, c.z).filter((l) => listed.includes(l));
  console.log(`(${c.x}, ${c.z}) y ${c.y} ${c.m2} m2: ${listed.length} on the list, ${up.length} put up, doors ${[...L.exits.values()].flat().filter((d) => Math.hypot(d.x - c.x, d.z - c.z) < 30).length}`);
  for (const l of listed) {
    const fx = -Math.sin(l.yaw), fz = -Math.cos(l.yaw), top = W.floor(l.x + fx * 0.5, l.z + fz * 0.5, l.y1 + 2.5).y, foot = W.floor(l.x - fx * 0.42, l.z - fz * 0.42, l.y0 + 1.2).y;
    const F = new Field(Math.floor(c.x) - 40, Math.floor(c.z) - 40, 160, 160); F.tile(W, F.x0, F.z0, 80); F.done(); F.spread(F.streets()); const p = F.find(l.x - fx * 0.5, l.y0, l.z - fz * 0.5, 0.8), r = p >= 0 && !F.state(p) ? search(F, w, p, 40) : null;
    console.log(`   ladder (${l.x}, ${l.z}) ${l.y0} to ${l.y1}, yaw ${l.yaw}: ${up.includes(l) ? 'up' : 'NOT up'}, top is ${top.toFixed(2)}, foot ${foot.toFixed(2)}, wall ${W.collision.blocked(l.x + fx * 0.15, l.z + fz * 0.15, (top + foot) / 2 - 0.1, (top + foot) / 2)}, block border ${Math.min(((l.x + 3328) % 256), 256 - ((l.x + 3328) % 256), ((l.z + 4096) % 256), 256 - ((l.z + 4096) % 256)).toFixed(1)} m, foot place ${p < 0 ? 'none' : F.state(p) ? 'open' : r?.path ? `out by ${r.path.at(-1).how || 'foot'}` : 'no way'}`);
  }
}
process.exit(0);
