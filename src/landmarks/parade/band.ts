import * as THREE from 'three';
import type { Beat } from '../../anim/mover';
import { decalMaterial } from '../../render/materials';
import { People, WEAR, type Folk, type Person } from '../../render/people';
import type { World } from '../../world/world';
import { DISPLAY, paint } from '../../game/art';
import { DRUM, LANTERNS, POLE, pole, shako, strap } from './brass';
import { Playing, type Kind } from './holds';
import { March } from './march';
import { slideFor, type Voice } from './score';
import { Parts } from './parts';
import { spot, Trail, under, WIDE, type Spot } from './trail';

const { hypot, abs, min, max, sin, cos, atan2, exp, PI } = Math;
const wrap = (a: number) => atan2(sin(a), cos(a)), ease = (k: number) => { const t = max(0, min(1, k)); return t * t * (3 - 2 * t); };
/** Six ranks of three, the first one in front; left, middle, right. */
const ORDER: [Kind, Voice, number][][] = [
  [['trombone', 'bone', 1], ['trombone', 'bone', 0], ['trombone', 'bone', 1]], [['trumpet', 'trumpet', 0], ['trumpet', 'trumpet', 0], ['trumpet', 'trumpet', 1]], [['trumpet', 'trumpet', 1], ['trumpet', 'trumpet', 0], ['trumpet', 'trumpet', 1]],
  [['piccolo', 'piccolo', 0], ['piccolo', 'piccolo', 0], ['piccolo', 'piccolo', 0]], [['snare', 'snare', 0], ['bass', 'bass', 0], ['snare', 'snare', 0]], [['tuba', 'tuba', 0], ['cymbals', 'cymbal', 0], ['tuba', 'tuba', 0]],
];
export const RANK = 1.2, MANY = 18, LONG = 5 * RANK;
/** Gil, in the middle of the first rank; the one with the frozen trumpet; the tubas. */
export const GIL = 1, FROZEN = 3, TUBAS = [15, 17] as const;
const SKINS = [0xf3cfb3, 0xe3ad88, 0xc78a5f, 0x9a6038, 0x704327, 0x4b2c1c], HAIRS = [0x1f1a19, 0x2c1f18, 0x4e3020, 0x7a5232, 0xa9a7a3, 0xa9a7a3, 0xa5482a], NAVY = 0x22325a, DARK = 0x1c2947;
const uniform = (i: number): Folk => ({ skin: SKINS[(i * 5 + (i >> 2)) % 6], hair: HAIRS[(i * 3 + (i >> 1)) % 7], top: NAVY, low: DARK, accent: 0xf4f1e6, wear: WEAR.coat | (i % 4 === 2 ? WEAR.longHair : 0) });

export interface Man {
  i: number; p: Person; play: Playing; kind: Kind; voice: Voice; desk: number; file: number; rank: number; beat: Beat;
  /** Metres behind the head of the band, how far beside the path, and how narrow it is there. */
  s: number; o: number; pinch: number; at: Spot; vx: number; vz: number;
  /** Goes by himself to a place, and stands there looking this way. */
  goal: { x: number; z: number; yaw: number; pace: number } | null; there: boolean;
  /** Swing of the lantern: angle and speed, ahead and to the side. */
  sway: [number, number, number, number];
  far: number;
}
const M = new THREE.Matrix4(), N = new THREE.Matrix4(), T = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0), REST = new THREE.Matrix4().makeTranslation(0, -1.175, 0), HEADS = new THREE.Matrix4().makeTranslation(0.008, 1.475, 0);
const HANDS = [new THREE.Matrix4().makeTranslation(0.05, 0.865, 0.265), new THREE.Matrix4().makeTranslation(0.05, 0.865, -0.265)] as const, NEXT = { to: 9, since: 9, v: 0, n: 0 };

/** What the band does with instruments and eyes. */
export type Air = 'rest' | 'play';

