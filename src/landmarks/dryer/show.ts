import * as THREE from 'three';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import type { Room } from '../../render/rooms';
import { U } from '../../render/materials';
import { lean, show } from '../shows/cues';
import { ease, seated } from '../shows/kit';
import { BPM, type Film, TURN, TURNS } from './film';
import { builder, CHAIR, CHAIRS, ROOM, SEVEN } from './plan';
import { REACH, SEEN } from './room';
import { mirror } from './mirror';
import { Hum, noise, Score, swish, thump } from './score';

/** What the room has to offer for the show, handed over when it is built. */
export interface Hands { room: Room; walk: Room; on: { value: number }; film: Film; glass: THREE.Object3D; doors: THREE.InstancedMesh; drum: THREE.Object3D; pair: THREE.Object3D; pool: THREE.Mesh; blinds: THREE.Object3D; paper: THREE.Object3D }

const PER = BPM / 60, /** Beats in which the drum slows down, so many that it arrives with a whole turn. */ SLOW = 16 / 3, BEFORE = 10.4, LENGTH = TURNS * TURN;
/** Light that each turn throws into the room: colour and strength. */
const GLOW: readonly (readonly [number, number])[] = [[0x4a62c8, 0.3], [0xa8e0f4, 0.85], [0xa8e0f4, 0.8], [0xffe6ae, 0.85], [0xffe6ae, 0.9], [0xffe6ae, 0.85], [0x7a78d0, 0.36], [0x7a78d0, 0.36], [0x46b4bc, 0.42], [0x9ac8b0, 0.5], [0xffe2a4, 0.65], [0xff9a5a, 0.3], [0xff8f50, 0.42], [0xd8c8e0, 0.6], [0xeef4ff, 1], [0xeef4ff, 1], [0x4a62c8, 0.32]];
const a = new THREE.Color(), c = new THREE.Color();
/** Steps of a lamp that does not want to: from second to second, how bright. */
const steps = (t: number, l: readonly (readonly [number, number])[]) => { let v = l[0][1]; for (const [s, k] of l) if (t >= s) v = k; return v; };
/** The tubes before the film: twice they flicker, then they are out. After it they flutter back on. */
const OUT = [[0, 1], [2.9, 0.1], [2.98, 1], [3.75, 0.08], [3.85, 0.7], [3.93, 0.05], [4.02, 0.85], [4.6, 0.12], [4.9, 0.3], [4.97, 0]] as const, BACK = [[0, 0], [0.42, 0.7], [0.52, 0.05], [0.8, 0.9], [0.86, 0.15], [1.02, 0.25], [1.2, 1]] as const;

/** Number 7. It turns day and night; whoever sits down in front of it is shown something. All of it runs on the beat of a shoe. */
export class Show {
  hands: Hands | null = null;
  /** Beats of the shoe since the city was loaded: 90 a minute, whatever happens. */
  beat = 0;
  /** The beat on which the film begins, while somebody sits there. */
  private from: number | null = null;
  /** Seconds since somebody sat down, and since a film was over; null when not. */
  sat: number | null = null; after: number | null = null;
  /** Is there a pair in the drum to be taken? From the end of the first film until somebody has it, also after the game was closed. */
  get waiting() { return !this.g.quests.has('dryer') && (this.g.store.data.counts['dryer:film'] ?? 0) > 0 && (this.from === null || this.after !== null); }
  /** The cards on the board, as they hang there now. For the suites. */
  board: readonly (readonly string[])[] = [];
  /** How far the door of the dryer stands open. */
  open = 0; private wide = 0;
  private fallen = 0; private lamp = 1; private down = -1; private warmth = 0; private clicks = 1;
  private score = new Score(() => this.loud); private hum = new Hum();
  private B = builder(); readonly at: [number, number, number]; private loud = 0;
  /** Eyes of whoever leans in: right in front of the glass. */
  private readonly near: [number, number, number]; private readonly far: [number, number, number];
  private m = new THREE.Matrix4(); private q = new THREE.Matrix4();

  constructor(private g: Game) { const { B } = this; this.at = B.world(ROOM.x1, SEVEN.y, SEVEN.z); this.near = B.world(ROOM.x1 - 1.22, SEVEN.y, SEVEN.z); this.far = B.world(CHAIR.x - 4.4, 1.86, SEVEN.z - 0.95); }

