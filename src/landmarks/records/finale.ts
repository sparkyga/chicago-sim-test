import * as THREE from 'three';
import { audio } from '../../core/audio';
import type { Act, Game } from '../../game/game';
import type { Local } from '../../game/locals';
import { ease, E } from '../shows/kit';
import type { Book } from './book';
import { record } from './disc';
import { CLOCK, MAX, type Shop, shopAt, tick } from './shop';
import type { Speaker } from './speaker';
import { needle } from './take';
import { SPOTS } from './spots';
import { Sketch, DOING } from '../../anim/modes';
import type { Person } from '../../render/people';

const { sin, max, min, PI } = Math, S = SPOTS.shop, at = (u: number) => S.w / 2 - u;
/** Seconds: she counts, both look, she says it, takes it down, holds it to the glass, puts it on, and the last word. */
export const T = { count: 0.7, look: 5.0, say: 8.4, down: 13.2, glass: 15.6, on: 19.6, needle: 21.6, time: 24.2, answer: 28.0, over: 33.5 };
const K = new Sketch();

/** Seven are back, and there were eight. */
export class Finale {
  on = false;
  private t = 0; private n = 0; private next = 1; private disc: THREE.Object3D | null = null; private sway = 0;
  constructor(private g: Game, private book: Book, private shop: Shop, private speaker: Speaker, private who: Local, private say: (line: string) => number) {}
  /** Somebody dances on the sidewalk to the last song, so she does too. */
  get dancing() { return this.sway > 0; }

