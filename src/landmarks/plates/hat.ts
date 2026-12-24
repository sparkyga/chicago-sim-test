import * as THREE from 'three';
import { clip } from '../../anim/clips';
import { audio } from '../../core/audio';
import { solid } from '../../game/art';
import { WEAR } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { cos, ease, max, min, Once, PI, type Play, sin, type Stage, track } from './stage';

/** Broadway: a hat blows down the sidewalk, and a man runs after it. Later he comes back, running. Behind him, the hat. */
const LINE = 2.05, SIZE = 1.22, R = 0.155, FELT = 0x6a4d38;

/** A bowler: brim around y = 0, crown up. */
export function bowler() {
  const S = new Shape(), n = 22, P = (r: number, y: number, a: number) => [cos(a) * r, y, sin(a) * r * 0.9];
  const prof: [number, number, number, number][] = [[0.098, 0.004, FELT, 0], [0.150, 0.012, FELT, 0], [0.157, 0.026, FELT, 0], [0.147, 0.022, FELT, 0], [0.101, 0.012, FELT, 0], [0.104, 0.030, 0xe6ddc8, 0], [0.105, 0.046, 0xe6ddc8, 0], [0.103, 0.050, FELT, 0], [0.101, 0.086, FELT, 0], [0.084, 0.116, FELT, 0], [0.048, 0.133, FELT, 0], [0.001, 0.137, FELT, 0]];
  for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI, [r0, y0] = prof[j], [r1, y1, c, m] = prof[j + 1]; S.quad(P(r0, y0, b), P(r0, y0, a), P(r1, y1, a), P(r1, y1, b), c, m); }
  // Inside, for when it turns over.
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI; S.quad(P(0.098, 0.004, a), P(0.098, 0.004, b), P(0.09, 0.10, b), P(0.09, 0.10, a), 0x8a5a3c); S.tri(P(0.09, 0.10, a), P(0.09, 0.10, b), [0, 0.12, 0], 0x7a4c30); }
  const m = solid(S); m.name = 'bowler'; return m;
}

const UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), A = new THREE.Vector3(), F = new THREE.Vector3();

