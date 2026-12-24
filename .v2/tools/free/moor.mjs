// A boat put back where it got stuck: a picture in letters of the water around it, and what each key does.   moor.mjs id,x,z,yaw ...
import { boot } from '@/tests/sim/boot.mjs';
import { keys, Water } from '@/tests/sim/afloat.mjs';
import { load } from '@/tests/sim/ways.mjs';
const s = await boot({ radius: 200, settings: { life: 0 }, save: { xp: 1e6 } }), { world: W, garage: G, game } = s;
for (const a of process.argv.slice(2)) {
  const [id, ...n] = a.split(','), [x, z, yaw] = n.map(Number);
  keys(s); G.forget(); await load(s, x, z, 120); game.settled = true; game.arrive(x, z, yaw); if (!G.summon(id)) { console.log('no', id); continue; }
  const v = G.current, y = W.surface(x, z).y;
  const put = () => { v.place(x, y, z, yaw); v.live = true; v.grounded = true; v.age = 1; };
  put(); s.run(0.05);
  console.log(`${id} at ${x}, ${z}, yaw ${yaw}: floats ${v.floats(x, z, yaw)}, fits ${v.fits(x, z, yaw)}, way off ${JSON.stringify(v.wayOff(14, 1)?.map((e) => +e.toFixed(1)))}`);
  const rows = []; for (let j = -9; j <= 9; j += 0.75) { let r = ''; for (let i = -14; i <= 14; i += 0.5) { const u = x + i, w = z + j, q = W.surface(u, w), solid = W.collision.blocked(u, w, y - 0.3, y + 1), h = v.def.off.some((o) => { const [p, t] = v.forward(o); return Math.hypot(p - u, t - w) < v.def.r; }); r += h ? (solid || !q.water ? 'X' : 'o') : solid ? '#' : !q.water ? '=' : v.afloat(u, w) ? '.' : ','; } rows.push(r); } console.log(rows.join('\n'));
  for (const k of [['KeyW'], ['KeyS'], ['KeyW', 'KeyA'], ['KeyW', 'KeyD'], ['KeyS', 'KeyA'], ['KeyS', 'KeyD'], ['KeyA'], ['KeyD']]) { put(); keys(s, ...k); let eased = 0; s.run(8, () => { if (v.adrift) eased += 1 / 60; }); keys(s); console.log(`   ${k.join('+')} 8 s: moved ${Math.hypot(v.x - x, v.z - z).toFixed(2)} m to ${v.x.toFixed(1)}, ${v.z.toFixed(1)}, turned ${(v.yaw - yaw).toFixed(2)}, eased ${eased.toFixed(1)} s`); }
}
process.exit(0);
