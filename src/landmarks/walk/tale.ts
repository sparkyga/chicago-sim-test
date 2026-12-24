/** The story: who does what, and when. One step a frame, written down in the order it happens. It never takes the player over: they walk, and he sees to it that they are not left behind. */
import * as THREE from 'three';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import { dark } from '../../game/news';
import { U } from '../../render/materials';
import { BACK, builder, floorAt, MID, PITCH, ROW0 } from '../musicbox/plan';
import { Flat } from './flat';
import { digit, Hand, racer } from './hand';
import { between, Ink, letterA } from './ink';
import { Man, SIZE } from './man';
import * as X from './moves';
import { AT, Base, face, OUT, Place, spot } from './route';
import { SET } from './set';

export const ID = 'walk';
type Beat = Generator<void, void, void>;
const { min, max, abs, hypot, PI, exp } = Math, B0 = builder();
/** Between two free seats beside the west aisle. */
const SEATS = MID - 5 * 0.54;
/** What he has reached: 0 nobody has met him, 1 on the first wall, 2 at the long wall, 3 past the bar, 4 over Waveland Avenue, 5 with a daisy. */
const STAGE = 'walk:at';
const WHITE = [0.93, 0.97, 1] as const, ENAMEL = [0.7, 0.72, 0.72] as const, NEON = [1, 0.13, 0.07] as const, ORANGE = [1, 0.21, 0.02] as const;

/** Somebody flat: a body or a hand, its sheet, and where that is. */
class Actor {
  readonly flat: Flat; readonly at: Place; fade = 1; show = false; /** How bright its light is on what is behind it. */ base = 1; private readonly glows: boolean;
  constructor(g: Game, base: Base, shine: number, order = 0, cols = 8) { this.glows = shine > 0; this.flat = new Flat(shine, cols); this.at = new Place(g, base); this.flat.root.children[0].renderOrder += order; }
  tint(c: readonly number[]) { this.flat.color.set(c[0], c[1], c[2], this.flat.color.w); }
  lay(s: number) { this.flat.color.w = this.fade; const w = this.at.mode === 'free' ? this.at.fold * min(1, U.uSnow.value * 1.6) : 0; this.flat.dark.value = w; if (this.glows) this.flat.gain.value = this.base * (1 - w); this.flat.lay((h, v, o) => this.at.put(s, h, v, o)); }
}

export class Tale {
  readonly man = new Man(); readonly she = new Man(8); readonly he = new Man(3); readonly hand = new Hand();
  readonly base: Base; readonly root = new THREE.Group();
  readonly M: Actor; readonly H: Actor; readonly N: Actor; readonly R: Actor; readonly SHE: Actor; readonly HE: Actor; readonly ROW: Actor;
  /** He is about. */ on = false; /** For the suite: what is going on. */ now = 'nothing';
  private dt = 0; private t = 0; private tale: Beat | null = null; private also: Beat[] = []; private isDark = false; private clock = 0;
  /** End of the wall he is on, or 0. */ private edge = 0; private back = 0;
  private A = 0; private readonly ink2 = new Ink(); private readonly ink3 = new Ink(); private count = 0; private ride = { d: 0, on: false, busy: false, lean: 0, wave: 0, t: 0, S: 0 }; private row = 0; private lit = false; private tick = 0; private idle = 0;
  private readonly beam = new THREE.Vector3();

  constructor(private readonly g: Game) {
    this.base = new Base(g);
    this.M = new Actor(g, this.base, 1.25, 4); this.H = new Actor(g, this.base, 3.8, 2, 16); this.N = new Actor(g, this.base, 0.9, 0); this.R = new Actor(g, this.base, 0, 3, 6); this.SHE = new Actor(g, this.base, 0, 2); this.HE = new Actor(g, this.base, 0, 0); this.ROW = new Actor(g, this.base, 1.1, 0);
    this.H.tint(ORANGE); this.N.tint(ORANGE);
    for (const a of [this.M, this.H, this.N, this.R, this.SHE, this.HE, this.ROW]) this.root.add(a.flat.root);
    this.root.name = 'walk'; this.root.visible = false;
    this.man.onstep = () => { this.click(this.M, this.man.S, 1); }; this.she.onstep = () => { this.click(this.SHE, this.she.S, 1.25); }; this.hand.onstep = () => { const [x, z] = this.where(this.H, this.hand.S); audio.tone(74, 0.05 * audio.near(x, z, 40), 0.09, 'sine', 0, 0.004, 48); };
    this.man.floor = (s) => (this.M.at.mode === 'wall' ? this.ledge(s + this.M.at.off) : this.M.at.mode === 'room' ? this.stairs(s + this.M.at.off) : 0);
    this.she.floor = (s) => this.stairs(s + this.SHE.at.off) + (this.she.S === s && this.inPlate ? 0.12 : 0);
    this.she.side = this.he.side = -1; this.she.look.skirt = true;
    for (const a of [this.SHE, this.HE]) { a.at.mode = 'room'; }
    this.rest(); this.reset();
  }
  private inPlate = true;
  /** The two on the doors, as on every other day. */
  private rest() {
    this.he.put(0, -PI / 2); this.he.play(X.STAND(), { hold: true, fade: 0 }); this.HE.at.off = AT.him; this.he.floor = () => BACK + 0.12; this.he.look.reach = [0, 0];
    this.she.put(0, -PI / 2); this.she.play(X.STAND(), { hold: true, fade: 0 }); this.SHE.at.off = AT.her; this.inPlate = true; this.she.look.flower = 0; this.she.peek[0] = this.he.peek[0] = 0;
    for (let i = 0; i < 3; i++) { this.he.update(0.03); this.she.update(0.03); }
  }
  private ledge(S: number) { return S > AT.ledge[0] - 0.4 && S < AT.ledge[1] + 0.2 && this.up ? AT.high : 0; }
  private up = false;
  private stairs(x: number) { return x < 13.0 ? 0 : x > 13.7 ? BACK : (BACK * (x - 13)) / 0.7; }

