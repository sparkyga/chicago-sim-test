import * as THREE from 'three';
import { audio } from '../core/audio';
import { sunDay } from '../core/clock';
import { key, type Key } from '../core/input';
import type { Act, Game } from '../game/game';
import { SLOTS } from '../game/looks';
import { IDLE } from '../game/vehicles';
import { U } from '../render/materials';
import { Angler, TOSS, type Cue } from './fishing/angler';
import { body, scrap, WAG } from './fishing/body';
import { oldAngler } from './fishing/casimir';
import { Gauge } from './fishing/gauge';
import { GOLDEN, RODS, rod, type Water } from './fishing/kinds';
import { cast, enter, known, tidy } from './fishing/log';
import { passer, type Catch, type Env } from './fishing/odds';
import { REST, Stance, turnTo, type Want } from './fishing/stance';
import { bobber, flex, Line, makeRod, SIGN, Signs, type RodModel } from './fishing/tackle';
import { reach, rough, shade, Shoal, waterAt, wet, type Spot } from './fishing/water';
import './fishing/fishing.css';

/** Fishing from any shore, pier or drifting boat. The rules live in fishing/angler.ts and fishing/odds.ts; this
 *  file connects them to the keys, the figure, the water and the sound. */

/** Where one stands in a boat, in its own frame: ahead, up, to the right. */
const DECK: Record<string, [number, number, number]> = { boat: [-0.95, 0.14, 0], swan: [0.32, 0.44, 0.08] };
const NAMES: Record<Water, string> = { lake: 'lake', harbor: 'harbor', lagoon: 'lagoon', pond: 'pond', river: 'river' };
/** How much grows in the water, in summer. */
const WEEDS: Record<Water, number> = { lake: 0, harbor: 0.45, lagoon: 0.9, pond: 1, river: 0.25 };
const WAY: Key = key('KeyE', 'E', 'Pack up'), VIEW: Key = key('KeyV', 'V', 'View'), ROD: Key = key('KeyC', 'C', 'Rod');
const { sin, cos, exp, min, max, hypot, PI, abs } = Math;
const clamp = (v: number, a: number, b: number) => min(b, max(a, v)), ease = (t: number) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };
const UP = new THREE.Vector3(0, 1, 0);
const GHOST = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

/** What decides who bites, read from the sky over the player. */
export function outside(g: Game, water: Water): Env {
  const c = g.stage.conditions, t = c.time.getTime(), { rise, set } = sunDay(c.time), H = 3600000, y = c.time.getUTCFullYear();
  return {
    water, month: ((t - Date.UTC(y, 0, 1)) / 86400000 / 30.44) % 12,
    hour: t > rise - 0.75 * H && t < rise + H ? 'dawn' : t > set - H && t < set + 0.75 * H ? 'dusk' : t > rise && t < set ? 'day' : 'night',
    gilded: (t > rise && t < rise + H) || (t > set - H && t < set),
    rain: c.rain, snow: c.snow, cloud: c.cloud, wind: hypot(...c.wind), white: c.snow > 0.05 || c.snowCover > 0.3,
  };
}

class Fishing {
  angler: Angler | null = null;
  private act: Act;
  private gauge: Gauge;
  private rod!: RodModel; private holding = 'cane';
  private stance = new Stance();
  /** Everything that lies in the world while fishing. */
  private gear = new THREE.Group();
  private line = new Line(); private float = bobber(); private signs = new Signs();
  private shoal: Shoal;
  /** The fish on the hook, and one that jumps for show. */
  private fish: THREE.Mesh | null = null; private what: Catch | null = null; private long = 0.3;
  private jumper: THREE.Mesh | null = null; private jumps: Spot | null = null; private leap: { t: number; x: number; z: number; a: number; h: number } | null = null;
  /** Whoever comes to look at the bait: place, heading, how clearly it shows, and its way round the bobber. */
  private guest: { x: number; z: number; a: number; k: number; w: number } | null = null;
  private hop: { t: number; h: number } | null = null;
  /** The bobber hops when the line is twitched: 1 to 0 while it does, and how hard. */
  private bounce = { t: 0, k: 0 };
  /** Top edge of the card, measured when it appears. */
  private cardTop = 1e4;
  // Waiting for the player to stand still.
  private still = 0; private look = 0; private found: Water | null = null;
  /** How far the view still has to turn, when the open water is a little to one side. */
  private lead = 0;
  /** How far to cast past a rock or a post right ahead. */
  private dodge = 0;
  // The cast: direction, height of the water, stretch of water ahead, and what kind it is.
  private aim = 0; private sea = 0; private span: [number, number] | null = null; private water: Water = 'lake'; private spanT = 0; private spanYaw = 9;
  private face = 0; private env!: Env; private envT = 0;
  private yaw0 = 0; private pitch0 = 0; private calm = 0; private age = 0;
  private mouse = false; private loose = true; private off = 0; private lean = 0;
  private tick = 0; private creak = 0; private slosh = 0; private lap = 0; private bob = 0;
  private from = new THREE.Vector3(); private tip = new THREE.Vector3(0, 2, 0); private end = new THREE.Vector3();
  private a = new THREE.Vector3(); private b = new THREE.Vector3(); private c = new THREE.Vector3(); private d = new THREE.Vector3(); private k = new THREE.Vector3(); private m = new THREE.Matrix4();
  private q = new THREE.Quaternion(); private q2 = new THREE.Quaternion();
  private drawn = false; // the catch has been thrown back
  /** What this visit to the water has brought. */
  private trip: { n: number; xp: number; best: Catch | null } = { n: 0, xp: 0, best: null };
  /** Rewards of the catch in hand. */
  private owed: { xp: number; marks: string[]; fish: boolean } | null = null;

  constructor(private g: Game) {
    tidy(g.store.data.fish);
    this.gauge = new Gauge(g.hud.mid);
    this.shoal = new Shoal(g.world);
    this.shoal.who = () => passer(this.env, rod(this.holding), Math.random);
    this.shoal.can = (x, z) => { const [bx, , bz] = this.base(), d = hypot(x - bx, z - bz), s = this.stretch(Math.atan2(bx - x, bz - z), rod(this.holding).cast); return !!s && d > s[0] + 0.4 && d < s[1]; };
    this.shoal.onShow = (s) => { if (s.leaps < 1e9) this.ready(s); };
    this.shoal.onLeap = (x, z, s) => this.leaps(x, z, s);
    this.gear.add(this.line.mesh, this.float, this.signs.mesh);
    this.act = { title: 'Fishing', why: 'Pack up the rod first', keys: [], update: (dt) => this.update(dt), view: (dt) => this.view(dt), pose: (dt) => this.pose(dt), cancel: () => this.clean() };
    g.each.push((dt) => this.each(dt));
    addEventListener('mousedown', (e) => { if (this.angler && e.button === 0 && g.input.locked && !g.wheel.on) this.mouse = true; });
    addEventListener('mouseup', () => { this.mouse = false; });
    // Closing the page with a fish in the hands does not cost its reward.
    const keep = () => { if (this.owed) { this.pay(); g.store.flush(); } };
    addEventListener('pagehide', keep);
    document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
  }

  private get log() { return this.g.store.data.fish; }
  private get first() { return this.log.view === 'first'; }
  /** The boat we stand in, if any. */
  private get boat() { const G = this.g.garage, v = G.riding ? G.current : null; return v && DECK[v.def.id] ? v : null; }

