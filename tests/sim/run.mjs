// Runs the game without a browser and without drawing, and checks places, vehicles and people in it.
//   node tests/sim/run.mjs [suite ...]      such as: node tests/sim/run.mjs pins rides
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), dir = fileURLToPath(new URL('.', import.meta.url)), out = process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`;
const all = readdirSync(dir).filter((f) => f.endsWith('.sim.mjs')).map((f) => f.slice(0, -8)), want = process.argv.slice(2).map((a) => a.replace(/^.*[\\/]/, '').replace(/\.sim(\.mjs)?$/, '')), wrong = want.filter((n) => !all.includes(n));
if (wrong.length) { console.log(`No suite called ${wrong.join(', ')}. There are: ${all.join(', ')}`); process.exit(1); }
const todo = want.length ? want : all;
await build({
  root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true },
  build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: Object.fromEntries(todo.map((n) => [n, `${dir}${n}.sim.mjs`])), output: { entryFileNames: '[name].mjs' } } },
});
let bad = 0;
const list = [...todo], one = async () => {
  for (let n = list.shift(); n; n = list.shift()) {
    const t0 = Date.now(), p = spawn(process.execPath, [`${out}/${n}.mjs`], { env: { ...process.env, SIM_ROOT: root } });
    let text = '';
    p.stdout.on('data', (d) => { text += d; });
    p.stderr.on('data', (d) => { text += d; });
    const code = await new Promise((r) => p.on('close', r));
    if (code) bad++;
    console.log(`\n--- ${n} (${((Date.now() - t0) / 1000).toFixed(0)} s)${code ? ' FAILED' : ''}\n${text.trim()}`);
  }
};
await Promise.all(Array.from({ length: Math.max(1, Math.min(4, availableParallelism() - 1)) }, one));
process.exit(bad ? 1 : 0);
