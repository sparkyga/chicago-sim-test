// One flight as a table, ten lines a second.   node .v2/tools/plane/run.mjs .v2/tools/plane/trace.mjs course hand skill from to
import { boot } from '@/tests/sim/boot.mjs';
import { layout } from '@/src/game/race';
import { way } from '@/src/game/race/trail';
import { AIR } from '@/src/landmarks/races/air';
import { fly, load, Person } from '@/tests/sim/airbot.mjs';
const [id, hand, skill, a, b] = process.argv.slice(2), c = AIR.find((q) => q.id === id), s = await boot({ radius: 320, settings: { life: 0 } }), W = s.world, L = layout(c), path = way(W, L, c.start, (c.laps ?? 1) > 1); await load(s, c);
const who = new Person(W, c, path, hand, skill, 17); let k = 0;
fly(W, c, who, (p, t, g) => { const f = p.flight; if (t > +a && t < +b && k++ % 6 === 0) console.log(`${t.toFixed(1)} g${g + 1} v ${f.v.toFixed(1)} lever ${f.lever.toFixed(0)} y ${p.y.toFixed(1)} pitch ${(p.pitch * 57.3).toFixed(0)} climb ${f.climb.toFixed(2)} turn ${f.turn.toFixed(2)} load ${f.load.toFixed(2)} strain ${f.strain.toFixed(2)} sag ${f.sag.toFixed(2)} keys side ${who.u.side.toFixed(1)} up ${who.u.up.toFixed(1)} ${f.trick ? f.trick.kind : ''}`); });
process.exit(0);