  // ------------------------------------------------------------- on and off --
  private each(dt: number) {
    if (this.angler) { if (this.g.act !== this.act) this.clean(); return; }
    this.offer(dt);
  }

  /** "Fish here", once the player has stood still for a second facing water, and only when nothing else is on offer. */
  private offer(dt: number) {
    const { g } = this, P = g.player, G = g.garage, v = this.boat;
    const idle = !g.act && !g.tutorial.early && g.settled && g.input.active && !g.emote && !g.wheel.on && (v ? hypot(v.vx, v.vz) < 0.4 : G.walking && P.grounded && !P.swimming && hypot(P.vx, P.vz) < 0.15);
    if (!idle) { this.still = 0; this.look = 0; this.found = null; return; }
    if ((this.still += dt) < 1) return;
    if ((this.look -= dt) <= 0) {
      this.look = 0.25; this.found = null;
      // Straight ahead first, then past whatever is in the way: a moored boat, a post, the end of a dock. In a swan boat
      // it is the neck of the swan, which stands better on the right, where the angler is in the picture.
      const off = v?.def.id === 'swan' ? turnTo(v.yaw, P.yaw) : 9, side = off < -0.3 ? -0.5 : 0.5;
      for (this.lead of [...(abs(off) < 0.45 ? [side - off, -side - off] : []), 0, 0.22, -0.22, 0.45, -0.45]) { const w = P.yaw + this.lead, s = this.stretch(w, 12); if (s && (this.found = waterAt(g.world, P.x - sin(w) * (s[0] + 1), P.z - cos(w) * (s[0] + 1)))) break; }
    }
    // Far away on paper, so that anything else within reach wins.
    if (this.found) g.prompts.offer({ label: 'Fish here', dist: 99, act: () => this.begin(), ...(v ? { key: 'KeyC', keyName: 'C' } : {}) });
  }

  /** Open water in a direction, or null. */
  private stretch(yaw: number, far: number): [number, number] | null {
    const [x, y, z] = this.base(), v = this.boat, s = reach(this.g.world, x, y, z, yaw, far, v ? 1 : undefined);
    return s && v ? [max(s[0], 2.2), s[1]] : s;
  }

  /** Where the angler's feet are. */
  private base(): [number, number, number] {
    const v = this.boat, P = this.g.player;
    if (!v) return [P.x, P.y, P.z];
    v.model.root.updateMatrixWorld();
    this.d.set(...DECK[v.def.id]); v.model.root.localToWorld(this.d);
    return [this.d.x, this.d.y, this.d.z];
  }

  private begin() {
    const { g } = this, P = g.player, L = this.log;
    if (g.act) return;
    P.vx = P.vy = P.vz = 0; P.autoRun = false; this.holding = L.rod; this.trip = { n: 0, xp: 0, best: null };
    this.aim = this.face = this.yaw0 = P.yaw; this.pitch0 = P.pitch;
    this.calm = this.age = this.off = this.lean = this.envT = this.spanT = this.dodge = 0; this.spanYaw = 9;
    this.loose = true; this.mouse = false; this.hop = this.leap = this.guest = null; this.bounce.t = 0;
    this.angler = new Angler({
      env: () => this.env, rod: () => rod(this.holding), past: L, rnd: Math.random, reach: () => this.span,
      sign: (d, s) => { const [x, z] = this.place(d, s); return max(this.shoal.near(x, z), d > this.near + 5 ? 0.6 * rough(g.world, x, z) : 0); },
      seen: (d, s) => this.shoal.at(...this.place(d, s)),
      free: (d, s) => wet(g.world, ...this.place(d, s)),
    });
    this.survey(true);
    this.shoal.clear();
    this.stance.reset();
    this.take();
    g.stage.scene.add(this.gear);
    this.gauge.open();
    this.tip.set(P.x, P.y + 2, P.z);
    g.act = this.act;
    this.keys();
    audio.play('mount', 0.8);
  }

  private get near() { return this.span?.[0] ?? 2; }

  /** Put the rod away. */
  private stop() {
    if (this.angler?.fish) { this.log.lost++; this.g.store.touch(); }
    this.g.act = null;
    audio.play('mount', 0.6);
    this.clean();
    const { n, xp, best: b } = this.trip;
    if (n > 1 && b) this.g.hud.say(`${n} fish, ${xp.toLocaleString('en-US')} XP. The best was ${b.kind === GOLDEN ? 'golden' : `${/^a/i.test(b.kind!.name) ? 'an' : 'a'} ${b.kind!.name.toLowerCase()}, ${b.len.toFixed(1)} in`}.`, 6);
  }

  /** Leave nothing behind, however it ended. */
  private clean() {
    if (!this.angler) return;
    const { g } = this;
    this.angler = null;
    this.pay();
    this.drop();
    this.behead(false);
    this.rod.mesh.removeFromParent(); this.rod.mesh.geometry.dispose(); (this.rod.mesh.material as THREE.Material).dispose();
    if (this.jumper) scrap(this.jumper);
    this.jumper = this.jumps = null; this.leap = this.hop = this.guest = null;
    this.gear.removeFromParent();
    this.line.mesh.visible = this.float.visible = this.signs.mesh.visible = false;
    this.shoal.clear();
    this.gauge.close();
    audio.loop('water', 0);
    this.mouse = false;
    this.still = -1.5; // do not offer it again at once
    g.player.autoRun = false;
    // Someone standing in third person goes on facing the way they fished.
    if (!this.boat) (g as unknown as { faceYaw: number }).faceYaw = this.face;
  }

  /** Take the chosen rod in hand. */
  private take() {
    const r = makeRod(this.holding = this.log.rod);
    if (this.rod) { this.rod.mesh.removeFromParent(); this.rod.mesh.geometry.dispose(); (this.rod.mesh.material as THREE.Material).dispose(); }
    this.rod = r;
    this.g.avatar.root.add(r.mesh);
  }
  private nextRod() {
    const L = this.log, own = RODS.filter((r) => !r.need || L.got[r.need]);
    if (own.length < 2) return;
    L.rod = own[(own.findIndex((r) => r.id === L.rod) + 1) % own.length].id;
    this.g.store.touch();
    this.swap();
  }
  private swap() {
    this.take(); this.keys();
    this.stance.now.el = 1.2; this.spanYaw = 9;
    this.gauge.say(rod(this.holding).name, 2);
    audio.play('mount', 0.7);
  }

  // ------------------------------------------------------------------ rules --
  /** World position of a distance and angle from the angler. */
  private place(d: number, s: number): [number, number] { const [x, , z] = this.base(), a = this.aim - s; return [x - sin(a) * d, z - cos(a) * d]; }