export function hat(s: Stage): Play {
  const m = s.side(LINE, 9, 0.9), h = bowler(), once = new Once(), P = s.g.player; h.scale.setScalar(SIZE); s.root.add(h); h.visible = false;
  const man = s.person({ scale: 1.04, style: 'plain' }, { wear: WEAR.coat, hair: 0x3b2a20, top: 0x6d5d49, low: 0x35383d });
  /** Where the hat is along the sidewalk, in metres on the way. Something in it does not want to be caught. */
  const HAT: [number, number][] = [[0, -9.5], [1.6, -5.2], [2.5, -2.4], [3.3, -0.55], [4.0, -0.2], [7.72, -0.2], [8.0, 0.35], [8.8, 2.6], [10.2, 6.4], [11.6, 10.5]];
  const BACK: [number, number][] = [[25.2, 10.5], [27.4, 6.0], [29.4, 1.6], [30.3, 0.15], [32.9, 0.15], [33.7, -1.1], [36, -5.6], [38.4, -10.5]];
  const MAN: [number, number][] = [[3.6, -11], [6.3, -2.1], [6.95, -0.85], [7.2, -0.78], [9.5, -0.78], [10.4, 0.6], [13.6, 10.5]];
  const HOME: [number, number][] = [[20.6, 10.5], [23.6, 0.4], [26.8, -10.8]];
  let last = 0, roll = 0, tip = 1, hop = 0, vy = 0, air = 0;
  const gust = (l: number) => audio.hiss(420, 0.6, 0.16 * l, 1.5, 0, 0.5, 'bandpass', 760);
  return { length: 39.5, gift: 31.6, step(t, dt) {
    once.at(t, 0.02, () => gust(1)); once.at(t, 7.6, () => gust(0.7)); once.at(t, 1.0, () => { vy = 1.9; }); once.at(t, 2.15, () => { vy = 1.5; }); once.at(t, 7.72, () => { vy = 2.0; }); once.at(t, 9.1, () => { vy = 1.6; });
    // ---------------------------------------------------------------- hat --
    const back = t > 18, w = m * track(back ? BACK : HAT, t), v = dt > 0 ? (w - last) / dt : 0, d = w - last; last = w;
    const [x, z] = s.at(LINE - 0.12 + 0.1 * sin(w * 1.1), w), y = s.ground(x, z);
    air = max(0, air + vy * dt); vy -= 7.5 * dt; if (air <= 0 && vy < 0) { if (vy < -1.2) { s.sound(LINE, w, 14, (l) => audio.hiss(900, 0.7, 0.10 * l, 0.05)); vy = -vy * 0.24; } else vy = 0; }
    // On its brim while it goes, its crown to whoever sits there; flat on the ground a moment after it has stopped.
    const goes = Math.abs(v) > 0.25 || air > 0.03; tip += ((goes ? 0 : 1) - tip) * min(1, dt * (goes ? 12 : 6)); if (Math.abs(d) < 1) roll += d / (R * SIZE); hop = goes ? 0.012 * Math.abs(sin(roll * 0.5)) : hop * 0.9;
    // And then it tips itself.
    const bow = back ? ease(t, 31.3, 31.65) * (1 - ease(t, 32.05, 32.4)) : 0;
    F.set(...axis(s, -1, 0)).addScaledVector(axisV(s, 0, m), 0.12 * sin(roll)).normalize();
    A.copy(F).multiplyScalar(1 - tip).addScaledVector(UP, tip + 0.02).addScaledVector(F, bow * 0.75).normalize(); h.quaternion.copy(Q.setFromUnitVectors(UP, A)); h.rotateY(roll * (1 - tip));
    h.position.set(x, y + 0.004 + (1 - tip) * R * SIZE + hop + air + 0.17 * bow, z);
    if (Math.abs(w) < 3.2 && ((t > 2 && t < 9.4) || (t > 28.4 && t < 35))) s.look(LINE + 0.8, w * 0.75, 0.55, dt, 0.9); else if (t > 12 && t < 27) s.look(LINE + 1, s.narrow && t > 21 && t < 24.6 ? m * track(HOME, t) * 0.8 : 0, 1.0, dt, 0.6);
    h.visible = t < 12.4 || (t > 25 && t < 39.4);
    // ---------------------------------------------------------------- man --
    const home = t > 18, u = m * track(home ? HOME : MAN, t); man.hidden = home ? t < 20.5 || t > 26.9 : t < 3.6 || t > 13.7;
    if (!man.hidden) {
      const stoop = t > 6.95 && t < 9.5; s.walk(man, LINE + (home ? 0.25 : 0.12) , u, dt, stoop ? s.way(-0.12, m) : null, 7);
      once.at(t, 7.0, () => { man.motion = clip('pickup'); });
      if (t > 9.3 && !home) man.motion = null;
      const q = s.at(LINE, home ? u + m * 4 : m * (t < 8.6 ? 0 : 9)); man.look = stoop && t > 8.5 && t < 9.4 ? { x: P.x, y: P.y + 1.2, z: P.z } : { x: q[0], y: y + (home ? 0.5 : 0.1), z: q[1] };
    }
    once.at(t, 6.2, () => s.sound(LINE, u, 30, (l) => { for (let i = 0; i < 4; i++) audio.hiss(500, 0.9, 0.07 * l, 0.12, i * 0.42, 0.04); })); // out of breath
    once.at(t, 22.6, () => s.sound(LINE, u, 30, (l) => { for (let i = 0; i < 7; i++) audio.hiss(620, 0.9, 0.09 * l, 0.09, i * 0.27, 0.03); }));
    if (back && t > 25.2 && t < 38.4 && Math.abs(v) > 0.3 && Math.floor(roll / PI) !== Math.floor((roll - d / (R * SIZE)) / PI)) s.sound(LINE, w, 16, (l) => audio.hiss(1100, 0.8, 0.05 * l, 0.03));
    once.at(t, 31.55, () => audio.hiss(900, 0.6, 0.03, 0.25, 0, 0.08));
  } };
}
const axisV = (s: Stage, f: number, w: number) => V2.set(...axis(s, f, w)), V2 = new THREE.Vector3();
const axis = (s: Stage, f: number, w: number): [number, number, number] => { const [x, z] = s.at(f, w); return [x - s.x, 0, z - s.z]; };
