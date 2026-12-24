// node tests/tools/making/go.mjs tests/tools/making/pinball/stats.mjs [games each] [good middle beginner]   Whole games by the made-up players, on four cores: scores, length of a ball, what pays, where balls are lost, how often a shot comes off.
import { fork } from 'node:child_process';
import { game, SKILL, pick } from '../../../sim/pinbot.mjs';
const N = Number(process.argv[2] ?? 40), who = process.argv.slice(3).length ? process.argv.slice(3) : ['good', 'middle', 'beginner'], K = Number(process.env.CORES ?? 4);
if (process.env.PART) {
  const p = Number(process.env.PART) - 1, out = {};
  for (const w of who) { out[w] = []; for (let i = p; i < N; i += K) { const r = game(SKILL[w], i + 1); delete r.round; r.log = r.log.map((q) => [q.goal, q.kind, q.hit]); out[w].push(r); } }
  process.send(out, () => process.exit());
} else {
  const all = {}; for (const w of who) all[w] = [];
  await Promise.all(Array.from({ length: K }, (_, p) => new Promise((ok) => { const c = fork(process.argv[1], process.argv.slice(2), { env: { ...process.env, PART: String(p + 1) }, execArgv: process.execArgv }); c.on('message', (m) => { for (const w of who) all[w].push(...m[w]); }); c.on('exit', ok); })));
  const q = (l, f = 0) => [0.05, 0.25, 0.5, 0.75, 0.95].map((k) => pick(l, k).toFixed(f)).join(' ');
  for (const w of who) {
    const l = all[w], s = l.map((r) => r.score), n = l.length, sum = (k) => { const o = {}; for (const r of l) for (const [a, b] of Object.entries(r[k])) o[a] = (o[a] ?? 0) + b; return Object.entries(o).sort((a, b) => b[1] - a[1]); };
    console.log(`\n== ${w}  score ${q(s)}  medals ${[20e3, 60e3, 150e3].map((m) => (100 * s.filter((v) => v >= m).length / n).toFixed(0) + '%').join(' ')}  minutes ${q(l.map((r) => r.time / 60), 1)}  ball s ${q(l.flatMap((r) => r.balls))}  over ${l.filter((r) => r.over).length}/${n} still ${l.reduce((a, r) => a + r.still, 0)} gone ${l.reduce((a, r) => a + r.gone, 0)}`);
    const L = l.flatMap((r) => r.lost); console.log(`lost left ${L.filter((v) => v < 0).length} middle ${L.filter((v) => !v).length} right ${L.filter((v) => v > 0).length}`);
    console.log('points a game', sum('pays').map(([a, b]) => `${a} ${(b / n).toFixed(0)}`).join(', ')); console.log('events a game', sum('ev').map(([a, b]) => `${a} ${(b / n).toFixed(1)}`).join(', '));
    const g = {}; for (const [goal, kind, hit] of l.flatMap((r) => r.log)) { const e = (g[`${goal}/${kind}`] ??= [0, 0]); e[0]++; if (hit) e[1]++; }
    console.log('shots', Object.entries(g).sort((a, b) => b[1][0] - a[1][0]).map(([k, [a, b]]) => `${k} ${a}:${(100 * b / a).toFixed(0)}%`).join(', '));
  }
}
