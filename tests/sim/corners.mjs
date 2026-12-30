// Blocks that a neighborhood draws whole from an outline (`Block` in landmarks/hoods/lakeviewwest-flats.ts) say of each wall what it looks at. Which of those that are no front look at a street all the same?
import { readFileSync, readdirSync } from 'node:fs';
import { loadPack } from '../../src/world/format';

/** Walls that look at a street and are rightly blank, by a point near their middle. */
const BLANK = [
  [-381.5, -3481.1, 'a low blind wall, says the note of the block'], [866.7, -1609, 'the blank end of a row, says the note'], [-1184.5, 2028.5, 'a box of concrete block'], [-1178.5, 2029.3, 'the same'],
  [-1712, -1707.4, 'side of a supermarket'], [-1679.1, -1770.9, 'the same, blind toward Wellington, says its note'], [-1712.3, -1622.5, 'side of a store'], [-1720.3, -1603.3, 'the same'], [-1721.5, -1840.3, 'side of a low store'], [-1724.4, -1653, 'side of a low store'],
];
export async function corners() {
  const root = process.env.SIM_ROOT ?? '.', man = JSON.parse(readFileSync(`${root}/public/data/manifest.json`, 'utf8')), S = man.chunk, P = new Map(), dir = `${root}/src/landmarks/hoods/`, out = []; let blocks = 0, long = 0;
  const block = async (x, z) => { const i = Math.floor((x - man.x0) / S), j = Math.floor((z - man.z0) / S), k = `${i},${j}`; if (!P.has(k)) { const there = man.chunks.some(([u, v]) => u === i && v === j), a = there ? (await loadPack(new URL(`data/c/${i}_${j}.bin`, location.href).href)).a : null, H = []; for (let b = 0; b < (a?.bstyle?.length ?? 0); b++) { const s = a.rv0[a.pr0[a.bp0[b]]], e = a.rv0[a.pr0[a.bp0[b]] + 1], r = []; for (let q = s; q < e; q++) r.push([man.x0 + (i + 0.5) * S + a.vxy[q * 2] / 100, man.z0 + (j + 0.5) * S + a.vxy[q * 2 + 1] / 100]); H.push(r); } P.set(k, { a, H, x: man.x0 + i * S, z: man.z0 + j * S }); } return P.get(k); };
  const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.ts'))) for (const m of readFileSync(dir + f, 'utf8').matchAll(/\{ r: (\[\[[^a-z]*?\]\]), e: '([a-z]+)'/g)) {
    const r = JSON.parse(m[1]), e = m[2]; blocks++; if (e.length !== r.length) out.push(`${f} at ${r[0]}: ${e.length} letters for ${r.length} walls`);
    for (let i = 0; i < r.length; i++) {
      const q = r[i], w = r[(i + 1) % r.length], dx = w[0] - q[0], dz = w[1] - q[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l; if (e[i] === 'r') long++; if (l < 6 || e[i] === 'f' || e[i] === 'r') continue; let hit = 0;
      for (const k of [0.2, 0.5, 0.8]) for (let d = 0.8; d < 20; d += 0.5) {
        const x = q[0] + dx * k + nx * d, z = q[1] + dz * k + nz * d, c = await block(x, z); if (!c.a?.cls || c.H.some((o) => inside(o, x, z) && !inside(o, x - nx * (d + 1), z - nz * (d + 1)))) break;
        const g = c.a.cls[Math.min(511, Math.floor((z - c.z) * 2)) * 512 + Math.min(511, Math.floor((x - c.x) * 2))]; if (g === 1 && d > 1.5) hit++; if (g === 1 || g === 3) break; // a lane right at the wall is the drive of a court
      }
      const x = q[0] + dx / 2, z = q[1] + dz / 2; if (hit > 1 && !BLANK.some((o) => Math.hypot(o[0] - x, o[1] - z) < 1)) out.push(`${f}: ${l.toFixed(0)} m at ${x.toFixed(1)}, ${z.toFixed(1)} (${e[i]})`);
    }
  }
  return { blocks, long, out };
}
