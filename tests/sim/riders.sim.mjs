// People in the trains and on the platforms of the L: they sit in different ways, get up for their stop, look for a seat, hold on to a pole, wait on benches and talk in pairs. Nobody jumps, nobody sits on anybody.
import { boot, pause, suite, THREE } from './boot.mjs';
import { B } from '../../src/anim/rig.ts';
import { DOOR } from '../../src/landmarks/trains/car.ts';

const t = suite('riders'), s = await boot({ settings: { life: 2 } }), { player: P, game: g } = s, T = g.trains, C = T.crowd, dt = 1 / 30;
const st = T.stations.find((q) => q.plan.id === 'belmont') ?? T.stations[0], count = {}, add = (k, n = 1) => { count[k] = (count[k] ?? 0) + n; };
await s.go(...st.world(...st.plan.door)); s.run(1, undefined, dt);
{ const p = st.plan.plats[0], x = (p.from + p.to) / 2, [a, b] = st.span(p, x), [wx, wz] = st.world(x + 6, (a + b) / 2); P.x = wx; P.z = wz; P.y = st.height(p, x, (a + b) / 2) + 0.05; }
s.run(2, undefined, dt);

// ---- on the platform ----
const V = new THREE.Vector3(), last = new Map(), jumps = [], ways = new Set(); let both = 0, bench = 0, near = 0, worst = 0, pole = 0, sum = 0, loose = 0;
const watch = () => {
  for (const [key, c] of C.cast) {
    const p = c.p, o = last.get(key), f = p.on;
    let x = p.x, z = p.z; if (f) { const k = Math.cos(f.a), n = Math.sin(f.a); [x, z] = [(p.x - f.x) * k - (p.z - f.z) * n, (p.x - f.x) * n + (p.z - f.z) * k]; }
    // Down on a seat or up from it is a third of a metre, which the figure takes up itself.
    if (o && !!f === o.on && o.p === p) { const d = Math.hypot(x - o.x, z - o.z) - (f ? 0 : 0.5); if (d > 0.42 && d < 12 && Math.hypot(p.x - P.x, p.z - P.z) < 25) { const w = C.walkers.find((q) => -q.who === key); jumps.push([key, +d.toFixed(2), o.what, p.mode, w?.state, w?.act, !!f]); } }
    last.set(key, { p, x, z, on: !!f, what: p.mode });
    if (p.motion) ways.add(p.motion);
    const a = C.people.acts.get(p);
    if (a && p.led && a.pull > 0.98 && !a.wait && a.fade >= 1) { // the palm, seen from above, and the pole
      const h = C.people.hand(p, p.led.hand, V), n = p.yaw + Math.PI / 2, k = p.scale, X = p.x + (c.pole[0] * Math.cos(n) + c.pole[2] * Math.sin(n)) * k, Z = p.z + (-c.pole[0] * Math.sin(n) + c.pole[2] * Math.cos(n)) * k, d = Math.hypot(h.x - X, h.z - Z); pole++; sum += d; worst = Math.max(worst, d); if (d > 0.08) loose++;
    }
  }
  for (const k of last.keys()) if (!C.cast.has(k)) last.delete(k);
};
for (let i = 0; i < 90 / dt; i++) {
  s.frame(dt); watch(); if (i % 30 === 0) await pause(); // the platform loads meanwhile
  if (i % 15) continue;
  const W = C.walkers;
  both = Math.max(both, W.filter((w) => w.mate?.state === 'wait' && w.over && w.eye && w.state === 'wait').length); bench = Math.max(bench, W.filter((w) => w.bench && w.act === 'sit').length);
  for (const a of W) for (const b of W) if (a !== b && a.state === 'wait' && b.state === 'wait' && a.y - b.y < 1 && Math.hypot(a.x - b.x, a.z - b.z) < 0.35) near++;
}
t.ok(both >= 2 && both % 2 === 0, `${both / 2} pairs talk with each other`);
t.ok(near < 6, `hardly anybody stands inside somebody else: ${near} times in 90 s`);

// ---- in the train ----
const board = () => { for (const tr of T.fleet.list) if (tr.halt >= 0 && tr.open > 0.95 && tr.line.halts[tr.halt].id === st.plan.id && tr.halt < tr.line.halts.length - 5) return tr; return null; };
let tr = null; for (let i = 0; i < 400 / dt && !(tr = board()); i++) { s.frame(dt); if (i % 30 === 0) await pause(); }
t.ok(!!tr, 'a train comes');
T.ride.board(tr, 3, DOOR, 0); last.clear();
let up = 0, sat = 0, off = 0, stand = 0, double = 0, tilt = 0; const was = new Map();
for (let i = 0; i < 260 / dt && T.ride.trip; i++) {
  s.frame(dt); watch(); if (i % 15 === 0) await pause(2);
  for (const w of C.walkers) if (w.state === 'ride') { const q = was.get(w.who); if (q === 'sit' && w.act === 'up') { up++;  } if (q === 'down' && w.act === 'sit') sat++; if (w.grips) stand++; was.set(w.who, w.act); } else if (was.has(w.who)) { was.delete(w.who); off++;  }
  for (const f of C.floors.values()) tilt = Math.max(tilt, Math.abs(f.fore), Math.abs(f.side));
  if (i % 30 === 0) bench = Math.max(bench, C.walkers.filter((w) => w.bench && w.act === 'sit').length);
  if (i % 30 === 0) for (const w of C.walkers) if (w.state === 'ride' && w.seat >= 0) { if (C.sits(w.tr, w.car, w.seat)) double++; for (const o of C.walkers) if (o !== w && o.tr === w.tr && o.car === w.car && o.seat === w.seat) double++; }
}
t.ok(up >= 3, `${up} get up from their seat for their stop`); t.ok(sat >= 1, `${sat} find a seat`); t.ok(off >= up / 2, `${off} get out`); t.ok(stand > 0, 'some hold on');
t.ok(bench > 0, `${bench} at a time sit on the benches of a platform`);
t.ok(double === 0, `nobody sits on anybody ${double}`);
t.ok(tilt > 0.03 && tilt < 0.25, `the train tips them by up to ${(tilt * 57.3).toFixed(1)} degrees`);
t.ok(pole > 100 && loose / pole < 0.01 && worst < 0.3 && sum / pole < 0.03, `hands stay at the pole: ${(worst * 100).toFixed(1)} cm at most, ${(sum / pole * 100).toFixed(1)} on average, more than 8 cm in ${(loose / pole * 100).toFixed(1)}% of ${pole} pictures`);
t.ok(ways.size >= 9, `${ways.size} ways to sit, to get up and to sit down`);
t.ok(jumps.length === 0, `nobody jumps ${JSON.stringify(jumps.slice(0, 8))} (${jumps.length})`);
t.done();
