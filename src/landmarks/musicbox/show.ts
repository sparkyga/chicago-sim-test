import * as THREE from 'three';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import type { Act } from '../../game/game';
import type { Room } from '../../render/rooms';
import { lean } from '../shows/cues';
import { ease, sit, type Tune } from '../shows/kit';
import { CUES, type Film, LENGTH } from './film';
import { AISLE, CONSOLE, floorAt, HOUSE, builder, MID, PER_ROW, PITCH, ROW0, ROWS, seatAt, STAGE } from './plan';
import { noise, overture, pit } from './score';

/** Seconds after the player sits down: organ, curtain, film, lights. */
const ORGAN = 2.2, CURTAIN = 20.9, FILM = 25.2;
/** Another film than the goat, from another module: how long it is, what one sees, hears and laughs at. */
export interface Bill {
  readonly note: string; readonly length: number; readonly glow: number; readonly map: THREE.Texture; readonly jokes: readonly (readonly [number, number])[];
  show(t: number): void; blank(): void;
  /** The pit, from second `a` of the film to second `t`. */
  play(t: number, a: number): void;
  rewind(): void;
  /** Whoever sits there is in it: what happens when the lights come on is up to them. `sat` gets the act, `after` every frame the seconds since the end, `view` places the camera then. */
  sat?(act: Act, seat: { x: number; y: number; z: number; yaw: number }): void; after?(dt: number, t: number): void; view?(dt: number, cam: THREE.PerspectiveCamera, t: number): boolean; busy?(): boolean;
  done?(): void;
}
/** Seats that are taken. */
export const TAKEN: [number, number][] = [[6, 9], [6, 10], [9, 15], [12, 3], [12, 4], [16, 12], [18, 20], [10, 21], [21, 8]];

/** Seats that somebody else keeps for a while: a sea lion of src/landmarks/seventeen. */
export const HELD: (readonly [number, number])[] = [];

/** What the hall has to offer for a show, handed over when it is built. */
export interface Stagehands {
  /** Folded seats, all of them, and open ones: a place for the player first, then the seats that are taken. */
  seats: THREE.InstancedMesh; open: THREE.InstancedMesh;
  left: THREE.Object3D; right: THREE.Object3D; beam: THREE.Object3D; screen: THREE.Object3D;
  /** Light in the hall, and around the organ. */
  room: Room; organ: Room;
  film: Film;
  /** What the screen shows. */
  picture: (map: THREE.Texture) => void;
}
const GONE = new THREE.Matrix4().makeScale(0, 0, 0);
/** Blend of two colours. */
const mix = (a: number, b: number, k: number) => [16, 8, 0].reduce((o, s) => o | (Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k) << s), 0);

/** One performance: the lights go down, the organist plays, the curtain opens, the goat tries to get in. */
export class Show {
  /** House lights, the painted sky's idea of darkness, and the projector lamp. */
  readonly house = { value: 1 }; readonly dark = { value: 0 }; readonly lamp = { value: 0 };
  /** Lamps in the organ chambers while it plays. */
  readonly pipes = { value: 0 };
  /** Seconds since the lights went down, or null. */
  t: number | null = null;
  hands: Stagehands | null = null;
  private curtain = 0;
  private cue = 0;
  private clap = 0; private clapT = 0;
  private spotlight = 0;
  private music: Tune; private piano: Tune;
  private B = builder();
  private spot: [number, number, number];

  constructor(private g: Game) {
    this.spot = this.B.world(CONSOLE.x, 0, CONSOLE.z);
    const near = () => 0.35 + 0.65 * audio.near(this.spot[0], this.spot[2], 60);
    this.music = overture(near); this.piano = pit(near);
  }

  /** What is on: null is the goat. */
  bill: Bill | null = null;
  /** The seat the player has. */
  taken: { row: number; k: number } | null = null;
  private get end() { return FILM + (this.bill?.length ?? LENGTH); }
  /** Seconds since the film was over, or -1. */
  get since() { return this.t !== null && this.t > this.end ? this.t - this.end : -1; }

  /** Second of the film, or -1, and whether there is applause. */
  get film() { return this.t !== null && this.t > FILM && this.t < this.end ? this.t - FILM : -1; }
  applaud(seconds = 4.6) { this.clap = Math.max(this.clap, seconds); }
  get claps() { return this.clap > 0; }
  get playing() { return this.t !== null; }
  get organ() { return this.t !== null && this.t > ORGAN - 0.4 && this.t < CURTAIN - 0.6; }

