import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import type { Post } from '../../world/collision';
import { EAST, Flock, LONG, SPEED, WEST } from './flock';
import type { Nook } from './list';
import { cos, ease, hypot, lerp, max, min, Once, PI, type Play, sin, type Stage } from './stage';

/** The last passenger pigeon died in 1914. There had been billions, and it took them hours to pass. */
const F = 2.7, W = -1.95, TOP = 0.78;
/** Slate above, wine-red below, a long pointed tail. `bronze`: all of it in metal. +x is ahead, feet at 0. */
function pigeon(S: Shape, bronze: boolean, folded: boolean) {
  const B = bronze ? 0x54442f : 0, g = bronze ? M.METAL : 0, back = B || 0x6f8296, breast = B || 0xb06a52, pale = B || 0xe6dcd0, dark = B || 0x4b5562, n = 14;
  // Rings along the body: x, middle height, half height, half width.
  const R: [number, number, number, number][] = [[-0.115, 0.108, 0.010, 0.022], [-0.075, 0.112, 0.030, 0.036], [-0.02, 0.121, 0.049, 0.050], [0.04, 0.138, 0.055, 0.053], [0.085, 0.158, 0.047, 0.044], [0.112, 0.186, 0.034, 0.032], [0.124, 0.212, 0.027, 0.026], [0.134, 0.236, 0.029, 0.027], [0.152, 0.248, 0.024, 0.022], [0.170, 0.247, 0.010, 0.010]];
  const p = (j: number, i: number) => { const [x, y, h, w] = R[j], a = (i / n) * 2 * PI, t = j > 3 && j < 8 ? -0.022 * sin(a) : 0; return [x + t, y + sin(a) * h, cos(a) * w]; };
  for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 2 * PI, up = sin(a); S.quad(p(j, i), p(j + 1, i), p(j + 1, i + 1), p(j, i + 1), up > -0.15 || j > 6 ? back : j < 2 ? pale : breast, g); }
  S.tri([0.168, 0.253, 0.006], [0.168, 0.253, -0.006], [0.197, 0.240, 0], B || 0x24272b, g); S.tri([0.168, 0.241, -0.006], [0.168, 0.241, 0.006], [0.197, 0.240, 0], B || 0x24272b, g); S.tri([0.168, 0.241, 0.006], [0.168, 0.253, 0.006], [0.197, 0.240, 0], B || 0x24272b, g); S.tri([0.168, 0.253, -0.006], [0.168, 0.241, -0.006], [0.197, 0.240, 0], B || 0x24272b, g);
  for (const s of [1, -1]) { S.ball(0.153, 0.253, s * 0.0205, 0.0052, 0.0052, 0.003, 6, B || 0xc4401f, bronze ? g : M.GLOSS); S.tube([[0.015, 0.09, s * 0.02], [0.02, 0.012, s * 0.022]], [0.007, 0.005], 5, B || 0xb5483a, g); for (const a of [-0.5, 0, 0.5]) S.tube([[0.02, 0.008, s * 0.022], [0.052, 0.005, s * 0.022 + sin(a) * 0.026]], [0.005, 0.003], 4, B || 0xb5483a, g); }
  // The tail is nearly as long as the rest.
  for (const [z, l, c] of [[0, -0.335, dark], [0.014, -0.285, dark], [-0.014, -0.285, dark], [0.026, -0.225, pale], [-0.026, -0.225, pale]] as const) S.box((l - 0.09) / 2, 0.106 - Math.abs(z) * 0.2 - 0.012, z, -l - 0.09, 0.004, 0.018, c, g);
  if (folded) for (const s of [1, -1]) { const w = (x: number, y: number, z: number) => [x, y, s * z], q = (a: number[], b: number[], c: number[], d: number[], h: number) => { S.quad(a, b, c, d, h, g, true); }; q(w(0.085, 0.165, 0.050), w(0.075, 0.118, 0.055), w(-0.06, 0.098, 0.052), w(-0.05, 0.158, 0.046), back); q(w(-0.05, 0.158, 0.046), w(-0.06, 0.098, 0.052), w(-0.215, 0.098, 0.016), w(-0.12, 0.135, 0.030), dark); if (!bronze) for (const [x, y] of [[-0.01, 0.125], [-0.035, 0.112], [-0.05, 0.135]]) S.box(x, y, s * 0.0555, 0.013, 0.008, 0.002, 0x1f2428); }
}
/** A spread wing, its root at the shoulder: +z is out for the right one. */
function wing(S: Shape, s: number) { const w = (x: number, z: number) => [x, 0, s * z]; S.quad(w(0.05, 0), w(-0.085, 0), w(-0.075, 0.14), w(0.065, 0.13), 0x6f8296, 0, true); S.quad(w(0.065, 0.13), w(-0.075, 0.14), w(-0.09, 0.25), w(0.02, 0.24), 0x5b6977, 0, true); S.quad(w(0.02, 0.24), w(-0.09, 0.25), w(-0.115, 0.335), w(-0.105, 0.34), 0x4b5562, 0, true); }