  /** Look at the water ahead and the sky, now and then or when the player has turned. */
  private survey(now = false) {
    const { g } = this, P = g.player, p = this.angler!.phase;
    if (p === 'ready' || p === 'load') {
      if (p === 'load' && this.dodge) { this.lead += this.dodge; this.dodge = 0; } // the view comes along
      const to = P.yaw + this.lead, far = rod(this.holding).cast;
      this.aim = to + this.dodge;
      if (now || abs(turnTo(this.spanYaw, to)) > 0.02 || this.spanT <= 0) {
        this.spanYaw = to; this.spanT = 0.3; this.dodge = 0;
        let s = this.stretch(to, far);
        // With a rock right ahead the rod points past it, on the nearer side.
        if (!s) for (const e of [0.12, -0.12, 0.24, -0.24, 0.36, -0.36, 0.48, -0.48]) if ((s = this.stretch(to + e, far))) { this.dodge = e; break; }
        this.aim = to + this.dodge;
        const w = s && waterAt(g.world, ...this.place(s[0] + 1, 0));
        this.span = w ? s : null;
        if (w && s) { this.sea = g.world.surface(...this.place(s[0] + 1, 0)).y; if (w !== this.water) { this.water = w; this.envT = 0; this.keys(); } }
      }
    }
    if (now || this.envT <= 0) { this.envT = 1; this.env = outside(g, this.water); }
  }

  private update(dt: number) {
    if (!(dt > 0)) return;
    const { g } = this, I = g.input, a = this.angler!, P = g.player, L = this.log;
    this.age += dt; this.spanT -= dt; this.envT -= dt;
    if (I.hit('KeyE')) { I.eat('KeyE'); this.stop(); return; }
    if (I.hit('KeyV')) { // the view while fishing is its own: undo what the game just did to the walking view
      const k = g.garage.walking ? 'foot' : 'ride', c = g.store.data.camera;
      c[k] = c[k] === 'first' ? 'third' : 'first';
      L.view = this.first ? 'third' : 'first'; g.store.touch(); g.rig.cut();
    }
    if (a.phase === 'ready') { if (I.hit('KeyC')) this.nextRod(); else if (L.rod !== this.holding) this.swap(); } // picked in the journal
    const [f, r] = I.move();
    this.lean = clamp(r + (I.held('ArrowRight') ? 1 : 0) - (I.held('ArrowLeft') ? 1 : 0), -1, 1);
    if (this.walksOff(dt, f, r, a)) { this.stop(); return; }
    const v = this.boat;
    if (v) { v.update(dt, IDLE); P.x = v.x; P.y = v.y; P.z = v.z; P.vx = P.vy = P.vz = 0; P.eyeY = v.y + v.def.eye[1]; audio.loop('engine', 0); }

    this.survey();
    this.steer(dt, a);
    const phase = a.phase;
    if (!g.input.locked) this.mouse = false;
    a.step(dt, { hold: I.held('Space') || this.mouse, lost: I.slipped('Space'), lean: this.lean });
    for (const c of a.cues) this.cue(c, a);
    a.cues.length = 0;
    if (!this.angler) return;
    if (a.phase !== phase) { this.loose = false; this.keys(); }
    if (a.plan && a.plan.what !== this.what) this.prepare(a.plan.what);

    const [x, , z] = this.base();
    this.shoal.update(dt, x, z, a.phase === 'ready' || a.phase === 'load' ? P.yaw : this.aim, this.near, rod(this.holding).cast, WEEDS[this.water] * (0.12 + 0.88 * U.uLeaf.value));
    this.noise(dt, a);
    this.show(dt, a);
  }

  /** Pushing the stick or a walking key with no fish on means the player wants to go. */
  private walksOff(dt: number, f: number, r: number, a: Angler) {
    const m = hypot(f, r), idle = a.phase === 'ready' || a.phase === 'back';
    if (m < 0.3) this.loose = true;
    this.off = m > 0.6 && this.loose && (idle || (a.phase === 'wait' && abs(f) > 0.7)) ? this.off + dt : 0;
    return this.off > (idle ? 0.35 : 1);
  }

  /** The player looks around freely. Only when they have not for a moment does the view follow what happens. */
  private steer(dt: number, a: Angler) {
    const P = this.g.player, moved = abs(turnTo(this.yaw0, P.yaw)) > 1e-5 || abs(P.pitch - this.pitch0) > 1e-5;
    this.calm = moved ? 0 : this.calm + dt;
    if (this.lead) { const k = Math.sign(this.lead) * min(abs(this.lead), 1.5 * dt); P.yaw += k; this.lead -= k; }
    const [, y] = this.base(), down = (d: number) => clamp(-Math.atan2(y + (this.first ? 1.9 : 2.4) - this.sea, d + 3) + 0.07, -0.55, 0.05);
    if (a.phase === 'fight' && this.calm > 0.45) { const k = 1 - exp(-2.4 * dt); P.yaw += turnTo(P.yaw, this.aim - a.side * 0.75) * k; P.pitch += (down(a.dist) - P.pitch) * k * 0.7; } else if (a.phase === 'land' && this.calm > 0.3) P.pitch += ((this.first ? (this.lone ? -0.42 : -0.58) : innerHeight > innerWidth ? -0.36 : -0.2) - P.pitch) * (1 - exp(-4 * dt)); else if (this.age < 1.4 && this.calm > 0.1) P.pitch += (down(11) - P.pitch) * (1 - exp(-3.5 * dt));
    this.yaw0 = P.yaw; this.pitch0 = P.pitch;
  }

  /** Controls for the panel and for the buttons on a phone. */
  private keys() {
    const p = this.angler!.phase, L = this.log, verb = { ready: 'Cast', load: 'Cast', fly: 'Cast', wait: 'Strike', fight: 'Reel', land: 'Let go', back: 'Cast' }[p], more = p === 'ready' && RODS.some((r) => r.need && L.got[r.need]);
    this.act.keys = [key('Space', 'Space', verb), VIEW, WAY, ...(more ? [ROD] : [])]; // the rod comes last, so that on a phone the others keep their places
    this.act.note = `${rod(this.holding).name}, ${NAMES[this.water]}`;
  }

  private splash(x: number, z: number, k: number) {
    const { fx } = this.g, y = this.sea;
    fx.burst(x, y + 0.04, z, Math.round(5 + 12 * k), 0.7 + 1.5 * k, { color: 0xeef8fb, life: 0.45 + 0.25 * k, size: 0.045 + 0.05 * k, up: 1.2 + 2.4 * k, alpha: 0.85 });
    fx.foam.add(x, y + 0.03, z, 0.12 + 0.35 * k, 0.8 + 0.5 * k, 0.5 + 0.4 * k, 0.7);
    this.shoal.ring(x, z, 0.5 + 0.8 * k);
  }