  get watching() { return this.sat !== null; }
  /** Turns of the drum since the film began: below 0 before it, more than 17 after. Null when nobody watches. This is the film's only clock. */
  get turns() { return this.from === null ? null : (this.beat - this.from) / 8; }
  get playing() { const t = this.turns; return t !== null && t >= 0 && t < TURNS; }
  /** Does the red-striped pair still go around in there? */
  private get full() { return !this.g.quests.has('dryer') && !this.waiting; }
  /** Angle of the drum in turns. Two beats a turn; before the film it slows down to eight, and arrives with the fin on top. */
  private get angle() { const { beat: b, from: f } = this; if (f === null || b <= f - SLOW) return b / 2; const x = Math.min(SLOW, b - f + SLOW), base = (f - SLOW) / 2; return base + 0.5 * x - ((0.375 / SLOW) * x * x) / 2 + Math.max(0, b - f) / 8; }

  sit(i: number) {
    const { g, B } = this, [x, y, z] = B.world(CHAIR.x - 0.02, 0, CHAIRS[i]), P = g.player, yaw = B.yaw(ROOM.x1 - CHAIR.x, SEVEN.z - CHAIRS[i]), d = Math.hypot(ROOM.x1 - CHAIR.x, SEVEN.z - CHAIRS[i]), up = Math.atan2(SEVEN.y - 1.19, d);
    // Whoever gets up again does so in front of the chair.
    { const [fx, , fz] = B.world(CHAIR.x + 0.72, 0, CHAIRS[i]); P.x = fx; P.z = fz; P.y = g.world.floor(fx, fz, y + 0.2).y; }
    this.close(); this.after = null; this.sat = 0;
    this.from = Math.ceil((this.beat + BEFORE) / 2) * 2;
    this.score.rewind(-2);
    const T0 = (this.from - this.beat) / PER, eye = new THREE.Vector3(), k = (t: number) => ease(t, 0.6, 3.2) * (1 - ease(t, T0 + LENGTH + 0.7, T0 + LENGTH + 2.2));
    const act = show(g, {
      x, y, z, yaw, h: 0.45, title: 'Dryer No. 7', leave: 'Leave', length: T0 + LENGTH + 3.6,
      pose: (t) => { const p = seated(0.45, -0.3 * k(t)); p.look = 0.12 - 0.1 * k(t); return p; },
      update: (dt, t) => { this.sat = t; g.ambience.hush = k(t); this.beat += dt * PER; const n = this.turns!; if (n >= TURNS && this.after === null) this.end(); if (n > -0.1) this.score.play(Math.min(n, TURNS + 1)); if (n < 0) this.hands?.film.warm(); },
      view: (_dt, cam, t) => {
        const e = k(t);
        if (!g.first) { // from behind the chairs, all ten of them in the picture
          const side = Math.atan2(Math.sin(P.yaw - yaw), Math.cos(P.yaw - yaw)) * 0.5, [fx, fy, fz] = this.far, to = this.at;
          cam.position.set(fx, fy, fz); cam.rotation.set(Math.atan2(to[1] - 0.22 - fy, Math.hypot(to[0] - fx, to[2] - fz)) + (P.pitch - up) * 0.4, Math.atan2(fx - to[0], fz - to[2]) + side - 0.1, 0); return true;
        }
        eye.set(P.x, P.eyeY, P.z).lerp(new THREE.Vector3(...this.near), e);
        cam.position.copy(eye); cam.rotation.set(P.pitch - up * e, P.yaw + (this.straight - yaw) * e, 0);
        lean(g, cam, this.at, SEEN * 2.06, SEEN * 2.06, ease(t, 1.2, 4.2) * (1 - ease(t, T0 + LENGTH + 0.4, T0 + LENGTH + 1.6)));
        return true;
      },
      done: () => { g.ambience.hush = 0; this.sat = null; this.from = null; this.fallen = Math.floor(this.beat * 2 + 0.24); this.loud = 0; if (this.waiting && this.after === null) this.after = 0; }, // left in the middle of a second time: the pair is still in there
    });
    act.game = 'dryer'; // as with a small game: news waits, and a phone has its screen for the picture
    this.loud = 1; P.pitch = up;
    // One's own outline for the dark glass, taken once the figure has sat down.
    const H = this.hands; if (H) { H.film.outline = null; setTimeout(() => { if (this.sat !== null && this.hands === H) void mirror(g, B.world(ROOM.x1 - 0.1, SEVEN.y - 0.1, SEVEN.z)).then((o) => { H.film.outline = o; }); }, 700); }
  }
  /** Straight at the glass. */
  private get straight() { return this.B.yaw(1, 0); }