const place = (n: Nook, f: number, w: number): [number, number] => [n.x - sin(n.yaw) * f + cos(n.yaw) * w, n.z - cos(n.yaw) * f - sin(n.yaw) * w];
/** The stone beside the bench, and a pigeon of bronze on it that looks at the sky. */
export function pedestal(g: Game, n: Nook) {
  const [x, z] = place(n, F, W);
  g.sites.add({ id: 'plate-martha', x, z, r: 200, build() {
    const y = g.world.surface(x, z).y, S = new Shape(), root = new THREE.Group(), posts: Post[] = [{ x, z, r: 0.34, y0: y - 0.2, y1: y + TOP }];
    const low = [[-0.34, -0.30], [0.30, -0.33], [0.35, 0.27], [-0.28, 0.32]], high = [[-0.27, -0.25], [0.24, -0.26], [0.28, 0.21], [-0.23, 0.25]];
    S.at(0, 0, 0, 0.3); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad([low[j][0], -0.25, low[j][1]], [low[i][0], -0.25, low[i][1]], [high[i][0], TOP - 0.03, high[i][1]], [high[j][0], TOP - 0.03, high[j][1]], 0x9a9488, M.ROCK); S.quad([high[j][0], TOP - 0.03, high[j][1]], [high[i][0], TOP - 0.03, high[i][1]], [high[i][0] * 0.9, TOP, high[i][1] * 0.9], [high[j][0] * 0.9, TOP, high[j][1] * 0.9], 0xaaa498, M.ROCK); } S.quad([high[3][0] * 0.9, TOP, high[3][1] * 0.9], [high[2][0] * 0.9, TOP, high[2][1] * 0.9], [high[1][0] * 0.9, TOP, high[1][1] * 0.9], [high[0][0] * 0.9, TOP, high[0][1] * 0.9], 0xaaa498, M.ROCK); S.at(0, 0, 0);
    const T = new Shape(); pigeon(T, true, true); const b = solid(T); b.scale.setScalar(1.25); b.position.set(-0.04, TOP - 0.004, -0.10); b.rotation.set(0, 0.35, 0.12); const q = solid(S); root.add(q, b); root.position.set(x, y, z);
    return { root, solids: { posts } };
  } });
}