/** Eighteen musicians, their instruments, and the way they walk. Who leads them, and where, is up to others. */
export class Band {
  readonly people = new People(26, 190, 62);
  readonly men: Man[] = [];
  readonly root = new THREE.Group();
  readonly march: March;
  trail: Trail;
  /** Where the first rank is on the path, and how fast it goes. */
  head = 0; v = 0;
  private parts: Parts; private slots: { main: number; slide: number; hands: [number, number]; hat: number; strap: number; pole: number; lamp: number }[] = [];
  private day = 0; private drum: THREE.Mesh;
  /** Everybody looks this way: turned to the left, radians. */
  face = 0; look = 0.03;
  /** A bow, 0 to 1. */
  bow = 0;
  /** Marking time: how high the feet go. */
  mark = 0;
  /** Lanterns, 0 or 1. */
  lamps = false;
  /** Instruments up without music, such as before the first note. */
  ready = false;
  /** How wet they are, 0 to 1. */
  wet = 0;
  /** Everybody marches round by themselves: a closed path of this length that begins at `ringAt`. */
  ring = 0; private ringAt = 0;
  /** In the middle of a stride the feet of all go with the music; without, everybody walks as they like. */
  step = true;
  /** Lets somebody walk through: the player, who has turned round. */
  yields: { x: number; z: number } | null = null;
  readonly solid: { x: number; y: number; z: number; vx: number; vz: number; r: number }[] = [];

  constructor(private W: World, scene: THREE.Object3D, phone: boolean, crossing?: (x: number, z: number, tx: number, tz: number) => number) {
    this.march = new March(phone); this.trail = new Trail(W, crossing); this.crossing = crossing;
    const list: ReturnType<typeof shako>[] = [], put = (s: ReturnType<typeof shako>) => list.push(s) - 1;
    ORDER.forEach((r, rank) => r.forEach(([kind, voice, desk], f) => {
      const i = this.men.length, play = new Playing(kind), q = play.plan, beat: Beat = { at: 0, rate: 1, mark: 0 };
      const p = this.people.add({ x: 0, y: 0, z: 0, folk: uniform(i), scale: 0.97 + 0.07 * ((i * 0.618) % 1), phase: (i * 0.381) % 1, mode: 'stand', style: 'parade' }); p.over = play; p.lives = true; p.silent = i % 6 !== 0; p.beat = beat;
      this.men.push({ i, p, play, kind, voice, desk, file: f - 1, rank, beat, s: 0, o: (f - 1) * WIDE, pinch: 0, at: spot(), vx: 0, vz: 0, goal: null, there: true, sway: [0, 0, 0, 0], far: 0 });
      this.solid.push({ x: 0, y: 0, z: 0, vx: 0, vz: 0, r: kind === 'bass' ? 0.5 : 0.36 });
      this.slots.push({ main: q.body ? put(q.body()) : -1, slide: q.slides ? put(q.slides()) : -1, hands: q.hands ? [put(q.hands[0]()), put(q.hands[1]())] : [-1, -1], hat: put(shako()), strap: put(strap()), pole: -1, lamp: -1 });
    }));
    // The lanterns last: by day the graphics card does not hear of them.
    this.day = list.length; this.men.forEach((m) => { const s = this.slots[m.i]; s.pole = put(pole()); s.lamp = put(LANTERNS[(m.i * 5 + m.rank) % 6]()); });
    this.parts = new Parts(list); this.drum = head(); this.root.add(this.people.root, this.parts.mesh, this.drum); scene.add(this.root);
  }
  private crossing?: (x: number, z: number, tx: number, tz: number) => number;
  get triangles() { return this.parts.triangles; }

  /** Stand in ranks at the end of a path that comes in a straight line from behind. */
  form(x: number, z: number, yaw: number, y = this.W.surface(x, z).y) {
    const T0 = (this.trail = new Trail(this.W, this.crossing)), fx = -sin(yaw), fz = -cos(yaw), pts: [number, number, number][] = []; let h = y;
    for (let d = 0; d <= 9.6; d += 0.4) { const u = x - fx * d, w = z - fz * d, q = under(this.W, u, w, h); h = abs(q - h) < 0.7 ? q : h; pts.push([u, h, w]); }
    for (const p of pts.reverse()) T0.add(...p);
    this.head = T0.end; this.v = 0; this.ring = 0; this.settle();
  }
  /** Everybody at once to where they belong. */
  settle() { for (const m of this.men) { m.goal = null; m.there = true; m.pinch = 0; m.at.i = 0; this.place(m, 0, true); m.p.speed = 0; } }

