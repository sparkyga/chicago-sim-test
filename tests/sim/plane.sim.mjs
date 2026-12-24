// The seaplane: takeoff, climbing, turning, stalling, landing, tricks, walls, getting off, steering by mouse and thumb, frame rates.
import { boot, dice, suite } from './boot.mjs';
import { CEILING, byId } from '../../src/game/vehicles';

const t = suite('plane'), s = await boot({ save: { xp: 1e6, camera: { foot: 'third', ride: 'third' } } }), { game, garage: G, player: P, world: W, input: I } = s, rnd = dice(11);
const deg = (r) => (r * 180) / Math.PI, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), LAKE = [2420, 1300];
/** In the air at a place, already flying. */
const air = (x, y, z, yaw, v = 46) => { const p = G.current; p.place(x, y, z, yaw); p.flight.launch(v); p.flight.hold = y; [P.x, P.y, P.z] = [x, y, z]; return p; };
const news = []; G.pilot.onNews.push((n) => news.push(n.what));

await s.go(...LAKE); t.ok(G.summon('plane') && G.def.id === 'plane' && G.current.grounded && !G.flying, 'is there on open water when called');
let v = G.current, f = v.flight;
v.place(LAKE[0], 0, LAKE[1], 0);
const from = [v.x, v.z]; let off = 0;
s.hold('KeyW', 9, (k) => { if (!off && !v.grounded) { off = k; from.push(Math.hypot(v.x - from[0], v.z - from[1])); } });
t.ok(off > 2 && off < 6 && from[2] < 110, `W takes off after ${off.toFixed(1)} s and ${from[2]?.toFixed(0)} m`);
t.ok(v.y > 9 && v.y < 25 && f.v > 40, `and climbs a little by itself (${v.y.toFixed(0)} m, ${f.v.toFixed(0)} m/s)`);
let y = v.y; s.run(5); t.ok(Math.abs(v.y - y) < 4 && Math.abs(f.v - 46) < 6, `hands off: it keeps its height (${(v.y - y).toFixed(1)} m) and cruises at ${f.v.toFixed(0)} m/s`);

air(2500, 40, 1500, 0); let a = v.yaw, w = 0; s.hold('KeyA', 2, () => { w = Math.max(w, f.turn); }); const d = wrap(v.yaw - a), slow = f.v;
t.ok(d > 1.3 && w > 1 && w < 1.5, `A turns left: ${deg(d).toFixed(0)}° in 2 s, up to ${deg(w).toFixed(0)}°/s`); t.ok(slow < 45 && v.roll < -0.8 && Math.abs(v.y - 40) < 6, `banked by ${deg(-v.roll).toFixed(0)}°, slower (${slow.toFixed(0)} m/s), at the same height (${v.y.toFixed(0)} m)`);
s.run(1.5); t.ok(Math.abs(v.roll) < 0.12 && Math.abs(f.turn) < 0.05, 'and levels out when the key comes up');
air(2500, 40, 1500, 0); s.hold('Space', 3); t.ok(v.y > 75 && f.v < 46, `Space climbs (${(v.y - 40).toFixed(0)} m in 3 s, ${f.v.toFixed(0)} m/s)`);
air(2500, 150, 1700, 0); s.hold('KeyC', 2.5); t.ok(v.y < 110 && f.v > 50, `C dives for speed (${f.v.toFixed(0)} m/s)`);
air(2500, 300, 1700, 0); let top = 0; for (let i = 0; i < 4; i++) s.hold(['Space', 'KeyA', 'ShiftLeft'], 4, () => { top = Math.max(top, v.y); }); t.ok(top <= CEILING + 3, `stays under the ceiling (${top.toFixed(0)} m)`);

// Stall: a soft nod that ends by itself.
air(2500, 90, 1700, 0, 34); news.length = 0; let low = 1e9, high = 0, fell = 0; s.hold(['KeyS', 'Space'], 14, () => { if (news.includes('stall')) { fell ||= v.y; low = Math.min(low, v.y); } else high = v.y; });
t.ok(news.includes('stall') && fell - low > 8 && fell - low < 60, `too slow: it nods and loses ${(fell - low).toFixed(0)} m`); s.run(3); t.ok(!v.grounded && f.v > 30 && f.sag < 0.1, 'and flies on');