  get stage() { return this.g.store.data.counts[STAGE] ?? 0; }
  private reach(n: number) { if (n > this.stage) { this.g.store.data.counts[STAGE] = n; this.g.store.touch(); } this.g.quests.step(ID, n >= 5 ? 3 : n >= 2 ? 2 : 1); }
  get done() { return this.g.quests.has(ID); }

  reset() { this.tale = null; this.finishing = this.lit = false; this.perch = 0; this.also.length = 0; this.M.show = this.H.show = this.N.show = this.ROW.show = false; this.edge = this.back = 0; this.A = 0; this.up = false; SET.bar = 0; this.count = 0; this.man.proud = 1; this.man.look.flower = 0; this.man.look.plain = false; this.man.look.reach = undefined; this.man.held = this.she.held = null; this.M.tint(WHITE); this.ride = { d: 0, on: false, busy: false, lean: 0, wave: 0, t: 0, S: 0 }; this.now = 'nothing'; this.g.claims.give('musicbox', ID); if (!this.done) this.rest(); }

  frame(dt: number) {
    const { g } = this, P = g.player;
    if (dt <= 0) return;
    const far = P.x > -1290 && P.x < -1050 && P.z < -2900 && P.z > -3440;
    if (!far) { if (this.on) { this.on = false; this.reset(); } if (this.root.visible) { this.root.visible = false; this.root.removeFromParent(); this.base.clear(); } return; }
    if (!this.root.visible) { this.root.visible = true; g.stage.scene.add(this.root); }
    if ((this.clock -= dt) <= 0) { this.clock = 0.5; this.isDark = dark(g); SET.daisy = this.stage < 5; SET.out = this.done; }
    this.dt = min(dt, 0.05); this.t += this.dt;
    const want = this.isDark && !this.done;
    if (want && !this.on) { this.on = true; this.reset(); this.M.fade = 0; this.tale = this.story(); }
    if (!want && this.on && !this.finishing) { this.M.fade -= dt * 1.2; this.H.fade = this.N.fade = min(this.H.fade, max(0, this.M.fade)); if (this.M.fade <= 0) { this.on = false; this.reset(); } }
    else { if (this.tale?.next().done) this.tale = null; for (let i = this.also.length - 1; i >= 0; i--) if (this.also[i].next().done) this.also.splice(i, 1); }
    // Whoever goes past him into the hall may watch a film. He waits.
    if (this.M.show && this.M.at.mode === 'room' && !this.finishing) { const x = B0.local(P.x, P.y, P.z)[0]; if (x > 18) g.claims.give('musicbox', ID); else if (x < 16.5 && g.claims.free('musicbox', ID)) g.claims.take('musicbox', ID); }
    this.draw();
  }
  /** From the moment the two are through the velvet the evening ends as it should, whatever the sky does. */
  private finishing = false;

