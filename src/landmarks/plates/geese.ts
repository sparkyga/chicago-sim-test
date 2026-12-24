import { audio } from '../../core/audio';
import { BUILDS, LOOKS } from '../animals/kinds';
import { Bird, type Foothold } from '../animals/moves';
import { cos, ease, max, min, Once, PI, type Play, sin, type Stage, track } from './stage';

/** North Pond: seven geese in single file. The first one counts them. One is missing. */
const LINE = 5.4, GAP = 0.78, FAST = 0.95;

/** A goose that can be knocked over: the whole body turned about the edge it lies on. */
class Pin extends Bird {
  /** How far it lies on its side, 0 to about 1.6, which side, and how far its bill points down. */
  tip = 0; to: 1 | -1 = 1; nose = 0; hop = 0;
  private moved = false;
  ground(dt: number, mind: number | null = null) { this.moved = dt > 0; super.ground(dt, mind); }
  pose(foot: Foothold | null) {
    super.pose(foot); if (!this.moved) return; this.moved = false;
    if (this.tip < 0.002 && this.hop < 0.002) return;
    const m = this.body.P.m, a = this.yaw + PI / 2, fx = cos(a), fz = -sin(a), r = this.tip * this.to, c = cos(r), s = sin(r), cn = cos(-this.nose), sn = sin(-this.nose);
    // About the line ahead at the feet, then the bill down about the side.
    const sx = -fz, sz = fx, wide = 0.13 * Math.abs(s), rot = (x: number, y: number, z: number): [number, number, number] => {
      let f = x * fx + z * fz, u = y, w = x * sx + z * sz; [u, w] = [u * c - w * s, u * s + w * c]; [f, u] = [f * cn - u * sn, f * sn + u * cn]; return [f * fx + w * sx, u, f * fz + w * sz];
    };
    for (let o = 0; o < m.length; o += 12) for (let k = 0; k < 4; k++) {
      const q = rot(m[o + k], m[o + 4 + k], m[o + 8 + k]); m[o + k] = q[0]; m[o + 4 + k] = q[1] + (k === 3 ? wide + this.hop : 0); m[o + 8 + k] = q[2];
    }
  }
}

