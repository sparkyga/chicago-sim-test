import * as THREE from 'three';
import { audio } from '../../core/audio';
import { day } from '../../core/days';
import { key, type Key } from '../../core/input';
import { talk, type Voice } from '../../core/murmur';
import { ANKLE, type Pose } from '../../game/avatar';
import type { Act, Game } from '../../game/game';
import { U } from '../../render/materials';
import { card as board, judge } from '../../ui/card';
import { E, seated } from '../shows/kit';
import './table.css';
import type { Cards, Leaf } from './deck';
import { ORDERS } from './orders';
import { read } from './palm';
import { builder, HOUSE, MARK, ROOM, TABLES, TAKEN as BUSY, TOP } from './plan';
import { CHAIRS, slip } from './room';
import { type Task, wait } from './script';
import { place, view } from './shots';
import { noise } from './sounds';
import { type Env, flutter, type Noise, Trick, under } from './trick';
import { along, flight, type Hit, RULE, scatter, speedOf, strength } from './wall';

/** What Leopold does with the player, visit by visit, and what the save keeps of it. */
export const LEOPOLD: Voice = { hz: 118, quick: 0.92 };
export const COUNT = { order: 'cards:order', card: 'cards:card', date: 'cards:date', note: 'cards:note', pack: 'cards:pack', visor: 'cards:visor', palm: 'cards:palm' } as const;
/** For everybody who looks under one more table: in this order. */
export const NOTES = ['NOT HERE.', 'COLD.', 'COLDER.', 'WHY ARE YOU LOOKING HERE.', 'NOBODY LOOKS THIS FAR.'], KNEW = 'I KNEW YOU WOULD SIT HERE';
/** Seconds of a round at the wall, throws in it, and metres to the wall. */
export const ROUND = { long: 40, throws: 3, far: MARK.x - 0.3 - ROOM.x0 };

const { sin, cos, PI, min, max, exp, hypot } = Math, clamp = (v: number, a: number, b: number) => max(a, min(b, v)), T = TABLES[0];
const GOT = key('KeyE', 'E', 'Got it'), LEAVE = key('KeyX', 'X', 'Leave'), TURN = key('KeyV', 'V', 'View');
/** What the room lends to him while it is there. */
export interface Hands { trick: Trick; extra: THREE.Object3D; up: (seconds: number) => void; old: Cards }

export class Evening {
  hands: Hands | null = null;
  /** What he would do now with somebody who sits down. */
  get visit(): 'first' | 'note' | 'any' { const c = this.g.store.data.counts; return !this.g.quests.has('cards') ? 'first' : !c[COUNT.note] ? (this.fresh ? 'any' : 'note') : 'any'; }
  /** The pack is lent from the visit after the one with the notes. */
  get lends() { const c = this.g.store.data.counts; return !!c[COUNT.pack] || (!!c[COUNT.note] && !this.noted); }
  /** The quest, or the notes, were done in this visit: whatever comes next waits until the player has been outside. */
  private fresh = false; private noted = false; private greeted = false;
  /** Notes under the tables of this visit. */
  readonly notes = new Map<number, { text: string; mesh: THREE.Object3D }>();
  /** The act that runs, for the suites. */
  act: Act | null = null; private B = builder();
  private eye = new THREE.Vector3(); private aim = new THREE.Vector3(); private want = view(); private cuts = -1; private from = new THREE.Vector3();

  constructor(private g: Game) {}
  private world(v: THREE.Vector3) { const [x, y, z] = this.B.world(v.x, v.y, v.z); return v.set(x, y, z); }
  private say(line: string) { const p = this.hands?.trick.leo, [x, , z] = this.B.world(p?.x ?? T.x, 0, p?.z ?? T.z); return talk(this.g, 'Leopold', line, LEOPOLD, [x, z]); }

