import * as THREE from 'three';
import { audio } from '../../core/audio';
import { talk } from '../../core/murmur';
import { sign, solid } from '../../game/art';
import type { Game } from '../../game/game';
import type { People } from '../../render/people';
import { Shape } from '../../world/build/shape';
import type { Card } from './cards';
import { Crowd, sits, takes, type Soul } from './crowd';
import { doorsOf, Past } from './past';
import { carline, gaslights, ladder, photographer, rowboat, wagon, type Boat, type Thing } from './things';

const { sin, cos, PI, hypot, atan2, min, max } = Math;
const ease = (k: number) => { const q = min(1, max(0, k)); return q * q * (3 - 2 * q); };

/** The card on its way from one hand to the other. */
function paper() {
  const S = new Shape(); S.box(0, 0, 0, 0.004, 0.092, 0.138, 0xeadfc2); S.box(0.003, 0.004, 0, 0.002, 0.074, 0.122, 0x8a6a48); const m = solid(S); m.visible = false; m.name = 'postcard-paper'; return m;
}

/** One afternoon in 1909: the street without its young houses, everybody in it, and whoever the card was for. It is made ready in small steps, stands still as in the picture, and then goes. */
export class Afternoon {
  readonly past: Past; readonly crowd: Crowd; readonly root = new THREE.Group();
  readonly things: Thing[] = [];
  private work: Generator<void> | null;
  private boat: Boat | null = null; private she: Soul | null = null;
  /** Seconds since it began to move. */
  t = 0;
  /** What happens with the card: on the way to each other, handed over, read, looked up, said. */
  stage: 'way' | 'hand' | 'read' | 'said' | 'over' = 'way'; private at = 0; private path: [number, number][] = [];
  private caller: ReturnType<typeof ladder> | null = null; private calls = 2.4; private called = 0;
  private paper = paper(); private from = new THREE.Vector3(); private to = new THREE.Vector3(); private wait = 0;
  shown = false;

  constructor(private g: Game, readonly card: Card) {
    this.past = new Past(g, card, card); this.crowd = new Crowd(g); this.past.ours.add(this.crowd.people); this.root.visible = false; this.root.name = `postcard-${card.id}`;
    this.root.add(this.crowd.root, this.paper); g.stage.scene.add(this.root);
    this.work = this.make();
  }
  get people(): People { return this.crowd.people; }
  get ready() { return !this.work && this.past.ready; }
  prepare(ms = 4) { if (this.past.busy) this.past.prepare(ms); else { this.past.prepare(ms); if (this.work && this.work.next().done) this.work = null; } }
  finish() { this.past.finish(); while (this.work) if (this.work.next().done) this.work = null; }

