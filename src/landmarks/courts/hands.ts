import * as THREE from 'three';
import type { Look } from '../../core/save';
import { pick, SKIN, TOPS } from '../../game/looks';
import type { Shape } from '../../world/build/shape';
import { R } from './ball';
import { Cast } from './cast';

type V = [number, number, number];
const { sin, cos, min, max, hypot } = Math;

/** What a hand does, as the player sees it, each direction ahead, up and to the right:
 *  the middle of the ball it holds or would hold, where the palm faces, and where the fingers point. */
export interface Grip { at: V; palm: V; tips: V }

/** Lengths of the two halves of an arm. The lower one is longer than a real one, so that the elbow stays out of the picture. */
const UPPER = 0.34, FORE = 0.5;
/** Where the arms begin, seen from the eye, and which way the elbows point. */
const SHOULDER: V = [-0.1, -0.36, 0.23], ELBOW: V = [0.1, -1, 0.2];
/** A point `r` from the middle of the ball: `t` along the fingers, starting under the ball, and `q` to the side of the thumb. */
const on = (t: number, q: number, r: number): V => [sin(t) * cos(q) * r, -cos(t) * cos(q) * r, sin(q) * r];
/** The wrist of a hand that holds a ball at the origin. */
const WRIST = on(-0.74, 0, R + 0.021);

/** A hand around a ball at the origin: the palm under it, the fingers toward +x, the thumb at the side of +z when s is 1. */
const hand = (s: 1 | -1, skin: number) => (S: Shape) => {
  const at = (t: number, q: number, r: number): V => on(t, q * s, r);
  S.tube([at(-0.74, 0, R + 0.021), at(-0.5, 0, R + 0.019), at(-0.22, 0.02, R + 0.016), at(0.04, 0.01, R + 0.0135), at(0.24, 0, R + 0.011)], [[0.0265, 0.022], [0.034, 0.021], [0.043, 0.0185], [0.0455, 0.0155], [0.04, 0.0115]], 14, skin);
  // Fingers lie on the ball and spread toward their tips.
  const finger = (t0: number, q0: number, t1: number, q1: number, w: number) => {
    const p = [0, 0.36, 0.7, 1].map((k) => at(t0 + (t1 - t0) * k, q0 + (q1 - q0) * k, R + w * (1 + 0.35 * sin(Math.PI * k)))), e = p[3];
    S.tube(p, [w * 1.04, w, w * 0.93, w * 0.8], 8, skin, 0, false);
    S.ball(...e, w * 0.82, w * 0.82, w * 0.82, 7, skin);
  };
  finger(0.12, 0.235, 0.82, 0.385, 0.0116); finger(0.14, 0.08, 0.91, 0.13, 0.012); finger(0.13, -0.075, 0.85, -0.13, 0.0115); finger(0.1, -0.225, 0.68, -0.385, 0.0102);
  finger(-0.42, 0.21, 0.2, 0.74, 0.0136);
};

const DOWN = new THREE.Vector3(0, -1, 0);
const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), W = new THREE.Vector3(), E = new THREE.Vector3(), S0 = new THREE.Vector3(), D = new THREE.Vector3();

/** The player's own arms in first person, around a basketball. */
export class Arms {
  readonly mesh: THREE.Mesh;
  private cast: Cast;
  /** Both hands now, and where they were when the last change began. */
  private now = [1, -1].map((s) => ({ s, at: new THREE.Vector3(0.28, -0.75, 0.34 * s), turn: new THREE.Quaternion(), at0: new THREE.Vector3(), turn0: new THREE.Quaternion() }));
  private t = 1; private long = 0.1;

  /** `x`, `z` is a point nearby that the numbers are counted from. */
  constructor(readonly look: string, l: Look, x: number, z: number) {
    const skin = pick(SKIN, l.skin).color, top = pick(TOPS, l.top), sleeve = top.sleeves === 'long';
    const fore = (S: Shape) => {
      if (sleeve) { S.tube([[0, 0.03, 0], [0, -0.1, 0], [0, -0.36, 0], [0, -0.45, 0]], [0.055, 0.058, 0.045, 0.039], 14, top.color, 0, false); S.tube([[0, -0.442, 0], [0, -0.475, 0]], [0.0415, 0.0395], 14, top.color); S.tube([[0, -0.44, 0], [0, -FORE - 0.012, 0]], [0.028, 0.024], 12, skin, 0, false); return; }
      S.ball(0, 0, 0, 0.0445, 0.0445, 0.0445, 14, skin);
      S.tube([[0, 0.01, 0], [0, -0.12, 0], [0, -0.26, 0], [0, -0.41, 0], [0, -FORE - 0.012, 0]], [0.0445, 0.0475, 0.042, 0.031, 0.024], 16, skin, 0, false);
    };
    const upper = (S: Shape) => {
      if (!sleeve) S.tube([[0, -0.1, 0], [0, -UPPER, 0]], [0.05, 0.0442], 14, skin, 0, false);
      S.tube([[0, 0, 0], [0, -0.1, 0], [0, sleeve ? -UPPER : -0.17, 0]], sleeve ? [0.066, 0.062, 0.0505] : [0.07, 0.068, 0.066], 14, top.color, 0, !sleeve);
    };
    this.cast = new Cast([hand(1, skin), hand(-1, skin), fore, fore, upper, upper], x, z);
    this.mesh = this.cast.mesh;
    this.mesh.castShadow = false; // the figure itself throws the shadow
  }

