// A boat put at the exact pose where a trip began, and sailed to where it was going: a trace of the last seconds.   stuckboat.mjs id,x,z,yaw,tox,toz ...
import { boot } from '@/tests/sim/boot.mjs';
import { keys, sail, Water } from '@/tests/sim/afloat.mjs';
import { load } from '@/tests/sim/ways.mjs';
const s = await boot({ radius: 350, settings: { life: 0 }, save: { xp: 1e6 } }), { garage: G, player: P, game, world: W } = s;
for (const a of process.argv.slice(2)) {
  const [id, ...n] = a.split(','), [x, z, yaw, tx, tz] = n.map(Number); keys(s); G.forget(); await load(s, x, z, 200); game.settled = true; game.arrive(x, z, yaw); G.summon(id); const v = G.current; if (!v || v.def.id !== id) { console.log('no', id); continue; }
  v.place(x, W.surface(x, z).y, z, yaw); v.live = true; v.grounded = true; G.riding = true; s.run(0.2);
  const w = new Water(s, id, [x - 130, z - 130, x + 130, z + 130]), D = w.ways(w.near(tx, tz, 6)), log = [], run = s.run.bind(s); let i = 0;
  s.run = (t, f) => { run(t, f); if (i++ % 5 === 0) log.push(`${v.x.toFixed(1)},${v.z.toFixed(1)} ${v.yaw.toFixed(2)} v${v.speed.toFixed(1)}${v.adrift ? ' drift' : ''}${P ? '' : ''} ${[...'WASD'].filter((k) => s.input.held(`Key${k}`)).join('')} ${(D[w.cell(v.x, v.z)] ?? -1) > 1e8 ? '-' : (D[w.cell(v.x, v.z)] ?? -1).toFixed(0)}`); };
  const r = sail(s, w, D, 1e9, 40); s.run = run; console.log(a, JSON.stringify(r)); console.log('   ', log.slice(-26).join(' | '));
  if (!r.ok) { console.log('   fits', v.fits(v.x, v.z, v.yaw, v.y), 'way off ahead', JSON.stringify(v.wayOff(14, 1)), 'turning left', JSON.stringify(v.wayOff(14, 1, 1)), 'right', JSON.stringify(v.wayOff(14, 1, -1))); for (let q = -8; q <= 8; q += 1) { let l = ''; for (let p = -12; p <= 12; p += 1) { const X = v.x + p, Z = v.z + q; l += v.def.off.some((o) => { const [a, b] = v.forward(o); return Math.hypot(a - X, b - Z) < v.def.r; }) ? '*' : W.surface(X, Z).water ? (W.collision.blocked(X, Z, 0.1, 1.5) ? 'o' : W.slab(X, Z, -0.3, 1.5) ? '=' : '~') : '#'; } console.log('    ', l); } }
}
process.exit(0);