  /** The shoe has fallen for the last time. */
  private end() {
    const C = this.g.store.data.counts; C['dryer:film'] = (C['dryer:film'] ?? 0) + 1; this.g.store.touch(); this.after = 0;
  }
  /** Shut the door of number 7 and let it turn again. */
  private close() { this.wide = 0; }
  quiet() { this.hum.set(0); }
  /** Two hands full of warm wool. */
  take() { if (!this.waiting) return; noise('squeeze', 0.8, 0.1); this.g.quests.complete('dryer'); this.after = 20; }

  /** Every frame while the room exists. `dist` is how far away the player is. */
  update(dt: number, dist: number) {
    const H = this.hands, { g } = this, near = audio.near(this.at[0], this.at[2], 56); // it stands 13 m behind the glass, and one hears it from across the street
    if (!H) return;
    const inside = g.inside === H.room, t = this.turns;
    if (this.sat === null) this.beat += dt * PER;
    if (this.after !== null) { this.after += dt; if (this.after > 1.9 && this.wide === 0 && this.after < 19) { this.wide = 1; H.film.off(); noise('peg', 0.5); audio.tone(210, 0.05, 0.7, 'triangle', 0.05, 0.1, 340); this.warmth = 7; } if (!this.waiting && this.after > 24) { this.after = null; this.close(); } }
    else if (this.sat === null && this.waiting !== !!this.wide) { if (this.waiting) this.after = 1.6; else this.close(); } // somebody began a new game, or came with another save
    H.film.near(this.sat !== null && this.sat > 2.5 && g.first);
    // Lamps, by the second.
    const want = this.sat !== null && this.after === null ? steps(this.sat, OUT) : this.after !== null && this.after < 1.6 ? steps(this.after, BACK) : 1;
    this.lamp += (want - this.lamp) * (1 - Math.exp(-(want < this.lamp ? 60 : this.sat === null ? 6 : 45) * dt)); H.on.value = this.lamp;
    if (want !== this.clicks) { if (dt > 0 && inside) { audio.hiss(2600, 2, 0.05 * Math.abs(want - this.clicks), 0.03); audio.tone(120, 0.02, 0.12, 'square', 0, 0.004, 120, [900, 2]); } this.clicks = want; }
    // The picture, and the light of it.
    const film = this.playing ? t! : null, night = U.uNight.value, day = 1 - night; let glow = 0;
    if (film !== null) { const n = Math.floor(film), f = film - n, [h0, l0] = GLOW[n], [h1, l1] = GLOW[Math.min(TURNS - 1, n + 1)], k = ease(f, 0.95, 1); a.setHex(h0).lerp(c.setHex(h1), k); glow = l0 + (l1 - l0) * k; const b = f * 8, hit = (at: number) => (b > at && b < at + 0.4 ? 1 - (b - at) / 0.4 : 0); if (n === 6) glow += hit(2.95) + hit(5.85); if (n === 7) glow += hit(3.4); if (n === 11) glow *= b < 3 ? 0.06 : b < 4.72 ? 0.35 : 1; H.film.show(film); }
    else if (this.wide === 0 && this.open < 0.02 && (this.sat !== null || dist < 42)) { a.setHex(0x9fb4d8); const calm = this.from === null ? 0 : ease(this.beat, this.from - SLOW, this.from - 0.1); glow = (1 - this.lamp) * 0.22; H.film.idle(this.angle, calm, this.full); }
    c.setHex(0xe9f3ff); if (glow > 0) c.lerp(a, 1 - this.lamp); H.room.color = c.getHex();
    H.room.level = 0.035 + 0.88 * this.lamp + 0.2 * glow * (1 - this.lamp); H.room.keep = (0.03 + 0.07 * day) * (0.1 + 0.9 * this.lamp);
    H.walk.level = night * 0.52 * this.lamp; H.walk.x = this.sat !== null ? 1e6 : this.walkX; // only three rooms are lit at a time
    H.pool.visible = glow > 0.01 && this.lamp < 0.5; (H.pool.material as THREE.MeshBasicMaterial).color.copy(a).multiplyScalar(0.55 * glow * (1 - this.lamp));
    // Blinds: half down against the sun, all the way for a film, up at night.
    const low = film !== null || (this.sat !== null && this.sat > 4) ? 0.99 : 0.05 + 0.5 * ease(day, 0.4, 0.9); if (this.down < 0) this.down = low; this.down += Math.max(-dt * 0.5, Math.min(dt * 0.5, low - this.down)); H.blinds.scale.y = 1.96 * this.down; H.paper.position.y = 2.44 - 1.96 * this.down - 0.22; H.paper.visible = this.down > 0.2 && this.down < 0.8;
    // Door, drum, pair.
    if (Math.abs(this.wide - this.open) > 1e-3) { const was = this.open; this.open += Math.max(-dt / 0.9, Math.min(dt / 1.5, this.wide - this.open)); if (this.open < 0.02 && was >= 0.02) audio.play('bump', 0.25 * near); this.swing(H); }
    H.drum.visible = this.open > 0.01; H.pair.visible = H.drum.visible && this.waiting;
    if (this.warmth > 0 && dt > 0) { this.warmth -= dt; if (Math.random() < dt * 5 && dist < 30) { const [x, y, z] = this.at, [ux, , uz] = this.out, s = (Math.random() - 0.5) * 0.3; g.fx.add(x + ux * 0.1 - uz * s, y - 0.02 + Math.random() * 0.2, z + uz * 0.1 + ux * s, ux * (0.3 + Math.random() * 0.3), 0.22 + Math.random() * 0.14, uz * (0.3 + Math.random() * 0.3), 1.8, 0.1, 0xfffaf0, 0.075, 0.2, 0); } }
    this.sound(dt, near, inside);
  }
  private walkX = 0; private out: [number, number, number] = [0, 0, 0];
  /** Things that are only known when the room is built. */
  meet(H: Hands) { this.hands = H; this.walkX = H.walk.x; const [x0, , z0] = this.B.world(0, 0, 0), [x1, , z1] = this.B.world(-1, 0, 0); this.out = [x1 - x0, 0, z1 - z0]; this.down = -1; if (this.waiting && this.sat === null && this.after === null) this.wide = this.open = 1; if (this.open > 0.01) H.film.off(); this.swing(H); }

