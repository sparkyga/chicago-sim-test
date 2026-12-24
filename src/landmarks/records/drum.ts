import * as THREE from 'three';
import { DOING, Sketch } from '../../anim/modes';
import { audio } from '../../core/audio';
import { talk } from '../../core/murmur';
import { M, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Act, Game } from '../../game/game';
import type { Local } from '../../game/locals';
import { WEAR } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { ease, E } from '../shows/kit';
import { cold } from '../street/cold';
import type { Book } from './book';
import { record } from './disc';
import type { Glint } from './glint';
import { SPOTS } from './spots';
import { free, takeRecord } from './take';
import { hubcap, plays, ring } from './things';

/** Number 7: Dez, three buckets, and a record on a stick that says tsk. He would trade it for something with more ring. */
const D = SPOTS.drum, { sin, cos, min, max, hypot, floor, PI } = Math, VOICE = { hz: 118, quick: 1.12 };
type V3 = [number, number, number];
/** Where the sticks land, as he sees it: ahead, up, to the right. */
const PLACE: Record<string, V3> = { l: [0.5, 0.375, 0.02], m: [0.49, 0.345, 0.37], h: [0.47, 0.325, -0.34], c: [0.37, 0.915, -0.5] };
const POLE: V3 = [0.42, 0.9, -0.62], S16 = 0.152;
/** Sixteen steps for the right hand and for the left one. Before the trade, after it, and the solo. */
export const BEATS = {
  before: [['l..l..l...l.m.m.', '..c...c.h.c...c.']],
  after: [['l.ll..l.m.l.l.m.', 'c..c..c.h.c..ch.'], ['l.ll..l.m.ll.mmm', 'c..c..c.h.c.h.c.']],
  solo: [['l...l...l.l.l.l.', 'c.......c...c...'], ['l.m.l.m.llmmllmm', '..c...c..h.h.h.h'], ['mmmmllllmmmmllll', 'hhhh....hhhhc.c.'], ['l..m..l..m..l.m.', 'c..c..c..c..c.c.'], ['llllmmmmllll....', 'hhhhhhhhhhhhc...']],
} as const;
export const SOLO = BEATS.solo.length * 16 * S16;
/** The act: he takes it, tries it once, looks at it, plays, and says what it is. */
export const T = { say: 0.5, swap: 1.7, try: 2.7, solo: 4.6, end: 4.6 + SOLO, word: 4.6 + SOLO + 1.3, over: 4.6 + SOLO + 5.4 };
type Song = readonly (readonly [string, string])[];
const pail = (hz: number, v: number, at: number) => { audio.tone(hz * 1.12, 0.30 * v, 0.10, 'sine', at, 0.001, hz * 0.86); audio.tone(hz * 2.37, 0.09 * v, 0.05, 'triangle', at, 0.001, hz * 2.1); audio.hiss(2300, 0.8, 0.13 * v, 0.02, at, 0.001); };
const K = new Sketch();