export function geese(s: Stage): Play {
  const m = s.side(LINE, 10, 0.5), once = new Once(), all: Pin[] = [], left = s.way(0, -m), back = s.way(0, m), N = 8;
  for (let i = 0; i < N; i++) { const b = new Pin(BUILDS.goose, LOOKS.goose, (i === 0 ? 1.1 : i === 7 ? 0.92 : 0.98 + 0.07 * s.rnd()) ); b.act = 'stand'; b.to = i % 2 ? 1 : -1; all.push(b); }
  /** Seven stop where they are; the eighth comes late, and very fast. */
  const STOP = 12.4, HIT = 27.2, fell = (i: number) => HIT + (7 - i) * 0.17 + (i === 0 ? 0.75 : 0), rise = (i: number) => HIT + 3.6 + [0.9, 0.1, 1.3, 0.5, 1.7, 0.3, 1.1, 2.2][i], AGAIN = 34.2, OFF = 41.2;
  const spot = (i: number) => m * (-2.9 + i * GAP);
  const honk = (i: number, up = 1, v = 1) => { const b = all[i]; b.cry = 0.3; s.near(b.x, b.z, 70); const L = audio.near(b.x, b.z, 70) * 0.06 * v, f = (i ? 330 + i * 9 : 300) * up; audio.tone(f, L * 0.8, 0.09, 'sawtooth', 0, 0.02, f * 1.14); audio.tone(f * 1.5, L, 0.15, 'sawtooth', 0.09, 0.02, f * 1.5 * (up > 1.25 ? 1.35 : 0.92)); audio.tone(f * 3, L * 0.3, 0.13, 'square', 0.09, 0.02, f * 2.6); s.hush(); };
  let w0 = 0; const was = all.map(() => 0);
  s.beasts((d) => { for (const b of all) if (b.p[0]) d.bird(b, 'goose', b.y, 0.8); });
  /** Which one is being counted: the leader looks at it, and it stands up straight. */
  let counted = -1, asks = 0;
  const count = (t: number, from: number, step: number, n: number) => { const k = Math.floor((t - from) / step); return t >= from && k < n ? k : -1; };
  return { length: 53, gift: 40.2, step(t, dt) {
    const c1 = count(t, STOP + 1.7, 0.72, 7), c2 = count(t, AGAIN, 0.5, 8), c = c1 >= 0 ? c1 : c2;
    if (c !== counted) { counted = c; if (c >= 0) honk(0, 1 + c * 0.035, 0.9); }
    // Seven. He was sure there were more.
    once.at(t, STOP + 8.1, () => honk(0, 1.4)); asks = t > STOP + 7.2 && t < HIT ? 1 : 0;
    once.at(t, HIT - 3.4, () => honk(7, 1.3, 0.7)); once.at(t, HIT - 2.2, () => honk(7, 1.35, 0.9)); once.at(t, HIT - 1.1, () => honk(7, 1.42, 1.1));
    once.at(t, AGAIN + 4.6, () => honk(0, 0.86, 1));
    all.forEach((b, i) => {
      let w: number, late = i === 7;
      if (late) w = t < HIT - 6 ? m * 30 : m * track([[HIT - 5.2, 14.5], [HIT - 0.55, 4.05], [HIT - 0.12, 3.05], [HIT + 0.35, 2.75], [99, 2.75]], t);
      else w = t < STOP ? spot(i) + m * FAST * max(0, STOP - t - i * 0.07) : spot(i) + (t > fell(i) ? -m * 0.22 * ease(t, fell(i), fell(i) + 0.4) : 0);
      const off = OFF + (late ? 0.5 : i * 0.12); if (t > off) w -= m * FAST * (t - off) * min(1, (t - off) / 0.8);
      const f = LINE + (late ? 0 : 0.05 * sin(i * 2.1)), [x, z] = s.at(f, w), y = s.ground(x, z), first = !b.p[0], v = first || !dt ? 0 : Math.abs(w - was[i]) / dt; was[i] = w;
      const lies = t > fell(i) && t < rise(i), down = ease(t, fell(i), fell(i) + 0.26), up = ease(t, rise(i), rise(i) + 0.75), hits = t - fell(i);
      b.tip = (1.5 + 0.12 * sin(i * 3)) * down * (1 - up); b.nose = 0.22 * down * (1 - up); b.hop = hits > 0 && hits < 0.42 ? 0.17 * sin((hits / 0.42) * PI) : 0;
      const yaw = i === 0 && t > STOP + 0.5 && t < OFF - 0.6 ? back : left; if (first) b.put(x, y, z, left); else { b.put(x, y, z); b.turn(yaw, 2.6, dt); }
      b.pace = lies ? 0 : min(v, 4); b.act = lies ? 'stand' : late && t < HIT ? 'alert' : i === counted || (i === 0 && t > STOP) || (asks && t > STOP + 8.6 + i * 0.1) ? 'alert' : 'stand';
      // Everybody looks back to where the last one should be.
      const looks = asks && t > STOP + 8.6 + (7 - i) * 0.12 ? s.way(-0.25, m) : null, mind = i === 0 && counted >= 0 ? s.way(0.02 * counted, m) : t > fell(i) && t < rise(i) ? null : looks;
      if (!lies) { if (b.tip > 0.01) b.pace = 0; b.ground(dt, mind); } else { b.body.shake = 0; b.ground(dt * (hits < 0.8 ? 1 : 0.3), null); }
      if (t > rise(i) + 0.7) { const k = 100 + i; once.at(t, rise(i) + 0.7 + k * 1e-4, () => { b.body.shake = 0.8; s.near(b.x, b.z, 30); audio.hiss(1700, 0.8, 0.05 * audio.near(b.x, b.z, 30), 0.35, 0, 0.05); s.hush(); }); }
    });
    if (s.narrow) { const w = t < STOP + 1.4 ? all : null, lead = m * -2.4, mid = m * -0.1; s.look(LINE, w ? m * max(-1.2, -2.9 + FAST * max(0, STOP - t)) : counted >= 0 ? lead + m * min(7, counted) * GAP * 0.8 : t > STOP + 7 && t < HIT - 3.4 ? lead : t > HIT - 3.4 && t < HIT + 0.4 ? m * 2.4 : mid, 0.6, dt, 1.3); }
    // Feathers.
    for (let i = 0; i < N; i++) once.at(t, fell(i) + 0.05 + i * 1e-3, () => {
      const b = all[i]; s.near(b.x, b.z, 45); const L = audio.near(b.x, b.z, 45); audio.hiss(260, 0.8, 0.30 * L, 0.10); audio.hiss(1300, 0.7, 0.13 * L, 0.16); audio.tone(430 - i * 24, 0.07 * L, 0.08, 'sawtooth', 0.03, 0.01, 300); s.hush();
      for (let k = 0; k < 7; k++) { const a = s.rnd() * 6.3, q = 0.4 + s.rnd() * 1.1; s.g.fx.add(b.x, b.y + 0.35, b.z, cos(a) * q, 0.9 + s.rnd() * 1.3, sin(a) * q, 1.6 + s.rnd() * 1.5, 0.045 + s.rnd() * 0.03, [0xf0ece2, 0xb8aa96, 0x8c7d6c][k % 3], 0.95, 0, 1.5); }
    });
    void w0;
  } };
}
