// On a day with ice: does the real player get off the frozen slip and North Pond, and out of the water at its edge?   winter.mjs
import { boot } from '@/tests/sim/boot.mjs';
import { CELL, Field, load, PEN, PLAY, REAL, search, Walker, WET } from '@/tests/sim/ways.mjs';
import { iceAt } from '@/src/landmarks/ice';
const s = await boot({ radius: 350, settings: { life: 0 }, time: '2027-01-20T12:00:00-06:00' }), W = s.world, w = new Walker(s), S = 300;
for (const [name, x, z] of [['harbor', 1306, -1074], ['north pond', 1070, -880]]) {
  await load(s, x, z, 220); const F = new Field(x - S / 2, z - S / 2, S / CELL, S / CELL); F.tile(W, F.x0, F.z0, S); F.done(); F.spread(F.streets());
  let ice = 0, open = 0, water = 0, wetOpen = 0; const left = [];
  for (let a = 0; a < F.N; a++) { const X = F.x(a), Z = F.z(a), on = iceAt(X, Z) !== null, g = F.bits[a]; if ((g & (REAL | PLAY)) !== (REAL | PLAY) || g & PEN) continue; if (on) { ice++; if (F.vis[a]) open++; else left.push(a); } else if (g & WET) { water++; if (F.vis[a]) wetOpen++; else left.push(a); } }
  let tried = 0, ok = 0; const bad = [], how = {}; while (left.length && tried < 60) { const a = left[Math.floor(((tried * 7919) % 997) / 997 * left.length)]; tried++; if (F.vis[a]) { ok++; continue; } const r = search(F, w, a, 3000); if (r.path) { ok++; const h = r.path.at(-1).how || 'foot'; how[h] = (how[h] ?? 0) + 1; F.mark(a, 1); F.spread([a]); } else bad.push(`${F.x(a).toFixed(1)},${F.z(a).toFixed(1)} ${r.tried}${r.all ? ' all' : ''}`); }
  console.log(`${name}: ${ice} places on the ice, ${open} lead ashore for certain; ${water} in the water, ${wetOpen} for certain; of 60 others ${ok} get out ${JSON.stringify(how)} ${bad.slice(0, 5).join(' | ')}`);
}
process.exit(0);