  private *make(): Generator<void> {
    const { g, card, crowd: C } = this, put = (t: Thing) => { this.things.push(t); this.root.add(t.root); }, who = card.who;
    if (this.past.lamps.length) { put(gaslights(this.past.lamps)); yield; }
    if (card.id === 'cafe') {
      const B = (this.boat = rowboat(g, C, 2, { x: 1401.0, z: 121.6, rx: 0.01, rz: 0.01, at: 0, pace: 0.001 }, { lady: 0, parasol: 0xb98a7c })); B.x = 1401.2; B.z = 121.9; B.a = -1.95; B.to = [1401.2, 121.9]; B.update(0); put(B); this.she = B.lady; this.path = [[1406.2, 123.6], [1409.25, 127.2]]; yield;
      for (const [i, at] of [[0, 0.06], [1, 0.44], [3, 0.76]]) { put(rowboat(g, C, i, { x: 1381, z: 113.5, rx: 16, rz: 11, at, pace: i === 1 ? 0.9 : 0.9 }, { lady: i + 3, parasol: i === 1 ? undefined : [0x8f9aa0, 0, 0, 0xc9a36a][i], man: i ? 'gent' : 'worker' })); yield; }
      put(photographer(g, C, 1413.6, 128.6, card.yaw + 0.1)); yield;
      // The terrace of the café on a warm afternoon.
      const y = (x: number, z: number) => g.world.floor(x, z, 60).y;
      ([[1352.0, 103, 'lady', 5], [1351.2, 103.9, 'gent', 3], [1350.6, 110.5, 'lady', 2], [1350.4, 111.6, 'child', 1], [1351.0, 119.0, 'gent', 6], [1351.6, 120.1, 'gent', 9], [1352.6, 126.4, 'lady', 8], [1353.6, 127.5, 'gent', 11]] as const).forEach(([x, z, k, n], i) => { C.add(k, n, x, y(x, z), z, -PI / 2 + (i % 2 ? 0.7 : -0.8)); });
      yield;
    }
    if (card.id !== 'cafe') { // at the second old door in the picture; where there is none, at the nearest one besides, to be heard and found
      const c = cos(card.yaw), s = sin(card.yaw), all = doorsOf(g, card, 48), open = (q: { x: number; z: number; a: number }) => { const X = q.x + 1.3 * cos(q.a) + 0.95 * sin(q.a), Z = q.z - 1.3 * sin(q.a) + 0.95 * cos(q.a); return !g.world.collision.blocked(X, Z, g.world.surface(X, Z).y + 0.5, g.world.surface(X, Z).y + 1.7); }, seen = all.filter((q) => { const f = -(q.x - card.x) * s - (q.z - card.z) * c, r = (q.x - card.x) * c - (q.z - card.z) * s; return f > 7 && Math.abs(r) < f * 0.9 && Math.abs((card.x - q.x) * cos(q.a) - (card.z - q.z) * sin(q.a)) > 2; }), at = seen[1] ?? seen[0] ?? all.find((q) => q.d > 8 && open(q));
      if (at) { const l = ladder(g, C, at, card.id.length); put(l); this.caller = l; } yield;
    }
    if (card.car) { const [ax, az, bx, bz] = card.car, L = hypot(bx - ax, bz - az), stop = ((card.x - ax) * (bx - ax) + (card.z - az) * (bz - az)) / L; put(carline(g, C, card.car, card.stop ?? stop, card.begins ?? max(6, stop - 38), card.poles ?? 8)); yield; }
    if (card.wagon) { put(wagon(g, C, card.wagon, card.drives ?? 9)); yield; }
    card.walks.forEach((w, i) => { const l = hypot(w[2] - w[0], w[3] - w[1]), n = max(1, min(g.world.lite ? 1 : 3, Math.round(l / 24))); for (let k = 0; k < n; k++) { const j = i * 5 + k, kind = (['lady', 'gent', 'worker', 'lady', 'gent', 'boy'] as const)[j % 6]; C.stroll(kind, j * 3 + card.id.length, w, ((k + 0.35 + 0.3 * ((j * 0.37) % 1)) / n) % 1, kind === 'boy' ? 1.45 : 0.95 + 0.12 * (j % 3), { side: k % 2 ? 0.42 : -0.42, back: k % 2 === 1 }); } });
    yield;
    if (!this.she) { const [x, z, yaw] = who.at; this.she = C.add(who.wears, who.wears === 'agent' ? 5 : card.id.length + card.id.charCodeAt(0), x, g.world.floor(x, z, 60).y, z, yaw); }
    this.still();
  }

  /** Everything where it is in the picture. */
  still() { this.crowd.update(0, this.g.stage.camera.position); }
  open() { this.finish(); this.past.open(); this.root.visible = this.shown = true; }

  /** It goes. `dt` 0 keeps it standing still. */
  update(dt: number) {
    if (!this.shown) return;
    this.t += dt; this.past.update(dt);
    for (const t of this.things) t.update(dt);
    if (dt > 0) { this.meet(dt); this.call(dt); }
    this.crowd.update(dt, this.g.stage.camera.position);
  }

  /** New numbers, out loud, for whoever wants to know. */
  private call(dt: number) {
    const q = this.caller, P = this.g.player; if (!q || (this.calls -= dt) > 0 || this.stage === 'said' || this.called > 2) return;
    if (hypot(P.x - q.x, P.z - q.z) > 34) { this.calls = 1; return; }
    const n = 800 + (this.card.id.length * 137 + this.card.id.charCodeAt(1) * 7) % 1700, name = ['nine', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], say = String(n + this.called * 2).split('').map((d) => (d === '0' ? 'oh' : name[+d])).join(' ');
    this.calls = 5.5; this.called++; talk(this.g, 'Man with a list', `${say[0].toUpperCase()}${say.slice(1)}.`, { hz: 132, quick: 1 }, [q.x, q.z]);
  }

