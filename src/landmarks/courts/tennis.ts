import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import type { Act, Game } from '../../game/game';
import { EYE } from '../../player/player';
import { U } from '../../render/materials';
import type { Shape } from '../../world/build/shape';
import { Cast, FELT } from './cast';
import { Cues } from './cue';
import { TENNIS, type Court, type Group } from './data';
import { blade, blend, body, PARTS, Puppet, ready, shadow, stroke, swing, type Hold, type Wear } from './figure';
import { marks, NETS, plain, postAt, racket } from './look';
import { L, Rally, SWING, type Path, type Player } from './rally';
import { sound } from './sounds';

const { sin, tan, PI, min, max, hypot, atan, atan2, abs } = Math;
const smooth = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const turnTo = (from: number, to: number) => { const d = (to - from) % (PI * 2); return d > PI ? d - PI * 2 : d < -PI ? d + PI * 2 : d; };
type V = [number, number, number];

const SERVE = [key('Space', 'Space', 'Serve'), key('KeyE', 'E', 'Stop')], HIT = [key('Space', 'Space', 'Swing'), key('KeyE', 'E', 'Stop')];
const WHY: Record<string, string> = { net: 'Into the net', missed: 'Missed it', early: 'Too early', late: 'Too late', reach: 'Out of reach', wide: 'Too wide' };
/** The signs over the picture: the count chalked on the court, the ball's shadow, where it lands, and the ring that closes around it. */
const CHALK = 0, SHADE = 1, LAND = 2, RING = 3;
/** Old balls that stay lying about, and rackets that lean on net posts around the player. */
const OLD = 3, KITS = 3;

/** One end of a court: who plays there, how the racket is held, where the feet point. */
class End {
  hold: Hold = ready();
  private want: Hold = ready();
  private feet = 0;
  private stepped = 0;
  /** Move the racket hand along with the rally and draw the figure. `who` is null for the player's own avatar. */
  draw(dt: number, r: Rally, p: Player, f: Frame, avatar: Puppet, cast: Cast, first: number, rack: number) {
    const s = p.stroke, w = this.want, mine = r.phase === 'live' && r.turn === p.face, P = r.path;
    let quick = 13;
    if (s && r.t < s.at + 0.6) {
      const c: V = [p.face * (s.x - p.x) - (r.t < s.at ? p.face * p.vx * (s.at - r.t) : 0), s.y, p.face * (s.z - p.z) - s.step * p.face * (r.t < s.at ? 1 - (r.t - s.from) / max(0.01, s.at - s.from) : 0)];
      if (r.t >= s.at) { if (!this.at) this.at = c; } else this.at = null;
      stroke(s.kind === 'back' ? 'back' : 'fore', r.t < s.at ? (s.kind === 'serve' ? r.t - s.at : -0.17 * min(1, (s.at - r.t) / max(0.04, s.at - s.from))) : r.t - s.at, this.at ?? c, w);
      quick = 70;
    } else if (mine && P && P.net === null) {
      // The ball is on its way: turn and take the racket back in time.
      const due = P.when(p.x + 0.35 * p.face), q = P.at(due ?? r.t), side = p.face * (q.z - p.z);
      stroke(side > -0.12 ? 'fore' : 'back', min(-0.17, r.t - (due ?? r.t + 9) + SWING - 0.17), [0.35, 1, 0], w);
      this.at = null;
    } else { Object.assign(w, ready()); this.at = null; }
    blend(this.hold, w, 1 - Math.exp(-quick * dt));
    const v = hypot(p.vx, p.vz), [x, z] = f.world(p.x, p.z), yaw = f.yaw(p.face), [dx, dz] = f.dir(p.vx, p.vz), run = v > 0.3 ? turnTo(yaw, atan2(-dx, -dz)) : 0;
    // Feet toward where they run, the shoulders stay with the ball.
    const to = max(-1.3, min(1.3, run)) * smooth(0.8, 2.6, v) * (s && r.t > s.at - 0.12 && r.t < s.at + 0.2 ? 0.35 : 1);
    this.feet += (to - this.feet) * (1 - Math.exp(-11 * dt));
    const y = f.y(p.x, p.z);
    swing(avatar, dt, x, y, z, yaw, yaw + this.feet, v < 0.25 ? 0 : v, this.hold, cast, rack);
    if (first >= 0) avatar.show(cast, first);
    this.stepped += v * dt;
    if (this.stepped > 0.75) { this.stepped = 0; marks.add(x, z, 0.1, 0.75); const n = audio.near(x, z, 30); if (v > 1.5 && n > 0.02) audio.play(U.uSnow.value > 0.3 ? 'step-soft' : 'step', 0.55 * n); }
  }
  private at: V | null = null;
}

