// Everything about boat courses that needs a driver, without a browser:
//   node tests/tools/race.mjs feel [boat jetski swan]     how a boat drives, in numbers
//   node tests/tools/race.mjs tune 60 oval hairpins …     searches faster lines for the bot, so many seconds per course, into tests/sim/lines.json
//   node tests/tools/race.mjs people 6 oval …             a beginner, someone with practice and a good driver, six runs each: what the medals should ask for
//   node tests/tools/race.mjs ghosts [oval …]             drives the bot's lines in the real game and writes the runs that ship with it (src/landmarks/races/ghosts.json)
// Without names: every boat course. After a change to src/game/boats.ts or to a course: tune, people, set the medals in water.ts, ghosts, then node tests/sim/run.mjs races courses
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/race`, [what, ...rest] = process.argv.slice(2), file = `${root}/tests/sim/lines.json`;
if (!['feel', 'tune', 'people', 'ghosts'].includes(what)) { console.log('usage: node tests/tools/race.mjs feel | tune seconds [course …] | people runs [course …] | ghosts [course …]'); process.exit(1); }
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { driver: `${root}/tests/sim/driver.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const run = (...a) => new Promise((done) => { let text = ''; const p = spawn(process.execPath, [`${out}/driver.mjs`, ...a.map(String)], { env: { ...process.env, SIM_ROOT: root }, stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.on('data', (d) => { text += d; }); p.on('close', () => done(text.trim())); });
if (what === 'feel' || what === 'ghosts') console.log(await run(what, ...rest)); else {
  const n = Number(rest.shift()), lines = () => JSON.parse(readFileSync(file, 'utf8')), todo = rest.length ? rest : Object.keys(lines());
  await Promise.all(Array.from({ length: Math.max(1, Math.min(4, availableParallelism() - 1)) }, async () => {
    for (let id = todo.shift(); id; id = todo.shift()) {
      const text = await run(what, id, n), line = /^LINE (.*)$/m.exec(text);
      console.log(text.replace(/^LINE .*\n?/m, '').trim());
      if (line) { const all = { ...lines(), [id]: JSON.parse(line[1]) }; writeFileSync(file, `{\n${Object.keys(all).sort().map((k) => ` ${JSON.stringify(k)}: ${JSON.stringify(all[k])}`).join(',\n')}\n}\n`); }
    }
  }));
}