  /** From now on ease from this pose into whatever is asked for, over so many seconds. */
  ease(seconds: number) { this.t = 0; this.long = seconds; for (const h of this.now) { h.at0.copy(h.at); h.turn0.copy(h.turn); } }

  /** Bring both hands (right, left) into their grips and draw the arms. The eye is at `eye`, `view` turns ahead, up, right into the world. */
  draw(dt: number, eye: THREE.Vector3, view: THREE.Quaternion, grips: [Grip, Grip]) {
    this.t = Math.min(1, this.t + dt / this.long);
    const k = this.t * this.t * (3 - 2 * this.t);
    this.now.forEach((h, i) => {
      const g = grips[i];
      X.set(...g.tips); Y.set(...g.palm).normalize(); Z.crossVectors(X, Y).normalize(); X.crossVectors(Y, Z);
      Q.setFromRotationMatrix(M.makeBasis(X, Y, Z));
      h.at.copy(h.at0).lerp(P.set(...g.at), k); h.turn.copy(h.turn0).slerp(Q, k);
      // From the shoulder to the wrist. An arm that is too short comes along.
      W.set(...WRIST).applyQuaternion(h.turn).add(h.at);
      S0.set(SHOULDER[0], SHOULDER[1], SHOULDER[2] * h.s);
      D.copy(W).sub(S0);
      let l = D.length();
      D.divideScalar(l || 1);
      if (l > UPPER + FORE - 0.01) { l = UPPER + FORE - 0.01; S0.copy(W).addScaledVector(D, -l); }
      const a = (UPPER * UPPER - FORE * FORE + l * l) / (2 * l), b = Math.sqrt(max(0, UPPER * UPPER - a * a));
      P.set(ELBOW[0], ELBOW[1], ELBOW[2] * h.s); P.addScaledVector(D, -P.dot(D)).normalize();
      E.copy(S0).addScaledVector(D, a).addScaledVector(P, b);
      this.part(i, h.at, h.turn, eye, view);
      this.part(2 + i, E, Q.setFromUnitVectors(DOWN, P.copy(W).sub(E).normalize()), eye, view);
      this.part(4 + i, S0, Q.setFromUnitVectors(DOWN, P.copy(E).sub(S0).normalize()), eye, view);
    });
  }
  private part(i: number, at: THREE.Vector3, turn: THREE.Quaternion, eye: THREE.Vector3, view: THREE.Quaternion) {
    D.copy(at).applyQuaternion(view).add(eye);
    this.cast.put(i, D.x, D.y, D.z, turnTo.copy(view).multiply(turn));
  }

  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.cast.dispose(); }
}
const turnTo = new THREE.Quaternion();

/** A grip between two others. */
const between = (a: Grip, b: Grip, k: number): Grip => {
  const m = (p: V, q: V): V => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k], n = (p: V): V => { const l = hypot(...p) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
  return { at: m(a.at, b.at), palm: n(m(a.palm, b.palm)), tips: n(m(a.tips, b.tips)) };
};

/** On top of a dribbled ball; behind one that is held, then under it; beside it; after letting go. */
const DRIBBLE = { palm: [0.14, -1, -0.12] as V, tips: [1, 0.12, -0.3] as V }, POCKET = { palm: [0.8, 0.55, -0.15] as V, tips: [-0.5, 0.85, -0.1] as V }, SET = { palm: [0.42, 0.9, -0.08] as V, tips: [-0.9, 0.42, 0] as V };
const GUIDE = { palm: [0.12, 0.02, 1] as V, tips: [0.3, 0.95, -0.02] as V }, FLICK = { palm: [-0.25, -0.96, -0.05] as V, tips: [0.96, -0.25, -0.05] as V };
/** Out of the picture, and open for a ball that comes to `at`. */
const rest = (s: number): Grip => ({ at: [0.28, -0.78, 0.34 * s], palm: [0.3, 0.1, -s], tips: [0.9, 0.4, 0] }), open = (at: V, s: number): Grip => ({ at: [at[0] - 0.02, at[1], at[2] + 0.035 * s], palm: [0.42, 0.12, -0.9 * s], tips: [0.45, 0.88, 0.1 * s] });