// Landing.
air(2500, 25, 1700, 0); news.length = 0; let sank = 0; s.hold('KeyC', 14, () => { if (!v.grounded) sank = Math.max(sank, v.y < 3 ? -v.vy : 0); return v.grounded && f.v < 2; });
t.ok(v.grounded && f.v < 2 && news.includes('down') && sank < 4, `C lands on the lake (${sank.toFixed(1)} m/s down at the end)`);
t.ok(G.leave() && !G.riding, 'and one can get off'); s.run(1); t.ok(P.swimming, 'into the water'); G.mount(); t.ok(G.riding && G.current === v, 'and on again');
air(2500, 20, 1700, 0, 60); news.length = 0; s.hold(['KeyC', 'KeyW'], 5); t.ok(!v.grounded && news.filter((n) => n === 'splash').length <= 1 && v.y < 4, `C with W skims over the water at ${v.y.toFixed(1)} m`);
air(2500, 90, 1700, 0); v.pitch = -1.2; f.aimPitch = -1.2; news.length = 0; s.run(4); t.ok(news.includes('splash') && !v.grounded && v.y > 1, 'a dive into the lake is a splash and a hop, nothing worse'); f.aimPitch = null;

// Tricks.
const trick = (keys, hold, rest) => { news.length = 0; for (const k of keys) I.set(k, true); s.hold('KeyQ', hold); for (const k of keys) I.set(k, false); s.run(rest); };
air(2500, 60, 1700, 0); trick([], 0.05, 1.6); t.ok(news.includes('roll') && Math.abs(v.roll) < 0.25 && Math.abs(v.y - 60) < 5, `a tap rolls once round (${(v.y - 60).toFixed(1)} m)`);
air(2500, 60, 1700, 0); let edge = 0; news.length = 0; s.hold('KeyQ', 1.5, () => { if (Math.abs(Math.abs(v.roll) - Math.PI / 2) < 0.2) edge += 1 / 60; }); s.run(1.5); t.ok(edge > 0.8 && !news.includes('roll') && Math.abs(v.roll) < 0.3, `held it stays on edge (${edge.toFixed(1)} s) and comes back`);
air(2500, 60, 1700, 0, 52); trick(['Space'], 0.1, 6); t.ok(news.includes('loop') && Math.abs(wrap(v.yaw)) < 0.2 && Math.cos(v.pitch) > 0.9 && v.y > 40, `Space and Q loop (${(v.y - 60).toFixed(0)} m, ${f.v.toFixed(0)} m/s)`);
air(2500, 60, 1700, 0, 52); news.length = 0; I.set('Space', true); s.hold('KeyQ', 0.1); I.set('Space', false); s.run(6, () => v.pitch > 2.8); s.tap('KeyQ'); s.run(3); t.ok(news.includes('half') && Math.abs(wrap(v.yaw)) > 2.8 && Math.abs(v.roll) < 0.3 && v.y > 75, `Q again at the top turns it round, higher up (+${(v.y - 60).toFixed(0)} m)`);

// The mouse: it flies where one looks. In the settings one can take that away.
air(2500, 60, 1700, 0); s.frame(); for (let i = 0; i < 12; i++) { I.turn(-60, 0); s.frame(); } const to = P.yaw; s.run(3); t.ok(Math.abs(to) > 1.2 && Math.abs(wrap(v.yaw - to)) < 0.03 && Math.abs(wrap(P.yaw - to)) < 0.02, `the mouse turns the view by ${deg(to).toFixed(0)}° and the plane goes there (${deg(v.yaw).toFixed(0)}°)`);
for (let i = 0; i < 10; i++) { I.turn(0, -14); s.frame(); } s.run(1.5); t.ok(v.vy > 5, `up as well (${v.vy.toFixed(0)} m/s)`); s.hold('KeyC', 0.6); s.run(3); t.ok(Math.abs(v.vy) < 1, 'and level again after a key');
s.settings.flyByMouse = false; air(2500, 60, 1700, 0); s.frame(); for (let i = 0; i < 12; i++) { I.turn(-60, 0); s.frame(); } t.ok(Math.abs(v.yaw) < 0.05 && Math.abs(P.yaw) > 1, 'switched off, it only looks around'); s.run(4); t.ok(Math.abs(wrap(P.yaw - v.yaw)) < 0.05, 'and the view swings back'); s.settings.flyByMouse = true;

// A thumb.
I.touch = true; game.hud.touch = true; v.place(LAKE[0], 0, 1700, 0); I.stick = [0, 1]; s.run(9); t.ok(!v.grounded && v.y > 12, `a thumb pushed up takes off and climbs (${v.y.toFixed(0)} m)`);
I.stick = [1, 0]; a = v.yaw; s.run(2); t.ok(wrap(v.yaw - a) < -1.2, 'to the right it turns right'); I.stick = [0, -1]; s.run(20, () => v.grounded && f.v < 2); t.ok(v.grounded, 'down it lands'); I.stick = [0, 0]; I.touch = false; game.hud.touch = false;

