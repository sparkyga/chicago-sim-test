import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import type { Fauna } from '../animals';
import type { Draw } from '../animals/band';
import { BUILDS, LOOKS } from '../animals/kinds';
import { Bird, heading } from '../animals/moves';
import { dice } from '../shows/kit';
import type { Book } from './book';
import { record } from './disc';
import type { Glint } from './glint';
import { SPOTS } from './spots';
import { free, takeRecord } from './take';
import { flat } from './things';

/** Number 1: a table for twelve. Sparrows eat seeds off it and do not like to be hurried. Whoever stands still long enough is furniture. */
const S = SPOTS.birds, { sin, cos, min, max, hypot, PI } = Math;
export const TOP = 0.5, SEEDS = 64;
/** Metres within which one has to stand, and seconds until the last seed is gone. */
export const NEAR = 3.1, MEAL = 10;
interface Guest { b: Bird; x: number; y: number; z: number; /** On its way: seconds, how long, from where. */ t: number; T: number; fx: number; fy: number; fz: number; seat: number; up: boolean; left: number }

export function sparrows(g: Game & { animals?: Fauna }, book: Book, glint: Glint) {
  const P = g.player, W = g.world; let on: { rec: THREE.Mesh; seeds: THREE.Mesh; stone: THREE.Object3D; y: number; all: Guest[]; table: number } | null = null, left: number = SEEDS, still = 0, away = 0, told = 0, tick = 0, t = 0, thanks = 0;
  g.world.clearing([[S.x - 2.2, S.z - 2.2], [S.x + 2.2, S.z - 2.2], [S.x + 2.2, S.z + 2.2], [S.x - 2.2, S.z + 2.2]], { trees: true, furniture: true, cars: false });
  glint.add(1, () => (on && !book.has(1) ? [S.x, on.y + TOP + 0.05, S.z] : null));
  /** Places at the table: on it, on the stump, and on the ground for those who wait. */
  const seat = (i: number): [number, number, number] => { const a = i * 2.4 + 0.3, r = i < 5 ? 0.108 : i < 8 ? 0.21 : 0.5 + 0.13 * (i % 4), x = S.x + cos(a) * r, z = S.z + sin(a) * r; return [x, i < 8 ? on!.y + TOP + (i < 5 ? 0.012 + on!.table : 0) : W.surface(x, z).y, z]; };
  const go = (q: Guest, x: number, y: number, z: number, wait = 0) => { q.fx = q.b.x; q.fy = q.b.y; q.fz = q.b.z; q.x = x; q.y = y; q.z = z; q.T = 0.34 + hypot(x - q.fx, y - q.fy, z - q.fz) / 5.2; q.t = -wait; };
  /** Off, away from somebody, to the grass a few metres on or right out of sight. */
  const flee = (q: Guest, far: number, i: number) => { const a = Math.atan2(S.z - P.z, S.x - P.x) + (i / 11 - 0.5) * 2.7, r = far + 1.7 * sin(i * 5.1), x = S.x + cos(a) * r, z = S.z + sin(a) * r, s = W.surface(x, z); q.up = true; go(q, x, s.y + (far > 9 ? 5 : 0) + (s.water ? 0.3 : 0), z, 0.03 * i * (0.4 + Math.random())); };

  g.sites.add({ id: 'records-birds', x: S.x, z: S.z, r: 110, build() {
    const y = W.surface(S.x, S.z).y, B = new Builder(S.x, y, S.z), D = B.draw, r = dice(12), n = 13, edge = (k: number, a: number) => k * (1 + 0.09 * sin(a * 3 + 1) + 0.05 * sin(a * 5));
    // A stump with roots, a cut that has gone grey, and as many rings as a canvas would hold.
    const ring = (k: number, h: number) => Array.from({ length: n }, (_, i) => { const a = (i / n) * PI * 2; return [cos(a) * edge(k, a), h, sin(a) * edge(k, a)]; }), low = ring(0.40, -0.14), mid = ring(0.30, 0.12), high = ring(0.268, TOP);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (const [p, q] of [[low, mid], [mid, high]]) D.quad(p[j], p[i], q[i], q[j], i % 2 ? 0x5e4a38 : 0x54412f, M.BOARDS); D.tri(high[j], high[i], [0, TOP, 0], 0xb59a74); }
    for (const k of [0.23, 0.17, 0.11, 0.05]) { const o = ring(k, TOP + 0.002), q = ring(k - 0.008, TOP + 0.002); for (let i = 0; i < n; i++) { const j = (i + 1) % n; D.quad(o[j], o[i], q[i], q[j], 0x94784f); } }
    B.post(0, 0, 0.27, -0.2, TOP);
    const flatstone = new Shape(), m = 11, f = (k: number, h: number) => Array.from({ length: m }, (_, i) => { const a = (i / m) * PI * 2, q = k * (1 + 0.12 * sin(a * 2 + 0.5) + 0.05 * sin(a * 5)); return [cos(a) * q, h, sin(a) * q]; }), a0 = f(0.185, 0), a1 = f(0.19, 0.022), a2 = f(0.172, 0.036);
    for (let i = 0; i < m; i++) { const j = (i + 1) % m; flatstone.quad(a0[j], a0[i], a1[i], a1[j], 0x8a8d8b, M.ROCK); flatstone.quad(a1[j], a1[i], a2[i], a2[j], 0x9a9d9a, M.ROCK); flatstone.tri(a2[j], a2[i], [0, 0.037, 0], 0xa7aaa6, M.ROCK); }
    const stone = solid(flatstone), done = book.has(1), K = new Shape();
    // Drawn so that the last ones to go lie in the middle.
    for (let i = 0; i < SEEDS; i++) { const a = r() * 7, k = 0.03 + 0.10 * Math.sqrt(1 - i / SEEDS), x = cos(a) * k, z = sin(a) * k, w = r() * 7, c = cos(w), s = sin(w), l = 0.0052, e = 0.0026; K.quad([x - c * l, 0.003, z - s * l], [x - s * e, 0.004, z + c * e], [x + c * l, 0.003, z + s * l], [x + s * e, 0.004, z - c * e], [0x2b2622, 0xd9c79a, 0xb8915a][i % 3], 0, true); }
    const seeds = solid(K); seeds.castShadow = false; const { mesh: rec } = record(1, {}, { uDust: { value: 0.5 } }); rec.position.y = TOP + 0.004; rec.rotation.y = 0.5; rec.visible = !done;
    const lay = (up: boolean) => { stone.position.set(up ? 0 : 0.52, up ? TOP : W.surface(S.x + 0.52, S.z + 0.1).y - y, up ? 0 : 0.1); }; lay(done); seeds.position.y = TOP + (done ? 0.037 : 0.005);
    const few = g.input.touch || W.lite, all: Guest[] = [], here = (on = { rec, seeds, stone, y, all, table: done ? 0.03 : 0 }); still = away = thanks = 0; if (book.get('birds') && !done) left = 0; else if (left <= 0) left = SEEDS;
    if (left > 0) for (let i = 0; i < (few ? 9 : 12); i++) { const b = new Bird(BUILDS.sparrow, LOOKS.sparrow, 1.16 + 0.16 * r()), [x, h, z] = seat(i); b.put(x, h, z, r() * 6.3); all.push({ b, x, y: h, z, t: 1, T: 0, fx: x, fy: h, fz: z, seat: i, up: false, left: r() * 2 }); }
    const guest = { draw: (d: Draw) => { for (const q of all) if (!q.up || q.y < here.y + 4 || q.t < q.T) d.bird(q.b, 'sparrow', q.t < q.T ? W.surface(q.b.x, q.b.z).y : q.b.y, 0.8); } }; g.animals?.guests.push(guest);
    return B.built({ extra: [stone, seeds, rec], update: (dt, d) => { if (d < 90) step(dt, d); }, dispose: () => { const l = g.animals?.guests, i = l?.indexOf(guest) ?? -1; if (i >= 0) l!.splice(i, 1); if (on === here) on = null; } });
  } });

  const crown = (o: THREE.Vector3) => { const R = g.avatar.root, n = g.avatar.joint('neck', NECK); return o.set(n[0] + 0.03, n[1] + 0.305, n[2]).applyQuaternion(R.quaternion).add(R.position); }, V = new THREE.Vector3(), NECK: [number, number, number] = [0, 0, 0];
  let hat: Guest | null = null;
  const step = (dt: number, d: number) => {
    const s = on!; if (!(dt > 0)) return; t += dt;
    const v = g.garage.walking && !g.act ? hypot(P.vx, P.vz) + Math.abs(P.vy) : 9, close = d < NEAR && Math.abs(P.y - s.y) < 1.5, done = book.has(1);
    if (g.act) { /* somebody is busy with the table itself */ } else if (v > 0.45 && d < 5 && g.garage.walking || (!g.garage.walking && d < 9)) {
      // One step, and all of them are gone.
      if (still > 0.5 && s.all.some((q) => !q.up) && left > 0 && close) told = max(told, 1);
      still = 0; away = 0; hat = null; let n = 0; for (const q of s.all) if (!q.up && (d < 4.2 || q.y > s.y + 1.2)) { flee(q, 6.6, q.seat); n++; }
      if (n > 2) { const l = audio.near(S.x, S.z, 26); for (let i = 0; i < 9; i++) audio.hiss(700 + Math.random() * 500, 0.9, 0.07 * l, 0.05, i * 0.045 + Math.random() * 0.02, 0.012); if (!done && !told && !book.get('birds')) { told = 1; g.hud.say(g.stage.conditions.time.getUTCHours() < 11 || g.stage.conditions.time.getUTCHours() > 23 ? 'Twelve sparrows at a late supper. They do not like to be hurried.' : 'Twelve sparrows at lunch. They do not like to be hurried.', 5); } }
    } else if (close) still += dt; else { still = 0; away += dt; }
    if (left <= 0 && !done) { if (s.all.length && s.all.every((q) => q.t >= q.T)) s.all.length = 0; } else {
      // They come back one by one: to somebody who does not move, or when nobody is there.
      const back = close ? (still - 1.4) / 0.42 : (away - 4) / 0.8;
      for (const q of s.all) if (q.up && q.t >= q.T && back > q.seat) { q.up = false; go(q, ...seat(q.seat)); }
      if (!done && close && still > 4.6 && !hat && !g.act) { hat = s.all.find((q) => q.seat === 6 && q.t >= q.T) ?? null; if (hat) { crown(V); go(hat, V.x, V.y, V.z); if (!book.get('hat')) { book.set('hat'); g.hud.say('Something small has sat down on your head.', 4); } } }
      if (!done && close && still > 1.4) { left = max(0, left - (dt * SEEDS) / (MEAL - 1.4)); if (left <= 0) { book.set('birds'); hat = null; s.all.forEach((q, i) => flee(q, 24, i)); const l = audio.near(S.x, S.z, 26); for (let i = 0; i < 14; i++) audio.hiss(650 + Math.random() * 600, 0.9, 0.08 * l, 0.05, i * 0.05, 0.012); audio.tone(2300, 0.03 * l, 0.05, 'triangle', 1.1, 0.001, 1900); } }
    }
    s.seeds.geometry.setDrawRange(0, 12 * Math.ceil(done ? SEEDS : left)); s.seeds.visible = done || left > 0;
    // Beaks on vinyl.
    const eat = s.all.filter((q) => q.seat < 5 && q.t >= q.T && !q.up).length; if (eat && (tick -= dt) < 0) { tick = (0.10 + Math.random() * 0.3) * (3 / (1 + eat)); const l = audio.near(S.x, S.z, 14); if (l > 0.01) { audio.tone((done ? 1400 : 2100) + Math.random() * 500, 0.022 * l, 0.02, 'triangle', 0, 0.001); if (Math.random() < 0.13) audio.tone(3300 + Math.random() * 900, 0.03 * l, 0.07, 'sine', 0.05, 0.01, 4300); } }
    for (const q of s.all) {
      const b = q.b; if (q === hat) { crown(V); q.x = V.x; q.y = V.y; q.z = V.z; }
      if (q.t < q.T) {
        q.t += dt; const u = min(1, max(0, q.t / q.T)), k = u * u * (3 - 2 * u), l = hypot(q.x - q.fx, q.z - q.fz), arc = (x: number) => 0.16 * l * sin(x * PI), y = q.fy + (q.y - q.fy) * k + arc(k), climb = (y - b.y) / dt;
        if (q.t < 0) { b.ground(dt); continue; }
        b.air = min(1, q.t / 0.12); b.fly(dt, max(-4, min(4, climb)), 0, u < 0.75 ? 1 : 0.7, u > 0.6 ? (u - 0.6) / 0.4 : 0, l / q.T);
        const to = heading(q.x - q.fx, q.z - q.fz); if (l > 0.05) b.turn(to, 14, dt); b.put(q.fx + (q.x - q.fx) * k, y, q.fz + (q.z - q.fz) * k); if (q.t >= q.T) { b.air = 0; b.act = 'stand'; q.left = 0.2 + Math.random() * 0.5; }
        continue;
      }
      // At the table: pick, look, pick, change places a little.
      if ((q.left -= dt) < 0) { const r = Math.random(); b.act = q === hat ? (r < 0.5 ? 'preen' : 'stand') : q.up ? (r < 0.4 ? 'alert' : 'stand') : r < 0.68 ? 'peck' : r < 0.85 ? 'alert' : 'stand'; q.left = 0.6 + Math.random() * 1.8; if (Math.random() < 0.4) q.fx = b.yaw + (Math.random() - 0.5) * 2; else q.fx = heading(S.x - b.x, S.z - b.z); }
      b.pace = 0; b.turn(q === hat ? P.yaw : q.fx, 5, dt); b.put(q.x, q.y, q.z); b.ground(dt, d < 5 ? heading(P.x - b.x, P.z - b.z) : null);
    }
    if (thanks > 0 && (thanks -= dt) <= 0) { left = SEEDS; away = 3; }
    if (!done && left <= 0 && free(g) && d < 1.9) g.prompts.offer({ label: 'Take the record', dist: d * 0.6, act: () => { s.rec.visible = true; takeRecord(g, book, { n: 1, lies: flat(S.x, s.y + TOP + 0.004, S.z, 0.5), dust: 0.8, color: 0xd9c79a, grab: () => { s.rec.visible = false; }, done: () => { lay(); } }); } });
  };
  /** The flat stone that lay beside the stump all the time. */
  const lay = () => { const s = on; if (!s) return; s.stone.position.set(0, TOP, 0); s.table = 0.03; s.seeds.position.y = TOP + 0.037; left = SEEDS; audio.tone(310, 0.08, 0.05, 'triangle', 0, 0.001, 220); audio.hiss(900, 1, 0.12, 0.05, 0, 0.001); g.hud.say('You leave them the flat stone that lay beside it.', 4); thanks = 0.1; if (!s.all.length) { const r = dice(21); for (let i = 0; i < (g.input.touch || W.lite ? 9 : 12); i++) { const b = new Bird(BUILDS.sparrow, LOOKS.sparrow, 1.16 + 0.16 * r()), a = i * 0.7, x = S.x + cos(a) * 24, z = S.z + sin(a) * 24, y = W.surface(x, z).y + 5; b.put(x, y, z); s.all.push({ b, x, y, z, t: 1, T: 0, fx: 0, fy: 0, fz: 0, seat: i, up: true, left: 1 }); } } };
}
