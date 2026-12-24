import { clip } from '../../anim/clips';
import { audio } from '../../core/audio';
import { solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { WEAR } from '../../render/people';
import { FRAMES, LOOKS } from '../animals/kinds';
import { Critter } from '../animals/moves';
import { ease, max, min, Once, type Play, sin, type Stage, track } from './stage';

/** Oak Street: a small dog on a leash walks past. The leash goes on. */
const LINE = 3.5, PACE = 1.06, LONG = 25.5, FROM = 8.2, BITS = 110;

export function leash(s: Stage): Play {
  const m = s.side(LINE, FROM, 0.5), once = new Once(), yaw = s.way(0, -m), dogs = [0, 1].map((i) => new Critter(FRAMES.terrier, LOOKS.terrier + i, i ? 1 : 1.04));
  // The same line for both, because it is the same leash.
  const f = (w: number) => LINE + 0.35 * sin(w * 0.32) + 0.12 * sin(w * 1.1);
  const S = new Shape(); for (let i = 0; i + 1 < BITS; i++) S.quad([0, 0, 0], [0, 0, 1], [1, 0, 1], [1, 0, 0], 0xc92c26, 0, false);
  const rope = solid(S, true), pos = rope.geometry.getAttribute('position').array as Float32Array, line = new Float32Array(BITS * 6); rope.frustumCulled = false; rope.castShadow = false; s.root.add(rope); rope.visible = false;
  s.beasts((d) => { for (const c of dogs) if (c.shown > 0.01 && c.p[0]) d.beast(c, 'terrier', c.y, 0.8); });
  /** Somebody with a bag who has to cross it, and has to cross it again. Metres along the walk, and ahead. */
  const who = s.person({ style: 'plain' }, { wear: WEAR.bag | WEAR.coat, top: 0x4f6272, low: 0x3b3a40, hair: 0x6b4a32 });
  const A: [number, number][] = [[4.6, -12], [12.8, -1.9], [13.6, -1.35], [16.3, -1.35], [17.5, -0.55], [18.4, 0.3], [25, 10]], AF: [number, number][] = [[4.6, 8.6], [12.8, 4.65], [13.6, 4.3], [16.3, 4.3], [17.5, 2.7], [18.4, 2.1], [25, 1.9]];
  const C: [number, number][] = [[24.4, 10], [29.6, 2.0], [30.4, 1.45], [32.2, 1.45], [33.4, 0.6], [34.3, -0.3], [42, -12]], CF: [number, number][] = [[24.4, 1.9], [29.6, 2.35], [30.4, 2.65], [32.2, 2.65], [33.4, 4.3], [34.3, 4.85], [42, 8.8]];
  const tail = (t: number) => m * (FROM - PACE * t);
  return { length: 42.5, gift: 34, step(t, dt) {
    const head = tail(t), w2 = head + m * LONG;
    dogs.forEach((c, i) => {
      const w = i ? w2 : head, [x, z] = s.at(f(w), w), y = s.ground(x, z), on = Math.abs(w) < FROM + 1.2, dw = 0.1, a = s.way((f(w - m * dw) - f(w)), -m * dw);
      c.shown = on ? 1 : 0; c.put(x, y, z, c.p[0] ? c.yaw : yaw); c.turn(a, 5, dt); c.pace = on ? PACE : 0; c.mood = 'stand';
      // The first one knows about it by now. The second one looks at whoever sits there.
      const P = s.g.player; c.mind = i && Math.abs(w) < 3.6 ? s.way(-f(w), -w) : null; c.up = c.mind === null ? 0 : 0.2; void P; c.live(dt, 0.8);
    });
    once.at(t, 1.2, () => jingle(dogs[0])); for (let i = 0; i < 18; i++) { once.at(t, 1.9 + i * 0.83, () => jingle(dogs[0])); once.at(t, 24.5 + i * 0.83 + 1e-3, () => jingle(dogs[1])); }
    // ---------------------------------------------------------------- leash --
    const a = max(-FROM - 1.5, min(FROM + 1.5, head)), b = max(-FROM - 1.5, min(FROM + 1.5, w2)); rope.visible = Math.abs(a - b) > 0.2;
    if (rope.visible) {
      for (let i = 0; i < BITS; i++) {
        const k = i / (BITS - 1), w = a + (b - a) * k, d0 = Math.abs(w - head), d1 = Math.abs(w - w2), up = 0.235 * (Math.exp(-((d0 / 0.75) ** 1.6)) + Math.exp(-((d1 / 0.9) ** 1.6))), q = (w - head) * m, [x, z] = s.at(f(w) + 0.07 * sin(q * 1.7) * min(1, d0) * min(1, d1), w), y = s.ground(x, z) + 0.02 + s.g.world.snow(x, z) + up;
        const [ux, uz] = [Math.sin(s.yaw) * 0.013, Math.cos(s.yaw) * 0.013]; line.set([x + ux, y, z + uz, x - ux, y + 0.006, z - uz], i * 6);
      }
      for (let i = 0; i + 1 < BITS; i++) for (const [k, j] of [[0, 0], [1, 1], [2, 3], [3, 2]]) for (let c = 0; c < 3; c++) pos[i * 12 + k * 3 + c] = line[(i * 2 + j) * 3 + c];
      rope.geometry.getAttribute('position').needsUpdate = true;
    }
    // --------------------------------------------------------------- walker --
    const back = t > 24.7, on = back ? t < 42 : t > 4.6 && t < 24.4; who.hidden = !on;
    if (on) {
      const w = m * track(back ? C : A, t), d = track(back ? CF : AF, t), hop = back ? t > 30.3 && t < 33.9 : t > 13.5 && t < 18;
      s.walk(who, d, w, dt, hop ? s.way(back ? 1 : -1, m * (back ? -0.5 : 0.5)) : null, 6);
      // Stands there, looks where it comes from, looks where it goes, and gets over it.
      const v = back ? ease(t, 30.4, 30.6) - ease(t, 31.9, 32.1) : ease(t, 13.7, 13.9) - ease(t, 16, 16.2), left = back ? t < 31.3 : t < 14.9, q = s.at(f(0), (left ? -6 : 6) * (back ? 1 : -1) * m); who.look = v > 0.5 ? { x: q[0], y: who.y + 0.1, z: q[1] } : null;
    }
    once.at(t, 16.25, () => { who.motion = clip('leap'); }); once.at(t, 32.15, () => { who.motion = clip('leap'); });
  } };
  function jingle(c: Critter) { if (c.shown < 0.5) return; const L = s.near(c.x, c.z, 24); for (const [q, a] of [[4200, 0], [5100, 0.05]]) audio.tone(q + 200 * s.rnd(), 0.012 * L, 0.06, 'triangle', a, 0.003); s.hush(); }
}