  start() {
    const { g, shop, book } = this, P = g.player, B = shopAt(g), [sx, sy, sz] = B.world(S.deep + 0.85, 0, at(MAX.u - 0.25)), from = { x: P.x, z: P.z, yaw: P.yaw, pitch: P.pitch }, eye = new THREE.Vector3(), to = new THREE.Vector3(), mid = new THREE.Vector3(), W = g.world, body = new Sketch();
    let over = false; this.on = true; this.t = 0; this.n = 0; this.next = 1; this.speaker.stop(1.2);
    P.vx = P.vy = P.vz = 0; P.autoRun = false;
    const was = this.who.pose; this.who.pose = (t) => this.act(t);
    const cues: [number, () => void][] = [[T.count, () => this.say('Seven. There were eight.')], [T.say, () => this.say('I have looked at that every ten minutes since 1986.')], [T.time, () => this.say('What time is it?')], [T.answer, () => this.say('Three songs past four.')]];
    const finish = (full: boolean) => {
      if (over) return; over = true; this.on = false; this.who.pose = was; this.disc?.removeFromParent(); if (this.disc instanceof THREE.Mesh) this.disc.geometry.dispose(); this.disc = null; g.rig.cut();
      // Whoever leaves before she has understood can count again. After that it counts.
      if (this.t < T.down && !full) return;
      shop.clock = 2; if (!book.has(8)) book.take(8); g.music.unlock('side-b', false); if (!this.speaker.now) this.speaker.play('side-b');
      g.quests.complete('records'); if (g.sites.live.has('records-shop')) g.sites.renew('records-shop'); // the soundtrack is told by the loudspeaker to wait: the song goes on there
    };
    const act: Act = {
      title: 'Maxine counts', music: 'none', keys: [E('Leave')],
      update: (dt) => {
        this.t += dt; const t = this.t, s = ease(t, 0, 0.7); while (cues.length && cues[0][0] <= t) cues.shift()![1]();
        P.x = from.x + (sx - from.x) * s; P.z = from.z + (sz - from.z) * s; P.y = W.floor(P.x, P.z, P.y + 0.6).y; P.vx = P.vy = P.vz = 0; P.grounded = true; P.eyeY = P.y + 1.66; P.yaw = 0; P.pitch = 0;
        this.play(dt);
        if (g.input.hit('KeyE') || t > T.over) { g.input.eat('KeyE'); finish(t > T.over); if (g.act === act) g.act = null; }
      },
      pose: (dt) => { const R = g.avatar.root; R.visible = true; R.position.set(P.x, P.y, P.z); R.rotation.set(0, PI / 2, 0); body.rest(); DOING.stand(body, this.t, 0.4, 0); body.p.look = -0.06 - 0.12 * ease(this.t, T.look, T.look + 0.8) * (1 - ease(this.t, T.down, T.glass)); const beat = ease(this.t, T.time, T.answer) * sin((this.t * PI * 66) / 60); body.p.hip[2] += 0.028 * beat; body.p.hips[2] = -0.06 * beat; body.p.tilt = 0.07 * beat; body.p.face = -0.25 * ease(this.t, T.look, T.look + 0.8) * (1 - ease(this.t, T.down, T.glass)); g.avatar.update(dt, 'ride', 0, { pose: body.p }); },
      // Over the shoulder at first; then past her to the wall, and slowly out again when all of them turn.
      view: (_dt, cam) => {
        const t = this.t, upright = cam.aspect < 0.8 ? 1 : 0, w = (x: number, v: number, u: number, o: THREE.Vector3) => { const [a, b, c] = B.world(x, v, at(u)); return o.set(a, b, c); };
        const near = ease(t, T.look - 0.2, T.look + 2.2) * (t < T.glass + 0.4 ? 1 : 0), glass = ease(t, T.glass - 0.7, T.glass + 0.4) * (1 - ease(t, T.on - 0.4, T.on + 0.6)), out = ease(t, T.needle, T.over);
        w(S.deep + 1.55 + 0.3 * upright, 1.62, 4.25, eye); w(0.6, 1.5, 3.75, to);
        eye.lerp(w(S.deep - 0.35 + 0.9 * upright, 1.9, 3.35 + 0.2 * upright, mid), near); to.lerp(w(0.1, CLOCK.v - 0.02 - 0.12 * upright, CLOCK.u + 0.12 + 0.24 * upright, mid), near);
        eye.lerp(w(S.deep - 0.28 + 0.3 * upright, 1.52, MAX.u - 0.05, mid), glass); to.lerp(w(1.2, 1.46, MAX.u, mid), glass);
        eye.lerp(w(S.deep + 4.6 + 2.6 * upright, 1.7, 3.6, mid), out); to.lerp(w(S.deep, 1.65, 2.9, mid), out);
        cam.position.copy(eye); cam.lookAt(to); void sy; g.avatar.root.visible = near + glass < 0.4 && out < 0.02 ? eye.distanceTo(g.avatar.root.position) > 1 : out > 0.35; return true;
      },
      cancel: () => finish(false),
    };
    g.act = act;
  }

  /** What happens behind the glass. */
  private play(dt: number) {
    const { shop, g } = this, t = this.t, s = shop.scene;
    // The clock is heard now that both listen to it.
    if (t < T.down && (this.n += dt) >= 1) { this.n %= 1; tick(S.x, S.z + 1, 1 + 3.5 * ease(t, T.look, T.look + 1)); }
    if (t >= T.down + 0.75 && this.next === 1) {
      this.next = 2; shop.clock = 1; if (s) s.clock.visible = false; const { mesh } = record(8, {}, {}); mesh.matrixAutoUpdate = false; this.disc = mesh; g.stage.scene.add(mesh); audio.tone(520, 0.05, 0.3, 'sine', 0, 0.002, 470); audio.hiss(1700, 1, 0.05, 0.1);
    }
    if (t >= T.on + 0.7 && this.next === 2) { this.next = 3; shop.clock = 2; this.disc?.removeFromParent(); if (this.disc instanceof THREE.Mesh) this.disc.geometry.dispose(); this.disc = null; this.book.take(8); if (s) s.plate.visible = s.watch.visible = true; audio.tone(180, 0.05, 0.06, 'sine', 0, 0.002, 120); }
    if (t >= T.needle && this.next === 3) { this.next = 4; needle(1); this.speaker.play('side-b'); }
    if (this.disc) this.carry();
  }
  /** The record goes with her hands. */
  private readonly h = [new THREE.Vector3(), new THREE.Vector3()]; private readonly m = new THREE.Matrix4(); private readonly v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  private carry() {
    const { g, who } = this, a = g.locals.hand(who, 0, this.h[0]), b = g.locals.hand(who, 1, this.h[1]); if (!a || !b || !this.disc) return;
    const [X, Y, Z] = this.v; X.subVectors(a, b).normalize(); // her right hand is on the left as one sees it
    const flat = ease(this.t, T.on - 0.4, T.on + 0.4); Y.set(0, 0.10 + 0.9 * flat, 1 - 0.95 * flat).normalize(); X.addScaledVector(Y, -X.dot(Y)).normalize().negate(); Z.crossVectors(X, Y);
    this.m.makeBasis(X, Y, Z).setPosition(a.lerp(b, 0.5).addScaledVector(Y, 0.012)); (this.disc as THREE.Object3D).matrix.copy(this.m); this.disc.matrixWorldNeedsUpdate = true;
  }