  private cue(c: Cue, a: Angler) {
    const { g, gauge } = this, L = this.log, [x, z] = this.place(a.dist, a.side), k = clamp((this.what?.lb ?? 0.3) / 12, 0, 1) ** 0.5;
    switch (c) {
      case 'dry': gauge.say('Face the water'); break;
      case 'load': gauge.hush(); audio.hiss(420, 1.2, 0.1, 0.3, 0, 0.08, 'bandpass', 620); audio.tone(150, 0.015, 0.12, 'triangle', 0.1, 0.02, 190); break;
      case 'cast': cast(L, Date.now()); g.store.touch(); this.from.copy(this.end); audio.hiss(900, 1.2, 0.13, 0.3, 0, 0.06, 'bandpass', 2600); audio.hiss(4200, 2.2, 0.05, a.flight, 0.12, 0.05, 'bandpass', 5200); break;
      case 'plop': this.shoal.lure(x, z); this.splash(x, z, 0.12); audio.tone(520, 0.07, 0.1, 'sine', 0, 0.004, 210); audio.hiss(1500, 0.7, 0.05, 0.13); break;
      case 'nibble': this.shoal.ring(x, z, 0.45, 0.9); audio.tone(760, 0.05, 0.05, 'sine', 0, 0.003, 480); audio.hiss(1900, 1.5, 0.05, 0.03, 0, 0.002); break;
      case 'bite': this.splash(x, z, 0.1); this.shoal.ring(x, z, 1.1); audio.tone(400, 0.17, 0.17, 'sine', 0, 0.004, 120); audio.hiss(900, 0.8, 0.09, 0.2); navigator.vibrate?.(30); if (L.landed < 5) gauge.say(L.landed < 2 ? g.hud.how('Press Space', 'Tap Strike') : 'Strike', 0.9); break;
      case 'hook': gauge.hush(); this.guest = null; this.stance.jerk(); if (a.fish && a.fish.hook === 1) audio.tone(1180, 0.05, 0.1, 'triangle', 0.02, 0.002, 1500); this.splash(x, z, 0.25); audio.hiss(2600, 2, 0.09, 0.14, 0, 0.004, 'bandpass', 4200); audio.play('splash', 0.16); break;
      case 'early': gauge.say('Too early'); this.stance.jerk(); this.bounce = { t: 1, k: 2 }; audio.hiss(1400, 1, 0.07, 0.14, 0, 0.004, 'bandpass', 2600); audio.tone(560, 0.05, 0.06, 'sine', 0, 0.003, 300); this.splash(x, z, 0.08); break;
      case 'late': gauge.say('Too late'); this.shy(); this.shoal.ring(x, z, 0.8); audio.tone(300, 0.05, 0.16, 'sine', 0, 0.01, 200); break;
      case 'twitch': this.stance.flick(); this.bounce = { t: 1, k: 0.8 }; this.shoal.lure(x, z); this.shoal.ring(x, z, 0.8); audio.hiss(2200, 2, 0.05, 0.06, 0, 0.003, 'bandpass', 3000); audio.tone(680, 0.035, 0.05, 'sine', 0.03, 0.003, 420); break;
      case 'home': this.shy(); break;
      case 'wary': gauge.say('Gently'); this.stance.flick(); this.bounce = { t: 1, k: 0.8 }; this.shoal.scare(x, z); this.shoal.ring(x, z, 0.8); audio.hiss(1200, 0.8, 0.07, 0.16); break;
      case 'run': audio.hiss(3000, 3, 0.09 + 0.08 * k, 0.55, 0, 0.03); this.splash(x, z, 0.15 + 0.25 * k); break;
      case 'burst': this.splash(x, z, 0.5 + 0.4 * k); audio.play('splash', 0.35); audio.hiss(3200, 3, 0.18, 0.7, 0, 0.02); navigator.vibrate?.(20); break;
      case 'jump': this.hop = { t: 0, h: 0.4 + 0.55 * this.long }; this.splash(x, z, 0.4 + 0.5 * k); audio.play('splash', 0.3 + 0.25 * k); break;
      case 'turn': if (a.fish && a.fish.what.lb > 0.8) this.shoal.ring(x, z, 0.8 + k); break;
      case 'snap': L.lost++; g.store.touch(); gauge.say('Line snapped', 2); this.away(x, z); this.splash(x, z, 0.3); audio.hiss(4200, 1.2, 0.2, 0.05, 0, 0.001); audio.tone(900, 0.06, 0.12, 'triangle', 0, 0.002, 260); this.drop(); break;
      case 'free': L.lost++; g.store.touch(); gauge.say('Got away', 2); this.away(x, z); this.splash(x, z, 0.25); audio.tone(420, 0.04, 0.2, 'sine', 0, 0.01, 300); this.drop(); break;
      case 'land': this.landed(a); break;
      case 'toss': gauge.done(); audio.hiss(800, 1, 0.1, 0.3, 0, 0.08, 'bandpass', 1600); this.pay(); if (this.fish && this.what?.kind?.id === 'snapper') this.splash(this.fish.position.x, this.fish.position.z, 0.2); break;
    }
  }

  /** The one that got away, on its way out. */
  private away(x: number, z: number) { this.shoal.spend(x, z); if (this.what?.kind) this.shoal.flee(x, z, this.aim - this.angler!.side + PI / 2 + (Math.random() - 0.5), this.what); }

  /** Write it down, say what it is, and see what it unlocks. */
  private landed(a: Angler) {
    const { g } = this, L = this.log, c = a.got!, e = enter(L, c, this.env, Date.now()), q = c.kind, [x, z] = this.place(a.dist, a.side);
    this.drawn = false;
    this.shoal.spend(x, z);
    this.splash(x, z, clamp(0.15 + c.lb / 14, 0, 0.9)); audio.play('splash', clamp(0.12 + c.lb / 25, 0, 0.5));
    if (q === GOLDEN) { a.linger(2.5); g.fx.burst(x, this.sea + 0.5, z, 40, 2.4, { color: [0xffd35a, 0xfff2c0, 0xffb52e], life: 1.5, size: 0.07, up: 3.4, fall: 3, alpha: 1 }); audio.play('fanfare', 0.8); } else if (e.first && q) { a.linger(0.8); audio.play('found', 0.7); } else if (q) audio.play('ching', 0.35);
    const size = q ? `${c.len.toFixed(1)} in${q.turtle ? ' of shell' : ''}, ${c.lb < 0.095 ? `${max(1, Math.round(c.lb * 16))} oz` : `${c.lb.toFixed(c.lb < 1 ? 2 : 1)} lb`}` : c.junk!.line;
    this.gauge.catch(q?.name ?? c.junk!.name, size, q?.id === 'snapper' ? 'Met, not caught' : e.first ? (q === GOLDEN ? 'One of a kind' : 'First one') : e.record ? 'Your longest' : '', `+${e.xp.toLocaleString('en-US')} XP`, q === GOLDEN);
    this.cardTop = this.gauge.cardTop;
    g.store.touch();
    this.owed = { xp: e.xp, marks: e.marks, fish: !!q };
    if (q) { const T = this.trip, worth = (k: Catch | null) => (k ? k.kind!.xp * k.len / k.kind!.len[1] : 0); T.n++; T.xp += e.xp; if (worth(c) > worth(T.best)) T.best = c; }
  }

  /** Pay for the catch once it is on its way back, so that no message covers it while it is held up. */
  private pay() {
    const { g, owed: o } = this;
    if (!o) return;
    this.owed = null;
    g.progress.gain(o.xp);
    for (const m of o.marks) {
      const r = RODS.find((k) => k.need === m);
      if (r) g.hud.say(`New rod: ${r.name}. ${g.hud.how('C changes rods.', 'Tap Rod to change.')}`, 7);
      for (const [, , items] of SLOTS) for (const i of items) if (i.need?.fish === m) g.hud.say(`New in Look: ${i.name}.${g.hud.how(' Press L.', '')}`, 7);
    }
    if (o.marks.length) audio.play('level', 0.7);
    if (o.fish) g.quests.complete('fish1');
    if (known(this.log) >= 5) g.quests.complete('fish5');
  }