// The same keys at 30 and 144 pictures a second.
const track = (hz) => { air(2500, 60, 1700, 0); const go = (k, sec) => { for (const c of k) I.set(c, true); for (let i = 0; i < Math.round(sec * hz); i++) s.frame(1 / hz); for (const c of k) I.set(c, false); }; go(['KeyW'], 2); go(['KeyA', 'KeyW'], 2); go(['Space'], 2); go(['KeyD'], 2); go([], 1); return [v.x, v.y, v.z]; }, p1 = track(30), p2 = track(144), gap = Math.hypot(...p1.map((q, i) => q - p2[i]));
t.ok(gap < 4, `30 and 144 frames a second fly the same way (${gap.toFixed(1)} m apart after 9 s and about 420 m)`);

// The edge of the map turns it back.
air(2700, 60, 1300, -Math.PI / 2); s.run(25); t.ok(W.inPlay(v.x, v.z) && !v.grounded, `flying out over the lake it turns round (${v.x.toFixed(0)}, ${v.z.toFixed(0)})`);

// Straight at towers, houses and trees, from everywhere.
const SPOTS = [[1960, 1520], [800, -2480], [660, -2820], [330, -3305], [1080, -60], [1450, 1700], [-560, 1500], [900, 900]], inside = [], lost = [];
let hits = 0, tries = 0;
for (const [x, z] of SPOTS) {
  await s.put(x, z); for (let i = 0; i < 9 && G.def?.id !== 'plane'; i++) { if (!G.riding) G.summon('jetpack'); s.hold('Space', 2); G.summon('plane'); } v = G.current; f = v.flight;
  for (let i = 0; i < 25; i++) {
    const yaw = rnd() * 6.283, r = 60 + rnd() * 50, px = x + Math.sin(yaw) * r, pz = z + Math.cos(yaw) * r, py = W.surface(px, pz).y + 8 + rnd() * 60;
    if (W.collision.blocked(px, pz, py - 3, py + 6) || W.collision.resolve(px, pz, py - 2, py + 5, 7, 0).hx) continue;
    tries++; news.length = 0; air(px, py, pz, yaw, 40 + rnd() * 25);
    const keys = [[], ['KeyW'], ['ShiftLeft'], ['KeyA'], ['KeyC'], ['KeyD', 'KeyC']][Math.floor(rnd() * 6)]; let deep = 0, still = 0;
    s.hold(keys, 4, () => { if (W.collision.blocked(v.x, v.z, v.y + 1.5, v.y + 2.3)) deep++; if (!v.grounded && Math.hypot(v.vx, v.vz) < 6 && Math.cos(v.pitch) > 0.5) still++; });
    if (news.includes('wall')) hits++;
    if (deep) inside.push(`(${px.toFixed(0)}, ${py.toFixed(0)}, ${pz.toFixed(0)}) yaw ${yaw.toFixed(2)} ${keys} ${deep} frames`);
    if (![v.x, v.y, v.z, v.yaw, v.pitch, v.roll].every(Number.isFinite) || v.y < W.surface(v.x, v.z).y - 1) lost.push(`(${px.toFixed(0)}, ${pz.toFixed(0)}) to ${v.x.toFixed(0)}, ${v.y.toFixed(0)}, ${v.z.toFixed(0)}`);
  }
}
t.ok(tries > 150 && hits > 50, `${tries} flights at buildings, ${hits} of them hit something`);
t.ok(!inside.length, `none got inside a building${inside.length ? `: ${inside.slice(0, 5).join('; ')}` : ''}`);
t.ok(!lost.length, `none was lost${lost.length ? `: ${lost.slice(0, 5).join('; ')}` : ''}`);