  // ------------------------------------------------------------------ pictures
  private draw() {
    const { dt, man, g } = this, P = g.player, M = this.M;
    if (M.show) {
      if (!this.ride.busy) man.update(dt); const ink = M.flat.ink.clear();
      if (this.A > 0.001) { man.look.plain = true; man.draw(this.ink2.clear()); letterA(this.ink3.clear(), SIZE); for (let i = 1; i < this.ink3.n * 4; i += 2) this.ink3.at[i] += man.y; between(this.ink2, this.ink3, this.A, ink); } else { man.look.plain = false; man.draw(ink); }
      if (this.perch) ink.limb().line(-0.34, this.perch, 0.34, this.perch, 0.022);
      const s = man.S + M.at.off, h = M.flat.hole; h.set(9e3, 9e3, 9e3, 9e3); if (M.at.mode !== 'free') { if (this.edge) h.set(this.edge - s, 9e3, 9e3, 9e3); if (this.back) h.z = -9e3, h.w = this.back - s; else if (abs(s - AT.gap[0]) < 4) h.z = AT.gap[0] - s, h.w = AT.gap[1] - s; }
      M.lay(man.S);
    } else M.flat.hide();
    if (this.H.show) { this.hand.update(dt); this.hand.draw(this.H.flat.ink.clear()); this.H.flat.hole.set(9e3, 9e3, -9e3, 3100.72 - this.hand.S); this.H.lay(this.hand.S); const [x, z] = this.where(this.H, this.hand.S), n = audio.near(x, z, 45) * this.H.fade; audio.loop('hum', 0.32 * n, 0.55); if (n > 0.02 && (this.tick += dt) > 0.5) { this.tick = 0; audio.tone(60, 0.05 * n, 0.6, 'sawtooth', 0, 0.05, 60, [180, 0.8]); } } else this.H.flat.hide();
    if (this.N.show) { digit(this.N.flat.ink.clear(), this.count, 0, 0.45, 1.25); this.N.lay(0); } else this.N.flat.hide();
    // The one on the blue square is there by day as well, and never moves then.
    if (hypot(P.x - AT.blue[0], P.z - AT.blue[1]) < 70 && g.world.isReady(AT.blue[0], AT.blue[1], 5)) { const r = this.ride, still = !r.on && !r.wave; r.t += dt; if (!still || (this.idle -= dt) < 0) { this.idle = still ? 1 : 0; racer(this.R.flat.ink.clear(), r.t, r.lean, r.wave); if (!r.on) { const a = this.R.at; a.mode = 'free'; a.x = AT.blue[0]; a.z = AT.blue[1]; a.th = 0; a.fold = 1; a.long = 1.3; } this.R.lay(r.S); } } else { this.R.flat.hide(); this.idle = 0; }
    // The two on their doors.
    const [lx, , lz] = B0.local(P.x, P.y, P.z);
    if (lx > -14 && lx < 24 && lz > -2 && lz < 16) {
      const busy = this.lit; this.HE.tint(busy ? WHITE : ENAMEL); this.SHE.tint(busy ? WHITE : ENAMEL); if (busy) { this.he.update(dt); this.she.update(dt); }
      this.he.draw(this.HE.flat.ink.clear()); this.HE.lay(this.he.S);
      if (!this.done || this.finishing) { this.she.draw(this.SHE.flat.ink.clear()); this.SHE.flat.hole.set(AT.velvet - this.she.S - this.SHE.at.off, 9e3, 9e3, 9e3); this.SHE.lay(this.she.S); } else this.SHE.flat.hide();
    } else { this.HE.flat.hide(); this.SHE.flat.hide(); }
    if (this.ROW.show) this.seats(); else this.ROW.flat.hide();
  }
  /** Two flat heads in the seventh row, seen from behind. In the front row, twenty-six metres away, they were two dots. */
  private seats() {
    this.row += this.dt; const k = this.ROW.flat.ink.clear(), t = this.row, near = min(1, max(0, (t - 2.2) / 1.2)), a = 0.012 * Math.sin(t * 1.3);
    for (const [e, up] of [[1, 0.04], [-1, 0]] as const) { const x = e * (0.27 - 0.045 * near), y = 0.98 + up; k.limb().line(x + 0.11 * e, y - 0.02, x - 0.12 * e, y, 0.075, 0.075, 0, 0.02); k.limb().dot(x - e * 0.07 * near, y + 0.27 + a * e - 0.02 * near, 0.148, 0.02); }
    const z = ROW0 + 6 * PITCH, y = floorAt(z); this.ROW.flat.color.set(0.93, 0.97, 1, 1); this.ROW.base = this.ROW.flat.gain.value = 0.6; this.ROW.fade = min(1, t * 2) * max(0, min(1, (26 - t) / 3)); this.ROW.flat.color.w = this.ROW.fade;
    this.ROW.flat.lay((h, v, o) => { const [X_, Y_, Z_] = B0.world(SEATS - h, y + v, z - 0.26); o[0] = X_; o[1] = Y_; o[2] = Z_; });
    if (t > 26) this.ROW.show = false;
  }

  // ------------------------------------------------------------------ small parts
  private where(a: Actor, s: number): [number, number] { const o = [0, 0, 0]; a.at.put(s, 0, 0.8, o); return [o[0], o[2]]; }
  /** A relay, like in the box at the corner. */
  private click(a: Actor, s: number, k: number) { const [x, z] = this.where(a, s), n = audio.near(x, z, 32) * a.fade; if (n > 0.004) { audio.tone(2100 * k, 0.035 * n, 0.012, 'square', 0, 0.001); audio.tone(620 * k, 0.05 * n, 0.03, 'triangle', 0.004, 0.001); } }
  /** Metres from the player to him. */
  far() { const [x, z] = this.where(this.M, this.man.S); return hypot(this.g.player.x - x, this.g.player.z - z); }
  /** How far along the player is. */
  private get mine() { return this.M.at.mode === 'room' ? B0.local(this.g.player.x, this.g.player.y, this.g.player.z)[0] : -this.g.player.z; }
  private get S() { return this.man.S + this.M.at.off; }
  private us(a = 1.25) { return this.M.at.mode === 'room' ? -a : a; }
  private perch = 0;

  private *wait(s: number): Beat { for (let t = 0; t < s; t += this.dt) yield; }
  private *play(m: ReturnType<typeof X.HUSH>, o = {}): Beat { this.man.play(m, o); yield* this.wait(m.length); }
  private *turn(a: number): Beat { this.man.stop(); this.man.face(a); yield* this.wait(0.34); }
  private set(mode: 'wall' | 'room', S: number, turn = 0) { const a = this.M.at; a.mode = mode; this.man.put(0, turn); a.off = S; this.man.side = mode === 'room' ? -1 : 1; this.M.show = true; this.M.base = mode === 'room' ? 0.45 : 0.55; }
  private *appear(s = 0.5): Beat { this.M.show = true; while (this.M.fade < 1) { this.M.fade = min(1, this.M.fade + this.dt / s); yield; } }
  /** From a seat of this height onto the ground. */
  private *hop(h: number): Beat { const m = X.HOP(h / SIZE), { man } = this; man.face(0); yield* this.wait(0.36); man.leap(m); this.perch = 0; yield* this.wait(m.length - 0.03); man.land(0.36 * SIZE); }

