// The flatcar of the L for its two suites: getting to it, on it, and through its evening.
import { boot, pause } from './boot.mjs';

export const at = (month, day, h, m = 0) => new Date(Date.UTC(2026, month - 1, day, h + (month > 3 && month < 11 ? 5 : 6), m)), DAY = { 12: 10, 1: 20, 5: 4, 7: 1, 10: 20, 11: 26, 6: 12 };
export const s = await boot({ settings: { life: 1 } }), { player: P, game: g, store } = s, T = g.trains, F = T.fleet, L = T.lines[1], H = L.halts, R = T.ride, C = T.crowd, dt = 1 / 30;
/** The run that `meet` works with: another one each time. */
export let RUN = 400;
export const flat = T.flat, errors = []; { const was = console.error; console.error = (...a) => { errors.push(a.map(String).join(' ').slice(0, 200)); was(...a); }; }
export const time = (d) => { s.conditions.time = d; s.run(0.6, undefined, dt); }, clock = (sec, run = RUN) => { F.clock = L.phase + run * T.HEADWAY + sec; };
export const mine = () => F.list.find((tr) => tr.line === L && tr.run === RUN), st = (id) => T.stations.find((q) => q.plan.id === id);
/** On the platform in front of the gate of the flatcar, `after` seconds after it has come to a stand. */
export const meet = async (h, after = 2) => {
  if (R.trip) R.end(); RUN += 4; /* one that nobody has stood in the way of */ const id = H[h].id, S = st(id);
  await s.go(...S.world(...S.plan.door)); for (let i = 0; i < 200 && !g.sites.live.has(`station:${id}:near`); i++) { s.frame(dt); if (i % 20 === 0) await pause(); }
  clock(H[h].from + after); s.input.active = true; F.update(0); const tr = mine(), q = {}; L.car(F.constructor.carAt(tr, tr.flat < 0 ? 2 : tr.flat), q);
  const c = Math.cos(q.a), n = Math.sin(q.a), z = 2.2 * tr.side; P.x = q.x + 3.55 * c + z * n; P.z = q.z - 3.55 * n + z * c; P.y = q.y + 1.12; P.vx = P.vy = P.vz = 0; P.yaw = q.a - Math.PI / 2 + (Math.PI / 2) * tr.side; g.prompts.only = null;
  s.run(0.1, undefined, dt); return tr;
};
export const ride = (sec) => s.run(sec, undefined, dt), left = () => { const w = flat.now.rig?.month.world, b = g.stage.scene.children.filter((o) => o.name === 'flatcar').length; return { b, w: !!w }; };
export const onPlat = (id) => { const S = st(id), [x, z] = S.local(P.x, P.z), q = S.on(x, z); return !!q && Math.abs(P.y - S.height(q, x, z)) < 0.1; };