  /** The one the card was for: comes, takes it, reads, looks up. */
  private meet(dt: number) {
    const { g, card, she, boat: B } = this, P = g.player, who = card.who; if (!she) return;
    const p = she.p, d = hypot(P.x - p.x, P.z - p.z); this.at += dt;
    const go = (s: Afternoon['stage']) => { this.stage = s; this.at = 0; };
    if (this.stage === 'way') {
      if (B) {
        if (this.t > 0.6 && this.path.length) { B.to = this.path[0]; if (this.path.length > 1 && hypot(B.x - this.path[0][0], B.z - this.path[0][1]) < 1.6) { this.path.shift(); B.to = this.path[0]; B.lies = -PI / 2; } }
        B.wave = d > 4 ? ease((this.t - 1) / 0.6) * (1 - ease((this.t - 4.5) / 0.6)) : 0;
        if (d < 3.1 && B.v < 0.4 && this.path.length === 1) go('hand');
      } else {
        const yaw = atan2(-(P.x - p.x), -(P.z - p.z)); p.yaw += atan2(sin(yaw - p.yaw), cos(yaw - p.yaw)) * min(1, dt * 4); p.look = { x: P.x, y: P.eyeY - 0.1, z: P.z };
        if (this.t > 0.8 && d > 1.5) { const v = 1.25 * min(1, (this.t - 0.8) * 2) * min(1, max(0.25, d - 0.8)), x = p.x - sin(p.yaw) * v * dt, z = p.z - cos(p.yaw) * v * dt; if (!g.world.collision.blocked(x, z, p.y + 0.6, p.y + 1.6)) { p.x = x; p.z = z; } p.y = g.world.floor(p.x, p.z, p.y + 0.6).y; p.mode = 'walk'; p.speed = v; } else p.mode = 'stand';
        if (d < 1.7) { p.mode = 'stand'; this.wait += dt; if (this.wait > 0.25) go('hand'); }
      }
      return;
    }
    p.look = this.stage === 'read' ? null : { x: P.x, y: this.stage === 'hand' ? P.eyeY - 0.4 : P.eyeY - 0.55, z: P.z };
    const reach = this.stage === 'hand' ? ease(this.at / 0.55) : this.stage === 'read' ? 1 - ease(this.at / 0.6) : 0, read = this.stage === 'read' ? ease(this.at / 0.7) : this.stage === 'hand' ? 0 : 1, up = this.stage === 'read' ? ease((this.at - 2.1) / 0.4) : this.stage === 'hand' ? 0 : 1;
    // In a boat she reaches up to whoever stands above her, on the street one holds it out.
    if (B) { const high = min(1.5, max(0.95, P.y + 0.75 - p.y)); B.pose = (t) => { const q = sits(0.29, true, t); q.hands[1] = [0.22 + (0.34 - 0.22) * reach + 0.12 * read * (1 - reach), 0.51 + (high - 0.51) * reach + 0.30 * read * (1 - reach), -0.07 - 0.16 * reach]; q.palm = [null, reach > 0.3 ? [0.6, 0.6, 0.4] : [0, 0.5, 0.8]]; q.look = 0.42 * read * (1 - up) - 0.18 * (1 - read) - 0.25 * up; q.face = this.side(p, P.x, P.z) * (1 - read * (1 - up)); q.hold = [1, 1]; q.lean = -0.04; return q; }; } else { p.pose = () => takes(reach, read, up); }
    const hand: 0 | 1 = B ? 1 : 0, own = this.people.hand(p, hand, this.to), C = this.paper;
    if (this.stage === 'hand') {
      const cam = g.stage.camera; this.from.set(0.05, -0.24, -0.5).applyQuaternion(cam.quaternion).add(cam.position); const k = ease((this.at - 0.35) / 0.55);
      C.visible = this.at > 0.05; C.position.lerpVectors(this.from, own, k); C.rotation.set(0, p.yaw + PI / 2 + PI * (1 - k), 0.5 - 0.7 * k);
      if (this.at > 0.95) { audio.hiss(3400, 1.1, 0.10, 0.09, 0, 0.01); go('read'); }
      return;
    }
    C.position.copy(own); C.position.y += 0.035; C.rotation.set(0, p.yaw + PI / 2 + PI, 0.55 - 0.3 * read);
    if (this.stage === 'read' && this.at > 2.9) { go('said'); this.wait = card.id === 'orthodox' ? this.sing(p) : talk(g, who.name, who.says, who.voice, [p.x, p.z]); this.done = true; }
    if (this.stage === 'said' && this.at > this.wait * 0.8 + 0.5) { if (who.then && !this.more) { this.more = true; this.at = 0; this.wait = talk(g, who.name, who.then, who.voice, [p.x, p.z]); } else if (this.at > this.wait * 0.8 + 0.9) go('over'); }
  }
  private more = false;
  /** One low note, without an organ. */
  private sing(p: Soul['p']) {
    const l = audio.near(p.x, p.z, 40); this.g.hud.line(this.card.who.name, this.card.who.says, 4);
    for (const [k, v] of [[1, 0.16], [2, 0.13], [3, 0.07], [4, 0.045], [5, 0.02]]) for (const d of [0.996, 1.004]) audio.tone(87.3 * k * d, v * l * 0.6, 3.6, k < 3 ? 'sine' : 'triangle', 0, 0.5);
    return 4;
  }
  /** Turn of the head to the left at which somebody sees a point. */
  private side(p: Soul['p'], x: number, z: number) { const a = atan2(-(x - p.x), -(z - p.z)) - p.yaw; return max(-1.1, min(1.1, atan2(sin(a), cos(a)))); }
  /** The card has reached whoever it was for. */
  done = false;
  /** They are in the middle of it: the afternoon waits until it is over. */
  get busy() { return this.stage !== 'way' && this.stage !== 'over'; }