  /** What the trick asks of the world. */
  readonly env: Env = {
    say: (l) => this.say(l),
    ask: (line, options) => (this.act ? this.g.ask('Leopold', line, options, 'Leave') : Promise.resolve(null)),
    sound: (what: Noise, k = 1) => { const [x, , z] = this.B.world(T.x, 0, T.z), n = audio.near(x, z, 16); if (n > 0.02) noise(what, k * min(1, n * 1.6)); if (what === 'burst') this.hands?.up(4.5); },
    over: (mine, c) => { if (mine) this.mine(c); else this.g.store.touch(); },
    leave: () => this.stand(),
    palm: () => { const s = this.g.store.data, { rain } = this.g.stage.conditions, r = read(s, { hour: new Date().getHours(), rain: rain > 0.15, night: U.uNight.value > 0.6 }, s.counts[COUNT.palm] ?? 0); s.counts[COUNT.palm] = r.mask; return r.lines; },
  };
  private mine(c: number) {
    const { store, quests } = this.g, n = store.data.counts; if (!quests.has('cards')) { n[COUNT.card] = c + 1; n[COUNT.date] = Date.now(); this.fresh = true; quests.complete('cards'); } store.touch(); this.kept();
  }
  /** Called when there is a card to hang up. */
  kept = () => {};
  /** Up from the chair. */
  stand() { const { g } = this; if (this.act && g.act === this.act) { g.act = null; audio.play('mount', 0.5); this.act.cancel?.(); } }

  // ------------------------------------------------------------ sitting --
  /** Take the player over: feet back where they stood when it ends. `done` always runs once. */
  private begin(o: { title: string; at: [number, number, number, number]; keys: () => Key[]; update: (dt: number) => void; view: (dt: number, cam: THREE.PerspectiveCamera) => boolean | 'own' | 'all'; pose: Pose | (() => Pose); done: () => void; game?: string; eyes?: number; /** The thumb stick aims. */ throws?: boolean }) {
    const { g } = this, P = g.player; if (g.act) g.leaveAct();
    const from = [P.x, P.y, P.z], [x, , z] = this.B.world(o.at[0], 0, o.at[1]), y = this.B.y + o.at[2], yaw = o.at[3], cam = g.store.data.camera, foot = cam.foot; let over = false, act: Act;
    const done = () => { if (over) return; over = true; [P.x, P.y, P.z] = from; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; if (cam.foot !== foot) cam.foot = foot; g.closer.k = 0; g.rig.cut(); if (this.act === act) this.act = null; document.body.classList.remove('attable', 'atwall'); o.done(); };
    P.yaw = yaw; P.pitch = 0; P.autoRun = false; g.rig.cut(); audio.play('mount', 0.5); this.side = false; document.body.classList.add('attable'); document.body.classList.toggle('atwall', !!o.throws);
    act = this.act = g.act = {
      title: o.title, keys: o.keys(), music: 'none', game: o.game,
      update: (dt) => { P.x = x; P.y = y; P.z = z; P.vx = P.vy = P.vz = 0; P.grounded = true; P.eyeY = y + (o.eyes ?? 1.19); if (cam.foot !== foot) { cam.foot = foot; this.side = !this.side; } o.update(dt); if (!over) act.keys = o.keys(); },
      view: o.view,
      pose: (dt) => { const R = g.avatar.root; R.visible = true; R.position.set(x, y, z); R.rotation.set(0, yaw + PI / 2, 0); g.avatar.update(dt, 'ride', 0, { pose: typeof o.pose === 'function' ? o.pose() : o.pose }); },
      cancel: done,
    };
    return act;
  }
  /** The other of two views, as V has it. */
  side = false;
  /** Glancing aside with the mouse, a stick or a thumb: a little, and it comes back. */
  private glance(dt: number, yaw: number) { const P = this.g.player, off = atan(P.yaw - yaw); P.yaw = yaw + off * exp(-1.4 * dt); P.pitch *= exp(-1.4 * dt); return [clamp(off * 0.5, -0.5, 0.5), clamp(P.pitch * 0.5, -0.4, 0.4)] as const; }

