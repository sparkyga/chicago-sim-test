import * as THREE from 'three';
import { audio } from '../core/audio';
import { key } from '../core/input';
import { solid } from '../game/art';
import type { Act, Game } from '../game/game';
import { U } from '../render/materials';
import { button, el } from '../ui/dom';
import { drawMailbox } from '../world/build/props';
import { Shape } from '../world/build/shape';
import { inPrism } from '../world/collision';
import { Glint, spark } from './bottle/glass';
import { AFTERNOON, CARDS, EYES, FIELD, NEAR, type Card } from './postcards/cards';
import { Afternoon, enamel } from './postcards/day';
import { carrier } from './postcards/hat';
import { doorsOf, THEN } from './postcards/past';
import { CardView, pictureOf, Still } from './postcards/view';

const { sin, cos, abs, hypot, min, max, atan2, PI } = Math;
const wrap = (a: number) => atan2(sin(a), cos(a)), ease = (k: number) => { const q = min(1, max(0, k)); return q * q * (3 - 2 * q); };
/** Seconds the afternoon lasts, and how far from the spot one gets in it. */
export const LASTS = 20, REACH = 60;
/** How near one has to be for the street to make itself ready. */
const READY = 70;

/** How far somebody is from where the picture was taken: metres ahead of it and to its right, turned too far to the right, looking too far up. */
export function off(c: Card, x: number, z: number, yaw: number, pitch: number) {
  const dx = x - c.x, dz = z - c.z, s = sin(c.yaw), k = cos(c.yaw), d = hypot(dx, dz), turn = -wrap(yaw - c.yaw), up = pitch - c.up;
  return { d, ahead: -dx * s - dz * k, right: dx * k - dz * s, turn, up, /** 1 is just within the limits. */ far: max(d / NEAR.d, abs(turn) / NEAR.yaw, abs(up) / NEAR.up) };
}
/** A word of advice, for whoever has been trying for a while. */
export function advice(o: ReturnType<typeof off>): string {
  if (o.d > NEAR.d) { const a = abs(o.ahead) > abs(o.right), m = a ? abs(o.ahead) : abs(o.right), way = a ? (o.ahead < 0 ? 'ahead' : 'back') : o.right > 0 ? 'to the left' : 'to the right'; return `${m > 25 ? 'much farther' : m > 6 ? 'some way' : m > 2.5 ? 'a few steps' : 'a step'} ${way}`; }
  if (abs(o.turn) > 1.9) return 'turn around';
  if (abs(o.turn) > NEAR.yaw) return `turn ${abs(o.turn) > 0.35 ? '' : 'a little '}to the ${o.turn > 0 ? 'left' : 'right'}`;
  return o.up > 0 ? 'look a little lower' : 'look a little higher';
}

/** Eight picture postcards from 1909, their mailboxes, and what happens where they were taken. */
export class Postcards {
  /** The card in hand and how far things have come: looked for, pulled into place, spilled over the street, the afternoon, and on the way back. */
  now: { card: Card; view: CardView; phase: 'card' | 'snap' | 'spill' | 'free'; t: number; act: Act; tried: number; from: [number, number, number, number]; fit: number; still: Still | null; left: number; /** Seconds E has been held. */ away: number } | null = null;
  day: Afternoon | null = null;
  /** The last picture on its way out, while the houses come up. */
  private last: { still: Still; t: number } | null = null;
  /** Houses that are still coming up. */
  private rising = 0;

  constructor(readonly g: Game) {
    this.boxes(); this.plates();
    g.each.push((dt) => this.after(dt));
  }

  get counts() { return this.g.store.data.counts; }
  found(c: Card) { return !!this.counts[`card:${c.id}`]; }
  given(c: Card) { return this.counts[`card:${c.id}`] > 1; }