export function drummer(g: Game, book: Book, glint: Glint) {
  const P = g.player, y0 = () => g.world.surface(D.x, D.z).y, B = new Builder(D.x, 0, D.z, D.yaw + PI / 2), here = (x: number, y: number, z: number) => { const [a, b, c] = B.world(x, y, z); return new THREE.Vector3(a, b + y0(), c); };
  let time = 0, sung = 0, show = -1, quiet = 0, wave = 0, bits: { rec: THREE.Mesh; cap: THREE.Mesh; pole: THREE.Group } | null = null, sway = 0, given = false;
  const traded = () => given || book.has(7);
  g.world.clearing([[D.x - 0.7, D.z - 1.6], [D.x + 3.2, D.z - 1.6], [D.x + 3.2, D.z + 1.8], [D.x - 0.7, D.z + 1.8]], { trees: false, furniture: true, cars: false });

  /** What is played, and how far into it he is. */
  const song = (): [Song, number] => (show >= T.solo && show < T.end ? [BEATS.solo, show - T.solo] : traded() ? [BEATS.after, time] : [BEATS.before, time]);
  const still = () => (show >= 0 && (show < T.solo || show >= T.end)) || quiet > 0;
  const hitAt = (s: Song, i: number, hand: 0 | 1) => { const n = s.length * 16, k = ((i % n) + n) % n; return s[floor(k / 16)][hand][k % 16]; };
  const tip: V3[] = [[0, 0, 0], [0, 0, 0]], from: V3 = [0, 0, 0];
  /** Where the tip of a stick is at a moment, and how far it is lifted: from the last thing it hit to the next one, up and quickly down. */
  const stick = (hand: 0 | 1) => {
    const o = tip[hand], rest: V3 = hand ? [0.44, 0.52, -0.2] : [0.46, 0.52, 0.2]; let up = 0.25;
    if (still()) {
      const t = show; let k = 0; o[0] = rest[0]; o[1] = rest[1]; o[2] = rest[2];
      if (hand && t > T.try - 0.5 && t < T.try + 0.7) { const u = (t - T.try + 0.5) / 0.5; k = u < 1 ? u : max(0, 1 - (u - 1) * 1.2); up = 0.25 + 0.5 * sin(min(1, u) * PI); for (let i = 0; i < 3; i++) o[i] += (PLACE.c[i] - o[i]) * k; o[1] += 0.2 * sin(min(1, u) * PI); }
      return up;
    }
    const [s, t] = song(), x = t / S16, i = floor(x); let a = i, b = i + 1; while (a > i - 24 && hitAt(s, a, hand) === '.') a--; while (b < i + 24 && hitAt(s, b, hand) === '.') b++;
    const p = PLACE[hitAt(s, a, hand)] ?? rest, q = PLACE[hitAt(s, b, hand)] ?? rest, u = (x - a) / (b - a), go = u * u * (3 - 2 * u), h = min(0.30, 0.055 + 0.05 * (b - a)), w = u ** 0.8; from[0] = p[0]; from[1] = p[1]; from[2] = p[2];
    up = sin(w * PI) * h * 2.2; for (let j = 0; j < 3; j++) o[j] = from[j] + (q[j] - from[j]) * go; o[1] += h * sin(w * PI); return up;
  };
  const pose = (t: number) => {
    K.rest(); const p = K.p, [, at] = song(), beat = at / S16 / 4, on = still() ? 0 : 1; void t;
    p.seat = true; p.hip[0] = -0.06; p.hip[1] = 0.53; p.hip[2] = 0; p.lean = 0.2 + 0.02 * on * sin(beat * PI * 2); p.look = 0.30 + 0.10 * on * Math.abs(sin(beat * PI)); p.face = -0.2 * on * sin(beat * PI * 0.5) + (show > T.try && show < T.solo ? 0.7 * ease(show, T.try, T.try + 0.5) : 0); p.tilt = 0.08 * on * sin(beat * PI * 0.5);
    p.chest[0] = 0.10 * on * sin(beat * PI); K.foot(0, 0.30, 0.085, 0.235, 0.0 + 0.16 * on * max(0, sin(beat * PI * 2)), 0.35).foot(1, 0.28, 0.085, -0.23, 0, 0.35); p.knee[0] = p.knee[1] = 0.25;
    for (const i of [0, 1] as const) {
      const lift = stick(i), o = tip[i], s = i ? 1 : -1, dx = 0.80, dy = -0.40 + lift, dz = s * 0.20 + (i && o[1] > 0.7 ? -0.35 : 0), l = hypot(dx, dy, dz), n = 0.35;
      K.hand(i, o[0] - (dx / l) * n, o[1] - (dy / l) * n, o[2] - (dz / l) * n).bar(i, dx / l, dy / l, dz / l).tips(i, 0.3, -0.5, s * 0.9).bend(i, -0.3, -1, -s * 0.7);
    }
    if (wave > 0.05 && show < 0) p.face += 0.4 * wave;
    return p;
  };
  const dez: Local = {
    id: 'dez', name: 'Dez', job: 'drummer', x: D.x, z: D.z, yaw: D.yaw, mode: 'sit', seat: 0.42, pose, scale: 1.02,
    folk: { skin: 0x6b4128, hair: 0x221a17, top: 0x4f6b54, low: 0x3a3f4a, accent: 0xc98a3a, wear: WEAR.cap | WEAR.vest },
    lines: [
      () => (traded() ? 'F sharp. The whole corner is in tune now.' : 'That one is a record. It says tsk. I would trade it for something with more ring.'),
      () => (traded() ? 'People slow down for it. Cars especially.' : 'It has to be round, it has to be metal, and it should have been somewhere.'),
      'The buckets had plaster in them, then pickles. The pickle one has the better tone.',
      () => (traded() ? 'If you find the other three, I can do chords.' : 'I tried a pan lid. Too polite.'),
      'The train comes in under us every six minutes. I leave a rest for it.',
    ],
  };
  Object.defineProperty(dez, 'y', { get: y0 }); const summer = { ...dez.folk }; plays(g, dez, () => show >= 0); g.locals.add(dez);
  glint.add(7, () => { if (!bits || traded()) return null; const v = here(...POLE); return [v.x, v.y + 0.04, v.z]; });

  g.sites.add({ id: 'records-drum', x: D.x, z: D.z, r: 120, build() {
    const y = y0(), Q = new Builder(D.x, y, D.z, D.yaw + PI / 2), S = Q.draw; Object.assign(dez.folk, summer, cold(g) ? { top: 0x3d5243, accent: 0xc98a3a, wear: WEAR.coat | WEAR.beanie } : {}); given = false;
    // A milk crate, three pails upside down, a hat for coins, and the pole in a tin of cement.
    for (const [a, b] of [[-0.22, 0], [0.10, 0]] as const) S.box(a, 0.19, b, 0.03, 0.38, 0.34, 0x2f5f86); for (const s of [1, -1]) for (const h of [0.05, 0.16, 0.27, 0.37]) S.box(-0.06, h, s * 0.16, 0.32, 0.03, 0.025, 0x2f5f86); S.box(-0.06, 0.4, 0, 0.35, 0.025, 0.35, 0x3a709b); S.box(-0.06, 0.425, 0, 0.3, 0.03, 0.3, 0x7a4a3a, M.FABRIC);
    for (const [k, r, c] of [['l', 0.155, 0xf1eee6], ['m', 0.14, 0xe0772e], ['h', 0.125, 0x4f8a5a]] as const) { const [x, h, z] = PLACE[k]; S.cyl(x, z, 0.004, h - 0.012, r, r * 0.86, 20, c, 0, true); S.tube([[x + r, 0.03, z], [x, 0.03, z + r], [x - r, 0.03, z], [x, 0.03, z - r], [x + r, 0.03, z]], [0.009, 0.009, 0.009, 0.009, 0.009], 4, c); S.disc(x, h - 0.011, z, 0.001, 3, c); }
    S.cyl(POLE[0], POLE[2], 0, 0.14, 0.085, 0.085, 14, 0x9aa1a5, M.METAL); S.cyl(POLE[0], POLE[2], 0.13, 0.135, 0.078, 0.078, 14, 0x8d8a83); S.beam([POLE[0], 0.1, POLE[2]], [POLE[0], POLE[1] - 0.004, POLE[2]], 0.022, 0xb58a55);
    S.cyl(0.98, 0.44, 0, 0.09, 0.12, 0.10, 14, 0x3b332d, M.FABRIC, false); S.cyl(0.98, 0.44, 0, 0.008, 0.17, 0.17, 16, 0x3b332d, M.FABRIC); for (let i = 0; i < 7; i++) S.cyl(0.98 + 0.05 * cos(i * 2.2), 0.44 + 0.05 * sin(i * 2.9), 0.01 + i * 0.002, 0.016 + i * 0.002, 0.013, 0.013, 7, i % 3 ? 0xc9ccd0 : 0xb9803c, M.GLOSS);
    Q.post(0.5, 0.05, 0.42, -0.2, 0.7); Q.post(-0.05, 0, 0.3, -0.2, 1.6); Q.post(POLE[0], POLE[2], 0.12, -0.2, 1);
    const pole = new THREE.Group(); pole.position.set(...POLE); const top = new Shape(); top.cyl(0, 0, -0.02, 0.05, 0.0033, 0.0033, 6, 0xd5d8da, M.METAL); top.ball(0, 0.05, 0, 0.009, 0.006, 0.009, 6, 0x9d3226);
    const { mesh: rec } = record(7, { at: new THREE.Matrix4().makeTranslation(0, 0.012, 0) }, { uDust: { value: 0.25 } }), C = new Shape(); hubcap(C); const cap = solid(C); cap.position.y = 0.004; pole.add(solid(top), rec, cap); rec.visible = !traded(); cap.visible = traded();
    const b = (bits = { rec, cap, pole });
    const sticks = [0, 1].map(() => { const w = new Shape(); w.tube([[-0.07, -0.076, -0.018], [0.27, -0.076, -0.018], [0.335, -0.076, -0.018], [0.352, -0.076, -0.018]], [0.0075, 0.0065, 0.0045, 0.007], 6, 0xdcb67e); const m = solid(w); m.userData.stick = true; return m; });
    return Q.built({ extra: [pole], update: (dt, d) => { step(dt, d); const q = g.locals.figure(dez); if (q && q.holds?.[0] !== sticks[0]) q.holds = [sticks[0], sticks[1]]; }, dispose: () => { for (const m of sticks) { m.removeFromParent(); m.geometry.dispose(); } const q = g.locals.figure(dez); if (q) q.holds = undefined; if (bits === b) bits = null; } });
  } });

  const step = (dt: number, d: number) => {
    if (!(dt > 0) || !bits) return;
    const talks = d < 2.6 && g.act === null && !!g.locals.figure(dez)?.look; void talks;
    quiet = max(0, quiet - dt); wave += ((d < 4 ? 1 : 0) - wave) * min(1, dt * 3); time += dt;
    const v = audio.near(D.x, D.z, 46) * (g.inside ? 0.25 : 1) * (show >= 0 ? 1.15 : 0.8);
    // A little ahead of time, so that a slow frame does not make him stumble. Each step is played once.
    if (!still()) { const [s, t] = song(), next = floor((t + 0.07) / S16) + (show >= 0 ? 1e6 : 0); if (next !== sung) { sung = next; const i = next % 1e6, at = max(0, i * S16 - t); if (d < 46) for (const h of [0, 1] as const) { const c = hitAt(s, i, h), k = v * (i % 4 ? 0.72 : 1); if (c === 'l') pail(104, k, at); else if (c === 'm') pail(158, k * 0.85, at); else if (c === 'h') pail(231, k * 0.75, at); else if (c === 'c') { if (traded()) ring(k * 0.55, show >= 0 ? 0.6 : 0.4, at); else { audio.hiss(6400, 1.6, 0.10 * k, 0.035, at, 0.001); audio.hiss(3100, 2, 0.05 * k, 0.012, at, 0.001); } } if (c === 'c') sway = 1; } } }
    sway *= Math.exp(-(traded() ? 1.6 : 6) * dt); bits.pole.rotation.set(0.16 * sway * sin(time * 17), 0, 0.12 * sway * cos(time * 15));
    if (free(g) && d < 3 && book.get('hubcap') && !book.has(7) && !given && hypot(P.x - D.x, P.z - D.z) < 2.6) g.prompts.offer({ label: 'Give Dez the hubcap', dist: 0.2, act: trade });
  };

  /** From the hat to the end of the solo. Then he hands over the record. */
  const trade = () => {
    const at = here(2.05, 0, 0.55), was = { x: P.x, z: P.z, yaw: P.yaw }, yaw = Math.atan2(at.x - D.x, at.z - D.z), eye = new THREE.Vector3(), to = new THREE.Vector3(), S = new Sketch(); let over = false, tried = false, said = 0;
    show = 0; P.vx = P.vy = P.vz = 0; P.autoRun = false; g.rig.cut();
    const swap = () => { given = true; if (bits) { bits.rec.visible = false; bits.cap.visible = true; } };
    const end = (full: boolean) => { if (over) return; over = true; const early = show < T.swap; show = -1; quiet = full ? 0 : 0.6; time = 0; g.rig.cut(); if (early) { given = false; return; } swap(); if (!full) book.take(7); };
    const act: Act = {
      title: 'Bucket solo', music: 'none', keys: [E('Leave')],
      update: (dt) => {
        show += dt; const t = show, s = ease(t, 0, 0.6);
        P.x = was.x + (at.x - was.x) * s; P.z = was.z + (at.z - was.z) * s; P.y = g.world.floor(P.x, P.z, P.y + 0.6).y; P.vx = P.vy = P.vz = 0; P.grounded = true; P.eyeY = P.y + 1.66; P.yaw = yaw; P.pitch = -0.3;
        if (!said && t > T.say) { said = 1; talk(g, 'Dez', 'Give it here.', VOICE, [D.x, D.z]); }
        if (!given && t > T.swap) { swap(); audio.hiss(1800, 1, 0.07, 0.06); ring(0.18, 0.2); }
        if (!tried && t > T.try) { tried = true; ring(1.5, 1.9); sway = 1.4; }
        if (said === 1 && t > T.word) { said = 2; talk(g, 'Dez', 'That is an F sharp. Have you got any more potholes?', VOICE, [D.x, D.z]); }
        if (g.input.hit('KeyE')) { g.input.eat('KeyE'); end(false); if (g.act === act) g.act = null; return; }
        if (t > T.over) { end(true); const v = here(0.98, 0.98, 0.02); g.act = null; takeRecord(g, book, { n: 7, lies: new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.5, D.yaw - PI / 2 + PI, 0, 'YXZ')).setPosition(v), from: { x: here(1.5, 0, 0.02).x, z: here(1.5, 0, 0.02).z }, dust: 0.3, color: 0xcfc4b0 }); }
      },
      pose: (dt) => {
        const R = g.avatar.root, t = show, in_ = t > T.solo && t < T.end ? 1 : 0; R.visible = true; R.position.set(P.x, P.y, P.z); R.rotation.set(0, yaw + PI / 2, 0); S.rest(); DOING.stand(S, t, 0.3, 0); const p = S.p, b = ((t - T.solo) / S16 / 4) * PI, give = ease(t, 0.5, 1.2) * (1 - ease(t, T.swap, T.swap + 0.5));
        p.look = 0.28 + 0.07 * in_ * Math.abs(sin(b)); p.hip[2] = 0.03 * in_ * sin(b / 2); p.hips[2] = -0.06 * in_ * sin(b / 2); p.tilt = 0.06 * in_ * sin(b / 2); p.lean += 0.22 * give; S.hand(0, 0.05 + 0.5 * give, 0.865 + 0.12 * give, 0.265 - 0.12 * give);
        g.avatar.update(dt, 'ride', 0, { pose: p });
      },
      view: (_dt, cam) => {
        const t = show, up = cam.aspect < 0.8 ? 1 : 0, a = ease(t, 1.2, 2.4), b = ease(t, T.solo + 1.5, T.solo + 7), c = ease(t, T.end - 3, T.end + 0.6);
        eye.copy(here(2.9 + up, 1.6, 2.0)).lerp(here(1.55 + 0.7 * up, 1.35, -1.35), a).lerp(here(1.75 + 0.8 * up, 0.95, 0.9), b).lerp(here(2.5 + up, 1.35, -0.75), c); to.copy(here(0.2, 0.75, 0)).lerp(here(0.32, 0.78, -0.3), a).lerp(here(0.3, 0.68, 0), b).lerp(here(0.1, 0.8, 0), c);
        cam.position.copy(eye); cam.lookAt(to); g.avatar.root.visible = eye.distanceTo(g.avatar.root.position) > 1.3 && a < 0.3; return true;
      },
      cancel: () => end(false),
    };
    g.act = act;
  };
}