/** A court seen by the near player of a rally: x toward the net, z to the right. `end` -1 mirrors it for someone on the other side. */
class Frame {
  constructor(readonly court: Court, readonly end: 1 | -1, private g: Game) {}
  world(x: number, z: number) { return this.court.world(x * this.end, z * this.end); }
  dir(x: number, z: number) { return this.court.dir(x * this.end, z * this.end); }
  local(x: number, z: number): [number, number] { const [u, v] = this.court.local(x, z); return [u * this.end, v * this.end]; }
  yaw(face: number) { return this.court.yaw(face * this.end); }
  /** Height of the ground: the paving, or whatever comes after it. */
  y(x: number, z: number) { const [a, b] = this.world(x, z), c = this.court; return c.off(a, b) === 0 ? c.at(a, b) : this.g.world.floor(a, b, c.y(0, 0) + 0.8).y; }
}

/** The tennis courts of one group while the map around them is loaded. */
interface Yard {
  group: Group; courts: Court[]; cast: Cast; cues: Cues;
  /** The partner: where he waits, and where he is. */
  mate: { body: Puppet; end: End; x: number; z: number; yaw: number; home: V; spot: Court };
  pair: { court: Court; rally: Rally; frame: Frame; bodies: [Puppet, Puppet]; ends: [End, End]; on: boolean; fresh: boolean; heard: number } | null;
  count: { mine: number; mate: number; pair: number };
  /** Where the player was when the rackets were last dealt out, and the court whose racket is in use. */
  dealt: { x: number; z: number; taken: Court | null; pair: boolean };
}
/** Order of the parts: the player's racket and the balls, what leans on the posts, the partner, the two far away. */
const BALLS = 1, KIT = BALLS + OLD + 1, MATE = KIT + KITS * 2, PAIR = MATE + PARTS;

/** Friendly rallies on the tennis courts. */
export class Tennis {
  private yards: Yard[] = [];
  private yard: Yard | null = null;
  private frame: Frame | null = null;
  private rally = new Rally();
  private me = new End();
  private act: Act;
  private note = '';
  private t = 0;
  /** Camera: how far the move to the court's own view has come, and where it started. */
  private cam = { k: 0, p: new THREE.Vector3(), q: new THREE.Quaternion(), z: 0 };
  private view = 'first' as 'first' | 'third';
  private old: { path: Path; frame: Frame }[] = [];
  private heard = 0; private said = false; private wasN = 0;
  /** Still running to the baseline from the net. */
  private coming = false;
  /** Seconds the player has been pushing against the edge, to walk away. */
  private away = 0;
  /** Seconds since the count changed, and whether it is more than ever before. */
  private fresh = 9; private record = false;

  constructor(private g: Game) {
    g.games.add({ id: 'tennis', name: 'Tennis rally', say: (n) => `a rally of ${n}`, x: 600, z: -3362, look: [588.8, -3379] });
    this.act = { title: 'Tennis', keys: SERVE, easy: true, update: (dt) => this.update(dt), view: (dt, cam) => this.look(dt, cam), pose: (dt) => this.pose(dt), cancel: () => this.end() };
    g.each.push((dt) => this.each(dt));
  }