  /** Along the wall to S, together with the player: he waits for whoever is behind, sits down when nobody comes, and hurries after whoever is ahead. */
  private *along(to: number, speed = 1.6, style = 'plain'): Beat {
    const { man } = this; let look = 3 + Math.random() * 3, idle = 0;
    while (this.S < to - 0.04) {
      const d = this.far(), lead = this.S - this.mine;
      if (d > 40 || (lead > 9 && d > 9 && idle > 26)) {
        man.stop(); yield* this.wait(0.3); this.perch = man.y + 0.46; man.sit(this.perch - man.y, X.DANGLE(), this.us(0.35)); idle = 0; this.now = 'sits';
        while (this.far() > 11) yield;
        yield* this.hop(0.46); continue;
      }
      if (lead > 9 && d > 9 || (idle > 0 && lead > 5 && d > 5.5)) {
        if (!idle) { man.stop(); man.face(this.us()); yield* this.wait(0.4); yield* this.play(X.COME(), {}); idle = 0.01; }
        idle += this.dt; this.now = 'waits';
        if (!man.playing) { const n = Math.floor(idle / 4) % 3; man.face(n === 1 ? 0 : this.us()); if (n === 1) man.play(X.TREAD(), { to: 3.36 }); else if (n === 2) man.play(X.CROSS(), { to: 1.2 }); else if (idle > 4) man.play(X.COME()); }
        yield; continue;
      }
      if (idle) { idle = 0; man.M.stop(0.15); } this.now = 'walks';
      const quick = this.mine > this.S + 6 ? 1.95 : speed; man.go(min(quick, max(0.35, (to - this.S) * 2.2)), quick > 1.8 ? 'hurried' : style);
      // He looks round for whoever is behind him.
      if ((look -= this.dt) < 0) { look = 5 + Math.random() * 4; this.also.push(this.glance()); }
      yield;
    }
    man.stop();
  }
  private *glance(): Beat { const p = this.man.peek; for (let t = 0; t < 0.9; t += this.dt) { p[0] = -0.085 * min(1, t * 8, (0.9 - t) * 6); p[1] = 0.02 * min(1, t * 8, (0.9 - t) * 6); yield; } p[0] = p[1] = 0; }

  /** Over ground without a wall: only where the player's light is. `edge` is the end of the last wall, `end` says when he is over; `pause` may keep him for a moment. */
  private *dark(edge: number, stop: number, end: () => boolean, pause?: () => Beat | null): Beat {
    const { man, M, g } = this, a = M.at; let first = true;
    for (;;) {
      this.edge = stop; this.now = 'edge';
      if (first) { yield* this.turn(0); yield* this.play(X.TOE()); first = false; }
      man.face(this.us(1.4)); yield* this.wait(0.3);
      let t = 0; for (;;) {
        const L = this.light(), d = this.far();
        if (L && hypot(L[0] - face(edge), L[1] + edge + 1.2) < 6.5 && d < 11) break;
        if (d < 10 && !g.garage.lit && !g.act) g.prompts.offer({ label: 'Light', dist: d * 0.2, act: () => { g.garage.lamp(true); } });
        t += this.dt; if (!man.playing) { if (d > 34) { this.perch = 0.46; man.sit(0.46, X.DANGLE(), this.us(0.35)); while (this.far() > 11) yield; yield* this.hop(0.46); man.face(this.us(1.4)); } else if (t % 9 < 4.6) man.play(X.DOWN()); else man.play(X.CROSS(), { to: 2.4 }); }
        yield;
      }
      // Down: the picture tips over his feet, from the wall onto the ground.
      man.M.stop(0.1); this.now = 'steps down'; man.go(1.3); const w = face(edge) - OUT; while (this.S < edge + 0.5) yield;
      a.x = w; a.z = -this.S; a.th = 0; a.fold = 0; a.up = PI / 2; a.y = this.base.at(this.S); a.mode = 'free'; this.edge = 0; let was = man.S; audio.tone(340, 0.05, 0.2, 'sine', 0, 0.02, 190);
      let lost = 0, held: Beat | null = null;
      for (;;) {
        if (!held) this.now = 'in the light';
        a.fold = min(1, a.fold + this.dt * 2.1); this.tall(a, this.dt); a.move(man.S - was); was = man.S;
        const L = this.light(), ux = -Math.sin(a.th), uz = -Math.cos(a.th), dx = L ? L[0] - a.x + uz * 0.9 : 0, dz = L ? L[1] - a.z - ux * 0.9 : 0, ok = !!L && hypot(dx, dz) < 7.8;
        if (!held && pause) held = pause();
        if (held) { man.stop(); if (held.next().done) held = null; } else if (a.fold < 1) man.go(1.3);
        else if (ok) {
          const ahead = dx * ux + dz * uz, side = -dx * uz + dz * ux; // to his right, where his head lies
          if (abs(ahead) > 0.5) { man.go(ahead > 0 ? min(1.95, 0.5 + ahead * 0.8) : max(-1.5, ahead), 'plain'); const w_ = max(-0.75, min(0.75, Math.atan2(side, abs(ahead) + 1))) * (ahead > 0 ? 1 : -1); a.th += (max(-0.85, min(0.85, a.th - w_)) - a.th) * (1 - exp(-this.dt * 1.4)); } else { man.stop(); if (!man.playing) man.face(this.us(1.2)); }
        }
        if (a.x < -1157.6) a.th = min(a.th, -0.1); if (a.x > -1141) a.th = max(a.th, 0.1);
        lost = ok || held || a.fold < 1 ? 0 : lost + this.dt; if (lost > 0.25 && !held) man.stop(); M.fade = max(0, min(1, 1 - (lost - 0.35) / 0.8));
        if (end()) { M.fade = 1; return; }
        if (lost > 1.2) break;
        yield;
      }
      // Without light he is nowhere. A moment later he stands at the end of the last wall again.
      audio.tone(190, 0.06, 0.16, 'sine', 0, 0.01, 120); this.now = 'gone'; yield* this.wait(0.5); this.set('wall', edge, this.us(1.4)); yield* this.appear(0.3); man.play(X.CROSS(), { to: 2.4 }); yield* this.wait(1.4);
    }
  }
  /** On the ground his head lies away from the player, and he is as long as it takes to look upright from there, like chalk on a pavement. Somebody right behind him sees him slanted. */
  private tall(p: Place, dt: number, square = false) {
    const e = this.g.player, dx = p.x - e.x, dz = p.z - e.z, d = hypot(dx, dz) || 1, ux = -Math.sin(p.th), uz = -Math.cos(p.th), a = Math.atan2(-dx * uz + dz * ux, dx * ux + dz * uz), k = max(1.15, min(2.9, (d + 0.8) / 1.9));
    const want = square ? PI / 2 : a < -PI / 2 ? 2.2 : max(0.94, min(2.2, a)), e2 = 1 - exp(-dt * 3); p.up += (want - p.up) * e2; p.long += (1.15 + (k - 1.15) * Math.cos(min(1.4, abs(a - p.up))) ** 2 - p.long) * e2;
  }
  private light() { return spot(this.g, U.uBeamP.value, U.uBeamD.value); }

