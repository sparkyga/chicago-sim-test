// A close look at small shafts from above: walls by height, room for the body, a cell is 4 cm.   shaft.mjs OUT.png METRES x,y,z ...
import { boot } from '@/tests/sim/boot.mjs';
import { png } from '@/tests/sim/draw.mjs';
import { load } from '@/tests/sim/ways.mjs';
const [file, m, ...at] = process.argv.slice(2), s = await boot({ radius: 250, settings: { life: 0 } }), W = s.world, C = W.collision, S = Number(m), PX = 180, COL = Math.min(5, at.length), rows = Math.ceil(at.length / COL), img = new Uint8Array((PX + 6) * COL * (PX + 6) * rows * 3).fill(255), w = (PX + 6) * COL;
for (const [n, e] of at.entries()) {
  const [x, y, z] = e.split(',').map(Number); await load(s, x, z, 60); const ox = (n % COL) * (PX + 6), oy = Math.floor(n / COL) * (PX + 6);
  for (let j = 0; j < PX; j++) for (let i = 0; i < PX; i++) {
    const u = x + (i / PX - 0.5) * S, v = z + (j / PX - 0.5) * S, f = W.floor(u, v, 1e4), up = f.y - y, g = W.surface(u, v); let c;
    if (up > 0.6) { const k = Math.max(40, 235 - up * 14); c = [k, k * 0.8, k * 0.7]; } else if (g.water) c = [90, 150, 200]; else c = C.resolve(u, v, y, y + 1.8, 0.34, 0.55).n ? [205, 225, 205] : [60, 190, 80];
    if (Math.hypot(u - x, v - z) < 0.05) c = [255, 0, 0]; img.set(c, ((oy + j) * w + ox + i) * 3);
  }
}
png(file, w, (PX + 6) * rows, img); process.exit(0);