  open(group: Group): { meshes: THREE.Mesh[]; close: () => void } | null {
    const courts = group.courts.filter((c) => c.kind === TENNIS && c.l > 11);
    if (!courts.length) return null;
    const { g } = this, P = g.player, cold = this.cold;
    // He waits at the court that the player is walking up to.
    const spot = courts.reduce((p, q) => (p.off(P.x, P.z) <= q.off(P.x, P.z) ? p : q)), [hx, hz] = spot.world(1.6, -spot.side * (spot.w - 0.6)), home: V = [hx, spot.at(hx, hz), hz];
    const wear = (i: number): Wear => { const n = (group.id * 5 + i * 7) % 12; return { skin: [0xc78a5f, 0xe3ad88, 0x704327, 0x9a6038][n % 4], hair: [0x2c1f18, 0x1f1a19, 0x7a5232, 0xa9a7a3][(n + i) % 4], top: [0xcfd2cb, 0xd3cbb8, 0xc3cbd2, 0xcdc6c0][(n + i * 3) % 4], low: [0x5b6168, 0x6d675c, 0x4f5a66][n % 3], cap: i % 2 || cold ? [0x7f8478, 0x6f7a86][n % 2] : null, cold, frame: [0x5a6470, 0x7a5a4a][i % 2] }; };
    // Two more people play farther along, where there is room for them.
    const rest = courts.filter((c) => c !== spot && hypot(c.x - spot.x, c.z - spot.z) > 20), far = courts.length > 3 && rest.length ? rest[(group.id * 3 + Math.floor(Date.now() / 86400000)) % rest.length] : null;
    const parts = [(S: Shape) => racket(S, RED), ...Array.from({ length: OLD + 1 }, () => (S: Shape) => S.ball(0, 0, 0, 0.034, 0.034, 0.034, 8, 0xd6e64a, FELT)), ...Array.from({ length: KITS * 2 }, (_, i) => (S: Shape) => { if (i % 2) for (const [u, v] of [[0.32, 0.13], [0.4, 0.25]]) S.ball(u, 0.034, v, 0.034, 0.034, 0.034, 5, 0xd4e157, FELT); else plain(S, RED); }), ...body(wear(0))];
    if (far) parts.push(...body(wear(1), true), ...body(wear(2), true), (S) => S.ball(0, 0, 0, 0.04, 0.04, 0.04, 6, 0xd6e64a, FELT));
    const cast = new Cast(parts, group.x, group.z, [[0, blade], ...shadow(MATE), ...(far ? [...shadow(PAIR), ...shadow(PAIR + PARTS)] : [])]), cues = new Cues([5, 1, 2, 3]), n = cast.ends;
    const y: Yard = {
      group, courts, cast, cues, mate: { body: new Puppet(), end: new End(), x: hx, z: hz, yaw: spot.yaw(1), home, spot },
      pair: far ? { court: far, rally: new Rally(Math.random, true), frame: new Frame(far, 1, g), bodies: [new Puppet(), new Puppet()], ends: [new End(), new End()], on: false, fresh: true, heard: 0 } : null,
      count: { mine: n[KIT - 1], mate: n[PAIR - 1], pair: n[n.length - 1] }, dealt: { x: 1e9, z: 0, taken: null, pair: false },
    };
    cues.mesh.visible = false;
    cast.mesh.userData.court = y; cast.mesh.userData.tennis = this; // for the tests
    this.yards.push(y);
    return { meshes: [cast.mesh, cues.mesh], close: () => { if (this.yard === y) { if (g.act === this.act) g.act = null; this.end(); } this.yards.splice(this.yards.indexOf(y), 1); cast.dispose(); } };
  }

  /** Winter: everybody wears long sleeves. */
  get cold() { return U.uSnow.value > 0.05 || U.uLeaf.value < 0.25; }

