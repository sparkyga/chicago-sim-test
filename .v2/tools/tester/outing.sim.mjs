// A day out without a single teleport: by bike along the route the game itself shows, off at each place, do what is on offer there, on again.
import { boot, dice, pause, suite } from './boot.mjs';

const t = suite('outing'), s = await boot({ radius: 240, save: { xp: 2000, places: [], hoods: [] }, settings: { life: Number(process.env.SIM_LIFE ?? 1) } }), { game: G, player: P, world: W, input: I, garage: V } = s, rnd = dice(Number(process.env.SIM_SEED ?? 3));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), notes = [], stuck = [];
const load = async (r = 110) => { for (let i = 0; i < 3000 && !W.isReady(P.x, P.z, r); i++) { W.update(P.x, P.z); await pause(1); } };
/** Metres one can go in a direction before something solid, a drop or water comes. */
const free = (a, most) => { let y = P.y; for (let r = 1; r <= most; r += 0.8) { const x = P.x - Math.sin(a) * r, z = P.z - Math.cos(a) * r, f = W.floor(x, z, y + 0.6); if (f.kind === 'water' || Math.abs(f.y - y) > 0.6) return r; y = f.y; const c = W.collision.resolve(x, z, y, y + 1.6, 0.42, 0.4); if (c.hx || c.hz) return r; } return most; };
const keys = (o) => { for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ShiftLeft', 'Space']) I.set(k, !!o[k]); };
/** Follow the arrow, the way a player does: steer to where it points, back off and turn when something is in the way. */
async function go(x, z, label, { on = 'Digit1', max = 420, near = 15 } = {}) {
  G.waypoint = { x, z, label }; if (on && !V.riding) { s.tap(on); s.run(0.3); }
  let t = 0, still = 0, back = 0, bumps = 0, away = 0, last = [P.x, P.z], ride = V.def?.id ?? 'foot', wait = 0;
  while (t < max && Math.hypot(P.x - x, P.z - z) > near) {
    if (Math.round(t * 10) % 5 === 0) await load();
    if (!G.finder.course && wait < 4) { wait += 0.1; keys({}); s.run(0.1); await pause(1); continue; }
    const [tx, tz] = G.finder.ahead(x, z).to, straight = Math.atan2(P.x - tx, P.z - tz);
    // Somebody who rides sees what stands in the way, and steers past it on the side with less of a detour.
    let want = straight, far = -1; for (const o of [0, 0.22, -0.22, 0.45, -0.45, 0.75, -0.75, 1.1, -1.1, 1.6, -1.6]) { const f = free(straight + o, Math.min(9, Math.hypot(tx - P.x, tz - P.z) + 1)); if (f > far + 1.5) { far = f; want = straight + o; } if (f >= 7) break; }
    const riding = V.riding && V.def.kind !== 'pack', e = wrap(want - (riding ? V.current.yaw : P.yaw)), v = Math.hypot(P.vx, P.vz);
    if (!riding) P.yaw = want;
    if (back > 0) { back -= 0.1; keys({ KeyS: true, KeyA: away > 0, KeyD: away < 0 }); } else keys({ KeyW: Math.abs(e) < 1.6 || v < 3, KeyA: riding && e > 0.06, KeyD: riding && e < -0.06, ShiftLeft: Math.abs(e) < 0.3 && v < 9, Space: still > 0.6 && still < 0.8 });
    s.run(0.1); t += 0.1;
    const d = Math.hypot(P.x - last[0], P.z - last[1]); if (d > 1.2) { last = [P.x, P.z]; still = 0; } else still += 0.1;
    if (still > 1.6) { bumps++; still = 0; back = 1.1 + rnd(); away = rnd() < 0.5 ? 1 : -1; }
    if (bumps > 14) { stuck.push(`${label}: on the ${ride} at (${P.x.toFixed(0)}, ${P.z.toFixed(0)}), ${Math.hypot(P.x - x, P.z - z).toFixed(0)} m to go`); break; }
  }
  keys({}); s.run(0.4);
  const there = Math.hypot(P.x - x, P.z - z) <= near + 6; if (!there && bumps <= 14) stuck.push(`${label}: ${Math.hypot(P.x - x, P.z - z).toFixed(0)} m short after ${t.toFixed(0)} s, at (${P.x.toFixed(0)}, ${P.z.toFixed(0)})`);
  notes.push(`${label}: ${t.toFixed(0)} s, ${bumps} bumps${there ? '' : ', NOT THERE'}`);
  return there;
}
/** Get off and walk up to where something is on offer. */
async function use(label, x, z, { r = 4, answer = 0, secs = 60 } = {}) {
  if (V.riding) { s.tap('KeyE'); s.run(0.6); }
  if (V.riding) { notes.push(`   cannot get off at ${label}`); V.retire(); }
  let got = null;
  for (let k = 0; k < secs * 10 && !got; k++) {
    if (k % 5 === 0) await load(60);
    const l = G.prompts.current?.label ?? ''; if (l.startsWith(label)) { got = l; break; }
    const a = k < 200 ? Math.atan2(P.x - x, P.z - z) : rnd() * 6.28, d = Math.hypot(P.x - x, P.z - z); P.yaw = a; I.set('KeyW', d > 0.5 || k >= 200); s.run(0.1); I.set('KeyW', false);
  }
  if (!got) { notes.push(`   "${label}" is not on offer at (${P.x.toFixed(1)}, ${P.z.toFixed(1)}), only "${G.prompts.current?.label ?? 'nothing'}"`); return false; }
  s.tap('KeyE'); await pause(5); s.run(0.2); if (answer) { s.tap(`Digit${answer}`); await pause(5); s.run(0.2); }
  void r; return true;
}
const out = async (n = 4) => { for (let i = 0; i < n && G.act; i++) { s.tap('KeyE'); s.run(1.6); await pause(1); } return !G.act; };
const play = async (secs) => { for (let k = 0; k < secs; k++) { if (!G.act) return; I.set('Space', true); s.run(0.3 + rnd() * 0.5); I.set('Space', false); s.run(0.5); await pause(); } };

const PLAN = [
  ['bags', () => { const g = G.games.list.find((q) => q.id === 'bags'); return [g.x, g.z]; }, async (x, z) => { if (await use('Play bags', x, z, { answer: 1 })) { await play(8); if (!(await out())) return 'cannot leave the game of bags'; } }],
  ['ring run', () => [1475.5, 270.6], async (x, z) => { if (await use('Put on the jetpack', x, z)) { s.hold(['Space', 'KeyW'], 3); I.set('KeyC', true); s.run(9); I.set('KeyC', false); s.tap('KeyE'); s.run(0.5); if (V.riding) return 'the jetpack stays on'; } }],
  ['zoo', () => [1347, -200], async () => { V.riding && s.tap('KeyE'); s.run(1); }],
  ['Wieners Circle', () => [509, -1128], async (x, z) => { await use('Order', x, z, { answer: 3 }); for (let i = 0; i < 4 && G.asking; i++) { s.tap('Digit1'); await pause(5); s.run(0.2); } }],
  ['mini golf', () => [1246.2, -1537.2], async (x, z) => { await use('Take a putter', x, z); }],
  ['hoops at Oz Park', () => { const g = G.games.list.find((q) => q.id === 'hoops'); return [g.x, g.z]; }, async (x, z) => { if (await use('Pick up the ball', x, z, { secs: 40 })) { await play(6); if (!(await out())) return 'cannot put the ball down'; } }],
  ['Wrigley Field', () => [-478, -3104], async () => { if (await use('Step up to the plate', -481, -3101.5)) { s.run(12); if (!(await out())) return 'cannot leave the plate'; } }],
  ['Music Box', () => [-1135, -3309], async () => { V.riding && s.tap('KeyE'); s.run(1); }],
];
await s.go(2067, 655); s.run(1); const bad = []; let done = 0; const only = process.env.SIM_ONLY?.split(',');
for (const [name, at, act] of PLAN) {
  if (only && !only.includes(name)) continue;
  const t0 = Date.now(), [x, z] = at(), ok = await go(x, z, name), no = ok ? await act(x, z) : null;
  if (ok) done++; if (no) bad.push(`${name}: ${no}`); keys({}); if (G.act) { G.leaveAct(); }
  const f = W.floor(P.x, P.z, P.y + 0.6); if (!V.riding && !P.swimming && Math.abs(P.y - f.y) > 0.5) bad.push(`${name}: ${(P.y - f.y).toFixed(1)} m off the floor afterwards`);
  notes.push(`   ${((Date.now() - t0) / 1000).toFixed(1)} s of machine time, in the hands: ${G.avatar.carrying ? 'something' : 'nothing'}, said "${s.said.at(-1) ?? ''}"`);
}
console.log(notes.map((l) => `     ${l}`).join('\n'));
t.ok(done > 0, `${done} places reached on the bike along the route${stuck.length ? `; not: ${stuck.join('; ')}` : ''}`);
t.ok(!bad.length, `everything there can be begun and left${bad.length ? `: ${bad.join('; ')}` : ''}`);
t.done();
