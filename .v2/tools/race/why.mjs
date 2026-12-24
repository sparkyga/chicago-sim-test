// What stops the bot in the game:   go.mjs why.mjs id
import { readFileSync } from 'node:fs';
import { boot } from '@/tests/sim/boot.mjs';
import { Pilot, race } from '@/tests/sim/pilot.mjs';
const id = process.argv[2], lines = JSON.parse(readFileSync(`${process.env.SIM_ROOT}/tests/sim/lines.json`)), s = await boot({ settings: { life: 0, raceAgainst: 'off' } }), W = s.world, c = s.game.races.find(id); let n = 0, ps = 0;
await race(s, id, new Pilot(c, lines[id]), { most: 45, each: (r) => {
  const v = r.v, sp = Math.hypot(v.vx, v.vz); if (sp < ps - 1 && n++ < 12) { const [fx, fz] = v.forward(1.7), q = W.surface(fx, fz); console.log(r.t.toFixed(2), 'at', v.x.toFixed(1), v.z.toFixed(1), 'y', v.y.toFixed(2), 'yaw', v.yaw.toFixed(2), `${ps.toFixed(1)}->${sp.toFixed(1)}`, 'bow', JSON.stringify(q), 'depth', W.depth(fx, fz, q.cls).toFixed(2), 'slab', W.slab(fx, fz, q.y - 1.5, q.y + 1.9), 'wall', v.def.off.map((o) => { const [x, z] = v.forward(o), p = W.collision.resolve(x, z, v.y - 0.4, v.y + v.def.h, v.def.r + 0.3, 0.1); return p.hx || p.hz ? 1 : 0; }).join('')); } ps = sp; } });
process.exit(0);