  // ----------------------------------------------------------------- playing --
  private start(y: Yard, court: Court) {
    const { g } = this, P = g.player, [u] = court.local(P.x, P.z), end = u > 0 ? -1 : 1, f = new Frame(court, end, g), r = (this.rally = new Rally()), m = y.mate, C = g.stage.camera;
    this.yard = y; this.frame = f;
    [r.near.x, r.near.z] = f.local(P.x, P.z);
    [r.far.x, r.far.z] = f.local(m.x, m.z);
    // The partner jogs over from the side when he was farther off, and around the post when he is on this side of the net.
    if (hypot(r.far.x - 6, r.far.z) > 16) { r.far.x = 5; r.far.z = Math.sign(r.far.z || 1) * 9.5; }
    r.inside = L - 0.4; r.rush = 1.25; r.round = postAt(court) + 0.55;
    r.wide = court.w + min(2.2, max(0.4, min(court.m[2], court.m[3]) - 0.35)); r.back = min(4.2, max(1, court.m[end > 0 ? 1 : 0] - 0.5));
    this.me = new End(); this.old = [];
    this.coming = true; this.t = this.away = 0; this.heard = 0; this.said = false; this.wasN = 0;
    this.view = g.store.data.camera.foot;
    this.cam.k = 0; this.cam.p.copy(C.position); this.cam.q.copy(C.quaternion);
    const best = g.games.best('tennis');
    this.note = best && best > 4 ? `Best rally ${best}` : 'Swing when the ring turns gold';
    P.autoRun = false;
    marks.over(court);
    this.g.act = this.act;
  }

  /** Everything back as it was: the racket on its post, the picture, the feet on the ground. */
  private end() {
    const y = this.yard, f = this.frame, { g } = this, P = g.player;
    if (!y || !f) return;
    this.count();
    const r = this.rally, m = y.mate, c = f.court, [hx, hz] = c.world(1.6 * f.end, -c.side * (c.w - 0.6));
    [m.x, m.z] = f.world(r.far.x, r.far.z);
    m.spot = c; m.home = [hx, c.at(hx, hz), hz]; // by the net again, on his side
    this.yard = this.frame = null;
    this.old = [];
    for (let i = 0; i < KIT; i++) y.cast.hide(i);
    for (let i = 0; i < 4; i++) y.cues.hide(i);
    marks.over(null);
    g.stage.camera.near = 0.12; g.stage.zoom = 0; g.stage.lens();
    g.store.data.camera.foot = this.view;
    g.rig.cut();
    P.vx = P.vy = P.vz = 0; P.pitch = 0; P.autoRun = false;
    P.eyeY = P.y + EYE;
  }
  /** Put the rally into the books. */
  private count() { const n = this.rally.n; if (n > 0) this.g.games.result('tennis', n); this.rally.n = 0; }

  private update(dt: number) {
    const { g } = this, input = g.input, r = this.rally, f = this.frame!, P = g.player;
    this.t += dt;
    if (input.hit('KeyE')) { input.eat('KeyE'); g.act = null; this.end(); return; }
    let [mx, mz] = input.move();
    mz = max(-1, min(1, mz + (input.held('ArrowRight') ? 1 : 0) - (input.held('ArrowLeft') ? 1 : 0)));
    if (this.coming) {
      // Jog to the baseline, until a key says otherwise.
      const dx = -L - 0.6 - r.near.x, dz = -r.near.z, d = hypot(dx, dz), slow = min(1, d);
      if (d < 0.35 || (hypot(mx, mz) > 0.3 && r.near.x < -L + 5) || this.t > 4) this.coming = false; else { mx = (dx / d) * slow; mz = (dz / d) * slow; }
    }
    const was = r.phase;
    if (input.hit('Space') && this.t > 0.45) {
      if (r.phase === 'over' && r.t - r.since > 0.45 && r.path) { this.old.push({ path: r.path, frame: f }); if (this.old.length > OLD) this.old.shift(); }
      r.press(input.touch ? 0.045 : 0.015);
      if (was === 'live') sound.whoosh();
    }
    if (!this.coming) r.rush = 1;
    // Whoever keeps walking out of the court while no ball is in play has had enough.
    const out = !this.coming && r.phase !== 'live' && r.phase !== 'toss' && ((mx < -0.5 && r.near.x < 0.05 - L - r.back) || (abs(mz) > 0.5 && mz * r.near.z > 0 && abs(r.near.z) > r.wide - 0.05));
    this.away = out ? this.away + dt : 0;
    if (this.away > 1) { g.act = null; this.end(); return; }
    // Once back from the net he stays in the back half of the court.
    r.inside = max(5.5, min(r.inside, r.near.x + L + 0.02));
    r.step(dt, mx, mz);
    if (r.phase === 'toss' && was !== 'toss') { this.heard = 0; this.said = false; this.wasN = 0; }
    this.listen(r, f, 1);
    this.fresh += dt;
    if (r.n && r.n !== this.wasN) { this.wasN = r.n; this.fresh = 0; this.record = r.n > (g.games.best('tennis') ?? 1e9); this.note = `Rally ${r.n}`; }
    if (r.phase === 'over' && !this.said) {
      this.said = true;
      const n = r.n, best = g.games.best('tennis') ?? 0;
      this.note = `${WHY[r.lost] ?? 'Lost it'}, ${n === 1 ? 'one stroke' : `${n} strokes`}${n > best && best > 1 ? ', a new best' : ''}`;
      if (r.lost === 'net' && r.path?.net) { const q = r.path.at(r.path.net), [x, z] = f.world(0, q.z); NETS.uCaught.value.set(x, z, 0, f.end * (r.turn === -1 ? 1 : -1)); }
      this.count();
    }
    this.act.keys = r.phase === 'live' ? HIT : SERVE;
    this.act.note = this.note;
    // The player is where the figure is, for the map and for what comes after.
    [P.x, P.z] = f.world(r.near.x, r.near.z);
    P.y = f.y(r.near.x, r.near.z); P.vx = P.vy = P.vz = 0; P.grounded = true;
    P.eyeY = P.y + EYE;
    P.yaw = f.yaw(1);
  }