/** How the ball goes up in first person: a jump shot, from between the knees, round the side, one hand under it, over a low ring. */
export type Path = 'jump' | 'under' | 'hook' | 'layup' | 'dunk';
/** Both hands at the sides of the ball, low and then high; one hand under it with a long arm; one hand on top. */
const SIDE_LOW = { palm: [0.15, 0.35, -0.92] as V, tips: [0.9, -0.4, 0.05] as V }, SIDE_HIGH = { palm: [0.1, 0.3, -0.95] as V, tips: [0.55, 0.82, 0.1] as V }, UNDER = { palm: [0.25, 0.96, -0.1] as V, tips: [0.55, -0.1, 0.8] as V }, OVER = { palm: [0.75, -0.62, -0.1] as V, tips: [0.6, 0.78, 0] as V };
/** The same for the left hand. */
const twin = (g: { palm: V; tips: V }): { palm: V; tips: V } => ({ palm: [g.palm[0], g.palm[1], -g.palm[2]], tips: [g.tips[0], g.tips[1], -g.tips[2]] });
const LEAVES: Record<Path, { palm: V; tips: V }> = { jump: SET, under: SIDE_HIGH, hook: SET, layup: SET, dunk: OVER };

/** Both hands for every moment of the game. `ball` is where it is, seen from the eye. */
export const grips = {
  /** One hand rides on the ball, down to `low` and up again, the other one is out of the picture. `hand` is 1 for the right one. */
  dribble: (low: V, hand: 1 | -1 = 1): [Grip, Grip] => (hand > 0 ? [{ at: low, ...DRIBBLE }, rest(-1)] : [rest(1), { at: low, ...twin(DRIBBLE) }]),
  /** Up with both hands; `k` is how far up they are. */
  lift(path: Path, ball: V, k: number): [Grip, Grip] {
    if (path === 'under') return [between({ at: ball, ...SIDE_LOW }, { at: ball, ...SIDE_HIGH }, k), between({ at: ball, ...twin(SIDE_LOW) }, { at: ball, ...twin(SIDE_HIGH) }, k)];
    const guide: Grip = { at: ball, ...GUIDE };
    if (path === 'jump') return [between({ at: ball, ...POCKET }, { at: ball, ...SET }, k), guide];
    const mid: Grip = { at: ball, ...(path === 'hook' ? UNDER : SET) }, end: Grip = { at: ball, ...LEAVES[path] };
    return [k < 0.5 ? between({ at: ball, ...POCKET }, mid, k * 2) : between(mid, end, k * 2 - 1), between(guide, rest(-1), min(1, max(0, (k - 0.35) * 3)))]; // one hand does the rest
  },
  /** The wrist snaps, stays for a moment and comes down again. `t` seconds after letting go at `ball`. */
  follow(path: Path, ball: V, t: number): [Grip, Grip] {
    if (path === 'under') { const u = min(1, t / 0.3), d = min(1, max(0, (t - 0.3) / 0.35)), k = d * d * (3 - 2 * d), up: V = [ball[0], ball[1] + 0.16 * u, ball[2]], o = (g: Grip, s: number): Grip => between({ ...g, at: [up[0], up[1], up[2] + 0.06 * u * s] }, rest(s), k); return [o({ at: up, ...SIDE_HIGH }, 1), o({ at: up, ...twin(SIDE_HIGH) }, -1)]; }
    const snap = min(1, t / 0.12), down = min(1, max(0, (t - 0.3) / 0.35)), k = down * down * (3 - 2 * down), up: V = [ball[0] + 0.03 * snap, ball[1] - 0.08 * snap, ball[2]];
    const flick = snap < 0.5 ? between({ at: up, ...SET }, { at: up, palm: [1, 0.05, 0], tips: [-0.05, 1, 0] }, snap * 2) : between({ at: up, palm: [1, 0.05, 0], tips: [-0.05, 1, 0] }, { at: up, ...FLICK }, snap * 2 - 1);
    return [between(flick, rest(1), k), path === 'jump' ? between({ at: [ball[0], ball[1] - 0.02 * snap, ball[2] - 0.06 * snap], ...GUIDE }, rest(-1), min(1, t / 0.3) ** 2) : rest(-1)];
  },
  /** Nothing to do, or a ball on its way to `at`: `k` is how far the hands have come up for it. */
  wait: (at: V, k: number): [Grip, Grip] => [between(rest(1), open(at, 1), k), between(rest(-1), open(at, -1), k)],
};

