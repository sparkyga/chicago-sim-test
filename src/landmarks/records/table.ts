import * as THREE from 'three';
import { DOING, Sketch } from '../../anim/modes';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { talk } from '../../core/murmur';
import { M, sign, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Act, Game } from '../../game/game';
import type { Local } from '../../game/locals';
import { WEAR } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { chair } from '../shows/furniture';
import { ease, E } from '../shows/kit';
import { cold, month } from '../street/cold';
import type { Book } from './book';
import { record } from './disc';
import type { Glint } from './glint';
import { SPOTS } from './spots';
import { free, takeRecord } from './take';
import { flat, plays } from './things';

/** Number 2: it lies under the short leg of the only table on this stretch of Division. Somebody has to hold the table level while Nils folds something else, and there is a meatball on it. */
const S = SPOTS.table, { sin, cos, min, max, hypot, abs, PI, exp } = Math, TOP = 0.74, HALF = 0.34, LEG = 0.27, VOICE = { hz: 104, quick: 0.82, rough: 0.25 };
/** Seconds the meatball has to stay up there, and where the edge is for it. */
export const HOLD = 6, EDGE = HALF - 0.02;
/** One step of table and meatball. `u` is where it is, to the right as the one who holds the table sees it, `v` how fast, `a` how far that side hangs down. `push` is -1 to 1. */
export interface Roll { u: number; v: number; a: number }
export function roll(o: Roll, push: number, t: number, dt: number, kept = 0, calm = 1) {
  // One leg is short, so it leans that way; then Nils has put too much under it, and it leans the other way; then he is nearly there. Whoever only stands there loses the meatball.
  const own = calm * (kept < 2.4 ? -0.075 : kept < 4.4 ? 0.075 : -0.052) + 0.012 * sin(t * 1.15 + 0.6) + 0.010 * sin(t * 2.35 + 2);
  o.a += (own + push * 0.11 - o.a) * (1 - exp(-5.5 * dt)); o.v += 3 * o.a * dt; o.v *= exp(-1.1 * dt); o.u += o.v * dt;
}