  // ------------------------------------------------------------------ the story
  private *story(): Beat {
    const n = this.stage, { man, M } = this; this.base.clear();
    if (n < 2) yield* this.sign();
    else { // He is where one left him, and has sat down.
      this.set('wall', [0, 0, AT.rest, 3151.2, AT.over + 1.2, AT.daisy + 1.2][n], 0.35); this.perch = 0.46; man.sit(0.46, X.DANGLE(), 0.35); if (n === 5) man.look.flower = 1; yield* this.appear(); this.now = 'sits'; while (this.far() > 9) yield; yield* this.hop(0.46);
    }
    if (n < 2) { yield* this.dark(AT.edge, 3044.86, () => hypot(M.at.x - AT.blue[0], M.at.z - AT.blue[1]) < 6 || M.at.z < -3069); yield* this.lap(); this.reach(2); }
    if (n < 3) { yield* this.chase(); this.reach(3); }
    if (n < 4) { man.proud = 1.8; yield* this.along(AT.corner, 1.55, 'jaunty'); man.proud = 1; /* nobody has ever been so pleased with himself */ let been = false; yield* this.dark(AT.corner, 3196.95, () => M.at.z < -3219.4, () => (been || M.at.z > -AT.curb ? null : ((been = true), this.curb()))); yield* this.climbOn(AT.over); this.reach(4); }
    if (n < 5) { yield* this.flower(); }
    man.look.flower = 1; man.play(X.CARRY(), { upper: true, hold: true }); this.reach(5);
    yield* this.along(AT.turn - 1.3, 1.45); man.M.stop(0.2); yield* this.turn(this.us()); yield* this.play(X.COME()); this.edge = AT.turn; man.play(X.CARRY(), { upper: true, hold: true }); man.go(1.3); while (this.S < AT.turn + 0.7) yield; M.show = false; man.stop(); this.edge = 0;
    yield* this.lobby();
  }

  /** On the sign, rubbing a foot. */
  private *sign(): Beat {
    const { man } = this; this.set('wall', AT.sign, 0.3); man.sit(0.95, X.RUB(), 0.3); yield* this.appear(); this.now = 'sign';
    while (this.far() > 8.5) yield;
    this.now = 'seen'; man.sit(0.95, X.SHH(), this.us()); audio.tone(880, 0.03, 0.2, 'sine', 0, 0.01, 1320); yield* this.wait(X.SHH().length); this.reach(1);
    yield* this.hop(0.95); yield* this.wait(0.15); yield* this.turn(this.us()); yield* this.play(X.COME());
    // One foot hurts for the first steps. Then it remembers what it is for.
    man.proud = 0.1; yield* this.along(AT.sign + 3.4, 0.85, 'tired'); man.proud = 1; yield* this.along(AT.edge);
  }