  // -------------------------------------------------------------- mailboxes --
  private boxes() {
    const { g } = this;
    for (const c of CARDS) {
      let glint: Glint | null = null, corner: THREE.Mesh | null = null, t = c.x % 4;
      g.sites.add({ id: `postcard-box-${c.id}`, x: c.mail[0], z: c.mail[1], r: 140, build: () => {
        const [x, z, a] = c.mail, y = g.world.floor(x, z, 60).y, root = new THREE.Group(), S = new Shape(), Q = new Shape(); root.position.set(x, y, z); root.rotation.y = a;
        drawMailbox(S); root.add(solid(S));
        // The flap is not quite shut.
        Q.quad([0.272, 0.985, 0.085], [0.272, 0.985, -0.095], [0.40, 1.040, -0.112], [0.40, 1.040, 0.072], 0xe6d6ae, 0, true); Q.quad([0.40, 1.040, 0.072], [0.40, 1.040, -0.02], [0.422, 1.010, -0.018], [0.414, 1.016, 0.060], 0xd2bd8c, 0, true); corner = solid(Q, true); root.add(corner);
        glint = new Glint(); g.stage.scene.add(glint.mesh);
        return { root, solids: { posts: [{ x, z, r: 0.33, y0: y, y1: y + 1.3 }], prisms: [], segs: [] }, update: (dt) => {
          const P = g.player, d = hypot(P.x - x, P.z - z), here = !this.found(c); corner!.visible = here || this.now?.card !== c; t += dt;
          root.visible = !this.day?.shown;
          const free = !g.act && g.garage.walking && !P.swimming;
          glint!.show(x + 0.36 * cos(a), y + 1.02, z - 0.36 * sin(a), here && free && root.visible && d < 30 ? spark(t) * min(1, (30 - d) / 5) * (d < 3 ? 0.4 : 1) : 0, g.stage.renderer.domElement?.height || 720);
          if (free && d < 1.9 && !this.rising) g.prompts.offer({ label: here ? 'Pull it out' : 'Take out the card', dist: d, act: () => this.take(c) });
        }, dispose: () => { glint?.dispose(); glint = null; } };
      } });
    }
  }
  /** The numbers that stay. */
  private plates() {
    const { g } = this;
    for (const c of CARDS) { const [px, pz] = c.plate ? [c.plate[0], c.plate[2]] : [c.x, c.z]; g.sites.add({ id: `postcard-plate-${c.id}`, x: px, z: pz, r: 90, build: () => {
      const root = enamel(c.number), d = c.plate ? null : doorsOf(g, c)[0], wall = (e: number) => !!d && g.world.collision.near(d.x, d.z, 3).some((p) => p.b !== undefined && inPrism(p, d.x + e * sin(d.a) - 0.3 * cos(d.a), d.z + e * cos(d.a) + 0.3 * sin(d.a))), e = wall(-1.25) || !wall(1.25) ? -0.93 : 0.93, [x, h, z, a] = c.plate ?? (d ? [d.x + e * sin(d.a) + 0.03 * cos(d.a), 1.95, d.z + e * cos(d.a) - 0.03 * sin(d.a), d.a] : [c.x, -9, c.z, 0]);
      root.position.set(x, g.world.floor(x + 0.5 * cos(a), z - 0.5 * sin(a), g.world.surface(x + 0.5 * cos(a), z - 0.5 * sin(a)).y + 2.2).y + h, z); root.rotation.set(0.05, a, 0); root.visible = this.given(c);
      return { root, update: () => { root.visible = this.given(c); } };
    } }); }
  }

  // ------------------------------------------------------------ in the hand --
  /** Take a card: out of its mailbox, or once more out of the journal. */
  take(c: Card) {
    const { g } = this; if (g.act || !g.garage.walking || this.now) return;
    if (this.rising) this.settle();
    if (!this.found(c)) { this.counts[`card:${c.id}`] = 1; g.store.touch(); this.enlist(); }
    audio.hiss(2600, 0.9, 0.16, 0.12, 0, 0.02); audio.hiss(4200, 1.2, 0.08, 0.08, 0.1, 0.01);
    const view = new CardView(g, c), act: Act = { title: c.title, drives: true, speed: false, easy: true, game: 'postcard', why: 'You have a card in your hand', music: 'walk', keys: [], update: (dt) => this.update(dt), view: (dt, cam) => this.eyes(dt, cam), cancel: () => this.drop() };
    this.now = { card: c, view, phase: 'card', t: 0, act, tried: 0, from: [0, 0, 0, 0], fit: 0, still: null, left: LASTS, away: 0 };
    this.keys(); g.act = act; document.body.classList.add('postcard');
  }
  private keys() {
    const n = this.now; if (!n) return; const v = n.view;
    n.act.keys = n.phase === 'card' ? [key('Space', 'Space', v.held === 'up' ? 'Lower it' : 'Hold it up'), key('KeyE', 'E', v.held === 'up' ? 'Look at it' : 'Turn it'), key('KeyQ', 'Q', 'Put it away')] : n.phase === 'free' ? [key('KeyE', 'E', 'Let it sink')] : [];
  }
  /** The eyes of whoever holds the card. */
  private eyes(_dt: number, cam: THREE.PerspectiveCamera) {
    const { g } = this, P = g.player; if (g.stage.zoom) { g.stage.zoom = 0; } g.stage.lens();
    cam.position.set(P.x, this.now && this.now.phase !== 'card' && this.now.phase !== 'free' ? this.height(this.now.card) : P.eyeY, P.z); cam.rotation.set(P.pitch, P.yaw, 0); return 'all' as const;
  }
  height(c: Card) { return this.g.world.floor(c.x, c.z, this.g.player.y + 1.2).y + EYES; }