  /** Where one of them is on the path. */
  private place(m: Man, dt: number, jump = false) {
    const t = this.trail, late = m.kind === 'tuba' ? this.march.lag * 0.9 : 0; let s = this.head - m.rank * RANK - m.pinch * (m.file ? (m.file > 0 ? 0.42 : 0.8) : 0) - late;
    if (this.ring) { const L = this.ring; s = this.ringAt + ((((s - this.ringAt) % L) + L) % L); }
    s = max(t.start, s); m.s = s; const a = t.at(s, m.at), p = m.p;
    // Beside the path as far as there is room, and behind each other where there is none.
    const room = m.file ? t.narrow(s, m.file, a.i) : WIDE, want = m.file * min(WIDE, room), k = jump ? 1 : 1 - exp(-(abs(want) < abs(m.o) ? 3.6 : 1.6) * dt); m.pinch += (1 - min(1, room / WIDE) - m.pinch) * (jump ? 1 : 1 - exp(-1.1 * dt)); m.o += (want - m.o) * k;
    let o = m.o; const you = this.yields;
    if (you) { const dx = you.x - p.x, dz = you.z - p.z; if (hypot(dx, dz) < 1.1) { const side = dx * -a.tz + dz * a.tx, r = m.file > 0 || (!m.file && side < 0) ? a.r : -a.l; o += (r - o) * ease((1.1 - hypot(dx, dz)) / 0.6) * 0.7; } }
    // Round a post, in a curve that begins a pace before it.
    if (m.file) for (const q of this.W.collision.columns(a.x, a.z, 1.5)) {
      const dx = q.x - a.x, dz = q.z - a.z, side = (dx * -a.tz + dz * a.tx) * m.file, along = (dx * a.tx + dz * a.tz) / 1.3; if (side <= 0 || abs(along) >= 1 || q.y1 < a.y + 0.4 || q.y0 > a.y + 1.8) continue;
      const most = max(0, side - (q.r + 0.34)), b = 1 - along * along, bulge = b * b * (3 - 2 * b); if (o * m.file > most) o += (most * m.file - o) * min(1, bulge * 1.25);
    }
    const x = a.x - a.tz * o, z = a.z + a.tx * o, yaw = atan2(-a.tx, -a.tz), h = under(this.W, x, z, a.y), y = abs(h - a.y) < 0.5 ? h : a.y;
    m.vx = dt > 0 && !jump ? (x - p.x) / dt : 0; m.vz = dt > 0 && !jump ? (z - p.z) / dt : 0; const v = hypot(m.vx, m.vz);
    p.x = x; p.y = y; p.z = z; p.speed = v;
    const to = v > 0.5 ? atan2(-m.vx, -m.vz) : yaw, d = wrap(to - p.yaw); if (jump) p.yaw = yaw; else p.yaw += d * (1 - exp(-(v > 0.5 ? 9 : 4) * dt));
  }

  /** Close the path behind the last rank: from here on they follow themselves. `from` is where on the path the ring begins, and it is so `long`. */
  close(from: number, long: number) { this.ringAt = from; this.ring = long; }

  /** Send somebody to a place of their own. */
  send(m: Man, x: number, z: number, yaw: number, pace = 1.45) { m.goal = { x, z, yaw, pace }; m.there = false; }
  private walk(m: Man, dt: number) {
    const p = m.p, g = m.goal!, dx = g.x - p.x, dz = g.z - p.z, d = hypot(dx, dz), v0 = hypot(m.vx, m.vz), want = d < 0.02 ? 0 : min(g.pace, max(0.35, d * 2.2)), v = v0 + max(-3 * dt, min(2.2 * dt, want - v0));
    if (d < max(0.04, v * dt)) { p.x = g.x; p.z = g.z; m.vx = m.vz = 0; m.there = true; p.speed = 0; p.yaw += wrap(g.yaw - p.yaw) * (1 - exp(-3.5 * dt)); } else {
      m.there = false; const to = atan2(-dx, -dz), t = wrap(to - p.yaw), turn = d < 0.6 ? 14 : 5; p.yaw += t * (1 - exp(-turn * dt)); const k = d < 0.6 ? 1 : max(0, cos(t)); m.vx = (dx / d) * v * k; m.vz = (dz / d) * v * k; p.x += m.vx * dt; p.z += m.vz * dt; p.speed = v * k;
    }
    const y = under(this.W, p.x, p.z, p.y); if (abs(y - p.y) < 0.9) p.y += (y - p.y) * (abs(y - p.y) > 0.05 ? 1 : 1 - exp(-20 * dt));
  }

