// A land vehicle left alone at an exact pose: does it fall, does it settle, can one get off?   hang.mjs id,x,z,y,yaw ...
import { boot } from '@/tests/sim/boot.mjs';
import { keys } from '@/tests/sim/afloat.mjs';
import { load } from '@/tests/sim/ways.mjs';
const s = await boot({ radius: 200, settings: { life: 0 }, save: { xp: 1e6, door: true } }), { world: W, garage: G, player: P, game } = s;
for (const a of process.argv.slice(2)) {
  const [id, ...n] = a.split(','), [x, z, y, yaw] = n.map(Number);
  keys(s); G.forget(); await load(s, x, z, 100); game.settled = true; const o = game.openSpot(x, z); game.arrive(o[0], o[1], yaw);
  if (!G.summon(id)) { console.log('no', id); continue; } const v = G.current;
  v.place(x, y, z, yaw); v.live = true; v.grounded = false;
  console.log(`${id} at ${x}, ${z}, ${y}`);
  for (let i = 0; i < 8; i++) { s.run(0.4); const [fx, fz] = v.forward(v.def.base / 2), [bx, bz] = v.forward(-v.def.base / 2), up = v.y + v.def.step + 0.03; console.log(`   ${(i * 0.4 + 0.4).toFixed(1)} s: ${v.x.toFixed(2)}, ${v.z.toFixed(2)}, y ${v.y.toFixed(2)}, vy ${v.vy.toFixed(1)}, ${v.grounded ? 'grounded' : 'in the air'}, speed ${v.speed.toFixed(2)}, floors front ${W.floor(fx, fz, up).y.toFixed(2)} middle ${W.floor(v.x, v.z, up).y.toFixed(2)} back ${W.floor(bx, bz, up).y.toFixed(2)}, drift ${!!v.drift}`); }
  console.log('   off:', G.leave(), s.said.at(-1), P.x.toFixed(2), P.z.toFixed(2), P.y.toFixed(2));
}
process.exit(0);
