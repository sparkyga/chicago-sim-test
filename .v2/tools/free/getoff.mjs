// A vehicle at an exact pose: what lies around it, and where one gets off.   getoff.mjs id,x,y,z,yaw [more]
import { boot } from '@/tests/sim/boot.mjs';
import { keys } from '@/tests/sim/afloat.mjs';
import { load } from '@/tests/sim/ways.mjs';
const s = await boot({ radius: 200, settings: { life: 0 }, save: { xp: 1e6, door: true } }), { world: W, garage: G, player: P, game, said } = s;
for (const a of process.argv.slice(2)) {
  const [id, ...n] = a.split(','), [x, y, z, yaw] = n.map(Number);
  keys(s); G.forget(); await load(s, x, z, 100); game.settled = true;
  // Called where there is room, then put there.
  for (const [u, w] of [[x, z], ...Array.from({ length: 24 }, (_, i) => [x + Math.cos(i) * (8 + i * 4), z + Math.sin(i) * (8 + i * 4)])]) { const o = game.openSpot(u, w); if (!o) continue; game.arrive(o[0], o[1], yaw); if (G.summon(id)) break; }
  const v = G.current; if (v?.def.id !== id) { console.log(id, 'does not come near', x, z); continue; }
  v.place(x, y, z, yaw); v.live = true; v.grounded = true; G.riding = true; P.x = x; P.y = y; P.z = z; s.run(1.5);
  console.log(`${id} at ${v.x.toFixed(2)}, ${v.y.toFixed(2)}, ${v.z.toFixed(2)} yaw ${v.yaw.toFixed(2)} pitch ${v.pitch?.toFixed(2)} roll ${v.roll?.toFixed(2)} grounded ${v.grounded} vy ${v.vy.toFixed(2)} speed ${v.speed.toFixed(2)}, fits ${v.fits(v.x, v.z, v.yaw, v.y)}, floor under ${W.floor(v.x, v.z, v.y + 0.5).y.toFixed(2)}`);
  const F = Math.max(...v.def.off) + v.def.r + 3, S = v.def.r + 3;
  for (let f = F; f >= -F; f -= 1) { let l = `${f.toFixed(1).padStart(6)} `; for (let q = -S; q <= S; q += 0.5) { const [u, w] = v.forward(f, q), g = W.floor(u, w, v.y + 2.7), c = W.collision.resolve(u, w, g.y, g.y + 1.8, 0.37, 0.5), hull = v.def.off.some((o) => Math.hypot(f - o, q) < v.def.r); l += `${(g.y - v.y).toFixed(1).padStart(5)}${g.kind === 'water' ? '~' : g.kind[0]}${c.hx || c.hz ? '#' : W.ceiling(u, w, g.y + 0.5) < g.y + 1.8 ? '^' : ' '}${hull ? '*' : ' '}`; } console.log(l); }
  const ok = G.leave(); console.log(ok ? `   got off at ${P.x.toFixed(2)}, ${P.y.toFixed(2)}, ${P.z.toFixed(2)}` : `   not off: ${said.at(-1)}`);
}
process.exit(0);