  /** Strokes and bounces, heard as they pass. */
  private listen(r: Rally, f: Frame, loud: number, from = this.heard) {
    const P = r.path, now = r.t;
    let last = from;
    if (P) P.legs.forEach((l, i) => {
      if (l.t <= from || l.t > now) return;
      last = l.t;
      const [x, z] = f.world(l.x, l.z), n = audio.near(x, z, 48) * loud;
      if (!i) { const s = [r.near.stroke, r.far.stroke].find((q) => q && abs(q.at - l.t) < 0.05); sound.strings(s?.clean ?? 1, max(n, 0)); } else if (P.net === l.t) sound.tape(n); else { sound.felt(abs(l.vy) / 0.69, n); if (loud === 1) marks.add(x, z, 0.09); }
    });
    if (loud === 1) this.heard = max(from, last);
    return max(from, last);
  }

  /** Behind the baseline and above it, following the player halfway. */
  private look(dt: number, cam: THREE.PerspectiveCamera) {
    const { g, cam: c } = this, f = this.frame;
    if (!f) return false;
    const r = this.rally, st = g.stage, tall = cam.aspect < 0.9, ground = f.y(0, 0), back = tall ? 10.5 : 8.8, up = tall ? 6.2 : 4.9;
    c.z = this.t < 0.1 ? r.near.z * 0.4 : c.z + (r.near.z - c.z) * (1 - Math.exp(-4 * dt));
    c.k = min(1, c.k + dt / 0.9);
    const out = r.near.x + L + 0.6; // in front of his usual place, or behind it: then the picture backs off with him
    const [x, z] = f.world(-L - back + out * (out > 0 ? 0.25 : 0.95), c.z * (tall ? 0.85 : 0.62)), [tx, tz] = f.world(1 + min(0, out) * 0.8, c.z * (tall ? 0.35 : 0.22)), k = smooth(0, 1, c.k);
    to.set(x, ground + up, z);
    aim.lookAt(to, target.set(tx, ground + (tall ? 0 : -1.5), tz), UP);
    turn.setFromRotationMatrix(aim);
    cam.position.lerpVectors(c.p, to, k); cam.quaternion.slerpQuaternions(c.q, turn, k);
    // A longer lens. The near plane comes out so that trees and lamps behind the baseline do not stand in the picture.
    // The stage widens or narrows the setting to the shape of the screen, so that is taken out again.
    const fov = g.settings.fov, base = (cam.fov * fov) / (fov + st.zoom), high = tall ? (atan(0.325 / cam.aspect) * 360) / PI : 33 * min(1.25, max(1, 1.6 / cam.aspect)), want = (high * fov) / base - fov;
    st.zoom += (want - st.zoom) * (1 - Math.exp(-5 * dt));
    cam.near = c.k < 0.6 ? 0.12 : 6.4;
    st.lens();
    return true;
  }