  /** The door hangs on its left side. Glass and picture go with it. */
  private swing(H: Hands) { const e = ease(this.open, 0, 1), { m, q } = this; m.makeTranslation(ROOM.x1, SEVEN.y, SEVEN.z - REACH); m.multiply(q.makeRotationY(-2.05 * e)); H.doors.setMatrixAt(6, m); H.doors.instanceMatrix.needsUpdate = true; H.glass.matrixAutoUpdate = false; H.glass.matrix.copy(m).multiply(q.makeTranslation(-0.03, 0, REACH)); }

  /** The shoe, the cloth and the motor while no film is on. */
  private sound(dt: number, near: number, inside: boolean) {
    const L = near * (inside ? 1 : 0.55), film = this.turns !== null && this.turns > -0.09, turning = this.wide === 0;
    this.hum.set(turning ? (this.playing ? 0.35 : 1) * near * (inside ? 1 : 0.12) : 0);
    if (dt <= 0 || film || !turning) { this.fallen = Math.floor(this.beat * 2 + 0.24); return; }
    const n = Math.floor(this.beat * 2 + 0.24); // a little ahead of time
    if (n > this.fallen) { this.fallen = n; const at = Math.max(0, (n / 2 - this.beat) / PER); if (n % 2 === 0) thump(0.55 * L, at); else if (inside) swish(L * 0.8, at, 0.36); }
  }
}
