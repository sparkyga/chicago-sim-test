// A vehicle put back where it got stuck: what holds it, and what happens when one tries.   wedge.mjs id,x,z,y,yaw [more]
import { boot } from '@/tests/sim/boot.mjs';
import { keys } from '@/tests/sim/afloat.mjs';
import { load } from '@/tests/sim/ways.mjs';
const s = await boot({ radius: 200, settings: { life: 0 }, save: { xp: 1e6, door: true } }), { world: W, garage: G, player: P, game } = s;
for (const a of process.argv.slice(2)) {
  const [id, ...n] = a.split(','), [x, z, y, yaw] = n.map(Number);
  keys(s); G.forget(); await load(s, x, z, 100); game.settled = true; game.arrive(x, z, yaw); const o = game.openSpot(x, z); if (o) game.arrive(o[0], o[1], yaw);
  if (!G.summon(id)) G.summon('bike'); const v = G.current; if (v.def.id !== id) { console.log(id, 'does not come near', x, z); continue; }
  v.place(x, y, z, yaw); v.live = true; v.grounded = true; s.run(0.1);
  console.log(`${id} at ${v.x.toFixed(2)}, ${v.z.toFixed(2)}, ${v.y.toFixed(2)} yaw ${v.yaw.toFixed(2)}, fits here: ${v.fits(v.x, v.z, v.yaw, v.y)}, way off: ${JSON.stringify(v.wayOff(v.def.kind === 'water' ? 14 : 8, 1)?.map((e) => +e.toFixed(2)))}`);
  for (const e of v.def.off) { const [u, w] = v.forward(e), f = W.floor(u, w, v.y + v.def.step), c = W.collision.resolve(u, w, v.y, v.y + v.def.h, v.def.r, v.def.step * 0.9), near = W.collision.near(u, w, v.def.r + 0.3).map((p) => `prism ${p.style} ${p.z0.toFixed(1)}..${p.z1.toFixed(1)}`).join(', '); console.log(`   circle ${e}: floor ${f.kind} ${f.y.toFixed(2)}, ground ${W.surface(u, w).y.toFixed(2)}, roof ${W.ceiling(u, w, v.y + 0.5).toFixed(1)}, ${c.hx || c.hz ? `pushed ${Math.hypot(c.x - u, c.z - w).toFixed(2)}` : 'free'}; ${near}`); }
  for (const k of ['KeyW', 'KeyS', 'KeyW']) { const p = [v.x, v.z, v.yaw]; let eased = 0; keys(s, k, 'KeyA'); s.run(4, () => { if (v.drift) eased += 1 / 60; }); keys(s); console.log(`   ${k} 4 s: moved ${Math.hypot(v.x - p[0], v.z - p[1]).toFixed(2)} m, turned ${(v.yaw - p[2]).toFixed(2)}, eased ${eased.toFixed(1)} s, idle ${v.idle.toFixed(1)}, speed ${v.speed.toFixed(2)}, y ${v.y.toFixed(2)}`); }
}
process.exit(0);