  private update(dt: number) {
    const n = this.now, { g } = this; if (!n || !(dt > 0)) return; const P = g.player, I = g.input, v = n.view; n.t += dt;
    if (!g.garage.walking || P.swimming) { g.leaveAct(); return; }
    if (n.phase === 'card') {
      const o = off(n.card, P.x, P.z, P.yaw, P.pitch), going = hypot(P.vx, P.vz) > 0.6;
      n.away = I.held('KeyE') ? n.away + dt : 0;
      if (I.hit('KeyQ') || n.away > 0.8) { I.eat('KeyQ'); g.leaveAct(); return; } // E, which turns it, puts it away when it is held
      if (I.hit('Space')) { I.eat('Space'); if (v.held === 'up') v.hold('low'); else { v.turned = false; v.hold('up'); } audio.hiss(2400, 0.8, 0.07, 0.10, 0, 0.02); this.keys(); }
      if (I.hit('KeyE')) { I.eat('KeyE'); if (v.held === 'up' || v.held === 'low') { v.hold('look'); v.turned = false; } else v.turned = !v.turned; audio.hiss(3000, 0.9, 0.10, 0.09, 0, 0.015); this.keys(); }
      if (going && v.held === 'look' && n.t > 0.8) { v.hold('low'); this.keys(); }
      // The street gets ready while one looks for the spot.
      if (o.d < READY && !this.day && !this.rising) this.day = new Afternoon(g, n.card);
      if (this.day && !this.day.ready) this.day.prepare(3);
      if (v.held === 'up') {
        const near = v.settled ? 1 : 0; v.solid = 1 - 0.5 * near * ease((5 - o.far) / 3.6); v.edge = 1 - near * ease((3.4 - o.far) / 2.2); v.warmth = 0;
        n.fit = v.settled && o.far <= 1 ? n.fit + dt : 0; n.tried += dt; v.write(n.tried > 14 && o.far > 1 && o.d < 200 ? advice(o) : n.tried > 14 && o.d >= 200 ? 'not here' : '');
        if (n.fit > 0.2) { n.phase = 'snap'; n.t = 0; n.from = [P.x, P.z, P.yaw, P.pitch]; this.keys(); }
      } else { v.solid = min(1, v.solid + dt * 4); v.edge = min(1, v.edge + dt * 4); }
    } else if (n.phase === 'snap') { // the last bit it pulls itself in
      const k = ease(n.t / 0.5), [x, z, yaw, up] = n.from, c = n.card; this.stand(x + (c.x - x) * k, z + (c.z - z) * k, yaw + wrap(c.yaw - yaw) * k, up + (c.up - up) * k); v.solid = 0.5; v.edge = max(0, v.edge - dt * 4);
      this.day ??= new Afternoon(g, c); if (!this.day.ready) this.day.prepare(8);
      if (n.t >= 0.5) this.fits();
    } else if (n.phase === 'spill') this.spill(dt); else this.free(dt);
    if (this.now === n) v.update(dt);
  }
  private stand(x: number, z: number, yaw: number, pitch: number) { const P = this.g.player; P.x = x; P.z = z; P.yaw = yaw; P.pitch = pitch; P.vx = P.vz = 0; }