  /** The chair at his table. */
  trick() {
    const H = this.hands, { g } = this; if (!H) return; const K = H.trick, n = g.store.data.counts, c = CHAIRS[0], yaw = this.B.yaw(-1, 0), how = this.visit === 'first' ? (n['cards:met'] ? 'again' : 'first') : 'known'; let after = -1;
    n['cards:met'] = 1; this.cuts = -1;
    let order = (n[COUNT.order] ?? 0) % ORDERS.length; this.next(order);
    this.begin({
      title: 'Think of a card', at: [c.x - 0.02, c.z, 0, yaw], pose: seated(0.45), game: 'cards',
      keys: () => (K.state === 'count' ? [GOT, TURN, LEAVE] : K.state === 'ask' ? [] : [E('Leave'), TURN]),
      update: (dt) => {
        const I = g.input; if (I.hit('KeyX')) { I.eat('KeyX'); this.stand(); return; }
        if (K.state === 'count') { if (I.hit('KeyE') || I.hit('Space')) { I.eat('KeyE'); I.eat('Space'); this.side = false; K.got(); return; } } else if (I.hit('KeyE')) { I.eat('KeyE'); this.stand(); return; }
        if (K.order !== order) this.next(order = K.order);
        if (this.kissed) { after = after < 0 ? 0 : after + dt; if (after > 4.6) this.stand(); }
      },
      view: (dt, cam) => { this.film(dt, cam, K, yaw); return 'all'; },
      done: () => { const won = this.kissed; this.kissed = false; K.home(won); },
    });
    K.begin(order, how);
  }
  /** Set once his card is on the ceiling. */
  kissed = false;
  /** Whatever happens now, the next time another order is dealt. */
  private next(order: number) { this.g.store.data.counts[COUNT.order] = (order + 1) % ORDERS.length; this.g.store.touch(); }

  private film(dt: number, cam: THREE.PerspectiveCamera, K: Trick, yaw: number) {
    const w = this.want, shot = this.side ? (K.shot === 'table' ? 'face' : 'table') : K.shot, [a, p] = this.glance(dt, yaw); place(shot, w, cam.fov, cam.aspect); const jump = this.cuts !== K.cut; this.cuts = K.cut;
    if (jump) { this.eye.copy(w.eye); this.aim.copy(w.to); } else { const k = 1 - exp(-(shot === 'wall' ? 5 : 3.4) * dt); this.eye.lerp(w.eye, k); this.aim.lerp(w.to, k); }
    // What matters stands beside the question, or over the words, and not in the middle.
    const h = Math.tan((cam.fov * PI) / 360), wide = cam.aspect > 1.9, tall = cam.aspect < 0.8, [ox, oy] = shot === 'stuck' ? (wide ? [-0.54, 0.02] : tall ? [0, 0.42] : [0, 0.36]) : shot === 'table' ? [0, tall ? 0.25 : wide ? 0.03 : 0.13] : shot === 'palm' ? [0, tall ? 0.16 : 0] : shot === 'mine' ? [0, 0.12] : [0, 0], k = 1 - exp(-4 * dt); if (jump) this.off = [ox, oy]; else this.off = [this.off[0] + (ox - this.off[0]) * k, this.off[1] + (oy - this.off[1]) * k];
    const e = this.world(this.from.copy(this.eye)), t = this.world(w.to.copy(this.aim)); cam.position.copy(e); const dx = t.x - e.x, dy = t.y - e.y, dz = t.z - e.z; cam.rotation.set(Math.atan2(dy, hypot(dx, dz)) + p - Math.atan(h * this.off[1]), Math.atan2(-dx, -dz) + a + Math.atan(h * cam.aspect * this.off[0]), 0, 'YXZ');
  }
  private off: [number, number] = [0, 0];
  /** Where he should look when he looks at the player. */
  eyes(o: THREE.Vector3) { const { g } = this; if (this.act && this.hands?.trick.state !== 'idle') return o.copy(this.eye); const [x, y, z] = this.B.local(g.player.x, g.player.eyeY, g.player.z); return o.set(x, y, z); }

