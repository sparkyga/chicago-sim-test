// Who holds the memory in a heap snapshot: node --max-old-space-size=8000 .v2/tools/weight/holds.mjs file.heapsnapshot [depth]
import fs from 'node:fs';
const s = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), M = s.snapshot.meta, N = s.nodes, E = s.edges, S = s.strings, nf = M.node_fields.length, ef = M.edge_fields.length, n = N.length / nf, T = M.node_types[0], ET = M.edge_types[0];
const first = new Uint32Array(n + 1); for (let i = 0, e = 0; i < n; i++) { first[i] = e; e += N[i * nf + 4]; first[i + 1] = e; }
const par = new Int32Array(n).fill(-1), pe = new Int32Array(n).fill(-1), Q = new Uint32Array(n); let h = 0, t = 1; par[0] = 0;
while (h < t) { const i = Q[h++]; for (let e = first[i]; e < first[i + 1]; e++) { if (ET[E[e * ef]] === 'weak') continue; const j = E[e * ef + 2] / nf; if (par[j] < 0) { par[j] = i; pe[j] = e; Q[t++] = j; } } }
const nm = (i) => S[N[i * nf + 1]].slice(0, 40), en = (e) => { const k = ET[E[e * ef]], v = E[e * ef + 1]; return k === 'element' || k === 'hidden' ? '[]' : S[v].slice(0, 40); };
const kinds = {}, by = {}; let all = 0;
for (let i = 0; i < n; i++) { const z = N[i * nf + 3]; all += z; const ty = T[N[i * nf]], k = nm(i).startsWith('system / JSArrayBufferData') ? 'buffers' : ty; kinds[k] = (kinds[k] ?? 0) + z; if (z < 20000) continue;
  const w = []; for (let j = i; j && w.length < 40; j = par[j]) w.push(`${en(pe[j])}:${nm(j)}`); const k2 = w.slice(0, +(process.argv[3] ?? 9)).join(' < '); const q = (by[k2] ??= [0, 0]); q[0]++; q[1] += z; }
console.log((all / 1e6).toFixed(0), 'MB', Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, v]) => `${k} ${(v / 1e6).toFixed(1)}`).join(', '));
for (const [k, [c, z]] of Object.entries(by).sort((a, b) => b[1][1] - a[1][1]).slice(0, +(process.argv[4] ?? 45))) console.log((z / 1e6).toFixed(1), c, k);
