// Runs every browser suite, three at a time. Uses the dev server on :5173, or starts one.
//   node tests/browser/run.mjs [suite ...]      such as: node tests/browser/run.mjs walk ride
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const only = process.argv.slice(2).map((a) => a.replace(/^.*[\\/]/, '').replace(/\.cjs$/, '')), dir = fileURLToPath(new URL('.', import.meta.url));
const all = readdirSync(dir).filter((f) => f.endsWith('.cjs') && f !== 'lib.cjs').map((f) => f.slice(0, -4)), wrong = only.filter((n) => !all.includes(n));
if (wrong.length) { console.log(`No suite called ${wrong.join(', ')}. There are: ${all.join(', ')}`); process.exit(1); }
const todo = all.filter((n) => !only.length || only.includes(n)).map((n) => `${n}.cjs`);
const url = process.env.URL || 'http://localhost:5173/';
const up = () => fetch(url).then((r) => r.ok, () => false);
let server;
if (!(await up())) {
  server = spawn(process.execPath, [fileURLToPath(new URL('../../node_modules/vite/bin/vite.js', import.meta.url)), '--port', '5173', '--strictPort'], { stdio: 'ignore', cwd: fileURLToPath(new URL('../..', import.meta.url)) });
  for (let i = 0; i < 60 && !(await up()); i++) await new Promise((r) => setTimeout(r, 250));
}
let bad = 0;
const one = async () => {
  for (let f = todo.shift(); f; f = todo.shift()) {
    const t0 = Date.now(), p = spawn(process.execPath, [dir + f], { env: { ...process.env, URL: url } });
    let out = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { out += d; });
    const code = await new Promise((r) => p.on('close', r));
    if (code) bad++;
    console.log(`\n--- ${f} (${((Date.now() - t0) / 1000).toFixed(0)} s)${code ? ' FAILED' : ''}\n${out.trim()}`);
  }
};
await Promise.all([one(), one(), one()]);
server?.kill();
process.exit(bad ? 1 : 0);