  /** On a lap over the rest of the lot: thirty metres in three seconds. */
  private *lap(): Beat {
    const { man, M, R, ride: r } = this, a = M.at, [bx, bz] = AT.blue; this.now = 'lap';
    // The last steps he finds by himself: there is somebody bright to go to.
    this.also.push((function* (t: Tale): Beat { for (let s = 0; s < 2.4; s += t.dt) { r.wave = min(1, s * 4, (2.4 - s) * 4); yield; } r.wave = 0; })(this));
    let was = man.S, n = 0; man.go(1.8);
    while (a.z > bz + 0.35 && (n += this.dt) < 12) { yield; this.tall(a, this.dt, true); const d = man.S - was; was = man.S; a.move(d); a.th += (0 - a.th) * (1 - exp(-this.dt * 2)); a.x += (bx - a.x) * min(1, abs(d) / max(abs(a.z - bz), 0.3) + this.dt * 0.5); man.go(a.z > bz ? 1.8 : -1.2); }
    man.stop(); yield* this.wait(0.35);
    const lapS = 0.6, x0 = a.x, z0 = a.z, th0 = a.th; r.on = true; r.d = 0; R.at.mode = 'free'; man.face(0); yield* this.wait(0.3); man.sit(lapS, X.SEATED(), 0); for (let t = 0; t < 1; t += this.dt / 0.4) { const k = t * t * (3 - 2 * t); a.x = x0 + (bx - x0) * k; a.z = z0 + (bz - z0) * k; a.th = th0 * (1 - k); a.up += (R.at.up - a.up) * 0.2; a.long += (R.at.long - a.long) * 0.2; yield; } a.x = bx; a.z = bz; a.th = 0; yield* this.wait(0.4);
    // Go.
    const x1 = face(AT.wall) - OUT, z1 = -AT.wall, D = hypot(x1 - bx, z1 - bz), th = Math.atan2(-(x1 - bx), -(z1 - bz)), far = D + AT.rest - AT.wall; let v = 0; man.sit(lapS, X.WHEE(), 0); audio.tone(220, 0.07, 0.5, 'sawtooth', 0, 0.05, 520, [900, 1]);
    const place = (p: Place, s: number) => { if (r.d < D) { p.mode = 'free'; p.fold = min(1, (D - r.d) / 1.5); p.x = bx + ((x1 - bx) * r.d) / D; p.z = bz + ((z1 - bz) * r.d) / D; p.th = th * min(1, r.d) * min(1, (D - r.d) / 2); p.y = this.base.at(AT.wall); if (p === R.at) this.tall(p, this.dt, true); else { p.long = R.at.long; p.up = R.at.up; } } else { p.mode = 'wall'; p.off = AT.wall + r.d - D - s; } };
    this.now = 'ride'; r.busy = true; let left = D, whir = 0;
    while (left > 0.02) { left = far - r.d; const top = min(11.5, Math.sqrt(2 * 13 * left)); v = min(top, v + 15 * this.dt); r.d = min(far, r.d + max(0.05, v * this.dt)); r.lean = min(1, v / 4) * (left < 5 ? 0.2 : 1); place(R.at, 0); place(a, man.S); man.update(this.dt); if ((whir += v * this.dt) > 0.9) { whir = 0; const [x, z] = this.where(R, 0); audio.tone(300 + v * 45, 0.03 * audio.near(x, z, 60), 0.05, 'triangle'); } yield; }
    r.lean = 0; r.busy = false; yield* this.wait(0.25);
    yield* this.hop(lapS); yield* this.turn(this.us());
    // Back to the square, backwards, which looks easy.
    this.also.push((function* (t: Tale): Beat { for (let s = 0; s < 1.3; s += t.dt) { r.wave = min(1, s * 4, (1.3 - s) * 4); yield; } r.wave = 0; while (r.d > 0) { r.d = max(0, r.d - 7 * t.dt); r.lean = -0.35; place(R.at, 0); yield; } r.lean = 0; r.on = false; })(this));
    yield* this.play(X.WAVE()); yield* this.along(AT.chase - 0.5);
  }