  // ---------------------------------------------------------------- picture --
  /** Build the fish while the bobber is still, so nothing stutters when it bites. */
  private prepare(c: Catch) {
    this.shy();
    this.drop();
    this.what = c;
    const s = this.shoal.take(c); // the shadow one has been watching
    if (s) { this.guest = { x: s.x, z: s.z, a: s.a, k: 1, w: Math.random() * 6.28 }; if (this.jumps === s) this.jumps = null; }
    this.fish = body(c.kind, c.junk);
    const l = c.len * 0.0254;
    this.long = c.kind ? l + 0.045 * exp(-l / 0.25) : 0.3; // the smallest are drawn a little larger, or nobody would see them
    if (c.kind) this.fish.scale.setScalar(this.long);
    this.fish.visible = false;
    this.gear.add(this.fish);
  }
  private drop() { if (this.fish) scrap(this.fish); this.fish = null; this.what = null; this.hop = null; WAG.value.set(0, 0, 0, 0); }

  /** Whoever was at the bait turns away and is gone. */
  private shy() { const g = this.guest; this.guest = null; if (g && g.k > 0.2 && this.what?.kind) { const [x, z] = this.place(this.angler!.dist, this.angler!.side); this.shoal.flee(g.x, g.z, Math.atan2(z - g.z, g.x - x) + (Math.random() - 0.5), this.what); } }

  /** Build the fish that is going to jump while nobody looks closely. */
  private ready(s: Spot) {
    if (this.jumper) scrap(this.jumper);
    const J = this.jumper = body(s.who!.kind, null), l = s.who!.len * 0.0254;
    J.scale.setScalar(l * 1.35 + 0.05); J.visible = false; // like its shadow a little larger than life
    this.jumps = s; this.gear.add(J);
  }
  /** Somebody breaks the surface. If it is one whose shadow shows, one sees who it is. */
  private leaps(x: number, z: number, s: Spot | null) {
    const k = audio.near(x, z, 60);
    if (!s || s !== this.jumps || this.leap) { this.splash(x, z, 0.1); audio.tone(620, 0.05 * k, 0.07, 'sine', 0, 0.004, 260); audio.hiss(1500, 0.7, 0.05 * k, 0.1); return; }
    const l = s.who!.len * 0.0254;
    this.leap = { t: 0, x, z, a: s.a, h: 0.35 + 0.7 * l };
    this.splash(x, z, clamp(0.15 + l * 0.6, 0, 0.9)); audio.play('splash', (0.25 + 0.4 * l) * k);
  }

  /** Help in the corner of the eye, and the arc. */
  private show(dt: number, a: Angler) {
    const { gauge } = this, L = this.log, green = L.landed < 4, btn = this.g.hud.how('Space', 'Cast');
    switch (a.phase) {
      case 'ready': gauge.idle(); gauge.help(L.casts < 4 ? (this.span ? `Hold ${btn}, then let go` : 'Face the water') : L.landed < 10 && this.shoal.spots.some((s) => s.who && !s.gone && !s.off && s.t > 1) ? 'Cast beside the shadow' : ''); break;
      case 'load': gauge.cast(a.power); gauge.help(a.aim ? `${Math.round((a.aim * 3.28084) / 5) * 5} ft` : ''); break;
      case 'wait': gauge.idle(); gauge.help(green && !a.biting ? 'Wait until it goes under' : ''); break;
      case 'fight': {
        const f = a.fish!, heavy = f.what.lb > 0.8, still = f.move.name === 'sulk';
        gauge.fight(a.tension, a.limit, a.strain, clamp(f.side / 0.62, -1, 1), f.dir, still);
        gauge.help(L.landed > 9 ? '' : a.tension > a.limit * 0.92 || f.move.name === 'jump' ? (green ? `Let go of ${this.g.hud.how('Space', 'Reel')}` : 'Give line') : !a.reeling && a.tension < 0.25 ? 'Reel' : heavy && still ? 'Lean to move it' : heavy && f.age > 1.5 ? `Lean ${f.dir > 0 ? 'left' : 'right'}${this.g.hud.touch ? '' : f.dir > 0 ? ` (${this.g.hud.name('KeyA', 'A')})` : ` (${this.g.hud.name('KeyD', 'D')})`}` : green ? `Hold ${this.g.hud.how('Space', 'Reel')}` : '');
        break;
      }
      default: gauge.idle(); gauge.help('');
    }
    gauge.tick(dt);
  }

  private noise(dt: number, a: Angler) {
    // Water against the edge, one soft lap after another.
    audio.loop('water', 0.03, 0.55 + 0.1 * sin(this.age * 0.8));
    if ((this.lap -= dt) <= 0) { this.lap = 1.4 + 2.6 * Math.random(); const r = Math.random(); audio.hiss(400 + 180 * r, 1.2, (this.water === 'lake' ? 0.11 : 0.07) * (0.6 + 0.6 * Math.random()), 0.35 + 0.25 * r, 0, 0.12, 'bandpass', r < 0.5 ? 780 : 360); }
    const T = a.tension, fast = a.phase === 'back' ? 1 : a.reeling ? clamp(1.15 - T, 0.12, 1) : 0;
    this.stance.crank -= fast * 13 * dt;
    if (fast && (this.tick -= dt) <= 0) { this.tick = 0.055 + 0.1 * (1 - fast); audio.hiss(2500 + 300 * Math.random(), 1.6, 0.2, 0.016, 0, 0.001); }
    if (a.phase !== 'fight') { this.creak = 0; return; }
    // The rod creaks higher and faster as the line tightens.
    const k = T / a.limit;
    if (k > 0.72 && (this.creak -= dt) <= 0) { this.creak = 0.34 - 0.24 * clamp((k - 0.72) / 0.4, 0, 1); audio.tone(120 + 210 * k, 0.035 + 0.12 * clamp(k - 0.72, 0, 0.5), 0.1, 'sawtooth', 0, 0.012, 150 + 260 * k); }
    if (a.fish && (this.slosh -= dt) <= 0) { this.slosh = 0.35 + Math.random() * 0.5; if (this.risen(a) > 0.4 && !this.hop) { const [x, z] = this.place(a.dist, a.side); this.splash(x, z, 0.08 + 0.2 * clamp(a.fish.what.lb / 10, 0, 1)); audio.hiss(1100, 0.6, 0.12, 0.25, 0, 0.02, 'bandpass', 600); } }
  }

  /** 0 deep down, 1 at the surface: tired fish and fish near the angler come up. */
  private risen(a: Angler) { const f = a.fish; return f ? max(ease((0.4 - f.energy) / 0.3), ease((this.near + 4.5 - a.dist) / 3)) : 0; }

  /** Seen from inside, the head is in the way. It keeps its shadow. */
  private behead(on: boolean) {
    const head = (this.g.avatar as unknown as { parts: Record<string, THREE.Object3D> }).parts.head;
    head.traverse((o) => { if (o instanceof THREE.Mesh) { o.userData.mat ??= o.material; o.material = on ? GHOST : o.userData.mat; } });
  }

