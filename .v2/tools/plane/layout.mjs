// Writes the air courses as they are laid out (gates with their middle, direction and opening) for chart.py.   node .v2/tools/plane/run.mjs .v2/tools/plane/layout.mjs
import '@/tests/sim/env.mjs';
import { writeFileSync } from 'node:fs';
import { layout } from '@/src/game/race';
import { AIR } from '@/src/landmarks/races/air';
writeFileSync(`${process.env.OUT}/air.json`, JSON.stringify(AIR.map((c) => ({ id: c.id, start: c.start, at: c.at, laps: c.laps ?? 1, gates: layout(c).map((l) => ({ x: l.x, z: l.z, nx: l.nx, nz: l.nz, rx: l.rx, rz: l.rz, a: l.a, b: l.b, lo: l.lo, hi: l.hi, mark: l.mark })) }))));
console.log(AIR.map((c) => c.id).join(' '));