  // ----------------------------------------------------- under the tables --
  /** Sit down at any table, for the note under it. */
  sit(table: number) {
    const { g } = this, H = this.hands, c = CHAIRS.find((q) => q.table === table)!; if (!H) return; let t = 0, down = 0, low = false, said = 0; const yaw = c.a - PI / 2 + this.B.a, n = g.store.data.counts; this.put(table, KNEW);
    this.begin({
      title: 'Wherever you like', at: [c.x, c.z, 0, yaw], pose: () => seated(0.45, low ? -0.5 : 0),
      keys: () => [low ? E('Stand up') : key('KeyE', 'E', 'Look under the table'), TURN],
      update: (dt) => {
        t += dt; const I = g.input; if (said === 0 && t > 0.9) { said = 1; H.trick.remark('Ah. That one.'); }
        if (I.hit('KeyE')) { I.eat('KeyE'); if (low) { this.stand(); return; } low = true; noise('cloth', 0.6); if (!n[COUNT.note]) { n[COUNT.note] = 1; this.noted = true; g.store.touch(); } }
        if (low && said === 1 && down > 0.98) { said = 2; }
      },
      view: (dt, cam) => { down += ((low && !this.side ? 1 : 0) - down) * (1 - exp(-4.5 * dt)); this.dip(cam, table, down, c, this.glance(dt, yaw)); return down > 0.02 || !g.first ? 'all' : 'own'; },
      done: () => { if (said === 2) H.trick.remark('I do that with everybody.'); },
    });
  }
  /** Bend down to a table and look. */
  peek(table: number) {
    const { g } = this, H = this.hands, c = CHAIRS.find((q) => q.table === table)!; if (!H) return; const old = this.notes.get(table)?.text, yaw = c.a - PI / 2 + this.B.a; if (!old) this.put(table, NOTES[(this.notes.size - 1) % NOTES.length]); let t = 0;
    this.begin({
      title: 'Under the table', at: [c.x - 0.45 * cos(c.a), c.z + 0.45 * sin(c.a), 0, yaw], pose: () => ({ hip: [-0.1, 0.42, 0], lean: 0.75, look: -0.6, hands: [[0.3, 0.62, 0.22], [0.25, 0.4, -0.2]], feet: [[0.16, ANKLE, 0.12], [-0.3, ANKLE, -0.12]], toe: [0, -0.6] }), keys: () => [E('Get up'), TURN], eyes: 0.9,
      update: (dt) => { t += dt; const I = g.input; if (I.hit('KeyE')) { I.eat('KeyE'); this.stand(); } },
      view: (dt, cam) => { this.dip(cam, table, this.side ? 0.3 : 1 - exp(-4 * t), c, this.glance(dt, yaw)); return 'all'; }, done: () => {},
    });
  }
  private put(table: number, text: string) {
    const H = this.hands!, t = TABLES[table], c = CHAIRS.find((q) => q.table === table)!, u = new THREE.Vector3(-cos(c.a), 0, sin(c.a)), n = new THREE.Vector3(0, -1, 0), z = new THREE.Vector3().crossVectors(n, u), m = slip(text, 0.24, 0.156); m.name = 'cards-note';
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(n, u, z)); m.position.set(t.x + u.x * (t.r - 0.17), TOP - 0.092, t.z + u.z * (t.r - 0.17)); this.notes.get(table)?.mesh.removeFromParent(); H.extra.add(m); this.notes.set(table, { text, mesh: m });
  }
  private dip(cam: THREE.PerspectiveCamera, table: number, k: number, c: { a: number; x: number; z: number }, [a, p]: readonly [number, number]) {
    const t = TABLES[table], ux = -cos(c.a), uz = sin(c.a), s = cam.aspect < 1 ? 1.2 : 1, v = this.from, w = this.aim; v.set(t.x + ux * (t.r + 0.2), 1.2, t.z + uz * (t.r + 0.2)); w.set(t.x - ux * 0.4, 0.95, t.z - uz * 0.4); this.eye.set(t.x + ux * (t.r + 0.04 * s), TOP - 0.34 * s, t.z + uz * (t.r + 0.04 * s)); v.lerp(this.eye, k); v.x += ux * 0.22 * sin(PI * k); v.z += uz * 0.22 * sin(PI * k); this.eye.set(t.x + ux * (t.r - 0.17), TOP - 0.092, t.z + uz * (t.r - 0.17)); w.lerp(this.eye, k);
    this.world(v); this.world(w); cam.position.copy(v); const dx = w.x - v.x, dy = w.y - v.y, dz = w.z - v.z; cam.rotation.set(Math.atan2(dy, hypot(dx, dz)) + p, Math.atan2(-dx, -dz) + a, 0, 'YXZ');
  }

  // ------------------------------------------------------------ the wall --
  /** Three throws with the whole pack. */
  throwing() {
    const { g } = this, H = this.hands; if (!H) return; const K = H.trick, L = K.cards.all, S = K.script, n = g.store.data.counts, yaw = this.B.yaw(-1, 0), show = board(g), arc = this.arc(); n[COUNT.pack] = 1; K.home(false); H.extra.add(arc.root);
    let st: 'aim' | 'hold' | 'swing' | 'fly' | 'card' = 'aim', held = 0, since = 9, left = ROUND.long, power = 0, th = { v: 0, up: 0, left: 0 }, stuck: Leaf[] = [], rows: number[] = [], pull = 0, wrong = 0, wait0 = 0; const hand = new THREE.Vector3(), q = new THREE.Vector3(), m = new THREE.Matrix4(), I = g.input, P = g.player;
    this.state = () => ({ st, left, rows: [...rows], power, stuck: stuck.length });
    const pack = L.slice(0, 52), spare = L.slice(52); for (const l of L) l.on = false; const deal = () => { pack.forEach((l, i) => { l.on = true; l.face = i; l.curl = l.roll = 0; l.size = 1; l.under = -99; }); };
    const grip = () => { // the pack lies in the right hand of the figure
      const f = g.avatar.hand(0); f.updateWorldMatrix(true, false); m.copy(f.matrixWorld).premultiply(this.inv); pack.forEach((l, i) => { l.q.setFromRotationMatrix(m); l.q.multiply(TURNED); l.p.set(0.004, -0.09, -0.028 - i * 0.0003).applyMatrix4(m); });
    };
    const launch = () => { th = { v: speedOf(power), up: aimUp(), left: aimLeft() }; const hits = scatter(th, ROUND.far); noise('throw'); hand.set(MARK.x - 0.3, 1.52, MARK.z - 0.02); let slapped = false, count = 0, done = 0;
      hits.forEach((h, i) => { const l = pack[i], delay = i * 0.0014; S.run(this.one(l, h, hand, delay, () => { if (!slapped) { slapped = true; noise('slap', 0.9); H.up(3); } if (h.sticks) count++; if (++done === hits.length) land(count); })); }); };
    const land = (c: number) => { rows.push(c); g.hud.entitle(c ? `${c} on the wall` : 'Not one', wrongly(th)); if (c) audio.play(c > 2 ? 'found' : 'coin', 0.6); wait0 = 0; };
    const wrongly = (t: { v: number; up: number; left: number }) => { const f = flight(t, ROUND.far); return f.v < RULE.slow ? 'Too soft. They slide off.' : f.v > RULE.fast ? 'Too hard. They bounce.' : Math.abs(f.fall) > 14 ? (f.fall < 0 ? 'They came in from above. A little higher.' : 'They came in from below. A little lower.') : Math.abs(f.side) > 14 ? 'Straight at the wall.' : 'Good throw. The rest is up to the cards.'; };
    const aimUp = () => clamp(P.pitch * 1.0 + 0.2, -0.35, 0.8), aimLeft = () => clamp(atan(P.yaw - yaw), -0.6, 0.6);
    const again = () => { stuck.forEach((l) => { l.on = false; }); for (const l of spare) l.on = false; stuck = []; rows = []; left = ROUND.long; st = 'aim'; show.close(); deal(); };
    const finish = () => { st = 'card'; const best = max(0, ...rows), r = judge(g, 'cards', best); if (best >= 3 && !n[COUNT.visor]) { n[COUNT.visor] = 1; g.store.touch(); this.visor = 2.5; } show.show({ title: 'Three cards on the wall', big: String(best), unit: best === 1 ? 'card' : 'cards', ...r, dots: rows.map((c) => Array.from({ length: max(3, min(8, c)) }, (_, i) => (i < c ? 1 : 0))), who: 'Leopold', says: SAYS[min(SAYS.length - 1, best)] }, Infinity); };
    deal(); g.hud.say(g.hud.how('Hold Space, let go. It wants to arrive flat, neither soft nor hard.', 'Hold Throw, let go. It wants to arrive flat, neither soft nor hard.'), 6); this.eye.set(MARK.x + 1.6, 1.75, MARK.z - 0.55);
    this.begin({
      title: 'Three cards on the wall', at: [MARK.x, MARK.z, 0, yaw], game: 'cards', eyes: 1.6, throws: true,
      keys: () => (st === 'card' ? [key('Space', 'Space', 'Again'), E('Leave')] : [key('Space', 'Space', 'Throw'), E('Leave')]),
      pose: () => throwPose(st === 'hold' ? pull : st === 'swing' || since < 1.2 ? 1 : 0, since, aimUp()),
      update: (dt) => {
        since += dt; if (I.hit('KeyE')) { I.eat('KeyE'); this.stand(); return; }
        P.yaw = yaw + clamp(atan(P.yaw - yaw), -0.6, 0.6); P.pitch = clamp(P.pitch, -0.5, 0.55); const [mx, my] = I.move(); if (!I.held('ArrowLeft', 'ArrowRight')) P.yaw -= mx * 0.8 * dt; else P.yaw += ((I.held('ArrowLeft') ? 1 : 0) - (I.held('ArrowRight') ? 1 : 0)) * 0.8 * dt; P.pitch += my * 0.6 * dt;
        if (st === 'card') { if (I.hit('Space')) { I.eat('Space'); again(); } arc.hide(); return; }
        if (st !== 'fly') left = max(0, left - dt); this.act!.note = `${min(ROUND.throws, rows.length + 1)} of ${ROUND.throws}, ${Math.ceil(left)} s`;
        if (st === 'aim') { grip(); if (I.hit('Space')) { I.eat('Space'); st = 'hold'; held = I.late('Space'); } else if (left <= 0) { finish(); return; } }
        else if (st === 'hold') { grip(); if (I.slipped('Space')) { st = 'aim'; } else if (!I.held('Space')) { held = max(0, held - I.late('Space')); if (held < 0.08) st = 'aim'; else { power = strength(held); st = 'swing'; since = 0; } } else { held += dt; if (left <= 0) { power = strength(held); st = 'swing'; since = 0; } } if (st === 'hold') power = strength(held); }
        else if (st === 'swing') { grip(); if (since > 0.17) { st = 'fly'; wrong = rows.length; launch(); } }
        else if (st === 'fly' && rows.length > wrong) { wait0 += dt; if (wait0 > (rows.length >= ROUND.throws || left <= 0 ? 2.4 : 1.5)) { // what stuck stays, the rest is picked up again
          for (const l of [...pack]) if (l.on && this.stays.has(l)) { const s = spare.pop(); if (!s) break; s.on = true; s.p.copy(l.p); s.q.copy(l.q); s.face = l.face; s.back = l.back; s.curl = l.curl; s.roll = l.roll; s.size = l.size; s.under = l.under; stuck.push(s); } this.stays.clear();
          if (rows.length >= ROUND.throws || left <= 0) { finish(); return; } noise('riffle', 0.7); deal(); grip(); st = 'aim'; } }
        pull += ((st === 'hold' ? 0.35 + 0.65 * power : 0) - pull) * (1 - exp(-9 * dt)); arc.set(st === 'hold' ? { v: speedOf(power), up: aimUp(), left: aimLeft() } : st === 'aim' ? { v: speedOf(0.52), up: aimUp(), left: aimLeft() } : null, st === 'hold');
      },
      view: (dt, cam) => { const tall = cam.aspect < 0.8, f = st === 'fly' || st === 'card' ? 1 : 0; q.set(MARK.x + (tall ? 1.7 : 1.2) - 0.75 * f, 1.76, MARK.z - (tall ? 0.34 : 0.62)); this.eye.lerp(q, 1 - exp(-3 * dt)); const e = this.world(this.from.copy(this.eye)); cam.position.copy(e); cam.rotation.set(-0.02 + aimUp() * 0.35 * (1 - f), yaw + aimLeft() * 0.5 - (tall ? 0.04 : 0.1), 0, 'YXZ'); return true; },
      done: () => { show.close(); arc.root.removeFromParent(); arc.free(); for (const l of [...spare, ...stuck]) l.on = false; for (const l of pack) if (l.on && (st === 'aim' || st === 'hold' || st === 'swing')) l.on = false; this.stays.clear(); if (this.hands === H) K.home(true); },
    });
    K.leo.look = K.at;
  }
  private inv = new THREE.Matrix4().makeRotationY(HOUSE.a).setPosition(HOUSE.x, HOUSE.y, HOUSE.z).invert(); /** Cards on the wall after this throw. */ private stays = new Set<Leaf>();
  /** For the suites: how a round stands. */
  state: () => { st: string; left: number; rows: number[]; power: number; stuck: number } = () => ({ st: 'none', left: 0, rows: [], power: 0, stuck: 0 });
  /** Seconds until somebody hears of the visor. */
  visor = 0;

  /** One card of a throw. */
  private *one(l: Leaf, h: Hit, from: THREE.Vector3, delay: number, hit: () => void): Task {
    const p0 = l.p.clone(), q0 = l.q.clone(), v = new THREE.Vector3(), ax = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), w = 9 + Math.random() * 14, end = along(h, h.time, new THREE.Vector3()), y1 = clamp(from.y + end.y, 0.08, ROOM.top - 0.08), z1 = from.z + end.z, face = new THREE.Quaternion().setFromEuler(new THREE.Euler(h.sticks ? 0 : h.tilt / 60, PI / 2 + (h.sticks ? 0 : h.pan / 60), (Math.random() - 0.5) * 1.2, 'YXZ')); if (delay) yield* wait(delay);
    for (let t = 0; t < h.time;) { t += yield; const s = min(t, h.time), k = s / h.time; along(h, s, v); l.p.set(from.x - v.x, from.y + v.y, from.z + v.z); l.p.lerp(p0, max(0, 1 - k * 5)); l.p.x = max(ROOM.x0 + 0.006, l.p.x); l.p.y = clamp(l.p.y, 0.05, ROOM.top - 0.05); l.q.copy(q0).premultiply(Q.setFromAxisAngle(ax, w * t)).slerp(face, max(0, k * 3 - 2)); l.size = 1 + 0.45 * min(1, k * 2); l.under = under(l.p.x, l.p.z, l.p.y); }
    if (h.sticks) this.stays.add(l); hit();
    if (h.sticks) { l.p.set(ROOM.x0 + 0.006, y1, z1); l.under = -99; for (let t = 0; t < 0.45;) { t += yield; const e = exp(-t * 9) * sin(t * 70); l.curl = 0.5 + 5 * e; l.q.copy(face); } l.curl = 0.5; return; }
    yield* flutter(l, new THREE.Vector3(0.5 + Math.random() * 1.6, Math.random() * 0.6, (Math.random() - 0.5) * 1.4), () => noise('leaf', 0.5));
  }
  /** The way the pack would take, as dots, and a ring where it meets the wall: gold when the cards may stay. */
  private arc() {
    const N = 16, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, fog: false }), N), ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.225, 40).rotateY(PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, fog: false, side: THREE.DoubleSide, depthWrite: false })), root = new THREE.Group(), m = new THREE.Matrix4(), v = new THREE.Vector3(), s = new THREE.Vector3(), q = new THREE.Quaternion(); dots.frustumCulled = false; root.add(dots, ring); root.name = 'cards-arc'; root.visible = false;
    return { root, hide: () => { root.visible = false; }, free: () => { dots.geometry.dispose(); ring.geometry.dispose(); (dots.material as THREE.Material).dispose(); (ring.material as THREE.Material).dispose(); dots.dispose(); },
      set: (t: { v: number; up: number; left: number } | null, live: boolean) => {
        root.visible = !!t; if (!t) return; const f = flight(t, ROUND.far), h = { t, time: f.time } as Hit, good = f.v > RULE.slow && f.v < RULE.fast, flat = hypot(f.fall, f.side) < RULE.flat; for (let i = 0; i < N; i++) { along(h, (f.time * (i + 1.5)) / (N + 1), v); m.compose(v.set(MARK.x - 0.3 - v.x, 1.52 + v.y, MARK.z - 0.02 + v.z), q, s.setScalar(0.7 + (0.6 * i) / N)); dots.setMatrixAt(i, m); } dots.instanceMatrix.needsUpdate = true;
        ring.position.set(ROOM.x0 + 0.03, clamp(1.52 + f.y, 0.25, ROOM.top - 0.25), MARK.z - 0.02 + f.left); ring.scale.set(1, 1 - min(0.6, Math.abs(f.fall) / 45), 1 - min(0.6, Math.abs(f.side) / 45)); const c = !live ? 0xffffff : good ? (flat ? 0xffc93a : 0xffe9ae) : f.v < RULE.slow ? 0x9ab4c8 : 0xe06a4a; (ring.material as THREE.MeshBasicMaterial).color.setHex(c); (dots.material as THREE.MeshBasicMaterial).color.setHex(c); (dots.material as THREE.MeshBasicMaterial).opacity = live ? 0.9 : 0.35; (ring.material as THREE.MeshBasicMaterial).opacity = live ? 0.95 : 0.4; } };
  }

  // ------------------------------------------------------------ all along --
  /** Every frame while the room is there: what can be done here. */
  offers(dt: number) {
    const { g } = this, H = this.hands; if (this.visor > 0 && !g.act && (this.visor -= dt) <= 0) g.hud.say(`New in Look: Dealer visor.${g.hud.how(' Press L.', '')}`, 7);
    const [x, y, z] = this.B.local(g.player.x, g.player.y, g.player.z), inside = Math.abs(y) < 1.2 && x > ROOM.x0 && x < ROOM.x1 + 0.3 && z > ROOM.z0 && z < ROOM.z1;
    if (hypot(x - 21, z - 5) > 24) { this.fresh = this.noted = this.greeted = false; for (const [, q] of this.notes) q.mesh.removeFromParent(); this.notes.clear(); }
    if (!H || !inside || g.act || !g.garage.walking || g.asks) return;
    const v = this.visit, seat = (c: (typeof CHAIRS)[number]) => hypot(x - c.x, z - c.z);
    if (!this.greeted) { this.greeted = true; if (v === 'note') H.trick.remark('Sit wherever you like.'); else if (v === 'any' && this.lends) H.trick.remark(g.store.data.counts[COUNT.pack] ? HELLO[day() % HELLO.length] : 'You again. Here. The wall is over there.'); }
    if (this.notes.size && !this.fresh) { // the other tables
      let best = -1, near = 1.15; TABLES.forEach((t, i) => { const d = max(0, hypot(x - t.x, z - t.z) - t.r); if (d < near && !BUSY.includes(i)) { near = d; best = i; } }); if (best > 0 || (best === 0 && this.notes.has(0))) g.prompts.offer({ label: 'Look under the table', dist: 0.6 + near, act: () => this.peek(best) });
    }
    if (v === 'note' && !this.notes.size) { let best = -1, near = 1.2; for (const c of CHAIRS) { const d = seat(c); if (d < near && !BUSY.includes(c.table) && CHAIRS.find((q) => q.table === c.table) === c) { near = d; best = c.table; } } if (best >= 0) g.prompts.offer({ label: 'Sit down', dist: 0.4 + near, act: () => this.sit(best) }); return; }
    const d = seat(CHAIRS[0]); if (d < 1.35 && !this.notes.has(0)) g.prompts.offer({ label: 'Sit down', dist: 0.3 + d, act: () => this.trick() });
    if (this.lends) { const e = hypot(x - MARK.x, z - MARK.z); if (e < 1.3) g.prompts.offer({ label: 'Throw the pack', dist: 0.3 + e, act: () => this.throwing() }); }
  }
}
const HELLO = ['The wall is where it was.', 'Sit. Or throw. Not both.', 'Hungry? No. Nobody comes for that.'];
/** What he has to say about a round. */
const SAYS = ['The wall does not know you yet.', 'One. Somebody thought of it.', 'Two. Do not get used to it.', 'Three. My uncle needed eleven years.', 'Four. I did not see that. Do it again when I look.', 'Five. … Sit down. I have to sit down.'];
const atan = (a: number) => Math.atan2(sin(a), cos(a)), Q = new THREE.Quaternion(), TURNED = new THREE.Quaternion().setFromEuler(new THREE.Euler(PI, 0, 0.4));

