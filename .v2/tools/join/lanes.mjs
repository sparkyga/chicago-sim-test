import { boot, pause } from '/tests/sim/boot.mjs';
import { WAY } from '/src/landmarks/exteriors/river.ts';
import { long } from '/src/landmarks/exteriors/crossings.ts';
import { writeFileSync } from 'node:fs';
const s = await boot({ settings: { life: 0 } }), G = s.game; for (let i = 0; i < 900 && !G.street.net; i++) await pause(10);
const N = G.street.net, res = {};
for (const [n, w] of Object.entries(WAY)) { const l = long(w), ux = (w.b[0] - w.a[0]) / l, uz = (w.b[1] - w.a[1]) / l, L = [], K = [], loc = (x, z) => [+((x - w.a[0]) * ux + (z - w.a[1]) * uz).toFixed(2), +(-(x - w.a[0]) * uz + (z - w.a[1]) * ux).toFixed(2)];
  const take = (P, k, d) => { const q = []; for (let i = 0; i < P.n; i++) { const a = loc(P.x[i], P.z[i]); if (a[0] > -45 && a[0] < l + 45 && Math.abs(a[1]) < 24) q.push(a); } if (q.length > 1) L.push({ k, d, q }); };
  for (let t = 0; t < N.tracks; t++) { const v = N.way[t] >> 1, m = N.path(t); take(m, N.sort[t], t); }
  for (let i = 0; i < N.walks; i++) { const q = []; for (let v = N.wv[i]; v < N.wv[i + 1]; v++) q.push(loc(N.wx[v], N.wz[v])); const a = [loc(N.fx[N.wa[i]], N.fz[N.wa[i]]), ...q]; if (a.some((p) => p[0] > -45 && p[0] < l + 45 && Math.abs(p[1]) < 24)) K.push(a); }
  res[n] = { L, K }; }
writeFileSync(process.argv[2], JSON.stringify(res)); process.exit(0);