  /** A click like a shutter. From here on the picture on the card and the street are the same. */
  private fits() {
    const n = this.now!, { g } = this, c = n.card, v = n.view, d = this.day!; n.phase = 'spill'; n.t = 0; this.keys();
    this.stand(c.x, c.z, c.yaw, c.up); this.eyes(0, g.stage.camera); audio.play('shutter', 1.6); v.shutter(); v.solid = 1; v.edge = 0; v.write(''); g.hud.unsay();
    v.root.style.visibility = 'hidden'; n.still = new Still(g); v.root.style.visibility = '';
    this.then(d); n.act.music = 'none'; audio.tone(66, 0.22, 2.2, 'sine', 0.05, 0.3, 44);
  }
  /** Behind the picture it is 1909. */
  private then(d: Afternoon) {
    const { g } = this; d.open(); for (const c of CARDS) { const r = g.sites.live.get(`postcard-box-${c.id}`)?.root; if (r) r.visible = false; }
    U.uAged.value = 1; g.spell.cast({ id: 'postcard', hour: AFTERNOON, weather: 'clear', season: 'summer' }, { fade: 0 }); U.uWet.value = 0;
  }

  private spill(dt: number) {
    const n = this.now!, c = n.card, v = n.view, d = this.day!; this.stand(c.x, c.z, c.yaw, c.up);
    g_quiet(this.g);
    // The brown runs out of the card over the street, and what does not belong there goes down.
    const S = n.still; if (S) { const r = ease(n.t / 2.2) * 1.55 * max(1, innerWidth / innerHeight * 0.75) + 0.16; S.hole(0.5, 0.5 + 0.5 * FIELD.low / Math.tan((this.g.stage.camera.fov * PI) / 360), r); if (n.t > 2.25) { S.dispose(); n.still = null; } }
    if (n.t > 0.55 && n.t - dt <= 0.55) d.past.fall();
    d.past.update(dt);
    const gone = 0.55 + max(0.9, d.past.long) + 0.25; v.solid = 1 - ease((n.t - gone) / 0.7);
    if (n.t > gone + 0.7) { n.phase = 'free'; n.t = 0; n.left = LASTS; this.keys(); this.g.rig.glide(); audio.hiss(900, 0.5, 0.10, 1.2, 0, 0.5); }
  }

  /** Wednesday, September 1, 1909, four in the afternoon. */
  private free(dt: number) {
    const n = this.now!, { g } = this, d = this.day!, P = g.player, far = hypot(P.x - n.card.x, P.z - n.card.z); n.left -= dt;
    g_quiet(g); d.update(dt); this.sounds(dt);
    if (d.done && !this.given(n.card)) this.arrived(n.card);
    if (g.input.hit('KeyE')) { g.input.eat('KeyE'); this.sink(); return; }
    if (far > REACH || (n.left <= 0 && !(d.busy && n.left > -14))) this.sink();
  }
  private organ = 0; private note = 0;
  /** A barrel organ somewhere behind the houses, and sparrows. */
  private sounds(dt: number) {
    if ((this.organ -= dt) > 0) return; const N = TUNE[this.note++ % TUNE.length]; this.organ = N[1] * 0.27;
    if (N[0]) { const f = 440 * 2 ** ((N[0] - 69) / 12), w = 0.011; for (const [k, l] of [[1, 1], [2, 0.55], [3.01, 0.22]]) audio.tone(f * k, w * l, N[1] * 0.30, 'triangle', Math.random() * 0.01, 0.02); if (this.note % 4 === 1) audio.tone(f / 4, w * 1.4, 0.3, 'triangle', 0, 0.02); }
  }

  /** It has reached whoever it was for. */
  private arrived(c: Card) {
    const { g } = this; this.counts[`card:${c.id}`] = 2; g.store.touch();
    const all = CARDS.filter((q) => this.given(q)).length; g.progress.gain(30, 'Card delivered'); g.pages.refresh('postcards');
    if (all === CARDS.length) this.finale = true;
  }
  private finale = false;

  /** The colour comes back from the edges, and the young houses with it. */
  private sink() {
    const n = this.now!, { g } = this, P = g.player, d = this.day!;
    this.last?.still.dispose(); this.last = { still: new Still(g), t: 0 };
    const to = d.past.refuge(P.x, P.z); if (to) { P.x = to[0]; P.z = to[1]; P.y = g.world.floor(to[0], to[1], P.y + 1).y; P.eyeY = P.y + EYES; }
    this.now = null; document.body.classList.remove('postcard'); n.still?.dispose(); n.view.dispose(); this.today(); d.leave(); this.rising = d.past.long + 0.4;
    g.act = null; g.rig.glide(); audio.play('shutter', 0.8);
  }
  private today() { U.uAged.value = 0; this.g.ambience.hush = 0; this.g.spell.end('postcard', 0); }
  /** Everything as it was, at once: a teleport, a vehicle, starting over. */
  private drop() {
    const n = this.now; this.now = null; if (!n) return; document.body.classList.remove('postcard'); n.view.dispose(); n.still?.dispose();
    if (n.phase === 'spill' || n.phase === 'free') { const P = this.g.player, to = this.day!.past.refuge(P.x, P.z); if (to && this.g.settled) { P.x = to[0]; P.z = to[1]; P.y = this.g.world.floor(to[0], to[1], P.y + 1).y; } this.today(); }
    this.settle();
  }
  private settle() { this.rising = 0; this.last?.still.dispose(); this.last = null; this.day?.dispose(); this.day = null; }