  private pose(dt: number) {
    const f = this.frame, y = this.yard, r = this.rally;
    if (!f || !y) return;
    const A = this.g.avatar;
    this.me.draw(dt, r, r.near, f, A as unknown as Puppet, y.cast, -1, 0);
    y.mate.end.draw(dt, r, r.far, f, y.mate.body, y.cast, MATE, MATE + PARTS - 1);
    [y.mate.x, y.mate.z] = f.world(r.far.x, r.far.z);
    this.balls(y, f, r);
  }

  private balls(y: Yard, f: Frame, r: Rally) {
    const q = { x: 0, y: 0, z: 0 }, c = y.cues, cam = this.g.stage.camera, put = (i: number) => { const [x, z] = f.world(q.x, q.z), g = f.y(q.x, q.z), k = seen(x, g + q.y, z, cam); y.cast.put(BALLS + i, x, g + q.y, z, spin, k); return [x, g, z, k] as const; };
    const s = r.near.stroke, A = this.g.avatar;
    if (r.path) r.path.at(r.t, q); else {
      // In the left hand until it is let go in front of the racket.
      const h = A.hand(1).position, k = r.phase === 'toss' && s ? smooth(-0.3, 0, r.t - s.at) : 0, w = H.copy(h).applyMatrix4(A.root.matrixWorld), [lx, lz] = f.local(w.x, w.z), ly = w.y - f.y(lx, lz) - 0.05;
      q.x = lx + ((s?.x ?? lx) - lx) * k; q.z = lz + ((s?.z ?? lz) - lz) * k; q.y = ly + ((s?.y ?? ly) - ly) * k + 0.55 * k * (1 - k) * 2;
    }
    spin.setFromAxisAngle(UP, r.t * 9);
    const [x, g, z, size] = put(0);
    this.old.forEach((o, i) => { o.path.at(1e4, q); const [a, b] = o.frame.world(q.x, q.z); const h = o.frame.y(q.x, q.z) + q.y; y.cast.put(BALLS + 1 + i, a, h, b, spin, seen(a, h, b, cam)); });
    for (let i = this.old.length; i < OLD; i++) y.cast.hide(BALLS + 1 + i);
    // Its shadow, where it is going to land, and the moment to swing.
    const P = r.path, h = y.cast.height(BALLS), up = P ? max(0, h - g) : 0, line = (px: number, half: number, x: number, y: number, z: number) => min(0.17, max(0.045, px / (pixels(x, y, z, cam) * half)));
    if (P && up > 0.05) c.show(SHADE, x, g + 0.03, z, 0.1 + 0.03 * size + up * 0.05, 0.85 / (1 + up * 0.35)); else c.hide(SHADE);
    const mine = r.phase === 'live' && r.turn === 1 && P && P.net === null;
    if (mine && r.t < P.bounce(1)) { P.at(P.bounce(1), q); const [a, b] = f.world(q.x, q.z), y0 = f.y(q.x, q.z) + 0.03, w = 0.36 + (P.bounce(1) - r.t) * 0.28; c.show(LAND, a, y0, b, w, 0.5 * smooth(0, 0.35, r.t - P.legs[0].t), line(1.4, w, a, y0, b)); } else c.hide(LAND);
    // The ring closes on the ball, turns gold when it is time, and is gone soon after.
    const due = mine ? P.when(r.near.x + 0.35) : null, left = due === null ? 9 : due - SWING - r.t;
    if (left < 0.75 && left > -0.12 && !(r.near.stroke && r.t < r.near.stroke.at + 0.2)) { const w = 0.08 * size + max(0, left) * 1.25; c.show(RING, x, h, z, w, smooth(0.75, 0.45, left) * smooth(-0.12, -0.05, left), line(1.9, w, x, h, z), smooth(0.1, 0.06, left)); } else c.hide(RING);
    // The count, chalked into the left service box, where no line runs through it, or trodden into the snow.
    const n = this.wasN, u = -L * 0.27, v = -f.court.w * 0.375, [a, b] = f.world(u, v);
    if (n > 1) c.show(CHALK, a, f.y(u, v) + 0.02, b, 0.62 + 0.06 * (1 - smooth(0, 0.25, this.fresh)), (this.record ? 0.42 : 0.28) + 0.3 * (1 - smooth(0, 0.5, this.fresh)), n, U.uSnow.value > 0.4 ? -1 : this.record ? 0.9 : 0, f.yaw(1)); else c.hide(CHALK);
  }