  /** One frame. `v` is how fast the head goes. */
  update(dt: number, v: number, bpm: number, cam: { x: number; y: number; z: number }) {
    const M0 = this.march, frozen = M0.frozen;
    this.v = v; this.head += v * dt; if (this.ring && this.head > this.ringAt + this.ring * 3) this.head -= this.ring;
    M0.update(dt, bpm);
    const b = M0.b, rate = M0.bpm / 120; let wet = 0;
    for (const m of this.men) {
      const p = m.p, P = m.play; if (dt > 0) { if (m.goal) this.walk(m, dt); else this.place(m, dt); }
      const late = 0.018 * sin(m.i * 2.4); m.beat.at = (b + 1) / 2 + late * rate; m.beat.rate = rate; m.beat.mark = this.mark * (0.85 + 0.3 * ((m.i * 0.37) % 1)); p.beat = this.step && (!m.goal || m.there && this.mark > 0) ? m.beat : null;
      const q = this.solid[m.i]; q.x = p.x; q.y = p.y; q.z = p.z; q.vx = m.vx; q.vz = m.vz; if (p.hidden) q.y = -99;
      wet = max(wet, max(0, min(1, (this.W.surface(p.x, p.z).water ? this.W.surface(p.x, p.z).y - p.y - 0.5 : 0) / 0.6)));
      m.far = hypot(p.x - cam.x, p.y - cam.y, p.z - cam.z); p.simple = m.far > (this.lamps ? 8 : 17); p.unseen = hypot(p.x - cam.x, p.z - cam.z) < 0.75 && abs(cam.y - p.y - 1) < 1.5;
      if (dt > 0) this.act(m, P, dt, b, frozen);
    }
    this.wet += (wet - this.wet) * (1 - exp(-3 * dt));
    this.people.update(cam);
    this.hang(dt, cam);
  }

  /** Hands, lips and trunk of one of them. */
  private act(m: Man, P: Playing, dt: number, b: number, frozen: boolean) {
    const H = this.march, cold = frozen && m.i === FROZEN, note = H.mode === 'play' && P.plan.hold ? H.note(m.voice, m.desk, 0.5) : null;
    let up = this.ready || H.up(m.voice); if (H.practice >= 0 && m.i === 4) up = true;
    if (cold && H.mode === 'play') up = !!note && note.n % 12 === 5;
    P.up += max(-2.6 * dt, min((cold ? 6 : 2.6) * dt, (up ? 1 : 0) - P.up));
    if (m.kind === 'trombone') { const n = H.note('bone', m.desk, 0.14), to = n && P.up > 0.7 ? slideFor(n.n) : 0; P.out += (to - P.out) * (1 - exp(-(n?.smear ? 9 : 22) * dt)); }
    if (P.plan.hands) {
      if (m.kind === 'snare') for (const i of [0, 1] as const) { const r = H.reach('snare', NEXT, H.mode === 'play' ? (n) => Math.round(n.t * 4) % 2 === i : (n) => (n.t % 2 === 1) === !!i); P.lift[i] = swing(r.to, r.since, 0.34, 0.16) * (0.25 + 0.75 * r.v); }
      else if (m.kind === 'bass') for (const i of [0, 1] as const) { const r = H.reach('bass', NEXT, (n) => (n.t % 4 >= 2) === !!i); P.lift[i] = max(0.06, swing(r.to, r.since, 0.95, 0.5) * (0.3 + 0.7 * r.v)); }
      else { const r = H.reach('cymbal', NEXT); P.lift[0] = max(0.12, swing(r.to, r.since, 0.8, 0.5) * (0.45 + 0.55 * r.v)); }
    }
    // The trunk goes from side to side with the steps; in the second part of the march the bells swing out together.
    const loud = H.mode === 'play', part = loud ? part_(H) : '', swings = part === 'B' && (m.voice === 'trumpet' || m.voice === 'bone'), k = 1 - exp(-10 * dt), turn = (swings ? 0.24 * sin((PI * b) / 2) : 0) + 0.02 * sin(b * 0.7 + m.i), tip = (loud || H.mode === 'mark' ? 0.035 : 0.008) * cos(PI * b + 0.3);
    P.turn += (turn - P.turn) * k; P.tip += (tip - P.tip) * k; P.bow += (this.bow * 0.75 - P.bow) * (1 - exp(-7 * dt));
    P.face += (this.face + (this.face ? 0 : 0.05 * sin(b * 0.31 + m.i * 1.7)) - P.face) * (1 - exp(-13 * dt)); P.look += (this.look - P.look) * (1 - exp(-6 * dt));
  }