export function table(g: Game, book: Book, glint: Glint) {
  const P = g.player, W = g.world, y0 = () => W.surface(S.x, S.z).y, K = new Sketch(), O = new Sketch(); let on: { top: THREE.Group; rec: THREE.Mesh; ball: THREE.Mesh; ticket: THREE.Object3D; y: number } | null = null;
  let busy = false, bend = 0, clock = 0, spin = 0; const done = () => book.has(2);
  g.world.clearing([[S.x - 1.7, S.z - 1.1], [S.x + 1.9, S.z - 1.1], [S.x + 1.9, S.z + 1.3], [S.x - 1.7, S.z + 1.3]], { trees: false, furniture: true, cars: false });
  g.world.clearing([[S.x - 1.2, S.z - 3.8], [S.x + 1.2, S.z - 3.8], [S.x + 1.2, S.z + 0.8], [S.x - 1.2, S.z + 0.8]], { trees: true, furniture: true, cars: false });
  glint.add(2, () => (on && !done() ? [S.x + LEG + 0.07, on.y + 0.05, S.z - LEG - 0.07] : null));
  const season = () => { const m = month(g); return m === 12 || m < 3 ? 'spring' : m < 6 ? 'summer' : m < 9 ? 'fall' : 'winter'; };
  const nils: Local = {
    id: 'nils', name: 'Nils', job: 'regular', x: S.x - 0.80, z: S.z + 0.02, yaw: -PI / 2, mode: 'sit', seat: 0.45,
    folk: { skin: 0xe0ab86, hair: 0xe4e0d6, top: 0x4b5d6e, low: 0x55504a, accent: 0x6f5a45, wear: WEAR.vest },
    lines: [
      () => (done() ? 'A parking ticket. Finally one that is good for something.' : 'Eleven years this table has been straight. Do not ask me why. Do not look under it.'),
      () => (done() ? 'It leans a little toward Milwaukee. So do I.' : 'Everything on this street leans. Not this table.'),
      'The meatball is from Tuesday. We have an understanding.',
      'I come for the coffee. I stay because of the table.',
      () => `They take the tables in when it gets cold. All but this one. ${cold(g) ? 'It is cold.' : 'You will see.'}`,
    ],
    pose: (t) => {
      K.rest(); DOING.sit(K, t, 0.021, 0); const p = K.p, c = t % 15, up = ease(c, 9, 10) * (1 - ease(c, 12, 13)), b = bend; p.seat = true; p.hip[1] = 0.545; p.hip[0] = 0;
      p.lean = 0.04 + 0.05 * up + 0.95 * b; p.look = 0.15 - 0.25 * up + 0.3 * b; p.twist = 0.30 * b; p.chest[2] = -0.2 * b; K.foot(0, 0.42, 0.085, 0.14).foot(1, 0.36 - 0.1 * b, 0.085, -0.13);
      // The cup in his right hand; the other one rests on the table, or has gone under it.
      K.hand(0, 0.50 - 0.22 * up, 0.86 + 0.42 * up, 0.17 - 0.08 * up).bar(0, 0.1, 1, 0.1).tips(0, 0.6, 0, -0.8); p.grip[0] = 0.7; K.hand(1, 0.46 + 0.40 * b, 0.80 - 0.64 * b, -0.15 - 0.13 * b); if (b < 0.4) { K.palm(1, 0, -1, 0); p.grip[1] = 0.2; } else p.grip[1] = 0.6 + 0.3 * sin(t * 6);
      return p;
    },
  };
  Object.defineProperty(nils, 'y', { get: y0 }); plays(g, nils, () => busy); g.locals.add(nils); const summer = { ...nils.folk };

  g.sites.add({ id: 'records-table', x: S.x, z: S.z, r: 100, build() {
    const y = y0(), B = new Builder(S.x, y, S.z), D = B.draw, T = new Shape(), Z = -0.16; Object.assign(nils.folk, summer, cold(g) ? { top: 0x36414c, accent: 0x7a3a34, wear: WEAR.coat | WEAR.beanie } : {});
    chair(D, -0.80, 0, 0.02, 0, 0x9c6b3e, 0x3c4247); chair(D, 0.82, 0, 0.05, PI, 0x9c6b3e, 0x3c4247);
    for (const s of [1, -1]) D.beam([0.98 + s * 0.02, 0, 0.62], [0.98 + s * 0.13, 0.02, 0.62], 0.02, 0x4a3a2c); D.box(0.98, 0.42, 0.66, 0.46, 0.7, 0.03, 0x4a3a2c); // the board
    // Table: a square top on four legs, one of them three millimeters short, which is a record.
    T.box(0, TOP - 0.015, 0, HALF * 2, 0.03, HALF * 2, 0xe9e3d3, M.GLOSS); T.box(0, TOP - 0.035, 0, HALF * 2 - 0.05, 0.02, HALF * 2 - 0.05, 0x4a4f52); for (const a of [1, -1]) for (const b of [1, -1]) { T.beam([a * (LEG - 0.02), TOP - 0.04, b * (LEG - 0.02)], [a * LEG, a > 0 && b < 0 ? 0.006 : 0, b * LEG], 0.028, 0x4a4f52); T.cyl(a * LEG, b * LEG, a > 0 && b < 0 ? 0.006 : 0, 0.018, 0.024, 0.02, 10, 0x23272a); }
    T.cyl(0.02, 0.10, TOP, TOP + 0.012, 0.085, 0.118, 22, 0xf6f3ea, M.GLOSS); T.cyl(0.02, 0.10, TOP + 0.012, TOP + 0.015, 0.108, 0.108, 22, 0xd8b98a); for (const [a, b] of [[0.05, 0.12], [-0.01, 0.15]] as const) T.ball(a, TOP + 0.034, b, 0.023, 0.021, 0.023, 9, 0x6e3c22, M.GLOSS); for (const [a, b] of [[-0.04, 0.08], [-0.02, 0.05], [0.0, 0.10]] as const) T.ball(a, TOP + 0.026, b, 0.025, 0.018, 0.022, 7, 0xead79a); T.ball(0.08, TOP + 0.02, 0.07, 0.024, 0.01, 0.02, 7, 0xa31f2a, M.GLOSS);
    T.cyl(-0.22, 0.20, TOP, TOP + 0.008, 0.05, 0.066, 16, 0xf6f3ea, M.GLOSS); T.box(0.17, TOP + 0.003, 0.10, 0.012, 0.004, 0.17, 0xc4c9cc, M.METAL); T.cyl(0.24, -0.02, TOP, TOP + 0.08, 0.022, 0.018, 10, 0xdfe6e6, M.GLOSS); T.cyl(0.24, -0.02, TOP + 0.08, TOP + 0.095, 0.018, 0.012, 10, 0x9aa3a6, M.METAL);
    const top = new THREE.Group(); top.add(solid(T)); const N = new Shape(); N.ball(0, 0, 0, 0.027, 0.0255, 0.0265, 12, 0x74401f, M.GLOSS); for (let i = 0; i < 16; i++) { const a = i * 2.4, h = 1 - (2 * (i + 0.5)) / 16, r = Math.sqrt(1 - h * h); N.ball(cos(a) * r * 0.0205, h * 0.0195, sin(a) * r * 0.0205, 0.0078, 0.0078, 0.0078, 6, i % 3 ? 0x6a3a1c : 0x824a26); }
    const ball = solid(N); ball.position.set(0, TOP + 0.0255, Z); top.add(ball);
    const F = new Shape(); for (let i = 0; i < 4; i++) F.box(LEG, 0.0012 + i * 0.0018, -LEG, 0.085 - i * 0.004, 0.0016, 0.055 - i * 0.003, i % 2 ? 0xf0ece0 : 0xe8762c); F.box(LEG + 0.002, 0.0084, -LEG, 0.06, 0.0006, 0.03, 0xe8762c); const ticket = solid(F); ticket.visible = done();
    const { mesh: rec } = record(2, { at: flat(LEG + 0.055, 0.004, -LEG - 0.055, 0.5) }, { uDust: { value: 0.7 } }); rec.visible = !done();
    const board = sign('TODAY: THE SAME', 0.40, 0.2, '#f3ead2', '#23302c'); board.rotation.y = PI / 2; board.position.set(0.98, 0.56, 0.642); board.rotation.y = PI / 2 + PI;
    B.block([[-HALF, -HALF], [HALF, -HALF], [HALF, HALF], [-HALF, HALF]], 0, TOP + 0.05); B.post(0.82, 0.05, 0.24, 0, 0.9); B.post(-0.82, 0.02, 0.27, 0, 1.4); B.solids.posts.at(-1)!.soft = false;
    const s = (on = { top, rec, ball, ticket, y });
    return B.built({ extra: [top, rec, ticket, board], update: (dt, d) => { clock += dt; bend += ((busy ? 1 : 0) - bend) * min(1, dt * 3.5); if (d < 3.2 && free(g)) offer(); }, dispose: () => { if (on === s) on = null; } });
  } });
  const offer = () => { const q = hypot(P.x - S.x - LEG, P.z - S.z + LEG); if (!done() && on && q < 1.45) g.prompts.offer({ label: 'Take the record', dist: q * 0.7, act: hold }); };
  const say = (l: string) => talk(g, 'Nils', l, VOICE, [nils.x, nils.z]);

  /** Both hands on the table: left and right until he has found something. */
  const hold = () => {
    const at = { x: S.x, z: S.z - 0.64 }, was = { x: P.x, z: P.z, yaw: P.yaw }, o: Roll = { u: 0.02, v: 0, a: 0 }, eye = new THREE.Vector3(), to = new THREE.Vector3(); let t = 0, kept = 0, over = false, phase: 'talk' | 'hold' | 'fall' | 'fold' = 'talk', q = 0, falls = 0, push = 0;
    P.vx = P.vy = P.vz = 0; P.autoRun = false; say('Careful. Eleven years it has been straight. Hold the table.');
    const stop = () => { if (over) return; over = true; busy = false; if (on) { on.top.rotation.z = 0; on.ball.position.set(0, TOP + 0.0255, -0.16); on.rec.visible = !done(); } g.rig.cut(); };
    const act: Act = {
      title: 'Hold the table', music: 'game', keys: [],
      update: (dt) => {
        const s = on; if (!s) { stop(); g.act = null; return; } t += dt; q += dt; const I = g.input, k = ease(t, 0, 0.5);
        P.x = was.x + (at.x - was.x) * k; P.z = was.z + (at.z - was.z) * k; P.y = W.floor(P.x, P.z, P.y + 0.6).y; P.vx = P.vy = P.vz = 0; P.grounded = true; P.yaw = PI; P.pitch = -0.6; P.eyeY = P.y + 1.66;
        act.keys = [key('KeyA', 'A', 'Left down'), key('KeyD', 'D', 'Right down'), E('Let go')];
        const want = max(-1, min(1, (I.held('KeyD') || I.held('ArrowRight') ? 1 : 0) - (I.held('KeyA') || I.held('ArrowLeft') ? 1 : 0) + (abs(I.move()[0]) > 0.2 ? I.move()[0] : 0))); push += (want - push) * min(1, dt * 10);
        if (I.hit('KeyE') && t > 0.3) { I.eat('KeyE'); stop(); if (g.act === act) g.act = null; return; }
        if (phase === 'talk') { act.note = 'Keep the meatball on the table'; if (q > 2.2) { phase = 'hold'; q = 0; busy = true; s.rec.visible = true; audio.tone(200, 0.07, 0.06, 'triangle', 0, 0.002, 150); } } else if (phase === 'hold') {
          kept += dt; act.note = `${Math.ceil(max(0, HOLD - kept))} s`;
          const n = max(1, Math.ceil(dt / 0.012)); for (let i = 0; i < n; i++) roll(o, push, t + (i * dt) / n, dt / n, kept, max(0.4, 1 - 0.25 * falls));
          if (abs(o.v) > 0.05 && Math.random() < dt * 14) audio.hiss(500 + 300 * abs(o.v), 0.9, 0.05 * min(1, abs(o.v) * 2), 0.06);
          if (abs(o.u) > EDGE) { phase = 'fall'; q = 0; falls++; kept = max(0, kept - 2); audio.tone(300, 0.06, 0.2, 'sine', 0.1, 0.01, 130); } else if (kept >= HOLD) { phase = 'fold'; q = 0; }
        } else if (phase === 'fall') {
          // It bounces once, and he puts it back. It has been through worse.
          o.a *= exp(-4 * dt); if (q - dt < 0.42 && q >= 0.42) { audio.hiss(300, 0.8, 0.25, 0.06, 0, 0.002, 'lowpass'); audio.tone(110, 0.14, 0.08, 'sine', 0, 0.002, 70); say(['That happens to it. Again.', 'Five second rule. Again.', 'It is getting used to you.'][min(2, falls - 1)]); } if (q > 1.6) { phase = 'hold'; q = 0; o.u = 0; o.v = 0; o.a = 0; }
        } else { o.v *= exp(-5 * dt); o.a *= exp(-5 * dt); o.u += (0 - o.u) * min(1, dt * 1.5); act.note = ''; if (q - dt < 0.5 && q >= 0.5) { s.ticket.visible = true; busy = false; audio.tone(240, 0.12, 0.05, 'sine', 0, 0.001, 150); audio.hiss(700, 1, 0.12, 0.04); say(`A parking ticket. That will do until ${season()}.`); } if (q > 2.7) { stop(); g.act = null; const r = s.rec; takeRecord(g, book, { n: 2, lies: flat(S.x + LEG + 0.055, s.y + 0.02, S.z - LEG - 0.055, 0.5), from: { x: S.x + LEG + 0.2, z: S.z - 1.0 }, dust: 0.95, color: 0x8b7f70, grab: () => { r.visible = false; } }); return; } }
        s.top.rotation.z = o.a; const drop = phase === 'fall' ? min(q, 0.42) : 0, side = Math.sign(o.u || 1); spin += o.v * dt / 0.026; s.ball.position.set(-(o.u + (phase === 'fall' ? side * 0.35 * min(q, 0.42) : 0)), phase === 'fall' ? (q < 0.42 ? TOP + 0.0255 - 4.5 * drop * drop : max(0.03, 0.03 + 0.14 * sin(min(1, (q - 0.42) / 0.3) * PI))) : TOP + 0.0255, -0.16); s.ball.rotation.z = spin; s.ball.visible = phase !== 'fall' || q < 1.1;
      },
      pose: (dt) => { const R = g.avatar.root; R.visible = true; R.position.set(P.x, P.y, P.z); R.rotation.set(0, P.yaw + PI / 2, 0); const k = ease(t, 0.2, 0.9), h = O.rest().p; DOING.stand(O, t, 0.3, 0); h.lean = 0.04 + 0.42 * k; h.look = 0.35 * k; h.hip[0] = -0.10 * k; O.hand(0, 0.05 + 0.27 * k, 0.87 - (0.10 + 0.27 * sin(o.a)) * k, 0.265 + 0.03 * k).hand(1, 0.05 + 0.27 * k, 0.87 - (0.10 - 0.27 * sin(o.a)) * k, -0.265 - 0.03 * k); if (k > 0.4) { O.palm(0, 0, -0.5, -1).palm(1, 0, -0.5, 1).tips(0, 1, 0, 0.1).tips(1, 1, 0, -0.1); h.grip[0] = h.grip[1] = 0.45; } g.avatar.update(dt, 'ride', 0, { pose: h }); },
      view: (dt, cam) => {
        const up = cam.aspect < 0.8 ? 1 : 0, k = ease(t, 0.5, 1.7); eye.set(S.x + 0.05, (on?.y ?? P.y) + 1.24 + 0.22 * up, S.z - 0.62 - 0.1 * up); to.set(S.x, (on?.y ?? P.y) + TOP - 0.06, S.z - 0.04); if (k < 0.02 && !g.first) return false;
        if (k < 1) { A.set(S.x + 1.5, (on?.y ?? P.y) + 1.7, S.z - 2.1); eye.lerp(A, (1 - k) * 0.9); } cam.position.copy(eye); cam.lookAt(to); if (k < 0.75) { g.avatar.root.visible = eye.distanceTo(g.avatar.root.position) > 1.6; return true; } return g.under(dt, cam.position);
      },
      cancel: stop,
    };
    g.act = act;
  };
  const A = new THREE.Vector3();
}