  // ------------------------------------------------------------------ always --
  private each(dt: number) {
    const { g } = this, P = g.player;
    if (!this.yards.length) return;
    const on = g.act === this.act;
    // A menu ends the rally, but not the game: afterwards the ball is in the hand again.
    if (on && !g.input.active && this.rally.phase !== 'ready') { this.count(); this.rally.reset(); this.wasN = 0; this.note = ''; this.act.keys = SERVE; this.act.note = ''; if (this.yard && this.frame) this.balls(this.yard, this.frame, this.rally); }
    // The Look tab shows the player from close up.
    if (on && g.studio !== null && g.stage.camera.near > 1) { g.stage.camera.near = 0.12; g.stage.camera.updateProjectionMatrix(); }
    for (const y of this.yards) {
      const d = hypot(y.group.x - P.x, y.group.z - P.z) - y.group.r, near = d < 110, playing = on && y === this.yard;
      const p = y.pair;
      // They come and go only while the player is far enough away not to see it.
      if (p && (d > 45 || p.fresh)) { p.on = d < 150 && this.fair && p.court.off(P.x, P.z) > 4; p.fresh = false; }
      y.cast.mesh.visible = near || !!p?.on;
      if (!y.cast.mesh.visible) continue;
      y.cast.range(playing ? 0 : y.count.mine, p?.on ? y.count.pair : y.count.mate);
      if (!playing) this.idle(y, dt);
      this.deal(y, playing ? this.frame!.court : null);
      if (p?.on) {
        const r = p.rally, q = { x: 0, y: 0, z: 0 };
        r.wait = p.court.off(P.x, P.z) < 1; // not while somebody stands in the way
        r.step(min(dt, 0.05));
        p.ends[0].draw(dt, r, r.near, p.frame, p.bodies[0], y.cast, PAIR, PAIR + PARTS - 1);
        p.ends[1].draw(dt, r, r.far, p.frame, p.bodies[1], y.cast, PAIR + PARTS, PAIR + PARTS * 2 - 1);
        const s = r.near.stroke;
        if (r.path) r.path.at(r.t, q); else { q.x = s?.x ?? r.near.x + 0.4; q.y = 1; q.z = s?.z ?? r.near.z - 0.2; }
        const [x, z] = p.frame.world(q.x, q.z);
        const h = p.frame.y(q.x, q.z) + q.y;
        y.cast.put(PAIR + PARTS * 2, x, h, z, spin, seen(x, h, z, g.stage.camera));
        p.heard = this.listen(r, p.frame, 0.6, p.heard);
        if (p.heard > r.t) p.heard = r.t;
      }
      if (g.act || !g.settled || !g.garage.walking || P.swimming || d > 3) continue;
      for (const c of y.courts) {
        if (c.off(P.x, P.z) > 1.5 || abs(P.y - c.at(P.x, P.z)) > 1.2 || (p?.on && p.court === c)) continue;
        // By the racket on its post, or anywhere along the net.
        const [u, v] = c.local(P.x, P.z), e = postAt(c), a = hypot(u, v - c.side * e), b = hypot(u, max(0, abs(v) - e));
        if (a < 2.4 || b < 1.4) g.prompts.offer({ label: 'Take the racket', dist: min(a, b + 0.4), act: () => this.start(y, c) });
      }
    }
  }
  /** A racket and two balls at the net posts of the nearest courts. */
  private deal(y: Yard, taken: Court | null) {
    const P = this.g.player, k = y.dealt, far = (c: Court) => hypot(c.x - P.x, c.z - P.z), pair = !!y.pair?.on;
    if (hypot(P.x - k.x, P.z - k.z) < 3 && k.taken === taken && k.pair === pair) return;
    k.x = P.x; k.z = P.z; k.taken = taken; k.pair = pair;
    const near = y.courts.filter((c) => !(y.pair?.on && y.pair.court === c)).sort((a, b) => far(a) - far(b)); // the two far away brought their own
    for (let i = 0; i < KITS; i++) {
      const c = near[i], r = KIT + i * 2;
      if (!c) { y.cast.hide(r); y.cast.hide(r + 1); continue; }
      const v = c.side * (postAt(c) + 0.05), [x, z] = c.world(0.1 * c.side, v), h = c.y(0, v);
      spin.setFromAxisAngle(UP, c.a + (c.side < 0 ? PI : 0));
      y.cast.put(r + 1, x, h, z, spin);
      if (c === taken) y.cast.hide(r); else y.cast.put(r, x, h + 0.005, z, spin.multiply(LEAN));
    }
  }

