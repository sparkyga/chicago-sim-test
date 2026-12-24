// Pictures to take of ladders and doors: prints views for shot.cjs.   exits.mjs ladder|door N [SEED]
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parsePack } from '@/src/world/format';
import { dice } from '@/tests/sim/boot.mjs';
const [what = 'ladder', n = 6, seed = 1] = process.argv.slice(2), b = gunzipSync(readFileSync(`${process.env.SIM_ROOT}/public/data/ladders.bin`)), { a } = parsePack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), rnd = dice(+seed);
const L = what === 'door' ? Array.from({ length: a.stair.length / 2 }, (_, i) => ({ x: a.door[i * 4] / 100, z: a.door[i * 4 + 1] / 100, y: a.stair[i * 2] / 100, yaw: a.stair[i * 2 + 1] / 1e4 })) : Array.from(a.yaw, (y, i) => ({ x: a.xz[i * 2] / 100, z: a.xz[i * 2 + 1] / 100, y: a.y[i * 2] / 100, y1: a.y[i * 2 + 1] / 100, yaw: y / 1e4 }));
for (let i = 0; i < +n; i++) { const l = L[Math.floor(rnd() * L.length)], d = +(process.env.BACK ?? 3), x = l.x + Math.sin(l.yaw) * d, z = l.z + Math.cos(l.yaw) * d; console.log(`${x.toFixed(2)} ${z.toFixed(2)} ${(l.y + 0.1).toFixed(2)} ${l.yaw.toFixed(3)} ${process.env.PITCH ?? 0.12}`); }
process.exit(0);