  /** The people and things go, the houses are on their way. */
  leave() { this.root.visible = this.shown = false; this.people.update({ x: 1e6, y: 0, z: 0 }); this.past.today(); this.past.rise(); }
  dispose() {
    this.work = null; this.past.dispose(); for (const t of this.things.splice(0)) t.dispose();
    this.crowd.dispose(); this.paper.geometry.dispose(); this.root.removeFromParent();
  }
}

/** The old number beside the door, blue enamel, chipped where somebody was in a hurry. */
export function enamel(text: string, post: number | undefined = undefined) {
  const w = 0.13 + 0.085 * text.length, h = 0.17, S = new Shape(), G = new THREE.Group(); S.box(0, 0, 0, 0.014, h, w, 0x22407c); S.box(-0.004, 0, 0, 0.012, h + 0.012, w + 0.012, 0x4a3a30);
  G.add(solid(S)); const p = sign(text, w - 0.03, h - 0.035, '#f3efe2', '#22407c', 0, 800); p.position.x = 0.009; G.add(p);
  const Q = new Shape(); for (const [y, z, r] of [[h / 2 - 0.006, w / 2 - 0.02, 0.016], [-h / 2 + 0.008, -w / 2 + 0.03, 0.011], [0.01, w / 2 - 0.004, 0.009]]) Q.ball(0.006, y, z, 0.0085, r, r * 1.3, 7, 0x3a2a22); for (const z of [w / 2 - 0.016, -w / 2 + 0.016]) Q.ball(0.009, h / 2 - 0.014, z, 0.006, 0.007, 0.007, 6, 0xb9a882); G.add(solid(Q));
  if (post) { const I = new Shape(), c = 0x2a2f2e; I.cyl(-0.06, 0, -post, -post + 0.12, 0.085, 0.07, 8, c); I.cyl(-0.06, 0, -post + 0.12, 0.10, 0.045, 0.038, 8, c); I.cyl(-0.06, 0, 0.10, 0.14, 0.065, 0.05, 8, c); I.ball(-0.06, 0.20, 0, 0.06, 0.07, 0.06, 8, c); for (let k = 0; k < 10; k++) { const e = (j: number) => [-0.115, 0.045 + 0.05 * sin((j / 10) * 2 * PI), 0.05 * cos((j / 10) * 2 * PI)]; I.beam(e(k), e(k + 1), 0.012, c); } G.add(solid(I)); } // for the reins of a horse
  return G;
}