/** Where things are held: up and right of the middle of the picture (radians) and how far away. The top of the dribble,
 *  the start and the top of a shot, where a ball is caught, and the side of the ball that the arc is on. */
interface Hold { low: V; from: V; top: V; got: V; arc: 1 | -1; /** How much of what lies to the sides fits into the picture. */ wide: number }
const WIDE: Hold = { low: [-0.41, 0.31, 0.72], from: [-0.38, 0.29, 0.6], top: [0.23, 0.32, 0.62], got: [-0.2, 0.05, 0.6], arc: 1, wide: 1 };
/** A phone held upright shows little to the sides, and its buttons cover the lower right. */
const TALL: Hold = { low: [-0.3, 0.13, 0.86], from: [-0.32, 0.17, 0.8], top: [0.09, 0.25, 0.86], got: [-0.16, 0.04, 0.8], arc: -1, wide: 0.45 };
/** Held sideways it shows little above and below, like any very wide window, and the top is full of buttons. */
const LOW: Hold = { low: [-0.31, 0.22, 0.74], from: [-0.32, 0.32, 0.62], top: [-0.08, 0.38, 0.62], got: [-0.16, 0.08, 0.6], arc: -1, wide: 1 };

/** The player's own eyes: what is held is held where it shows. */
export class Sight {
  readonly eye = new THREE.Vector3(); readonly view = new THREE.Quaternion();
  hold = WIDE;
  private pitch = 0;
  /** Look from here. Steep looks up and down are left out, so that what is held stays in reach. */
  from(x: number, y: number, z: number, yaw: number, pitch: number, aspect: number) {
    const p = this.pitch = max(-0.25, min(0.8, pitch)), s = sin(yaw), c = cos(yaw), a = cos(p), b = sin(p);
    this.hold = aspect < 0.9 ? TALL : aspect > 1.95 ? LOW : WIDE;
    this.eye.set(x, y, z);
    this.view.setFromRotationMatrix(M.makeBasis(X.set(-s * a, b, -c * a), Y.set(s * b, a, c * b), Z.set(c, 0, -s)));
  }
  /** Where the ball leaves the hands, as in Hold. */
  top(p: Path): V { const h = this.hold, w = h.wide; return p === 'jump' ? h.top : p === 'under' ? [0.13, max(0.3 * w, 0.19), h.top[2] + 0.08] : p === 'hook' ? [0.36, 0.42 * w, h.top[2] + 0.02] : p === 'layup' ? [0.32, 0.26 * w, h.top[2] + 0.04] : [0.42, 0.2 * w, h.top[2]]; }
  /** The way up there: 0 where it begins, 1 at the top. */
  way(p: Path, k: number): V {
    const h = this.hold, w = h.wide, a: V = p === 'under' ? [-0.72, 0.02, h.from[2] + 0.02] : h.from, c = this.top(p), b: V = p === 'under' ? [-0.4, 0.5 * c[1], c[2] + 0.06] : p === 'hook' ? [-0.02, 1.05 * w, h.from[2] + 0.06] : [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.16 * w, (a[2] + c[2]) / 2]; // past the face on the right, so that the hoop stays in view
    return this.at([0, 1, 2].map((e) => (1 - k) * ((1 - k) * a[e] + k * b[e]) + k * ((1 - k) * b[e] + k * c[e])) as V);
  }
  /** Ahead, up and right of the eye, for a point given as in Hold. */
  at([up, right, far]: V): V { return [far * cos(up) * cos(right), far * sin(up), far * cos(up) * sin(right)]; }
  /** The same in the frame of the feet: forward, right, and up from the eye. */
  level([a, u, r]: V): V { const c = cos(this.pitch), s = sin(this.pitch); return [a * c - u * s, r, a * s + u * c]; }
  /** Where a point of the world is, seen from the eye. */
  see(x: number, y: number, z: number): V { D.set(x, y, z).sub(this.eye).applyQuaternion(turnTo.copy(this.view).invert()); return [D.x, D.y, D.z]; }
  /** And back into the world. */
  world([a, u, r]: V): V { D.set(a, u, r).applyQuaternion(this.view).add(this.eye); return [D.x, D.y, D.z]; }
}