  /** Put everything where hands and chests are. */
  private hang(dt: number, cam: { x: number; y: number; z: number }) {
    const { parts: D, people: C } = this; D.only(this.lamps ? D.n : this.day);
    for (const m of this.men) {
      const p = m.p, s = this.slots[m.i], gone = p.hidden || p.unseen || m.far > 185;
      if (gone) { for (const k of [s.main, s.slide, ...s.hands, s.hat, s.strap, s.pole, s.lamp]) if (k >= 0) D.hide(k); if (m.kind === 'bass') this.drum.visible = false; continue; }
      const own = T.compose(V.set(p.x, p.y, p.z), Q.setFromAxisAngle(UP, p.yaw + PI / 2), ONE).scale(V.setScalar(p.scale)), near = C.bone(p, 'chest', M);
      const chest = near ? M : M.copy(own).multiply(N.makeTranslation(0, 1.175, 0)); if (!near) m.play.sample(0, IDLE);
      if (s.main >= 0) { N.copy(chest).multiply(m.play.rel); D.set(s.main, N); if (m.kind === 'bass') { this.drum.visible = true; this.drum.matrix.copy(N); } if (s.slide >= 0) { N.multiply(SHIFT.makeTranslation(m.play.out, 0, 0)); D.set(s.slide, N); } }
      N.copy(chest).multiply(REST); D.set(s.strap, N);
      if (this.lamps) {
        D.set(s.pole, N); V.set(...POLE).applyMatrix4(N); const w = m.sway, ax = hypot(m.vx, m.vz); // the lantern hangs from the end of its stick and swings behind the steps
        if (dt > 0) { const n = min(4, Math.ceil(dt / 0.02)), h = dt / n; for (let e = 0; e < n; e++) { w[1] += (-34 * (w[0] - 0.05 * min(1, ax)) - 2.2 * w[1] + 2.4 * sin(PI * 2 * this.march.b / 2 * 2) * min(1, ax)) * h; w[0] += w[1] * h; w[3] += (-34 * w[2] - 2.2 * w[3] + 3.2 * sin(PI * this.march.b + m.i) * min(1, ax)) * h; w[2] += w[3] * h; } }
        N.compose(V, Q.setFromEuler(E.set(w[2], p.yaw + PI / 2, w[0], 'YZX')), ONE); D.set(s.lamp, N);
      } else { D.hide(s.pole); D.hide(s.lamp); }
      N.copy(own).multiply(HEADS); if (near) C.bone(p, 'head', N); D.set(s.hat, N);
      for (const i of [0, 1] as const) if (s.hands[i] >= 0) { N.copy(own).multiply(HANDS[i]); if (near) C.bone(p, i ? 'handL' : 'handR', N); D.set(s.hands[i], N); }
    }
    void cam; D.send();
  }