  private after(dt: number) {
    if (!(dt > 0)) return;
    if (this.last) { this.last.t += dt; const k = this.last.t / 1.5; this.last.still.shrink(min(1, k)); if (k >= 1) { this.last.still.dispose(); this.last = null; } }
    if (this.rising > 0 && this.day) { this.day.past.update(dt); if ((this.rising -= dt) <= 0 || this.day.past.still) { this.settle(); if (this.finale) { this.finale = false; this.g.quests.complete('postcards'); } } }
  }

  // ------------------------------------------------------------- for the tool --
  /** For tests/tools/cards.cjs, which takes the pictures: the street as it is in the first moment of the afternoon, and back. */
  readonly cards = CARDS; readonly field = FIELD;
  pose(c: Card, on: boolean) { this.g.world.cars.without(null); this.settle(); if (!on) { this.today(); return; } this.day = new Afternoon(this.g, c); this.day.finish(); this.then(this.day); this.day.past.fall(); this.day.past.update(60); this.day.update(0); this.g.world.cars.update(c.x + 9, c.z); this.g.stage.conditions = this.g.spell.over(this.g.truth); }
  tone(k: number) { U.uAged.value = k; }

  // ---------------------------------------------------------------- journal --
  private listed = false;
  /** From the first card on there is a quest. */
  enlist() {
    if (this.listed) return; this.listed = true; const { g } = this;
    g.quests.add({ id: 'postcards', name: 'The day the numbers changed', xp: 200, what: 'Eight picture postcards were never delivered. The numbers changed overnight.', count: () => `${CARDS.filter((c) => this.given(c)).length} of ${CARDS.length}` });
    g.pages.add({ id: 'postcards', title: 'Undelivered', into: 'quests', count: () => `${CARDS.filter((c) => this.given(c)).length} of ${CARDS.length}`, build: (d) => {
      const box = el('div', 'pcards');
      for (const c of CARDS) {
        if (this.found(c)) { const b = button('', () => { d.close(); this.take(c); }), i = el('img'); i.src = pictureOf(c.id); i.alt = c.title; i.loading = 'lazy'; b.append(i, el('span', '', c.title, el('br'), el('small', '', `${c.hood}. ${this.given(c) ? `Delivered to ${c.who.name === 'Clara' ? 'Clara' : /^(the|a) /i.test(c.who.name) ? c.who.name.toLowerCase() : `the ${c.who.name.toLowerCase()}`}.` : 'Not delivered.'}`))); box.append(b); } else box.append(el('div', '', el('div', 'blank', '?'), el('span', '', el('small', '', c.hood))));
      }
      return box;
    } });
  }
}
/** Nobody of today is heard. */
const g_quiet = (g: Game) => { g.ambience.hush = 1; };
/** A waltz of our own for a barrel organ: note and eighths. */
const TUNE: [number, number][] = [[67, 2], [72, 1], [76, 2], [72, 1], [74, 2], [71, 1], [67, 3], [69, 2], [74, 1], [77, 2], [74, 1], [76, 2], [72, 1], [67, 3], [79, 2], [76, 1], [72, 2], [76, 1], [77, 2], [74, 1], [71, 3], [69, 1], [71, 1], [72, 1], [74, 2], [71, 1], [72, 5], [0, 3]];

export function postcards(g: Game) {
  carrier();
  const p = new Postcards(g); Object.assign(g, { postcards: p });
  if (CARDS.some((c) => p.found(c))) p.enlist();
  g.news.add({ id: 'postcards', ad: 'TO WHOEVER LIVED HERE: your card is still waiting.', get head() { return `MAIL ARRIVES. ${g.truth.time.getFullYear() - THEN} YEARS LATE, POSTAGE PAID.`; } });
}

