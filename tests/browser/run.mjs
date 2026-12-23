// Runs every browser suite, three at a time. Uses the dev server on :5173, or starts one.
//   node tests/browser/run.mjs [suite ...]
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('.', import.meta.url)), url = process.env.URL || 'http://localhost:5173/';
const up = () => fetch(url).then((r) => r.ok, () => false);
let server;
if (!(await up())) {
  server = spawn('npx', ['vite', '--port', '5173', '--strictPort'], { stdio: 'ignore', detached: true });
  for (let i = 0; i < 60 && !(await up()); i++) await new Promise((r) => setTimeout(r, 250));
}
const only = process.argv.slice(2);
const todo = readdirSync(dir).filter((f) => f.endsWith('.cjs') && f !== 'lib.cjs' && (!only.length || only.includes(f.slice(0, -4))));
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
if (server) process.kill(-server.pid);
process.exit(bad ? 1 : 0);