  /** Camera over the right shoulder, or through the eyes. */
  private view(dt: number) {
    const { g } = this, P = g.player, S = g.stage, a = this.angler!, [x, y, z] = this.base(), look = g.input.held('KeyZ');
    // A little closer to a bobber or a fish far out, so that one sees it go under.
    const out = a.dist - this.near, zoom = look ? 24 - g.settings.fov : a.phase === 'fight' ? -clamp((out - 3) * 1.7, 0, this.first ? 8 : 15) : a.phase === 'wait' ? -clamp((out - 1) * 1.5, 0, this.first ? 10 : 15) : 0;
    if (abs(S.zoom - zoom) > 0.05) { S.zoom += (zoom - S.zoom) * (1 - exp(-(look || S.zoom < -20 ? 9 : a.phase === 'wait' ? 1.1 : 2) * dt)); S.lens(); }
    this.behead(this.first);
    // Nobody lifts a snapping turtle. This one is met at eye level, from the water.
    if (a.phase === 'land' && this.what?.kind?.id === 'snapper' && this.fish) {
      const o = this.fish.position, s = sin(this.aim), c = cos(this.aim), cx = o.x - s * 1.02 + c * 0.48, cz = o.z - c * 1.02 - s * 0.48;
      if (wet(g.world, cx, cz)) { S.camera.position.set(cx, this.sea + 0.44, cz); S.camera.lookAt(o.x, this.sea - 0.13, o.z); g.rig.cut(); return true; }
    }
    if (this.first) { const c = cos(P.pitch) * (0.17 - 0.13 * this.stance.now.one); g.rig.first(x - sin(P.yaw) * c, y + 1.6 + sin(P.pitch) * 0.1, z - cos(P.yaw) * c, P.yaw, P.pitch); return true; }
    const tall = innerHeight > innerWidth, close = a.phase === 'land' && this.what?.kind?.id !== 'snapper' ? (this.stance.now.two > 0.5 ? 2.6 : 2.05) : tall ? 3.7 : 3.3, side = this.boat ? -0.95 : tall ? 0.42 : 0.72; // the flag of the motorboat stands on the right
    // Aim lower, just as far as it takes to keep what is held up above the card, whatever the screen.
    const held = max(this.stance.now.one, this.stance.now.two), L = this.long;
    let low = 0;
    if (a.phase === 'land' && held > 0.01) {
      const under = this.lone ? 0.16 + 0.97 * L : this.what?.junk ? 0.95 : 0.38 + 0.17 * L, half = innerHeight / 2, q = ((this.cardTop - 12 - half) / half) * Math.tan((S.camera.fov * PI) / 360), s = sin(-P.pitch), c = cos(P.pitch), arm = 0.38;
      low = clamp(under - (q * (close - arm * c) - arm * s) / (c - q * s), 0, 0.62) * held; // how far below the middle of the picture the card begins, at the distance of the hands
    }
    const high = a.phase === 'land' ? 0 : 0.5; // from a little above one sees the water better
    g.rig.third(dt, x, y + 1.52 + high - low, z, P.yaw, P.pitch, close, a.phase === 'land' ? side * 0.45 : side);
    return true;
  }

  /** The figure, the rod in its hands, and everything that hangs on the line. */
  private pose(dt: number) {
    const { g, stance } = this, A = g.avatar, R = A.root, a = this.angler!, P = g.player, first = this.first, [x, y, z] = this.base();
    R.visible = true;
    const dressing = g.studio !== null;
    this.gear.visible = this.rod.mesh.visible = !dressing;
    if (dressing) { A.update(dt, 'stand', 0); return; }
    // Which way the body faces: out over the water, and toward the camera to show a catch.
    const land = a.phase === 'land', met = this.what?.kind?.id === 'snapper', hold = land && !met && a.t > 0.3 && a.remains > TOSS + 0.15, cam = g.stage.camera.position;
    const to = hold && !first ? Math.atan2(x - cam.x, z - cam.z) - 0.3 : a.phase === 'ready' || a.phase === 'load' || (land && first) ? P.yaw + this.dodge : this.aim - (a.phase === 'fight' ? a.side * 0.6 : 0);
    this.face += turnTo(this.face, to) * (1 - exp(-(land ? 8 : 11) * dt));
    R.position.set(x, y, z); R.rotation.set(0, this.face + PI / 2, 0);

    const T = min(1.15, a.tension), one = this.lone, w: Want = { ...REST };
    stance.high = first ? 1 : 0;
    switch (a.phase) {
      case 'load': w.back = min(1, a.t / 0.22) * (0.5 + 0.5 * a.power); w.el = 1.25 + 0.95 * a.power; w.reel = 0; w.rate = 12; break;
      case 'fly': w.el = a.t < 0.26 ? 0.08 : 0.42; w.rate = a.t < 0.26 ? 24 : 7; w.reel = a.t < 0.26 ? 0 : 1; break;
      case 'wait': w.el = 0.4; w.lean = this.lean * 0.4; w.az = this.lean * 0.35; w.pull = a.biting ? 0.2 : 0; break;
      case 'fight': w.el = 0.6 + 0.32 * T; w.az = this.lean * (first ? 0.4 : 0.85); w.lean = this.lean; w.pull = T; w.rate = 8; break;
      case 'land': if (met) { w.el = 0.7; break; } w.el = 1.2; w.one = a.t > 0.18 && one ? 1 : 0; w.two = a.t > 0.18 && !one ? 1 : 0; if (a.remains < TOSS) { w.give = 1; w.rate = 14; if (a.remains < TOSS * 0.35) w.one = w.two = w.give = 0; } break;
      case 'back': w.el = 0.75; w.rate = 7; break;
    }
    stance.apply(dt, w, A, this.rod);
    R.updateMatrixWorld(true);
    this.carry(dt, a, met);
    this.string(dt, a, met);
    this.surface(dt, a);
  }

  /** Held up in one hand, or across both arms. */
  private get lone() { const c = this.what; return !!c && (c.kind ? !c.kind.turtle && c.len < 17 && c.lb < 2.6 : c.junk!.id !== 'chair'); }

  private turnBody(o: THREE.Object3D, nose: THREE.Vector3, back: THREE.Vector3) {
    const z = this.c.crossVectors(nose, back).normalize(), y = back.crossVectors(z, nose).normalize();
    o.quaternion.setFromRotationMatrix(this.m.makeBasis(nose, y, z));
  }

