import { Sketch } from '../../../anim/modes';
import { ANKLE, HIP, type Pose } from '../../../game/avatar';
import { SLAP } from './cords';

const { sin, cos, min, max, PI, exp } = Math;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), ease = (t: number, a: number, b: number) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

/** An ankle: ahead, to the right, and how high. */
const foot = (S: Sketch, i: 0 | 1, x: number, z: number, y: number = ANKLE) => { S.foot(i, x, y, z); };

/** How high the hands of a turner go round, and how wide. */
const HAND = 0.96, ROUND = 0.19, WIDE = 0.25;
/** Somebody who turns two ropes. `p` in slaps, `end` 0 for the one in the south who looks north, 1 for the other; `amp` 1 turns, 0 lets the arms sink; `size` of the body, so that small ones hold them as high as large ones. */
export function turner(S: Sketch, p: number, end: 0 | 1, amp: number, size: number, t: number, nod: number, tired: number): Pose {
  S.rest(); const P = S.p, up = HAND / size;
  // The ropes pull at each slap, and the knees give a little.
  const pull = cos(2 * PI * (p - 0.12)), sway = sin(PI * p), dip = 0.018 * amp * (1 - pull);
  S.hip(-0.045 * amp - 0.012 * pull * amp, HIP - 0.02 - dip, 0.02 * sway * amp); P.lean = -0.06 * amp + 0.10 * tired; P.twist = 0.05 * sway * amp;
  P.chest[2] = 0.035 * sway * amp; P.look = 0.05 + nod + 0.5 * tired;
  for (const i of [0, 1] as const) {
    // The right hand of the one in the south holds the rope in the east; the one across holds it in the left.
    const rope = (end ? 1 - i : i) as 0 | 1, side = i ? -1 : 1, th = PI * (p - rope) - SLAP + 0.18, out = rope ? -1 : 1, z = -out * sin(th) * ROUND * (end ? -1 : 1);
    S.hand(i, 0.34 + 0.03 * cos(th) - 0.13 * (1 - amp), up - ROUND * cos(th) * amp - (0.13 + 0.05 * sin(t * 1.1 + i)) * (1 - amp), side * WIDE + z * amp);
    P.bar[i] = [1, -0.25 * cos(th) * amp - 0.5 * (1 - amp), 0.2 * z]; P.grip[i] = 0.95; P.elbow[i] = 0.16;
    P.shrug[i][0] = -0.02 * cos(th) * amp;
  }
  foot(S, 0, 0.10 - 0.16 * end, 0.13); foot(S, 1, -0.06 + 0.16 * end, -0.13);
  return P as Pose;
}

/** Rocking in front of the ropes, as everybody does, on the beat of the near one. `p` in slaps. */
export function rock(S: Sketch, p: number, k: number, t: number): Pose {
  S.rest(); const P = S.p, w = sin(PI * (p - 0.35)), b = 0.5 + 0.5 * cos(2 * PI * p), go = 0.5 + 0.5 * w;
  S.hip(-0.07 + 0.17 * go * k, HIP - 0.055 * k - 0.025 * b * k, 0.015 * w); P.lean = 0.06 * k + 0.13 * go * k; P.twist = -0.06 * w * k;
  foot(S, 1, 0.17 * k, -0.11); foot(S, 0, -0.17 * k, 0.11); P.toe[0] = -0.42 * go * k; P.toe[1] = 0.16 * (1 - go) * k;
  // Both hands go along, as if they were turning too.
  for (const i of [0, 1] as const) { const s = i ? -1 : 1, a = PI * (p - 0.2) + i * PI; S.hand(i, 0.10 + 0.19 * k + 0.05 * cos(a) * k, 0.88 + 0.17 * k + 0.055 * sin(a) * k, s * (0.27 - 0.02 * k)); P.grip[i] = 0.55; P.bend[i] = [-1, -0.35, s * 0.5]; }
  P.look = 0.10 + 0.05 * w; P.face = 0.03 * sin(t);
  return P as Pose;
}

/** One hop: when the feet left the ground, how long they are up, and which foot is ahead when it lands. */
export interface Hop { at: number; air: number; foot: 1 | -1 }
export const G = 9.81;
/** Height of the feet over the ground, `t` seconds after they left it: as anything that falls. */
export const lift = (h: Hop | null, t: number) => { if (!h) return 0; const s = t - h.at; return s <= 0 || s >= h.air ? 0 : (G / 2) * s * (h.air - s); };