  /** Seat nearest to a local point, if one is free and close enough. */
  seat(x: number, z: number, reach: number): { row: number; k: number; d: number } | null {
    let best: { row: number; k: number; d: number } | null = null;
    const r0 = Math.round((z - ROW0) / PITCH);
    for (let row = Math.max(0, r0 - 1); row <= Math.min(ROWS - 1, r0 + 1); row++) for (let k = 0; k < PER_ROW; k++) { const s = seatAt(row, k), d = Math.hypot(s.x - x, (s.z - z) * 1.3); if (d < reach && (!best || d < best.d) && ![...TAKEN, ...HELD].some(([a, b]) => a === row && b === k)) best = { row, k, d }; }
    return best;
  }

  /** Put the seats in place: folded, or open under somebody. */
  furnish(H: Stagehands) {
    const m = new THREE.Matrix4(), n = ROWS * PER_ROW;
    for (let i = 0; i < n; i++) H.seats.setMatrixAt(i, this.place(i, m));
    this.held = HELD.length; H.open.setMatrixAt(TAKEN.length + 1, GONE);
    [...TAKEN, ...HELD].forEach(([row, k], j) => { const i = row * PER_ROW + k; H.seats.setMatrixAt(i, GONE); H.open.setMatrixAt(j + 1, this.place(i, m)); });
    H.open.setMatrixAt(0, GONE);
    H.seats.computeBoundingSphere(); H.open.frustumCulled = false; H.seats.instanceMatrix.needsUpdate = H.open.instanceMatrix.needsUpdate = true;
  }
  private held = 0;
  private place(i: number, m: THREE.Matrix4) { const s = seatAt(Math.floor(i / PER_ROW), i % PER_ROW); return m.makeTranslation(s.x, floorAt(s.z), s.z); }
  private fold(i: number, open: boolean) {
    const H = this.hands, m = new THREE.Matrix4();
    if (!H) return;
    H.seats.setMatrixAt(i, open ? GONE : this.place(i, m)); H.open.setMatrixAt(0, open ? this.place(i, m) : GONE);
    H.seats.instanceMatrix.needsUpdate = H.open.instanceMatrix.needsUpdate = true;
  }

  start(row: number, k: number, bill: Bill | null = null) {
    if (!this.g.claims.take('musicbox', 'film')) return; // something else is on in the house
    this.bill = bill; this.taken = { row, k }; bill?.rewind(); bill?.blank(); if (this.hands) this.hands.picture(bill?.map ?? this.hands.film.map);
    const { g, B } = this, s = seatAt(row, k), [x, , z] = B.world(s.x, 0, s.z - 0.02), y = HOUSE.y + floorAt(s.z), P = g.player, i = row * PER_ROW + k, d = STAGE.screen - s.z, eye = floorAt(s.z) + 1.19, up = Math.atan2(STAGE.low + STAGE.high / 2 - eye, d), yaw = B.yaw((MID - s.x) / d, 1), screen = B.world(MID, STAGE.low + STAGE.high / 2, STAGE.screen);
    this.fold(i, true);
    this.t = 0; this.cue = 0; this.music.rewind(); this.piano.rewind(); if (!bill) this.hands?.film.blank();
    // Behind the last rows is the way to the lobby. A lens over the shoulder would show its walls instead of the hall, so one looks through one's own eyes there.
    const last = s.z - AISLE <= 3.4;
    const act = sit(g, {
      x, y, z, yaw, h: 0.45, title: 'Music Box Theatre', leave: 'Leave',
      busy: () => this.since >= 0 && !!bill?.busy?.(),
      update: (dt) => { this.run(dt); const end = this.end; if (this.since < 0 || !bill?.after) act.note = this.t! < ORGAN ? 'The lights go down' : this.t! < CURTAIN ? 'At the organ' : this.t! < end ? bill?.note ?? 'The goat at the gate' : 'The end'; if (this.since >= 0) bill?.after?.(dt, this.since); },
      view: (dt, cam) => {
        const END = this.end;
        if (this.since >= 0 && bill?.view?.(dt, cam, this.since)) return true;
        if (!g.first && !last) return false;
        g.rig.first(P.x, P.eyeY, P.z, P.yaw, P.pitch);
        // Lean in a little for the picture, so that it fills the view on any screen.
        const t = this.t;
        if (t !== null) lean(g, cam, screen, (STAGE.high * 4) / 3, STAGE.high, ease(t, CURTAIN + 0.8, CURTAIN + 3.4) * (1 - ease(t, END + 0.4, END + 1.8)));
        return g.under(dt, cam.position);
      },
      done: () => { this.t = null; this.taken = null; this.fold(i, false); g.claims.give('musicbox', 'film'); bill?.done?.(); },
    });
    bill?.sat?.(act, { x, y, z, yaw });
    P.pitch = g.first || last ? Math.min(0.32, up) : -0.28; // looking up would swing the camera behind a seat back
  }