  /** Where the catch goes: in the water, in the air, in the hands and back. */
  private carry(dt: number, a: Angler, met: boolean) {
    const o = this.fish, c = this.what, R = this.g.avatar.root, W = WAG.value, L = this.long, sea = this.sea;
    if (!o || !c) return;
    const f = a.fish;
    o.visible = false;
    if (c.kind === GOLDEN) W.w = 0.22 + 0.3 * U.uNight.value + 0.08 * sin(this.age * 5);
    if (a.phase === 'fight' && f) {
      const [x, z] = this.place(a.dist, a.side), yaw = this.aim - a.side, sx = cos(yaw) * f.dir, sz = -sin(yaw) * f.dir, ox = -sin(yaw), oz = -cos(yaw);
      W.x += dt * (7 + 12 * f.e); W.y = 0.1 + 0.1 * f.e; W.z = 0;
      if (this.hop) {
        const h = this.hop, s = (h.t += dt) / 0.92;
        if (s >= 1) { this.hop = null; this.splash(x, z, clamp(0.3 + c.lb / 14, 0, 1)); audio.play('splash', clamp(0.25 + c.lb / 25, 0, 0.6)); } else {
          o.visible = true;
          o.position.set(x + sx * (s - 0.5) * 1.1, sea - 0.25 * L + h.h * 4 * s * (1 - s), z + sz * (s - 0.5) * 1.1);
          this.turnBody(o, this.a.set(sx * 0.75, 1.5 * (1 - 2 * s) + 0.1, sz * 0.75).normalize(), this.b.set(-sx * 0.3 + ox * sin(s * 9) * 0.6, 1, -sz * 0.3 + oz * sin(s * 9) * 0.6));
          W.x += dt * 16; W.y = 0.2;
          return;
        }
      }
      // Near the top its back breaks the water.
      const up = this.risen(a);
      if (up < 0.1) return;
      o.visible = true;
      const deep = c.kind ? 0.12 : 0.05, inward = a.reeling ? 0.75 : -0.2;
      o.position.set(x, sea - L * deep - (1 - up) * 0.5 + 0.02 * sin(this.age * 7), z);
      this.turnBody(o, this.a.set(sx - ox * inward, 0.06, sz - oz * inward).normalize(), this.b.set(ox * 0.25 * sin(this.age * 5), 1, oz * 0.25 * sin(this.age * 5)));
      return;
    }
    if (a.phase !== 'land' || this.drawn) return;
    o.visible = true;
    if (met) { // nobody lifts this one: it comes up, has a look, and leaves
      const [x, z] = this.place(this.near + 0.9 + 1.2 * ease(1 - a.remains / 0.9), 0), k = ease(a.t / 0.7) * ease(a.remains / 0.8);
      o.position.set(x, sea - 0.5 * L + 0.37 * L * k + 0.015 * sin(this.age * 2), z);
      if (Math.floor(a.t / 0.9) !== Math.floor((a.t - dt) / 0.9)) this.shoal.ring(x, z, 0.9, 0.8);
      this.turnBody(o, this.a.set(sin(this.aim + 1.9), 0.16 * k, cos(this.aim + 1.9)).normalize(), this.b.set(0, 1, 0));
      return;
    }
    if (c.kind === GOLDEN && Math.floor(a.t * 9) !== Math.floor((a.t - dt) * 9)) { const p = o.position, r = () => (Math.random() - 0.5) * L; this.g.fx.add(p.x + r(), p.y + r() * 0.5, p.z + r(), 0, 0.25, 0, 0.9, 0.035, 0xffe08a, 1, 0, -0.1); } // it never quite stops glittering
    // The place in the hands, in the world.
    const lone = this.lone, hand = this.a.copy(lone ? this.stance.left : this.stance.both), nose = this.b, back = this.k;
    if (c.junk) {
      const j = c.junk.id;
      hand.add(this.c.set(j === 'chair' ? 0.1 : j === 'token' || j === 'shades' ? 0.05 : 0.03, j === 'boot' ? -0.24 : j === 'ticket' ? -0.05 : j === 'chair' ? -0.62 : j === 'token' ? 0.07 : 0.03, 0));
      if (j === 'boot') { nose.set(0.45, 0, -0.9); } else nose.set(1, 0, 0);
      back.set(0, 1, 0);
    } else if (lone) { hand.y -= L * 0.47; nose.set(0, 1, 0.05 * sin(this.age * 3)); back.set(0, 0, 1); } else { hand.y += c.kind!.turtle ? 0.08 * L : 0.04 * L; hand.x += 0.02 + 0.05 * L; nose.set(0, 0.1, -1).normalize(); back.set(-0.12, 1, 0); }
    R.localToWorld(hand); nose.transformDirection(R.matrixWorld); back.transformDirection(R.matrixWorld);
    this.turnBody(o, nose, back);
    this.q.copy(o.quaternion);
    // It fights the air for a moment, then hangs there.
    const calm = exp(-a.t * 0.7);
    W.x += dt * (5 + 15 * calm); W.y = 0.03 + 0.14 * calm * (0.4 + 0.6 * max(0, sin(a.t * 3.1))); W.z = lone ? 0 : -0.25;
    const up = ease(a.t / 0.55), out = ease((TOSS - a.remains) / (TOSS * 0.85));
    if (out > 0) {
      const [x, z] = this.place(this.near + 1.5, 0);
      o.position.lerpVectors(hand, this.c.set(x, sea - 0.1, z), out); o.position.y += 0.7 * 4 * out * (1 - out);
      this.q2.setFromAxisAngle(this.b.set(cos(this.aim), 0, -sin(this.aim)), -out * 2.4); o.quaternion.premultiply(this.q2);
      W.y = 0.16; W.x += dt * 14;
      if (out >= 1) { this.drawn = true; o.visible = false; this.splash(x, z, clamp(0.25 + c.lb / 12, 0, 1)); audio.play('splash', clamp(0.22 + c.lb / 22, 0, 0.6)); }
      return;
    }
    if (up < 1) {
      const [x, z] = this.place(a.dist, a.side);
      o.position.lerpVectors(this.c.set(x, sea, z), hand, up); o.position.y += 0.45 * 4 * up * (1 - up);
      this.q2.setFromUnitVectors(this.b.set(1, 0, 0), UP); // comes up by the line, nose first
      o.quaternion.copy(this.q2).slerp(this.q, up);
    } else o.position.copy(hand);
  }