/** Jumping between the ropes. `t` is now, `h` the hop that goes on or was the last one, `was` the foot ahead before it, `next` when the feet should leave the ground again, `gap` the seconds between two slaps. */
export function jumper(S: Sketch, t: number, h: Hop | null, next: number, gap: number, yaw = 0): Pose {
  S.rest(); const P = S.p, y = lift(h, t), s = h ? (t - h.at) / h.air : 2, air = !!h && s > 0 && s < 1, land = h ? t - h.at - h.air : 9;
  const deep = 0.022 + 0.034 * clamp((gap - 0.3) / 0.32);
  // Down after landing, a little up, and down again for the next one; whoever waits for a late press stays down.
  const soft = land > 0 ? deep * (land / 0.075) * exp(1 - land / 0.075) : 0, wind = air ? 0 : deep * 0.95 * ease(t, next - 0.17, next - 0.03) * (land > 0 ? ease(land, 0, 0.1) : 1), low = max(soft, wind), q = air ? sin(PI * s) : 0;
  const f = h?.foot ?? 1, k = air ? ease(s, 0.1, 0.9) : 1, a = 0.065 * f * (2 * k - 1); // the feet change places in the air
  const stretch = air ? 0.018 * (1 - ease(s, 0, 0.45)) : 0;
  S.hip(0.012 * sin(t * 1.3), HIP - 0.006 + y + stretch - low - 0.012 * q, 0.02 * f * (2 * k - 1));
  P.lean = 0.055 + 0.9 * low; P.twist = yaw + 0.07 * f * (2 * k - 1); P.hips[0] = -0.05 * f * (2 * k - 1); P.spine[1] = 0.03 + 0.8 * low; P.chest[1] = -0.3 * low;
  const tuck = 0.045 * q, tip = air ? -0.62 * ease(s, 0, 0.16) * (1 - 0.45 * ease(s, 0.6, 1)) : -0.30 * (1 - ease(land, 0, 0.07)) - 0.16 * ease(t, next - 0.045, next);
  foot(S, 0, a, 0.095, ANKLE + y + tuck + (air ? 0.03 : 0)); foot(S, 1, -a, -0.095, ANKLE + y + tuck + (air ? 0.03 : 0));
  P.toe[0] = P.toe[1] = tip;
  // Forearms carried in front, loose from the elbow; they come after the body, a moment late.
  const late = lift(h, t - 0.055), rise = land > 0 ? 0.03 * sin(min(1, land / 0.16) * PI) : 0;
  for (const i of [0, 1] as const) { const d = i ? -1 : 1, m = 0.02 * d * f * (2 * k - 1); S.hand(i, 0.27 + m + 0.02 * q, 1.03 + 0.65 * late - rise - 0.4 * low, d * (0.265 + 0.035 * q)); P.grip[i] = 0.6; P.bend[i] = [-1, -0.45, d * 0.55]; P.palm[i] = [0, -0.35, -d]; P.shrug[i][0] = 0.35 * late; }
  P.look = 0.07 + 0.5 * low - 0.25 * y; P.tilt = 0.02 * f * (2 * k - 1);
  return P as Pose;
}

/** The leap into the ropes: `s` from 0 to 1, up on the left foot, down on both. `y` is how high the body is. */
export function leap(S: Sketch, s: number, y: number): Pose {
  S.rest(); const P = S.p, up = sin(PI * clamp(s)), a = 1 - ease(s, 0.35, 0.95);
  S.hip(0.05 * a, HIP + y - 0.02 - 0.03 * ease(s, 0.85, 1), 0); P.lean = 0.16 * a + 0.05; P.twist = 0.10 * a; P.look = 0.12;
  foot(S, 0, 0.30 * a * up + 0.06, 0.10, ANKLE + y + 0.17 * up * a); foot(S, 1, -0.26 * a - 0.05, -0.10, ANKLE + y + 0.10 * up); P.toe[0] = -0.2 * up; P.toe[1] = -0.75 * up;
  for (const i of [0, 1] as const) { const d = i ? -1 : 1; S.hand(i, 0.27 + 0.12 * d * -a, 1.03 + 0.14 * up, d * (0.27 + 0.06 * up)); P.grip[i] = 0.55; P.bend[i] = [-1, -0.4, d * 0.55]; }
  return P as Pose;
}

/** A rope around the ankles: `s` seconds since it came. One step to catch oneself, and then everybody looks at it. */
export function trip(S: Sketch, s: number, f: 1 | -1): Pose {
  S.rest(); const P = S.p, fwd = ease(s, 0, 0.16) * (1 - ease(s, 0.28, 0.95)), step = ease(s, 0.08, 0.28), back = ease(s, 1.1, 1.6), look = ease(s, 0.7, 1.15), r: 0 | 1 = f > 0 ? 0 : 1, sd = r ? -1 : 1;
  S.hip(0.03 + 0.17 * step - 0.12 * back, HIP - 0.02 - 0.075 * ease(s, 0.1, 0.26) * (1 - ease(s, 0.4, 0.9)), 0.02 * sd * step); P.lean = 0.04 + 0.42 * fwd; P.spine[1] = 0.12 * fwd + 0.10 * look; P.twist = -0.12 * sd * fwd;
  const lifted = sin(PI * clamp((s - 0.08) / 0.2));
  foot(S, r, 0.05 + 0.27 * step, 0.105 * sd, ANKLE + 0.06 * lifted); foot(S, (1 - r) as 0 | 1, -0.05 + 0.02 * step, -0.105 * sd); P.toe[1 - r] = -0.45 * step * (1 - back); P.toe[r] = 0.2 * lifted;
  for (const i of [0, 1] as const) { const d = i ? -1 : 1, w = fwd, hang = ease(s, 0.55, 1.1); S.hand(i, 0.27 + 0.20 * w - 0.17 * hang, 1.03 + 0.10 * w - 0.13 * hang, d * (0.27 + 0.27 * w + 0.03 * hang)); P.grip[i] = 0.55 - 0.35 * w - 0.2 * hang; P.bend[i] = [-1, -0.4, d * 0.6]; }
  P.look = 0.08 + 0.35 * fwd + 0.62 * look; P.face = 0.05 * sd * look;
  return P as Pose;
}