  /** Next step of the performance. Only runs while the player sits there. */
  private run(dt: number) {
    const a = this.t!, t = (this.t = a + dt), { g, bill, end: END } = this, was = (s: number) => a < s && t >= s;
    audio.own();
    if (t > ORGAN && t < CURTAIN) this.music.play(t - ORGAN);
    if (was(CURTAIN - 0.9) || was(END + 0.2)) this.clap = 4.6;
    if (was(CURTAIN)) audio.hiss(900, 0.6, 0.05, 2.2, 0, 0.6);
    if (t > FILM && t < END) {
      const f = t - FILM;
      if (bill) { bill.show(f); bill.play(f, f - dt); } else {
      this.hands?.film.show(f);
      this.piano.play(f);
      }
      while (!bill && this.cue < CUES.length && CUES[this.cue][0] <= f) { const [, n, v] = CUES[this.cue++]; noise(n, v); }
      if (Math.floor(f * 12) !== Math.floor((f - dt) * 12)) audio.hiss(3400, 2.5, 0.012, 0.03); // the projector, far behind
    }
    if (was(CURTAIN + 0.4) && !bill) g.quests.complete('movie'); // the projector is running, and the banner is gone before the title
    if (was(END) && !bill && !g.store.data.counts['movie:end']) { g.store.data.counts['movie:end'] = 1; g.store.touch(); g.progress.gain(25, 'Stayed to the end'); }
  }

  /** Lights, curtain and applause follow the performance, or go back to normal without one. */
  update(dt: number) {
    const H = this.hands, t = this.t, END = this.end;
    if (H && this.held !== HELD.length) this.furnish(H);
    if (this.clap > 0 && dt > 0) { this.clap -= dt; if ((this.clapT -= dt) <= 0) { this.clapT = 0.05 + Math.random() * 0.07; if (t !== null) audio.play('clap', 0.16 * Math.min(1, this.clap)); else this.clap = 0; } }
    const up = t === null || t > END ? 1 : 1 - ease(t, 0.2, 3.2), open = t !== null && t > CURTAIN && t < END + 0.4 ? 1 : 0, k = (r: number) => 1 - Math.exp(-r * dt);
    this.house.value += (up - this.house.value) * k(t === null ? 1.6 : 2.2);
    this.dark.value = 1 - this.house.value;
    this.curtain += Math.max(-dt / 2.2, Math.min(dt / 2.6, open - this.curtain));
    if (!H) return;
    const e = ease(this.curtain, 0, 1), sx = 1 - 0.84 * e;
    H.left.scale.x = H.right.scale.x = sx;
    const film = t !== null && t > CURTAIN + 0.2 && t < END, glow = film ? (t! < FILM ? 0.22 + 0.05 * Math.sin(t! * 31) : this.bill?.glow ?? H.film.glow) : 0;
    this.lamp.value = glow;
    H.beam.visible = glow > 0.02; H.screen.visible = this.curtain > 0.01;
    // The light has the colour of the lamps on the walls, then of the painted sky, then of the film.
    const h = this.house.value, c = glow * e, spot = this.organ ? 1 : 0;
    H.room.level = 0.05 + 0.27 * h + 0.10 * c;
    H.room.color = mix(c > 0.02 ? mix(0xc9b8c8, 0xcfdcff, Math.min(1, c * 2)) : 0xc9b8c8, 0xffdcae, h);
    this.spotlight += (spot - this.spotlight) * k(3);
    this.pipes.value = 0.8 * this.spotlight;
    H.organ.level = H.room.level + 0.75 * this.spotlight;
    H.organ.color = mix(H.room.color, 0xffe6c4, this.spotlight);
  }
}