/** Somebody with a pack in the right hand: drawn back as far as `pull`, then thrown `s` seconds ago. */
function throwPose(pull: number, s: number, up: number): Pose {
  const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number], e = (k: number) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, REST = [0.3, 1.06, 0.2], BACK = [-0.16, 1.42, 0.4], OUT = [0.52, 1.5 + up * 0.18, 0.02], LOW = [0.4, 1.0, -0.2];
  let R: [number, number, number], tw: number, lean: number, step: number; if (s < 1.2) { const a = e(s / 0.17), b = e((s - 0.17) / 0.32), c = e((s - 0.6) / 0.6); R = mix(mix(mix(BACK, OUT, a), LOW, b), REST, c); tw = -0.5 + 0.95 * a - 0.45 * c; lean = -0.06 + 0.2 * a - 0.12 * c; step = 1; } else { const k = e(pull); R = mix(REST, BACK, k); tw = -0.5 * k; lean = -0.06 * k; step = 1; }
  const out = s < 0.4 ? e((s - 0.12) / 0.06) : s < 1.2 ? 1 - e((s - 0.5) / 0.5) : 0; return { hip: [0.02 + 0.05 * (s < 1.2 ? e(s / 0.17) : -pull), 0.88, 0], lean, twist: tw, look: 0.02, face: 0, hands: [R, [0.2, 1.04, -0.24]], palm: [[0.5, 0.75, -0.3], null], tips: [[0.8, 0.45, -0.1], null], grip: [0.55 - 0.45 * out, 0.3], feet: [[-0.16 * step, ANKLE, 0.12], [0.2 * step, ANKLE, -0.11]], toe: [s < 0.6 ? -0.35 : 0, 0], out: [0.4, 0] };
}