  /** Maxine, second by second. */
  private act(time: number) {
    const t = this.t, p = K.rest().p; DOING.stand(K, time, 0.021, 0);
    const turn = ease(t, T.look, T.look + 0.7) * (1 - ease(t, T.glass - 0.7, T.glass)), up = ease(t, T.down, T.down + 0.7), hold = ease(t, T.glass - 0.6, T.glass + 0.1), put = ease(t, T.on - 0.5, T.on + 0.4), rest = ease(t, T.on + 0.7, T.on + 1.3), count = max(0, 1 - ease(t, 3.2, 4));
    p.face = -0.95 * turn + 0.25 * count * sin(t * 2.6); p.twist = -0.75 * turn; p.look = -0.30 * turn + 0.15 * count + 0.35 * put * (1 - rest); p.lean = 0.02 + 0.1 * put * (1 - rest);
    // One finger counts; then both hands go up to the wall, down to the glass, and over to the platter.
    const c = count * (0.5 + 0.5 * sin(t * 7.5)); K.hand(0, 0.33, 1.06 + 0.04 * c, 0.16).hand(1, 0.33, 0.99, -0.2);
    const mix = (i: 0 | 1, x: number, y: number, z: number, k: number) => { const h = p.hands[i]; h[0] += (x - h[0]) * k; h[1] += (y - h[1]) * k; h[2] += (z - h[2]) * k; };
    mix(0, -0.30, 1.98, 0.62, up); mix(1, -0.16, 1.98, 0.36, up); mix(0, 0.52, 1.45, 0.14, hold); mix(1, 0.52, 1.45, -0.14, hold); mix(0, 0.68, 1.11, 0.40, put); mix(1, 0.68, 1.11, 0.12, put); mix(0, 0.3, 1.0, 0.2, rest); mix(1, 0.3, 1.0, -0.2, rest);
    const k = max(up * (1 - hold), hold * (1 - rest)); if (k > 0.3) { K.palm(0, 0, 0, -1).palm(1, 0, 0, 1); p.grip[0] = p.grip[1] = 0.35; }
    if (rest > 0.6) { p.hips[2] = 0.08 * sin((time * PI * 66) / 60); p.hip[2] = 0.03 * sin((time * PI * 66) / 60); p.tilt = 0.09 * sin((time * PI * 66) / 60 - 0.4); }
    return p as NonNullable<Person['pose']> & typeof p;
  }

  update(dt: number) {
    const { g, speaker } = this, P = g.player, side = speaker.now?.id === 'side-b', d = Math.hypot(P.x - S.x, P.z - S.z - 3);
    // While it plays the walls move apart, until one stands in the hall.
    if (side && this.book.has(8)) speaker.open = min(1, max(speaker.open, ease(speaker.deck.at ?? 0, 8, 44)));
    const together = g.quests.has('records') && !!speaker.now && d < 12 && g.emote?.e.id === 'dance';
    this.sway = together ? 1.5 : max(0, this.sway - dt);
  }
}