  /** The other half of the signal wants him back. The numbers go by the place where he is and not by time, so it always comes too late. */
  private *chase(): Beat {
    const { man, hand, H, N } = this, P0 = AT.chase, P1 = AT.jump, U_ = U.uBeamP.value;
    while (this.far() > 13) yield; yield* this.along(AT.chase); this.now = 'glow';
    H.at.mode = N.at.mode = 'wall'; hand.put(3098.9); H.fade = 0; H.show = true; hand.v = 1.3;
// He turns round and looks, so that whoever is beside him looks there as well. A palm rises round the corner, as in the lamp. Then it tips over onto two fingers.
    yield* this.turn(PI); man.peek[0] = -0.07; while (hand.S < 3102.2) { H.fade = min(1, H.fade + this.dt); yield; } hand.v = 0; yield* this.wait(0.7); man.peek[0] = 0; hand.mode = 'walk'; yield* this.wait(0.25); yield* this.play(X.JOLT(), { fade: 0.05 }); yield* this.turn(0);
    let looked = 0, fist = 0, cool = 0, tread = 0, last = 10; this.now = 'chase'; N.fade = 0; N.show = true;
    while (this.S < P1 - 0.05) {
      const p = (this.S - P0) / (P1 - P0), n = max(1, min(9, 9 - Math.floor(p * 9))); if (n !== last) { last = n; this.count = n; N.fade = 0; N.at.off = P0 + ((9 - n + 1) * (P1 - P0)) / 9 - 0.6; audio.tone(1180, 0.06, 0.07, 'square', 0, 0.002); }
      N.fade = min(1, N.fade + this.dt * 5);
      const lead = this.S - this.mine, slow = lead > 13;
      if (slow) { if (!tread) { man.stop(); man.play(X.TREAD(), { hold: true, fade: 0.15 }); } tread += this.dt; } else { if (tread) { tread = 0; man.M.stop(0.15); } man.go(1.95, 'hurried'); if (Math.random() < this.dt * 0.35) this.also.push(this.glance()); }
      // It closes when somebody shines at it. The second time it only shows its palm, and from then on it does not care.
      cool -= this.dt; if (fist > 0) { if ((fist -= this.dt) <= 0) hand.mode = 'walk'; hand.v = 0; } else {
        const gap = 4.7 - 1.6 * p, to = this.S - gap; hand.v = max(-0.4, min(slow ? 0.35 : 2.7, (to - hand.S) * 1.4)); if (slow && this.S - hand.S < gap - 0.4) hand.v = 0;
        if (looked < 2 && cool <= 0 && U_.w > 0) { const [hx, hz] = this.where(H, hand.S), q = U.uBeamD.value, b = this.beam.set(hx - U_.x, this.base.at(hand.S) + 1.3 - U_.y, hz - U_.z), l = b.length(); if (l < 24 && b.dot(this.beam2.set(q.x, q.y, q.z)) / l > max(0.95, q.w)) { looked++; cool = 3; hand.mode = looked === 1 ? 'fist' : 'halt'; fist = looked === 1 ? 2 : 1.3; audio.tone(130, 0.09, 0.4, 'sawtooth', 0, 0.01, 60, [300, 1]); } }
      }
      yield;
    }
    if (tread) man.M.stop(0.1); if (hand.mode !== 'walk') hand.mode = 'walk';
    // Up, and into the gap.
    this.now = 'bar'; man.stop(); hand.v = 0.5; yield* this.wait(0.12); { const m = X.JUMP(AT.high / SIZE); man.leap(m); yield* this.wait(m.length - 0.05); this.up = true; man.land(0.5 * SIZE, AT.high); }
    hand.v = 0; man.go(1.5); while (this.S < AT.A - 0.03) { man.go(max(0.4, (AT.A - this.S) * 3)); yield; } man.stop(); man.face(this.us(PI / 2)); man.play(X.STAND(), { hold: true, fade: 0.2 }); yield* this.wait(0.3);
    this.count = 1; audio.tone(120, 0.05, 0.5, 'sawtooth', 0, 0.02, 120, [240, 2]);
    for (let t = 0; t < 1; t += this.dt / 0.55) { this.A = t * t * (3 - 2 * t); this.M.flat.color.set(...mix(WHITE, NEON, this.A), 1); yield; } this.A = 1; this.now = 'letter';
    // It arrives, and reads.
    N.show = false; const go = function* (t: Tale, S: number, v = 1.1): Beat { while (abs(S - hand.S) > 0.05) { hand.v = max(-v, min(v, (S - hand.S) * 2.5)); if (abs(hand.v) < 0.2) hand.v = 0.2 * Math.sign(S - hand.S); yield; } hand.v = 0; void t; };
    hand.mode = 'walk'; yield* go(this, AT.door - 0.1, 1.6); while (this.far() > 16) yield;
    for (const [l, S, y] of [['R', AT.door + 0.15, 1.5], ['A', AT.door + 1.1, 1.75], ['B', AT.door + 2.15, 1.5]] as const) {
      hand.touch[0] = AT[l] - 0.12; hand.touch[1] = y; hand.mode = 'feel'; yield* go(this, S, 0.8); yield* this.wait(l === 'A' ? 1.5 : 0.9); audio.tone(l === 'A' ? 1500 : 210, 0.03, 0.08, 'triangle');
      if (l === 'A') this.also.push(this.shiver());
    }
    hand.mode = 'think'; yield* this.wait(2.3); hand.mode = 'walk'; yield* go(this, AT.door + 0.1, 1.3); yield* this.wait(0.25);
    // In. It has been a long shift.
    audio.play('door', 0.5); for (let t = 0; t < 1; t += this.dt / 1.1) { hand.size = 1 - 0.72 * t; H.fade = 1 - t * t; SET.bar = max(0, t * 1.6 - 0.6); yield; } H.show = false; SET.bar = 1; yield* this.wait(0.7);
    // Out of the letter.
    this.now = 'free'; for (let t = 1; t > 0; t -= this.dt / 0.5) { this.A = t * t * (3 - 2 * t); this.M.flat.color.set(...mix(WHITE, NEON, this.A), 1); yield; } this.A = 0; this.M.tint(WHITE); man.M.stop(0.2); yield* this.play(X.PHEW());
    man.go(1.2); while (this.S < AT.ledge[1] - 0.45) yield; man.stop(); yield* this.wait(0.3); man.sit(AT.high, X.DANGLE(), 0.3, AT.high); this.up = false; yield* this.wait(1.7); yield* this.hop(AT.high);
  }
  private readonly beam2 = new THREE.Vector3();
  /** The dead letter does its best not to move. */
  private *shiver(): Beat { for (let t = 0; t < 1.3; t += this.dt) { this.A = 1 - 0.035 * (0.5 + 0.5 * Math.sin(t * 60)); yield; } this.A = 1; }

  /** Left, right, left. There is no light here, and if there were one, it would be him. */
  private *curb(): Beat { const { man } = this; this.now = 'curb'; man.stop(); yield* this.wait(0.25); man.face(this.us(PI / 2)); yield* this.wait(0.3); man.play(X.CURB()); yield* this.wait(X.CURB().length); man.face(0); yield* this.wait(0.2); }

  /** From the ground up onto a wall that begins at S. */
  private *climbOn(S: number): Beat {
    const { man, M } = this, a = M.at; let was = man.S; a.y = this.base.at(S); this.now = 'climbs';
    while (-a.z < S + 0.6) { man.go(1.6); yield; this.tall(a, this.dt * 2, true); const d = man.S - was; was = man.S; a.move(d); const left = max(0, S + 0.6 + a.z); a.th += (0 - a.th) * (1 - exp(-this.dt * 4)); a.x += (face(S + 0.6) - OUT - a.x) * min(1, d / (left + d + 1e-3)); a.fold = min(a.fold, max(0, (left - 0.2) / 1.6)); }
    a.off = -a.z - man.S; a.mode = 'wall'; a.fold = 1; this.back = 0;
  }

