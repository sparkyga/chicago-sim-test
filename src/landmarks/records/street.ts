import * as THREE from 'three';
import { audio } from '../../core/audio';
import { paint, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { seen } from '../../game/seen';
import type { Built } from '../../game/sites';
import { decalMaterial } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import type { StreetLife } from '../street/life';
import { at as onLine, BIKE, LEFT } from '../street/net';
import { BUS, type Car, CYCLE, SEDAN, SUV } from '../street/traffic';
import { dice } from '../shows/kit';
import type { Book } from './book';
import { record } from './disc';
import type { Glint } from './glint';
import { SPOTS } from './spots';
import { free, takeRecord } from './take';
import { flat, hubcap, ring, TOCK, tock } from './things';

/** Number 3: a record in the street. Somebody pushed it into a pothole, and it fits. Every right wheel says tock. When it is gone the next one says something else, and loses a hubcap. */
const H = SPOTS.hole, { sin, cos, min, max, hypot, abs, PI, floor } = Math;
/** The way of the hubcap from the hole: on down the street, round in a circle that gets tighter, and flat. Metres along the street and to the right of it. */
const RUN = 5.6, ROUND = 2.75 * PI, R0 = 1.15, R1 = 0.22, MID = 1.62;
export const ROLL = 3.4, SPIN = 1.9;
const way = (s: number, o: { u: number; v: number; a: number; lean: number }) => {
  const LONG = RUN + ROUND * ((R0 + R1) / 2);
  const d = s * LONG;
  if (d < RUN) { const k = d / RUN; o.u = 0.4 + d; o.v = (MID - R0) * k * k * (3 - 2 * k); o.a = (MID - R0) * 6 * k * (1 - k) / RUN; o.lean = 0.12 * k; return o; }
  // Radius falls evenly with the angle, so the angle follows from the length by a root.
  const q = d - RUN, b = (R0 - R1) / ROUND, w = (R0 - Math.sqrt(max(0, R0 * R0 - 2 * b * q))) / b, r = R0 - b * w; o.u = 0.4 + RUN + sin(w) * r; o.v = MID - cos(w) * r; o.a = w; o.lean = 0.12 + 0.5 * min(1, w / 6); return o;
};
/** Where it lies in the end. */
const LAST = way(1, { u: 0, v: 0, a: 0, lean: 0 });
/** Along the street and to the right of it, in the world. The street runs west here, so its right is north. */
const world = (u: number, v: number): [number, number] => [H.x + H.dx * u - H.dz * v, H.z + H.dz * u + H.dx * v];
export const CAPLIES = world(LAST.u, LAST.v);

export function pothole(g: Game & { street?: StreetLife }, book: Book, glint: Glint) {
  const P = g.player, W = g.world;
  let scene: { rec: THREE.Mesh; cap: THREE.Mesh; open: THREE.Mesh; y: number } | null = null, over = new WeakMap<Car, number>(), roll = -1, wait = 0, late = 0, warm = 0, mine: Car | null = null;
  const lies = () => book.get('cap') === 1 && !book.get('hubcap');
  glint.add(3, () => (scene && !book.has(3) ? [H.x, scene.y + 0.04, H.z] : null));
  glint.add(9, () => (scene && lies() ? [CAPLIES[0], scene.cap.position.y + scene.y + 0.05, CAPLIES[1]] : null));
  // What is under foot there: the record, the hole, or by the next visit a patch.
  g.sites.add({ id: 'records-hole', x: H.x, z: H.z, r: 150, build(): Built {
    const y = W.surface(H.x, H.z).y, root = new THREE.Group(), r = dice(33); root.position.set(H.x, y, H.z);
    if (book.get('hubcap') && !book.get('patch')) book.set('patch');
    const face = (n: number) => paint(256, 256, (c, w) => {
      const m = w / 2, k = m / 0.5, blob = (R: number, e: number, fill: string) => { c.fillStyle = fill; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * PI * 2, q = (R + e * (sin(a * 3 + n) * 0.5 + sin(a * 7 + n * 2) * 0.35 + sin(a * 13) * 0.2)) * k; c.lineTo(m + cos(a) * q, m + sin(a) * q); } c.fill(); };
      c.clearRect(0, 0, w, w);
      // The city marks what it has seen to with spray paint. It has seen to this one.
      c.strokeStyle = 'rgba(232,112,38,0.95)'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i <= 44; i++) { const a = 0.3 + (i / 44) * PI * 1.93, q = (0.335 + 0.012 * sin(a * 3)) * k; c.lineTo(m + cos(a) * q, m + sin(a) * q); } c.stroke();
      c.fillStyle = 'rgba(232,112,38,0.95)'; c.font = '800 44px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(m, m + 0.42 * k); c.fillText('OK', 0, 0); c.restore();
      if (n === 2) { blob(0.232, 0.02, '#1b1d20'); for (let i = 0; i < 500; i++) { const a = r() * 7, q = Math.sqrt(r()) * 0.215 * k; c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.3)'; c.fillRect(m + cos(a) * q, m + sin(a) * q, 2.5, 2.5); } return; }
      blob(0.225, 0.03, '#6b6a68'); blob(0.200, 0.022, '#4a4540');
      if (n) return;
      // Without the record one sees down: a dark side toward the sun, a wall that catches it, gravel, and a little water.
      blob(0.176, 0.014, '#2b2622'); c.save(); c.translate(-7, -9); blob(0.142, 0.014, '#17130f'); c.restore(); for (let i = 0; i < 46; i++) { const a = r() * 7, q = Math.sqrt(r()) * 0.14 * k; c.fillStyle = ['#5d564e', '#75695c', '#3f3a35'][floor(r() * 3)]; c.beginPath(); c.arc(m + cos(a) * q, m + sin(a) * q, 1.5 + r() * 3.6, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(120,150,170,0.55)'; c.beginPath(); c.ellipse(m + 5, m + 9, 0.072 * k, 0.045 * k, 0.4, 0, 7); c.fill();
    });
    const decal = (n: number) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), decalMaterial(face(n), 0)); q.material.userData.own = true; q.receiveShadow = true; q.position.y = 0.012; q.rotation.y = PI; return q; };
    const here = book.get('patch') ? 2 : 1, shut = decal(here), open = decal(0); open.visible = here === 1 && book.has(3); shut.visible = !open.visible;
    const { mesh: rec } = record(3, { at: flat(0, 0.016, 0, 0.7) }, { uDust: { value: 0.35 } }); rec.visible = !book.has(3); rec.castShadow = false;
    const S = new Shape(); hubcap(S); const cap = solid(S), [lx, lz] = CAPLIES; cap.visible = lies(); cap.position.set(lx - H.x, W.surface(lx, lz).y - y + 0.016, lz - H.z);
    root.add(shut, open, rec, cap); const s = (scene = { rec, cap, open, y }); roll = -1; const both = shut;
    return { root, update: (dt, d) => { both.visible = !open.visible; if (d < 110) step(dt, d); }, dispose: () => { if (scene === s) { scene = null; roll = -1; } } };
  } });

  /** One more car for a street with none, from where nobody looks. */
  const send = () => {
    const T = g.street?.traffic, N = g.street?.net; if (!T || !N || !g.settings.life) return;
    const near: number[] = [], spot: [number, number] = [0, 0]; N.near(H.x, H.z, 9, near);
    for (const l of near) for (const w of [l * 2, l * 2 + 1]) { const a = N.first(w); if (a < 0) continue; for (let t = a; t < a + N.count(w); t++) {
      if (N.sort[t] === BIKE) continue; const Q = N.path(t); let s0 = -1, b = 1.4; for (let s = 0; s < Q.len; s += 0.5) { onLine(Q, s, spot); const d = hypot(spot[0] - H.x, spot[1] - H.z); if (d < b) { b = d; s0 = s; } } if (s0 < 0) continue;
      const put = (k: number, s: number, m = -1) => { const L = N.path(k); if (s < 3 || s > L.len - 6) return false; onLine(L, s, spot); if (hypot(spot[0] - P.x, spot[1] - P.z) < 14 || seen(g, spot[0], scene!.y + 0.8, spot[1], 2.6)) return false; const c = T.put(k, s, Math.random() < 0.5 ? SEDAN : SUV); if (!c) return false; c.tint = [0x8c2f2a, 0x2d4a63, 0xb9b4a6, 0x3f4a44][floor(Math.random() * 4)]; if (m >= 0) { c.track = k; c.path = L; c.move = m; } mine = c; return true; };
      for (const s of [s0 - 17, s0 - 24, s0 - 31, 4]) if (put(t, s)) return;
      for (let m = 0; m < N.out.length; m++) if (N.out[m] === t && N.turn[m] !== LEFT && N.sort[N.start[m]] !== BIKE) for (const s of [0.9, 0.7, 0.5, 0.3]) if (put(N.start[m], N.path(N.start[m]).len * s, m)) return;
    } }
  };

  const o = { u: 0, v: 0, a: 0, lean: 0 }, e = new THREE.Euler(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  const begin = () => { roll = 0; if (scene) scene.cap.visible = true; ring(audio.near(H.x, H.z, 70) * 1.2, 0.5); };
  const step = (dt: number, d: number) => {
    const s = scene!, T = g.street?.traffic; if (!(dt > 0)) return;
    const loud = audio.near(H.x, H.z, 62) * (g.inside ? 0.25 : 1); let coming = false;
    s.rec.visible = !book.has(3) && s.rec.visible; s.open.visible = book.has(3) && !book.get('patch');
    // Whose wheel is on it now? Front and back, and the right side only.
    if (T && g.settings.life) for (const c of T.cars) {
      if (c.kind === CYCLE || abs(c.x - H.x) > 60 || abs(c.z - H.z) > 9) continue;
      const u = (H.x - c.x) * c.hx + (H.z - c.z) * c.hz, v = -(H.x - c.x) * c.hz + (H.z - c.z) * c.hx, f = c.kind === BUS ? 3.35 : c.len / 2 - 0.85, b = c.kind === BUS ? -3.1 : 0.85 - c.len / 2, wide = c.hw - 0.1, was = over.get(c) ?? u; over.set(c, u);
      if (abs(v) > 3) continue;
      if (u > 0 && u < 3 + c.v * 1.5 && c.hx * H.dx > 0.7) coming = true;
      if (abs(v - wide) > 0.34) continue;
      for (const x of [f, b]) if (was > x && u <= x && was - u < 4) {
        const k = loud * min(1.1, 0.35 + c.v / 11);
        if (!book.has(3)) { tock(k); s.rec.position.y = -0.006; } else if (book.get('patch')) continue; else { TOCK(k); g.fx.burst(H.x, s.y + 0.05, H.z, 5, 0.9, { life: 0.5, size: 0.05, color: 0x8d857a, up: 1.3, fall: 6 }); if (x === b && roll < 0 && !book.get('cap') && !g.act) begin(); }
      }
    }
    s.rec.position.y += (0 - s.rec.position.y) * min(1, dt * 12);
    // Nobody comes for a long time: somebody is sent. And if nobody drives in this city, one has rolled a long way.
    if (book.has(3) && !book.get('cap') && roll < 0 && !g.act && d < 45) { late += dt; if ((wait -= dt) < 0) { wait = 2.5; if (!coming && !(mine?.live && abs(mine.x - H.x) < 150)) send(); } if (late > (g.settings.life ? 26 : 5)) begin(); } else if (roll < 0) late = 0;
    if (roll >= 0) {
      const was = roll; roll += dt; const k = min(1, roll / ROLL), gone = k * (1.9 - 0.9 * k); way(min(1, gone), o); const [x, z] = world(o.u, o.v), y = W.surface(x, z).y, m = s.cap, l = audio.near(x, z, 40);
      const head = Math.atan2(-H.dz, H.dx) - o.a, t = roll - ROLL;
      if (t < 0) { // on its edge, leaning into the turn
        const up = 0.185 * cos(o.lean); m.position.set(x - H.x, y - s.y + up, z - H.z); q1.setFromEuler(e.set(0, head, 0, 'YXZ')); q2.setFromEuler(e.set(PI / 2 + o.lean, 0, 0, 'YXZ')); q1.multiply(q2); q2.setFromAxisAngle(UP, (-gone * (RUN + ROUND * (R0 + R1) / 2)) / 0.185); m.quaternion.copy(q1.multiply(q2));
        if (floor(roll * 11) !== floor(was * 11)) audio.tone(740 + Math.random() * 20, 0.010 * l * (1.4 - k), 0.12, 'sine', 0, 0.004); audio.loop('skid', 0.02 * l * (1 - k), 1.6);
      } else { // and round and round on its rim, faster and flatter
        const w = min(1, t / SPIN), tip = (PI / 2 - 0.62) * (1 - w) ** 1.5, spin = 14 * t + 34 * t * w; m.position.set(LASTAT[0] - H.x, y - s.y + 0.016 + 0.185 * sin(tip), LASTAT[1] - H.z); q1.setFromAxisAngle(UP, -spin); q2.setFromEuler(e.set(tip, 0, 0)); m.quaternion.copy(q1).multiply(q2).multiply(q1.invert());
        const beat = 5 + 26 * w * w; if (floor(t * beat) !== floor((t - dt) * beat)) ring(l * 0.35 * (1 - 0.7 * w), 0.15, 0, 0.6);
        if (w >= 1) { roll = -1; m.rotation.set(0, 0, 0); m.position.y = y - s.y + 0.016; ring(l * 0.5, 0.35); book.set('cap'); }
      }
    }
    if (!free(g)) return;
    const a = hypot(P.x - H.x, P.z - H.z);
    // A car comes, and the offer goes. Whoever pressed the key just then was in time: the car is still a second and a half away.
    warm = coming ? warm - dt : 0.4;
    if (!book.has(3) && a < 1.7 && (!coming || (warm > 0 && g.input.hit('KeyE'))) && abs(P.y - s.y) < 1) g.prompts.offer({ label: 'Take the record', dist: a, act: () => { s.rec.visible = true; takeRecord(g, book, { n: 3, lies: flat(H.x, s.y + 0.016, H.z, 0.7), from: { x: H.x, z: H.z - 0.55 }, dust: 0.9, color: 0x6e675e, grab: () => { s.rec.visible = false; }, done: () => { late = 0; wait = 0.5; } }); } });
    if (lies()) { const c = hypot(P.x - LASTAT[0], P.z - LASTAT[1]); if (c < 1.6) g.prompts.offer({ label: 'Take the hubcap', dist: c, act: () => { book.set('hubcap'); s.cap.visible = false; ring(1, 1); g.hud.say('A hubcap. It has a good ring to it.', 4); g.pages.refresh('records'); } }); }
  };
}
const UP = new THREE.Vector3(0, 1, 0), LASTAT = CAPLIES;

