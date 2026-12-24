import '../../../tests/sim/env.mjs';
import { clip, ready } from '../../../src/anim/clips';
import { B, Body } from '../../../src/anim/rig';
await ready;
const [name, a, b, d] = process.argv.slice(2), c = clip(name), o = new Body(), way = [0, 0, 0], D = 180 / Math.PI, f = (v, n = 2) => v.toFixed(n).padStart(6);
console.log(`${name}: ${c.length.toFixed(2)} s, on: ${JSON.stringify(c.on)}`);
console.log('    t |   hips x     y     z | R ankle x    y     z  toe turn | L ankle x    y     z  toe turn | chest lean turn side | hips lean turn | head up turn |  R wrist x   y    z |  L wrist x   y    z');
const ax = (i, x, y, z) => { const [a, b, c2, w] = o.w.slice(i * 4, i * 4 + 4), tx = 2 * (b * z - c2 * y), ty = 2 * (c2 * x - a * z), tz = 2 * (a * y - b * x); return [x + w * tx + b * tz - c2 * ty, y + w * ty + c2 * tx - a * tz, z + w * tz + a * ty - b * tx]; };
const p = (i) => [...o.p.slice(i * 3, i * 3 + 3)];
for (let t = +a; t <= +b + 1e-6; t += +d) {
  c.sample(t, o); o.solve(); c.root(t, way);
  const foot = (i) => { const q = ax(i, 1, 0, 0), z = ax(i, 0, 0, 1); return `${p(i).map((v) => f(v)).join('')} ${f(Math.asin(q[1]) * D, 0)}${f(Math.atan2(z[0], z[2]) * D, 0)}`; }, tr = (i) => { const u = ax(i, 0, 1, 0), z = ax(i, 0, 0, 1); return [Math.asin(u[0]) * D, Math.atan2(z[0], z[2]) * D, Math.asin(u[2]) * D]; }, h = ax(B.head, 1, 0, 0);
  console.log(`${f(t)} |${p(B.hips).map((v) => f(v)).join('')} |${foot(B.footR)} |${foot(B.footL)} | ${tr(B.chest).map((v) => f(v, 0)).join('')} | ${tr(B.hips).slice(0, 2).map((v) => f(v, 0)).join('')} |${f(Math.asin(h[1]) * D, 0)}${f(Math.atan2(-h[2], h[0]) * D, 0)} |${p(B.handR).map((v) => f(v)).join('')} |${p(B.handL).map((v) => f(v)).join('')} | way ${way.map((v) => f(v)).join('')}`);
}
process.exit(0);
