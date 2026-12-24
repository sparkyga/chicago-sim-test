// Version 1 above, now below: one stride of every kind at the same speed and size, with how far a foot slides while it stands. A small picture for each and a list.
//   SIM_OUT=... node .v2/tools/animals-before/run.mjs pairs outdir [kind ...]
import { writeFileSync } from 'node:fs';
import { bird, critter, zoo } from './v1.mjs';
import { rows } from '../../../tests/sim/creatures.mjs';
import { sheet, steps } from '../../../tests/sim/strips.mjs';
const out = process.argv[2], want = process.argv.slice(3), f = (v) => (v === null || v === undefined ? '-' : (v * 100).toFixed(1)), W = 640, n = 5;
const CITY = { pigeon: 0.32, gull: 0.38, goose: 0.42, mallard: 0.35, sparrow: 0.55, squirrel: 3.4, rabbit: 7, rat: 0.7, coyote: 2.6 };
const ZOO = { lion: 0.95, giraffe: 1.15, zebra: 1.05, camel: 0.9, rhino: 0.8, deer: 1, kangaroo: 0.9, gorilla: 0.8, chimp: 1, macaque: 0.8, bear: 0.85, polar: 0.95, wolf: 1.35, dog: 1.5, otter: 1.1, beaver: 0.5, ostrich: 1.1, flamingo: 0.4, penguin: 0.42, cow: 0.75, pony: 1, goat: 0.95, pig: 0.65, chicken: 0.35, grevy: 1.1 };
/** One stride, as frames from one landing of a foot to the next. */
const cut = (F) => { const s = steps(F), l = s.lands.filter((e) => e[1] === s.lands[0]?.[1]).map((e) => e[0]), dt = F[1].t - F[0].t, T = l.length > 1 ? l[1] - l[0] : 0.8; return { s, to: Math.min(F.length - 1, Math.round(T / dt)) }; };
const list = [];
for (const [k, v] of Object.entries({ ...CITY, ...ZOO })) {
  if (want.length && !want.includes(k)) continue;
  const at = k === 'kangaroo' ? 'hop@2.9' : `walk@${v}`, now = rows(`${k}:${at}`, n), F1 = k in CITY ? (['pigeon', 'gull', 'goose', 'mallard', 'sparrow'].includes(k) ? bird(k, 0, (_t, b) => { b.act = 'stand'; b.pace = v; }, 1.6) : critter(k, 0, (_t, c) => { c.mood = 'stand'; c.pace = v; }, 1.2, 1 / 120, k === 'squirrel' ? 1 : 0)) : zoo(k, 0, { v: k === 'kangaroo' ? 2.9 : v }, 2.4);
  const a = cut(F1), b = cut(now.frames), o = { n, loop: true, reach: now.reach * 0.92, high: now.high, low: now.low, turns: [0], trail: false, bars: false };
  sheet(`${out}/pair-${k}.png`, [{ ...o, title: `${k} before`, note: `slide ${f(a.s.slide)} cm`, frames: F1, to: a.to }, { ...o, title: `${k} now`, note: `slide ${f(b.s.slide)} cm`, frames: now.frames, to: b.to }], W);
  list.push([k, k === 'kangaroo' ? 2.9 : v, f(a.s.slide), f(a.s.worst), f(b.s.slide), f(b.s.worst)]);
}
writeFileSync(`${out}/slide.json`, JSON.stringify(list));
console.log(list.map((l) => l.join(' ')).join('\n'));
