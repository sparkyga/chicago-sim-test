// One tile of the boat phase again, with a trace of every trip that fails.   tileboat.mjs x0,z0,seed[,per]
import { boot, dice } from '@/tests/sim/boot.mjs';
import { answers, keys, off, ram, sail as sail0, Water } from '@/tests/sim/afloat.mjs';
import { load } from '@/tests/sim/ways.mjs';
const [x0, z0, seed, per = 1] = process.argv[2].split(',').map(Number), S = 160, boats = ['boat', 'jetski', 'swan'], bad = [], sum = {}, note = (id, k, v = 1) => { sum[id] ??= {}; sum[id][k] = (sum[id][k] ?? 0) + v; };
const s = await boot({ radius: 350, settings: { life: 0 }, save: { xp: 1e6 } }), { world: W, garage: G, player: P, game } = s;
const around = () => {
  const v = G.current; console.log('   fits', v.fits(v.x, v.z, v.yaw, v.y), 'floats', v.floats(v.x, v.z, v.yaw), 'way off', JSON.stringify(v.wayOff(14, 1)), 'idle', v.idle, 'mark', v.mark, 'sound', v.sound, 'spot', v.spot, 'hold', v.hold, 'ahead', v.ahead);
  for (const o of v.def.off) { const [a, b] = v.forward(o); console.log('   circle', o, a.toFixed(2), b.toFixed(2), 'prisms', W.collision.near(a, b, v.def.r + 0.4).map((q) => `${q.style} ${q.z0.toFixed(1)}..${q.z1.toFixed(1)} [${[...q.rings[0]].slice(0, 8).map((e) => e.toFixed(1)).join(' ')}]`).join('; '), 'posts', W.collision.posts.near(a, b, v.def.r + 0.4, []).length, 'segs', W.collision.segs.near(a, b, v.def.r + 0.4, []).length, 'moving', W.collision.moving.length); }
  const R8 = v.def.r * 0.8; console.log('   r', v.def.r, 'h', v.def.h);
  for (const e of []) for (const [a, b] of []) { const [cx, cz] = v.forward(e), X = cx + a, Z = cz + b, q = W.surface(X, Z); console.log(`   +${e} sample ${a.toFixed(2)},${b.toFixed(2)} at ${X.toFixed(3)},${Z.toFixed(3)}: class ${W.classAt(X, Z)} water ${q.water} depth ${W.depth(X, Z, q.cls).toFixed(2)} slab ${W.slab(X, Z, q.y - 1.5, q.y + v.def.h)} open ${v.open(W, X, Z)}`); }
  for (let dz = -3; dz <= 3; dz += 0.25) { let l = ''; for (let dx = -4; dx <= 4; dx += 0.25) { const X = v.x + dx + 0.01, Z = v.z + dz, q = W.surface(X, Z); l += !q.water ? '#' : W.slab(X, Z, q.y - 1.5, q.y + v.def.h) ? '=' : W.collision.blocked(X, Z, q.y - 0.4, q.y + 1.5) ? 'o' : W.depth(X, Z, q.cls) < 0.45 ? '-' : '~'; } console.log('    ', (v.z + dz).toFixed(2), l); }
  for (let i = 0; i < 3; i++) { const p = [v.x, v.z, v.vx, v.vz]; keys(s, 'KeyW'); s.run(1 / 60); console.log('   frame', (v.x - p[0]).toFixed(4), (v.z - p[1]).toFixed(4), 'v', v.vx.toFixed(3), v.vz.toFixed(3), 'speed', v.speed.toFixed(3), 'idle', v.idle.toFixed(2)); }
};
const sail = (s, w, D, far, limit) => { const v = G.current, log = [], run = s.run.bind(s); let i = 0; const start = [v.x, v.z, v.yaw]; s.run = (t, f) => { run(t, f); if (i++ % 5 === 0) log.push(`${v.x.toFixed(1)},${v.z.toFixed(1)} ${v.yaw.toFixed(2)} v${v.speed.toFixed(1)}${v.adrift ? ' DRIFT' : ''} ${[...'WASD'].filter((k) => s.input.held(`Key${k}`)).join('')} ${(D[w.cell(v.x, v.z)] ?? -1) > 1e8 ? '-' : (D[w.cell(v.x, v.z)] ?? -1).toFixed(0)}${G.riding ? '' : ' OFF'}`); }; const r = sail0(s, w, D, far, limit); s.run = run; if (!r.ok) console.log('FAILED from', start.map((q) => q.toFixed(2)).join(', '), JSON.stringify(r), '\n  ', log.slice(0, 14).join(' | '), '\n   ...', log.slice(-14).join(' | '), '\n   riding', G.riding, 'said', s.said.slice(-3).join(' / ')), r.still > 4 && around(); return r; };
{
    const rnd = dice(seed * 7919 + Math.round(x0 * 31 + z0)), cx = x0 + S / 2, cz = z0 + S / 2, spots = [];
    G.forget(); await load(s, cx, cz, 230); game.settled = true;
    for (let i = 0; i < 4000 && spots.length < per * 3; i++) { const x = x0 + rnd() * S, z = z0 + rnd() * S; if (!W.inPlay(x, z) || !W.surface(x, z).water || W.enclosed(x, z)) continue; let near = false; for (let a = 0; a < 12 && !near; a++) near = !W.surface(x + Math.cos(a * 0.5236) * 14, z + Math.sin(a * 0.5236) * 14).water || W.collision.blocked(x + Math.cos(a * 0.5236) * 7, z + Math.sin(a * 0.5236) * 7, 0, 1); if (near) spots.push([x, z]); }
    for (const [b, id] of boats.entries()) {
      const w = new Water(s, id, [x0 - 90, z0 - 90, x0 + S + 90, z0 + S + 90]);
      for (let i = b; i < spots.length; i += boats.length) {
        const [x, z] = spots[i], say = (what, more = '') => { note(id, what); bad.push({ id, what, from: [+x.toFixed(1), +z.toFixed(1)], at: G.current ? [+G.current.x.toFixed(1), +G.current.z.toFixed(1), +G.current.yaw.toFixed(2)] : null, more }); };
        keys(s); G.forget(); game.arrive(x, z, rnd() * 6.28); note(id, 'called');
        if (!G.summon(id)) { note(id, 'none came'); const a = w.near(x, z, 45); if (a >= 0) { const D = w.ways(a); let n = 0; for (const d of D) if (d < 1e8) n++; if (n * 2.25 > 1200) say('none came though there is water', `${(n * 2.25).toFixed(0)} m2`); } continue; }
        G.current.age = 1; s.run(0.2); ram(s, rnd);
        const o = off(s); note(id, `off onto ${o.on}`);
        if (!o.left) say('cannot get off'); else { if (o.on === 'water' && o.dry) say('into the water beside something dry', o.dry.map((v) => v.toFixed(1)).join()); s.run(0.3); const near = game.prompts.current?.label ?? ''; if (!/^Ride/.test(near)) say('no way back in', `${near} from ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`); G.mount(); }
        if (rnd() < 0.5) ram(s, rnd, 3);
        s.run(0.5); { const q = answers(s); note(id, 'asked'); if (q.go < 3 || q.turn < 0.8) { console.log('ANSWERS', id, JSON.stringify(q)); around(); } if (q.go < 3) say('does not get going', `${q.go.toFixed(1)} m`); if (q.turn < 0.8) say('does not turn on the spot', q.turn.toFixed(2)); }
        // Away again, some 60 m by water or as far as this water goes.
        const v = G.current, a = w.near(v.x, v.z, 9); if (a < 0) { say('sits where no boat belongs'); continue; }
        const D = w.ways(a), far = []; for (let e = 0; e < D.length; e++) if (D[e] < 1e8 && D[e] > 45 && D[e] < 95) far.push(e);
        let to = -1; if (far.length) to = far[Math.floor(rnd() * far.length)]; else for (let e = 0, m = 0; e < D.length; e++) if (D[e] < 1e8 && D[e] > m) { m = D[e]; to = e; }
        if (to < 0) { note(id, 'in a tight spot'); continue; } // the grid is coarse: it answers, so it gets away
        let r = sail(s, w, w.ways(to), 1e9, id === 'swan' ? 110 : 70); note(id, 'driven'); note(id, 'seconds', r.t); note(id, 'eased', r.eased);
        if (!r.ok) { // between a dock and a moored boat the grid is too coarse to see the gap: once more with a fine one
          const c = G.current, f = new Water(s, id, [c.x - 45, c.z - 45, c.x + 45, c.z + 45], 0.5), D2 = f.ways(f.near(c.x, c.z, 3)), l = []; for (let e = 0; e < D2.length; e++) if (D2[e] > 25 && D2[e] < 40) l.push(e);
          if (l.length) { r = sail(s, f, f.ways(l[Math.floor(rnd() * l.length)]), 1e9, 70); if (r.ok) note(id, 'on the second try'); }
        }
        if (!r.ok) say('did not get away', `${r.left.toFixed(0)} m left of ${D[to].toFixed(0)}, still for ${r.still.toFixed(1)} s, to ${w.x(to).toFixed(1)}, ${w.z(to).toFixed(1)}`); else if (r.still > 3.5) say('stood still for long', `${r.still.toFixed(1)} s`);
      }
    }
  
}
console.log(JSON.stringify(sum), bad.map((b) => `${b.id} ${b.what} ${b.at} ${b.more}`).join('\n'));
process.exit(0);