// Under a bridge of the North Branch, and up against its deck from below: it goes through, or over, but never stays there.
await s.put(-1700, -250); for (let i = 0; i < 9 && G.def?.id !== 'plane'; i++) { if (!G.riding) G.summon('jetpack'); s.hold('Space', 2); G.summon('plane'); } v = G.current; f = v.flight;
let kept = 0, many = 0; for (let i = 0; i < 60; i++) { const yaw = -Math.PI / 2 + (rnd() - 0.5) * 1.6 + (i % 2) * Math.PI, r = 25 + rnd() * 25, x = -1700 + Math.sin(yaw) * r, z = -260 + Math.cos(yaw) * r; if (!W.surface(x, z).water) continue; news.length = 0; air(x, 0.6 + rnd() * 7, z, yaw, 30 + rnd() * 30); let by = 0; s.hold([[], ['Space'], ['KeyW'], ['KeyA', 'Space']][i % 4], 6, (k) => { if (k > 3) by = Math.max(by, Math.hypot(v.x + 1700, v.z + 260)); }); if (news.filter((n) => n === 'wall').length > 14) many++; if (by < 14 && !v.grounded) kept++; }
t.ok(!many && !kept, `under a low bridge nobody gets caught (${many} bounced about, ${kept} still there)`);
air(-1725, 1, -254.8, -Math.PI / 2, 46); /* between two rows of piles */ news.length = 0; s.run(1.1); t.ok(!news.includes('wall') && v.x > -1690, `and with 3 m of air one fits under it (${v.x.toFixed(0)}, ${v.y.toFixed(1)} m)`);

// Low things are hopped over: it does not turn round, and it goes on.
{ await s.put(-560, 1500); for (let i = 0; i < 9 && G.def?.id !== 'plane'; i++) { if (!G.riding) G.summon('jetpack'); s.hold('Space', 2); G.summon('plane'); } v = G.current; f = v.flight; let over = 0, back = 0, all = 0;
  for (let i = 0; i < 40; i++) { const yaw = (i / 40) * 6.283, x = -560 + Math.sin(yaw) * 90, z = 1500 + Math.cos(yaw) * 90, y = W.surface(x, z).y + 4; if (W.collision.resolve(x, z, y - 2, y + 5, 7, 0).hx) continue; news.length = 0; air(x, y, z, yaw, 50); s.run(2.5); if (!news.includes('thump')) continue; all++; if (Math.abs(wrap(v.yaw - yaw)) < 0.6 && f.v > 25) over++; else back++; }
  t.ok(all > 4 && over >= all * 0.7, `over low roofs it hops and flies on (${over} of ${all})`); }

// Under the bridge at Cortland Street the camera ducks as well. It must not be pushed onto the wings, just when one wants to see something.
{ await s.put(-1207, 238); for (let i = 0; i < 9 && G.def?.id !== 'plane'; i++) { if (!G.riding) G.summon('jetpack'); s.hold('Space', 2); G.summon('plane'); } v = G.current; f = v.flight; const y = W.surface(-1200, 270).y, cam = game.stage.camera.position; let near = 99, under = 0, hit = 0;
  air(-1214, y + 2.4, 200, -2.93, 46); news.length = 0; s.run(3.6, (q) => { f.aimYaw = v.z > 345 ? Math.atan2(v.x + 1165, v.z - 440) : Math.atan2(v.x + 1181, v.z - 365); f.aimPitch = Math.max(-0.2, Math.min(0.2, (y + 2.4 - v.y) * 0.05)); if (q > 0.8) { near = Math.min(near, Math.hypot(cam.x - v.x, cam.y - v.y - 1.9, cam.z - v.z)); if (W.ceiling(v.x, v.z, v.y + 2.2) < y + 12) under++; } }); hit = news.filter((n) => n === 'wall' || n === 'thump').length;
  t.ok(under > 10 && near > 8 && !hit, `under a bridge the camera stays behind the plane (${near.toFixed(1)} m at the least, ${under} frames below the deck${hit ? `, ${hit} bumps` : ''})`); }

// Down on land it can be left, and it can take off again from a street or a lawn.
await s.put(1500, 900); G.summon('jetpack'); s.hold('Space', 2); G.summon('plane'); v = G.current; f = v.flight; s.hold('KeyC', 20, () => v.grounded && f.v < 1);
t.ok(v.grounded, `comes down on land at (${v.x.toFixed(0)}, ${v.z.toFixed(0)})`); s.run(1); t.ok(G.leave(), 'one gets off there'); s.run(0.5); t.ok(P.grounded && !P.swimming, 'onto the ground');
G.mount(); G.summon('plane'); t.ok(!G.current, 'the same key puts it away');
await s.go(-1870, 640); t.ok(!G.summon('plane') && /open water/.test(s.said.at(-1)), 'far from water it says so');
for (const k of ['jetpack', 'plane', 'heli', 'plane', 'jetpack']) if (!G.summon(k) || G.def.id !== k) { t.ok(false, `change to ${k} in the air`); break; } else { if (k === 'jetpack' && !G.flying) s.hold('Space', 5); s.run(0.4); }
t.ok(G.def?.id === 'jetpack', 'changes with the other aircraft in the air'); t.ok(byId('plane').xp > byId('hover').xp && byId('plane').xp < byId('heli').xp, 'comes between the hovercraft and the helicopter');
t.done();
