// Leads the band of src/landmarks/parade.ts about, for its suite.
import { free } from '../../src/landmarks/parade/trail';
const { hypot, atan2, abs, max, min, sin, cos } = Math;
export const wrap = (a) => atan2(sin(a), cos(a));
/** `put` without a jump: what is built there is built while the player already stands there. `put` alone waits for it as after a jump, and that sends the band away. */
export async function near(s, x, z, yaw, y) {
  const P = s.player, W = s.world; for (let i = 0; i < 4000; i++) { P.x = x; P.z = z; P.vx = P.vz = 0; if (W.isReady(x, z, 60) && s.game.sites.ready(x, z)) break; s.frame(); await new Promise((r) => setTimeout(r, 1)); }
  await s.put(x, z, yaw, y);
}
/** In front of the band, looking away from it, for as long as it takes. */
export async function front(s) {
  const R = s.game.parade; let b = R.band; for (let i = 0; i < 900 && !R.band; i++) s.frame(); b = R.band; if (!b) throw new Error('no band');
  const a = b.trail.at(b.head, { x: 0, y: 0, z: 0, tx: 1, tz: 0, r: 0, l: 0, i: 0 }); await near(s, a.x + a.tx * 2.6, a.z + a.tz * 2.6, atan2(-a.tx, -a.tz)); s.run(2.4);
}
/** Keeps the worst of everything while the band walks. */
export function watch(s) {
  const R = s.game.parade, w = { off: 0, wall: 0, wallAt: '', frames: 0, ms: 0, worst: 0, jump: 0, jumpAt: '', yell: 0, own: [], beats: [] }, was = new Map(); w.path = [];
  const hooked = new Set();
  w.look = (dt = 1 / 60) => {
    const b = R.band, P = s.player; if (!b) return; w.frames++;
    if (R.state !== 'follow') { was.clear(); return; }
    w.path.push([P.x, P.z]); if (w.path.length > 9000) w.path.splice(0, 3000);
    for (const m of b.men) {
      const p = m.p, a = m.at, d = hypot(p.x - a.x, p.z - a.z); w.off = max(w.off, d);
      if ((w.frames + m.i) % 6 === 0 && !b.yields?.close && !free(s.world, p.x, p.z, p.y, 0.12)) { w.wall++; const K = s.world.collision, q = K.near(p.x, p.z, 0.12).filter((e) => e.z1 > p.y + 0.5 && e.z0 < p.y + 1.75); w.wallAt ||= `${m.kind} ${p.x.toFixed(1)}, ${p.z.toFixed(1)}, ${q.map((e) => `${K.moving.includes(e) ? 'something that moves' : 'a wall'} ${(e.maxX - e.minX).toFixed(1)} by ${(e.maxZ - e.minZ).toFixed(1)}`).join(' and ') || 'a post or a fence'}`; }
      const q = was.get(m.i); if (q) { const v = hypot(p.x - q[0], p.z - q[1]) / dt; if (v > w.jump) { w.jump = v; w.jumpAt = `${m.kind} ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`; } } was.set(m.i, [p.x, p.z]);
      // Heels on the beat: when a foot comes down, how far is that from its beat, in milliseconds?
      const A = b.people.acts.get(p), M = A?.mover; if (M && !hooked.has(M)) { hooked.add(M); const old = M.onstep; M.onstep = (f, k, x, z) => { old?.(f, k, x, z); if (R.state !== 'follow' || !b.step || hypot(m.vx, m.vz) < 1.2) return; let e = m.beat.at - (f ? 0.5 : 0); e -= Math.round(e); const x_ = (e / m.beat.rate) * 1000; w.beats.push(x_); if (Math.abs(x_) > 45) (w.late ??= []).push([m.i, +R.t.toFixed(1), Math.round(x_), +Math.hypot(m.vx, m.vz).toFixed(1), M.running]); }; }
    }
  };
  return w;
}
/** Walk along points. `o.run` runs, `o.until` ends it. Gives true on arrival. */
export async function lead(s, pts, o = {}) {
  const P = s.player; let i = 0, t = 0, stuck = 0, best = 1e9; const w = o.watch; s.input.set('KeyW', true); if (o.run) s.input.set('ShiftLeft', true);
  let n = 0, aside = [0, 0];
  while (i < pts.length && t < (o.most ?? 900)) {
    // The map ahead comes from a worker, which gets its turn only when somebody waits.
    if (++n % 40 === 0) { await new Promise((r) => setImmediate(r)); for (let k = 0; k < 3000 && !s.world.isReady(P.x, P.z, 90); k++) await new Promise((r) => setImmediate(r)); }
    const [x, z] = pts[i], d = hypot(x - P.x, z - P.z); if (d < (o.near ?? 1.2)) { i++; best = 1e9; stuck = 0; continue; }
    if (d < best - 0.05) { best = d; stuck = 0; } else if ((stuck += 1 / 60) > 1.2) { s.input.set('Space', true); s.frame(); s.input.set('Space', false); stuck = 0.4; if ((o.tries = (o.tries ?? 0) + 1) > 24) break; if (o.tries % 2 === 0) aside = [t + 1.6, o.tries % 4 ? 1.7 : -1.7]; } // a car that waits for whoever stands in front of it: step aside, as anybody would
    P.yaw = atan2(-(x - P.x), -(z - P.z)) + (t < aside[0] ? aside[1] : 0); s.frame(); w?.look(); t += 1 / 60; if (o.until?.()) break;
  }
  s.input.set('KeyW', false); s.input.set('ShiftLeft', false); o.t = t; return i >= pts.length;
}
/** The way on foot that the city's own signs would give. */
export async function route(s, from, to) { const r = s.game.finder.router; let got; r.ask('foot', from, to, (l) => { got = l; }, 'suite'); for (let i = 0; i < 4000 && got === undefined; i++) { s.frame(); r.update?.(); await new Promise((q) => setImmediate(q)); } return got; }
export const span = (l) => { const q = [...l].sort((a, b) => a - b); return { lo: q[Math.floor(q.length * 0.02)] ?? 0, hi: q[Math.floor(q.length * 0.98)] ?? 0, worst: max(...l.map(abs), 0), n: l.length, near: l.filter((v) => abs(v) <= 40).length / (l.length || 1) }; };
void min;