  /** Bend the rod, hang the line, place the bobber. */
  private arc = new THREE.Vector3(0, -1, 0);
  private string(dt: number, a: Angler, met: boolean) {
    const { g, float, line, tip, end } = this, R = g.avatar.root, M = this.rod.mesh, sea = this.sea, cam = g.stage.camera.position, wind = min(1, this.env.wind / 9);
    this.bob += dt;
    let pull = 0.1, sag = 0.1, shown = true, bobbing = false;
    const old = this.c.copy(tip), [x, z] = this.place(a.dist, a.side);
    switch (a.phase) {
      case 'ready': case 'load': end.set(old.x, old.y - 0.55, old.z); bobbing = true; sag = 0; break;
      case 'fly': { const s = clamp(a.t / a.flight, 0, 1), [tx, tz] = this.place(a.dist, 0); end.lerpVectors(this.from, this.a.set(tx, sea, tz), s); end.y += (1.1 + 0.1 * a.dist) * 4 * s * (1 - s); bobbing = true; sag = 0.25; pull = a.t < 0.2 ? 0.5 : 0.05; break; }
      case 'wait': { const u = this.bounce.k * sin(PI * (this.bounce.t = max(0, this.bounce.t - dt / 0.36))), w = (0.012 + (this.water === 'lake' ? 0.035 * wind : 0)), h = w * (sin(this.bob * 1.9 + x) + 0.5 * sin(this.bob * 3.1 + z)); end.set(x, sea + h - 0.07 * a.dip * (a.biting ? 5 : 1.2), z); if (a.biting) { end.x += 0.12 * sin(this.bob * 9); end.z += 0.12 * cos(this.bob * 7); } else if (u > 0) { end.x += sin(this.aim - a.side) * 0.35 * u; end.z += cos(this.aim - a.side) * 0.35 * u; end.y += 0.17 * u; } bobbing = true; pull = a.reeling ? 0.22 : 0.05 + 0.5 * a.dip + 0.3 * max(0, u); sag = a.biting ? 0.03 : a.reeling ? 0.08 : 0.28 + 0.016 * a.dist; break; }
      case 'fight': { const o = this.fish; pull = 0.12 + a.tension; sag = max(0.01, 0.7 - a.tension * 1.8); if (o?.visible && this.what?.kind) end.set(0.48, 0, 0).applyQuaternion(o.quaternion).multiplyScalar(this.long).add(o.position); else end.set(x, sea - 0.05, z); break; }
      case 'land': { const o = this.fish; if (met || !o?.visible || (!this.lone && a.t > 0.7) || a.remains < TOSS) { end.set(old.x, old.y - 0.5, old.z); sag = 0; bobbing = met || a.remains < TOSS; shown = bobbing || !!this.what?.junk; } else { if (this.what!.kind) end.set(0.48, 0, 0).applyQuaternion(o.quaternion).multiplyScalar(this.long).add(o.position); else end.copy(o.position); const slack = this.lone ? ease((a.t - 0.6) / 0.7) : 0; pull = 0.3 - 0.22 * slack; sag = 0.05 + 0.22 * slack * old.distanceTo(end); } break; } // slack once the hand has it, and clear of the face
      case 'back': end.set(x, max(sea, old.y - 0.6 - a.dist * 0.12), z); bobbing = true; sag = 0.1; pull = 0.15; break;
    }
    // Bend toward the pull, seen from the rod.
    M.getWorldQuaternion(this.q);
    // Eased: the tip follows the bend and the bend follows the tip, which would flutter with a fish right below.
    this.arc.lerp(this.a.subVectors(end, old).normalize().applyQuaternion(this.q2.copy(this.q).invert()), 1 - Math.exp(-dt / 0.09));
    flex(this.rod, this.a.copy(this.arc).normalize(), pull, this.b);
    tip.copy(this.b).applyQuaternion(this.q).add(this.a.copy(M.position).applyMatrix4(R.matrixWorld));
    if (a.phase === 'ready' || a.phase === 'load') { const s = 0.05 * sin(this.bob * 2.4); end.set(tip.x + s, tip.y - (this.rod.length < 1 ? 0.3 : 0.5), tip.z + s * 0.6); }
    const alarm = a.phase === 'fight' ? (a.tension / a.limit - 0.62) / 0.38 : 0, cv = g.stage.renderer.domElement;
    if (shown) line.set(tip, end, sag, sea, alarm, max(1.1, cv.height / 760), cv.width, cv.height);
    line.mesh.visible = shown;
    // The bobber rides at the end of the line, or a little way up it while there is a fish below.
    if (bobbing) float.position.copy(end); else { const u = a.phase === 'fight' ? min(0.45, 0.8 / max(0.4, tip.distanceTo(end))) : 0.82; float.position.lerpVectors(end, tip, u); float.position.y -= sag * 4 * u * (1 - u); if (a.phase === 'fight') float.position.y = max(float.position.y, sea - 0.01); }
    float.visible = shown && (!bobbing || a.phase !== 'land' || met || a.remains < TOSS);
    float.scale.setScalar(clamp(cam.distanceTo(float.position) * 0.17, 0.85, 4));
    const tilt = a.phase === 'wait' ? 0.1 + 0.1 * sin(this.bob * 2.3) + 0.5 * a.dip : 0;
    float.rotation.set(tilt * cos(this.aim), 0, tilt * sin(this.aim) + 0.06 * sin(this.bob * 1.7));
  }

  /** A fish that has noticed the bait swims round it, closer and closer, and noses it when it nibbles. */
  private visit(dt: number, a: Angler) {
    const [x, z] = this.place(a.dist, a.side);
    if (!this.guest) {
      if (a.coming < 0.05) return;
      let w = 0, r = 3.6; // from farther out, if there is water
      for (let i = 0; i < 6; i++) { w = this.aim + (Math.random() - 0.5) * (2.4 + i); if (wet(this.g.world, x - sin(w) * r, z - cos(w) * r)) break; r *= 0.9; }
      this.guest = { x: x - sin(w) * r, z: z - cos(w) * r, a: w - PI / 2, k: 0, w: Math.random() * 6.28 };
    }
    const g = this.guest, r = a.biting ? 0 : a.dip > 0.05 ? 0.12 : 0.45 + 2.4 * (1 - a.coming);
    g.k = min(1, g.k + dt / 1.1); g.w += 0.5 * dt;
    const dx = x + cos(g.w) * r - g.x, dz = z + sin(g.w) * r - g.z, d = hypot(dx, dz);
    // It swims where it looks, so it has to turn first.
    const off = d > 0.08 ? turnTo(g.a, Math.atan2(-dz, dx)) : 0, go = min(d * 2.4, a.biting ? 4 : 0.45 + 1.3 * a.coming) * max(0.12, cos(off)) * dt;
    g.a += clamp(off, -1, 1) * (a.biting ? 9 : 3.2) * dt;
    g.x += cos(g.a) * go; g.z -= sin(g.a) * go;
  }

  /** Signs on the water: where fish are, who is coming, where the cast will land. */
  private surface(dt: number, a: Angler) {
    const S = this.signs, sea = this.sea, c = this.what, gold = c?.kind === GOLDEN;
    S.begin();
    this.shoal.paint(S, () => sea);
    // Someone comes to have a look before the bite. The size of the shadow tells who.
    if (a.phase === 'wait' && c?.kind) this.visit(dt, a);
    const v = this.guest;
    if (v && a.phase === 'wait' && c) S.add(gold ? SIGN.glow : SIGN.shadow, v.x, sea, v.z, gold ? 1.25 : shade(c.len), v.k * (gold ? 1 : 0.95), this.age * 7, v.a);
    if (a.phase === 'fight' && a.fish && c?.kind && !this.hop) { const [x, z] = this.place(a.dist, a.side), f = a.fish, up = this.risen(a); S.add(gold ? SIGN.glow : SIGN.shadow, x, sea, z, gold ? 1.3 : shade(c.len), gold ? 0.9 : 0.8 * (1 - 0.7 * up), this.age * 9, this.aim - a.side + (f.dir > 0 ? 0 : PI) + (a.reeling ? -0.5 * f.dir : 0)); }
    if (a.phase === 'load' && a.aim) { const [x, z] = this.place(a.aim, 0); S.add(SIGN.mark, x, sea, z, max(0.6, a.aim * 0.05), min(1, a.t * 5)); }
    S.end();
    // The one that jumps for show.
    const l = this.leap, J = this.jumper;
    if (!l || !J) return;
    const s = (l.t += dt) / 0.85, sx = cos(l.a), sz = -sin(l.a);
    if (s >= 1) { this.leap = null; J.visible = false; this.splash(l.x + sx * 0.4, l.z + sz * 0.4, 0.4); audio.play('splash', 0.35 * audio.near(l.x, l.z, 60)); return; }
    J.visible = true;
    J.position.set(l.x + sx * (s - 0.5) * 0.9, sea - 0.1 + l.h * 4 * s * (1 - s), l.z + sz * (s - 0.5) * 0.9);
    this.turnBody(J, this.a.set(sx, 1.6 * (1 - 2 * s), sz).normalize(), this.b.set(-sx * 0.2, 1, -sz * 0.2));
    if (!this.fish?.visible) { WAG.value.x += dt * 18; WAG.value.y = 0.16; WAG.value.w = 0; }
  }
}

export function fishing(g: Game) {
  Object.assign(g, { fishing: new Fishing(g) }); // within reach of the tests
  oldAngler(g);
}