  /** He takes one. There is a gap in the row from now on. */
  private *flower(): Beat {
    const { man } = this; yield* this.along(AT.daisy - 0.62); this.now = 'flower'; yield* this.turn(0); const m = X.PICK(); man.play(m); yield* this.wait(1.2); SET.daisy = false; this.clock = 1; man.look.flower = 1; this.reach(5); audio.tone(1320, 0.04, 0.12, 'triangle', 0, 0.002, 1760); yield* this.wait(m.length - 1.2);
  }

  /** Two doors, one daisy. */
  private *lobby(): Beat {
    const { man, M, she, he, g } = this, inside = () => { const [x, y, z] = B0.local(g.player.x, g.player.y, g.player.z); return x > 1.4 && x < 17 && z > -0.2 && z < 8.2 && abs(y) < 2.5; };
    this.now = 'inside'; while (!(inside() && g.claims.free('musicbox', ID))) yield;
    g.claims.take('musicbox', ID); this.lit = true; this.set('room', 3.4, this.us()); man.look.flower = 1; M.fade = 0; yield* this.appear(0.4); yield* this.play(X.COME()); man.play(X.CARRY(), { upper: true, hold: true });
    man.face(0); yield* this.wait(0.3); yield* this.along(AT.stop - 1.5, 1.45); while (this.far() > 5.5 || !inside()) yield;
    // The last steps are the hardest ones he has ever walked.
    this.now = 'doors'; man.proud = 0.15; man.go(0.55, 'careful'); while (this.S < AT.stop) yield; man.stop(); man.proud = 1; man.look.bow = 0.16; yield* this.wait(0.9);
    man.play(X.OFFER(), { hold: true, fade: 0.25 }); yield* this.wait(2.4); const lean = (m: Man, x: number, y = 0) => { m.peek[0] = x; m.peek[1] = y; };
    lean(she, -0.09, -0.03); audio.tone(990, 0.02, 0.1, 'sine'); yield* this.wait(1.5); // she looks at it
    lean(he, -0.1); yield* this.wait(1.0); lean(he, 0.1); yield* this.wait(1.0); lean(he, -0.1); yield* this.wait(0.7); lean(he, 0.1, -0.03); yield* this.wait(0.7); // he at him, at her, at him, at the wall between them
    he.look.reach = [0, 0.16]; he.play(X.KNOCK(-1), { fade: 0.3 }); for (const w of [0.7, 0.2, 0.2]) { yield* this.wait(w); audio.tone(190, 0.09, 0.05, 'triangle', 0, 0.001, 140); lean(she, 0.02, 0.05); } yield* this.wait(0.6); he.play(X.STAND(), { hold: true, fade: 0.4 });
    // Out she climbs.
    this.now = 'she'; lean(he, 0.06); lean(she, 0, 0.03); she.face(-PI); she.M.stop(0.2); yield* this.wait(0.5); lean(she, 0); this.inPlate = false; she.proud = 0.55; she.go(-1.0, 'plain'); man.play(X.CARRY(), { upper: true, hold: true, fade: 0.5 }); /* he stands up to make room */ while (she.S + this.SHE.at.off > AT.stop + 1.05) { lean(he, max(-0.1, min(0.1, (she.S + this.SHE.at.off - AT.him) * 0.2))); yield; } she.stop(); yield* this.wait(0.7);
    man.look.flower = 0; she.look.flower = 1; she.look.bow = 0.1; audio.tone(1320, 0.04, 0.3, 'sine', 0, 0.01); audio.tone(1760, 0.03, 0.4, 'sine', 0.12, 0.01); she.play(X.CARRY(), { upper: true, hold: true, fade: 0.25 }); man.M.stop(0.4); yield* this.wait(1.2);
    she.face(0); yield* this.wait(0.7); man.peek[1] = 0.04; yield* this.wait(0.4); man.peek[1] = 0;
    // Side by side, and hand in hand. The one on the door looks after them.
    this.now = 'two'; const hold = () => { const gap = she.S + this.SHE.at.off - this.S, y = she.y + 0.72 + 0.02 * Math.sin(this.t * 6); man.held = { arm: 0, x: gap / 2, y }; she.held = { arm: 1, x: -gap / 2, y }; };
    she.M.stop(0.3); she.look.flower = 1;
    this.edge = AT.velvet; let gone = 0; this.finishing = true; while (this.S < AT.velvet + 0.8 && (gone += this.dt) < 12) { man.go(0.95); she.go(0.95); hold(); lean(he, max(-0.1, min(0.1, (this.S - AT.him) * 0.2))); if (gone > 2.4 && gone - this.dt <= 2.4) he.play(X.WAVE(), { fade: 0.2 }); yield; }
    M.show = false; man.held = she.held = null; she.stop(); man.stop(); lean(he, 0); he.play(X.STAND(), { hold: true, fade: 0.4 }); this.edge = 0;
    // For a moment two flat heads sit in the seventh row, and the rest of the house has not noticed.
    this.now = 'row'; const hall = () => { const [x, , z] = B0.local(g.player.x, g.player.y, g.player.z); return x > 17 && x < 36 && z > 0 && z < 36; };
    for (let t = 0; t < 22 && !hall(); t += this.dt) yield; if (hall()) { this.row = 0; this.ROW.show = true; yield* this.wait(4.5); }
    g.claims.give('musicbox', ID); g.quests.complete(ID); this.finishing = false; this.lit = false; SET.out = true; this.on = false; this.now = 'done';
  }
}
const mix = (a: readonly number[], b: readonly number[], k: number): [number, number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