  /** Weather and time for other people to play in. */
  private get fair() { const q = this.g.stage.conditions; return this.g.settings.life > 0 && !this.cold && U.uLeaf.value > 0.6 && U.uNight.value < 0.35 && q.rain < 0.05 && q.snow < 0.05; }

  /** The partner while nobody plays: he stands by the net, looks up when somebody comes, and strolls back after a game. */
  private idle(y: Yard, dt: number) {
    const { g } = this, m = y.mate, P = g.player, dx = m.home[0] - m.x, dz = m.home[2] - m.z, d = hypot(dx, dz), v = d > 0.25 ? min(1.35, d * 2) : 0, close = hypot(P.x - m.x, P.z - m.z) < 6 && abs(P.y - m.home[1]) < 3;
    const to = v ? atan2(-dx, -dz) : close ? atan2(m.x - P.x, m.z - P.z) : m.spot.yaw(1) + 0.9;
    m.yaw += turnTo(m.yaw, to) * (1 - Math.exp(-5 * dt));
    if (d > 0.05) { m.x += (dx / d) * min(d, v * dt); m.z += (dz / d) * min(d, v * dt); }
    // Racket hanging from the right hand, the other one free.
    const t = U.uTime.value, h = m.end.hold, w = IDLE;
    w.hand = [0.06 + 0.02 * sin(t * 0.7), 0.82, 0.27]; w.dir = [0.35, -0.93, 0.1]; w.left = [0.05, 0.85, -0.26]; w.twist = 0.06 * sin(t * 0.43); w.crouch = 0;
    blend(h, w, 1 - Math.exp(-7 * dt));
    // He makes room for somebody who walks right through him.
    const px = m.x - P.x, pz = m.z - P.z, pd = hypot(px, pz);
    if (pd < 0.6 && pd > 0.01 && abs(P.y - m.home[1]) < 1.5) { m.x += (px / pd) * (0.6 - pd); m.z += (pz / pd) * (0.6 - pd); }
    const c = m.spot.off(m.x, m.z) === 0 ? m.spot : y.courts.find((q) => q.off(m.x, m.z) === 0), yy = c ? c.at(m.x, m.z) : m.home[1];
    swing(m.body, dt, m.x, yy, m.z, m.yaw, m.yaw, v < 0.2 ? 0 : v, h, y.cast, MATE + PARTS - 1);
    m.body.show(y.cast, MATE);
  }
}
/** How many pixels of the page a metre takes up over there. */
const pixels = (x: number, y: number, z: number, cam: THREE.PerspectiveCamera) => innerHeight / (2 * tan((cam.fov * PI) / 360) * max(1, hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z)));
/** A real ball is a dot from across the court. It is drawn larger the farther away it is, and on small screens. */
const seen = (x: number, y: number, z: number, cam: THREE.PerspectiveCamera) => min(3.4, max(1.25, 7 / (0.068 * pixels(x, y, z, cam))));
/** A racket against a post: tilted toward it, and turned a little. */
const LEAN = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.5, 0)));
const RED = 0xc8432f;
const IDLE = ready();
const to = new THREE.Vector3(), target = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), aim = new THREE.Matrix4(), turn = new THREE.Quaternion(), spin = new THREE.Quaternion(), H = new THREE.Vector3();