export function martha(s: Stage): Play {
  const g = s.g, once = new Once(), few = g.input.touch || g.world.lite, flock = new Flock(s.x, s.y, s.z, few), [px, pz] = s.at(F + 0.02, W + 0.14), py = s.ground(...s.at(F + 0.9, W)) + TOP; s.root.add(flock.mesh);
  const A = new Shape(), Bd = new Shape(), one = new THREE.Group(), sits = new THREE.Group(), flies = new THREE.Group(), wings = [1, -1].map((k) => { const q = new Shape(); wing(q, k); const o = solid(q); o.position.set(0.03, 0.155, k * 0.035); return o; }); pigeon(A, false, true); pigeon(Bd, false, false); sits.add(solid(A)); flies.add(solid(Bd), ...wings); one.add(sits, flies); one.scale.setScalar(1.25); one.rotation.order = 'YZX'; one.visible = false; s.root.add(one);
  const FE = new Shape(); { const n = 8, at = (i: number, k: number) => { const u = i / n, w = 0.020 * sin(PI * min(1, u * 1.15 + 0.06)) * (1 - u * 0.25); return [-0.075 + u * 0.165, 0.012 * sin(u * PI), k * w]; }; for (let i = 0; i < n; i++) FE.quad(at(i, 0), at(i, 1), at(i + 1, 1), at(i + 1, 0), i > 5 ? 0x5a6572 : 0x7d8c9b, 0, true), FE.quad(at(i, -1), at(i, 0), at(i + 1, 0), at(i + 1, -1), i > 5 ? 0x67737f : 0x8c9aa8, 0, true); FE.tube([[-0.12, -0.004, 0], [-0.05, 0.007, 0], [0.085, 0.004, 0]], [0.0016, 0.0016, 0.0006], 4, 0xe8e4da); }
  const feather = solid(FE, true); feather.visible = false; feather.scale.setScalar(2.3); s.root.add(feather);
  const BEGIN = 9, start = s.at(70, -26), home = s.at(-70, 30), TAIL = BEGIN + (EAST + LONG) / SPEED, OUT = BEGIN + (EAST + LONG + WEST) / SPEED, LEAVE = TAIL - 1.5, FALL = TAIL + 8, LAND = FALL + 8.5, SAY = LAND + 2.6;
  const call = (n: number, l = 1) => { const L = s.near(px, pz, 40) * l; for (let i = 0; i < n; i++) { audio.tone(1180, 0.030 * L, 0.09, 'triangle', i * 0.17, 0.012, 1420); audio.tone(2360, 0.012 * L, 0.07, 'sine', i * 0.17, 0.012, 2700); } s.hush(); };
  let grain = 0, bell = 0, beat = 0;
  const yaw0 = s.yaw + PI / 2;
  return { length: max(SAY + 6, OUT + 1), gift: SAY, step(t, dt) {
    // ------------------------------------------------------------- the first --
    const comes = ease(t, 0, 3.6), goes = max(0, t - LEAVE), air = t < 3.6 || goes > 0; one.visible = t < LEAVE + 7; sits.visible = !air; flies.visible = air;
    if (t < 3.6) { const k = 1 - (1 - comes) ** 1.5; one.position.set(lerp(start[0], px, k), lerp(s.y + 17, py, 1 - (1 - k) ** 1.4) + 0.5 * sin(k * PI), lerp(start[1], pz, k)); one.rotation.set(0, Math.atan2(-(pz - start[1]), px - start[0]), 0.05 + 0.55 * ease(t, 2.6, 3.5)); }
    else if (goes > 0) { const k = goes / 7, e = k * k * (1.6 - 0.6 * k); one.position.set(lerp(px, home[0], e), py + 26 * ease(goes, 0, 6.4), lerp(pz, home[1], e)); one.rotation.set(0, Math.atan2(-(home[1] - pz), home[0] - px), 0.35 * (1 - ease(goes, 3, 6))); }
    else { // stands, looks about, and up when they come
      const looks = ease(t, 12, 14), nod = 0.05 * sin(t * 1.7) * (sin(t * 0.53) > 0 ? 1 : 0), jump = 0.02 * max(0, sin((t - 4.9) * 18)) * (t > 4.9 && t < 5.5 ? 1 : 0); one.position.set(px, py - 0.004, pz); one.rotation.set(0, yaw0 + 0.5 - 0.5 * looks + 0.25 * sin(t * 0.4) * (1 - looks), nod + 0.16 * looks + jump * 4);
    }
    beat += dt * (goes > 0 ? 40 : 30 + 12 * ease(t, 2.4, 3.4)); wings.forEach((w, i) => { const a = 0.15 + sin(beat) * (goes > 0 || t < 1.4 || t > 2.2 ? 0.95 : 0.2); w.rotation.x = (i ? 1 : -1) * a; });
    once.at(t, 3.5, () => { const L = s.near(px, pz, 30); for (let i = 0; i < 5; i++) audio.hiss(1300, 0.9, 0.08 * L, 0.05, i * 0.07); s.hush(); }); once.at(t, LEAVE, () => { const L = s.near(px, pz, 30); for (let i = 0; i < 9; i++) audio.hiss(1100, 0.9, 0.12 * L, 0.05, i * 0.075); s.hush(); });
    once.at(t, 5.0, () => call(3)); once.at(t, 7.4, () => call(2, 0.8)); once.at(t, BEGIN + 8, () => call(4)); once.at(t, LEAVE - 1.2, () => call(2));
    // ------------------------------------------------------------ the others --
    const flown = (t - BEGIN) * SPEED, k = flock.update(flown), near = ease(flown, 60, EAST) * (1 - ease(flown, EAST + LONG - 60, EAST + LONG + 480));
    if (near > 0.01 && dt > 0) {
      // Surf and wings, and far-off sleigh bells.
      if ((grain -= dt) < 0) { grain = 0.42; const v = near * near; audio.hiss(520 + 120 * s.rnd(), 0.35, 0.15 * v, 1.1, 0, 0.65, 'bandpass', 700); audio.hiss(2300 + 500 * s.rnd(), 0.5, 0.045 * v * (0.5 + 0.5 * k), 0.9, 0, 0.6); audio.hiss(150, 0.5, 0.13 * v, 1.2, 0, 0.7, 'lowpass'); }
      if ((bell -= dt) < 0) { bell = lerp(0.24, 0.045, near); const f = [2794, 3136, 3520, 3951, 4186][Math.floor(s.rnd() * 5)] * (0.985 + 0.03 * s.rnd()); audio.pan = (s.rnd() - 0.5) * 1.5; audio.tone(f, 0.0065 * near, 0.13, 'triangle', 0, 0.006, f * 0.99); audio.pan = 0; }
    }
    // --------------------------------------------------------------- one left --
    const T = t - FALL; feather.visible = T > 0;
    if (T > 0) { const u = min(1, T / (LAND - FALL)), a = u * 4 * 2 * PI * 0.62, w = (1 - u) ** 0.4, [fx, fz] = s.at(1.9 + 0.30 * sin(a * 0.5) * w, 0.2 + 0.55 * sin(a) * w), y = s.ground(fx, fz) + g.world.snow(fx, fz) + 0.022; feather.position.set(fx, y + 7.5 * (1 - u) ** 1.12 + 0.07 * Math.abs(cos(a)) * w, fz); feather.rotation.set(0.75 * cos(a) * w, yaw0 + 0.8 + u * 2.2, 0.25 * sin(a) * w, 'YXZ'); }
    // Where one looks: at the bird, out over the lake, up, after them, and down with what is left.
    if (t > 1 && t < 7.5) s.glance(px, py + 0.3, pz, dt, 0.5); else if (t > BEGIN + 4 && t < TAIL - 4) { const u = ease(flown, 150, EAST + 60); s.look(60, 4, lerp(8, 40, u), dt, 0.45); } else if (t > TAIL - 4 && t < FALL) s.look(40, 6, 12, dt, 0.35); else if (T > 0 && t < SAY + 2) s.glance(feather.position.x, feather.position.y + 0.1, feather.position.z, dt, 0.8);
    once.at(t, SAY, () => g.hud.say('The sky used to do this.', 5.5));
    void hypot;
  }, dispose() { flock.dispose(); } };
}