  /** Where the sound comes from: every voice from the middle of those who have it. `far` is how far a tuba is heard. */
  hear(x: number, z: number, yaw: number, under_ = 0, range = 95) {
    const S = this.march.sound; if (!S) return 0; let loudest = 0;
    const F = S.from.bind(S), rx = cos(yaw), rz = -sin(yaw);
    for (const v of VOICE) {
      let sx = 0, sz = 0, n = 0, best = 1e9; for (const m of this.men) if (m.voice === v && !m.p.hidden) { sx += m.p.x; sz += m.p.z; n++; best = min(best, hypot(m.p.x - x, m.p.z - z)); }
      const R = v === 'tuba' ? range * 1.6 : v === 'bass' ? range * 1.25 : v === 'piccolo' || v === 'trumpet' ? range : range * 0.85, k = n && best < R ? (1 - best / R) ** 2 : 0, dx = n ? sx / n - x : 0, dz = n ? sz / n - z : 0, d = hypot(dx, dz) || 1;
      F(v, k, ((dx * rx + dz * rz) / d) * 0.75 * min(1, d / 3), best); loudest = max(loudest, k);
    }
    S.place(under_, this.wet); return loudest;
  }
  hide(on: boolean) { for (const m of this.men) m.p.hidden = on; this.root.visible = !on; }
  /** The middle of the band. */
  get middle(): [number, number] { let x = 0, z = 0; for (const m of this.men) { x += m.p.x; z += m.p.z; } return [x / MANY, z / MANY]; }
  dispose() { this.march.dispose(); this.people.dispose(); this.parts.dispose(); this.drum.geometry.dispose(); this.root.removeFromParent(); }
}
const VOICE: Voice[] = ['snare', 'bass', 'cymbal', 'tuba', 'bone', 'trumpet', 'piccolo'], SHIFT = new THREE.Matrix4(), IDLE = { hips: new Float32Array(3), q: new Float32Array(21 * 4) };
/** A stick on its way: 0 when it strikes. */
const swing = (to: number, since: number, down: number, up: number) => ease(min(1, max(0, to) / down)) * ease(min(1, max(0, since) / up));
const part_ = (H: March) => { const p = H.pos, L = H.piece.parts; let n = ''; for (const q of L) if (q.t <= p) n = q.name; return n; };

/** Both skins of the bass drum, with the name of the band. */
function head(): THREE.Mesh {
  const t = paint(256, 256, (c, w) => {
    c.fillStyle = '#fbf5e2'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.strokeStyle = '#1c2a4c'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 112, 0, 7); c.stroke(); c.fillStyle = '#1c2a4c'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 25px ${DISPLAY}`; const ring = (s: string, a0: number, r: number, d: number) => { const n = s.length; for (let i = 0; i < n; i++) { const a = a0 + d * (i - (n - 1) / 2) * 0.158; c.save(); c.rotate(a); c.translate(0, -r * d); c.fillText(s[i], 0, 0); c.restore(); } };
    ring('FULLERTON AVENUE', 0, 92, 1); ring('EXPECTED AT THREE', 0, 92, -1); c.fillStyle = '#b3202c'; c.font = `900 54px ${DISPLAY}`; c.fillText('BRASS', 0, -20); c.fillText('BAND', 0, 30);
  });
  const g = new THREE.BufferGeometry(), pos: number[] = [], nrm: number[] = [], uv: number[] = [], idx: number[] = [], n = 24, r = DRUM.r - 0.006;
  for (const k of [1, -1]) { const o = pos.length / 3, z = k * (DRUM.w + 0.011); pos.push(DRUM.x, DRUM.y, z); nrm.push(0, 0, k); uv.push(0.5, 0.5); for (let i = 0; i <= n; i++) { const a = (i / n) * PI * 2, c = cos(a), s = sin(a); pos.push(DRUM.x + c * r, DRUM.y + s * r, z); nrm.push(0, 0, k); uv.push(0.5 + (c * k) / 2, 0.5 + s / 2); if (i) { if (k > 0) idx.push(o, o + i, o + i + 1); else idx.push(o, o + i + 1, o + i); } } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = decalMaterial(t, 0); m.userData.own = true; const q = new THREE.Mesh(g, m); q.matrixAutoUpdate = false; q.frustumCulled = false; q.receiveShadow = true; q.visible = false; return q;
}
