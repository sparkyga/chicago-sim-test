import * as THREE from 'three';
import { solid, star as draw } from '../game/art';
import { tee } from '../anim/wardrobe';
import { audio } from '../core/audio';
import { QUESTS } from '../game/quests';
import type { Game } from '../game/game';
import { lampPoints } from '../render/beyond';
import { U } from '../render/materials';
import type { Mark } from '../ui/map';
import { Shape } from '../world/build/shape';
import { flagMap, STARS, type FlagMap } from './flag/map';
import { deep, Ride, type Lights } from './flag/ride';
import { BEAT, face, glow, Halos, outline, REACH, roof } from './flag/roofs';
import { SWEPT } from './lawn/kit';

/** Other secrets that have to be found before there is a fifth. */
export const OTHERS = 10;
/** Seconds of a tube that starts: on and off, less than three times a second. */
const STARTS: [number, number][] = [[0.10, 0.5], [0.22, 0], [0.62, 0.7], [0.80, 0.12], [1.15, 0.9], [1.24, 0.3], [1.7, 1]];
const NEW_YEAR = new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'America/Chicago' });

/** For the suites. */
export const flags: Flag[] = [];

/** Heights of the roofs, from the map: whoever is far away still sees a glow there. */
const TOPS = [18.63, 19.53, 19.11, 21.81, 20.74];

/** Four red neon stars on four roofs in a row. Whoever lights them is lifted up at night and sees that the North Side is the flag of the city. */
class Flag {
  readonly glows = STARS.map(() => glow());
  readonly y: number[] = [];
  /** Seconds since each was switched on in this session, or -1. */
  private since = STARS.map(() => -1);
  private readonly halos: Halos;
  private map: FlagMap | null = null; private work: Generator<void, FlagMap> | null = null; private made = 0;
  lights: Lights | null = null;
  ride: Ride | null = null;
  private told = false;

  /** Everything that is always in the scene is made here, before the game begins. */
  constructor(readonly g: Game) { this.y.push(...TOPS); this.halos = this.raise(); this.distant(); }
  private get n() { return this.g.store.data.counts; }
  /** In which order it was lit, or 0. */
  lit(i: number) { return i === 4 ? (this.five ? 5 : 0) : this.n[`flag:${i + 1}`] ?? 0; }
  /** How many of the four burn. */
  get count() { return [0, 1, 2, 3].filter((i) => this.lit(i)).length; }
  /** The fifth is there once enough other secrets have been found, and stays. */
  get five() { return this.g.quests.has('five') || QUESTS.filter((q) => q.secret && q.id !== 'flag' && q.id !== 'five' && this.g.quests.has(q.id)).length >= OTHERS; }
  /** What stands on the box of the fifth: the year in which somebody looked. */
  get plate() { return this.five ? [`${this.n['flag:year'] ?? NEW_YEAR.format(new Date())}.`, 'SOMEBODY', 'LOOKED.'] : STARS[4].plate; }
  /** The nearest of the four that is still dark, seen from one of them. */
  next(i: number) { let best = -1, d = Infinity; for (let j = 0; j < 4; j++) { const e = Math.hypot(STARS[j].x - STARS[i].x, STARS[j].z - STARS[i].z); if (!this.lit(j) && e < d) { d = e; best = j; } } return best; }

  light(i: number) {
    if (this.lit(i)) return;
    this.n[`flag:${i + 1}`] = this.count + 1; this.g.store.touch(); this.since[i] = 0; this.told = false;
    audio.play('door', 0.7); audio.tone(118, 0.05, 0.12, 'square', 0.05); this.g.quests.hint('flag');
  }

  /** Level of the tubes, and which way the light runs. */
  private burn(i: number, dt: number) {
    const G = this.glows[i], on = this.lit(i);
    if (!on) { G.level.value = 0; return; }
    let level = 1, t = this.since[i];
    if (t >= 0 && t < 90) {
      const was = t; t = this.since[i] = t + dt; level = t > 1.7 ? 1 : 0; for (const [at, v] of STARTS) if (t < at) { level = v; break; }
      for (const [at, v] of STARTS) if (v > 0.4 && was < at && t >= at && t < 1.75) { const k = audio.near(STARS[i].x, STARS[i].z, 60); audio.tone(120, 0.05 * k, 0.09, 'sawtooth'); audio.hiss(2600, 2, 0.03 * k, 0.05); }
    }
    G.level.value = level;
    const to = i < 4 ? this.next(i) : -1, last = i < 4 && on === 4 && to < 0 && !this.g.quests.has('flag'), steady = t >= 0 && t < 4.7; // it stands for three seconds, then it begins to run
    if (to >= 0 && !steady) { const x = STARS[to].x - STARS[i].x, z = STARS[to].z - STARS[i].z, l = Math.hypot(x, z); G.way.value.set(x / l, z / l, 1); } else G.way.value.z = last && !steady ? 2 : 0;
    G.at.value = (U.uTime.value / BEAT) % 1;
  }

  /** The map of the lamps, in slices of 4 ms, before anybody needs it. */
  private paint(dt: number) {
    const { g } = this, all = this.five ? 5 : 4; if (dt <= 0) return;
    if (this.made !== all && !this.work && !(this.ride && this.lights)) { this.made = all; this.work = flagMap(g.world, STARS.slice(0, all)); }
    if (!this.work) return;
    for (const t0 = performance.now(); performance.now() - t0 < 4;) { const r = this.work.next(); if (r.done) { this.map = r.value; this.work = null; this.shed(); break; } }
  }
  /** Lamps that only shine while they are painted: they are what fills the stars. */
  private shed() {
    const { tex, more } = this.map!, n = more.length / 3, p = new Float32Array(n * 3), k = new Float32Array(n), w = this.g.world, q = new THREE.BufferGeometry(), mat = lampPoints();
    for (let i = 0; i < n; i++) { const x = more[i * 3], z = more[i * 3 + 1]; p[i * 3] = x; p[i * 3 + 1] = w.roughHeight(x, z) + 7; p[i * 3 + 2] = z; k[i] = [0, 0.15, 0.35, 0.25][more[i * 3 + 2]]; }
    q.setAttribute('position', new THREE.BufferAttribute(p, 3)); q.setAttribute('kind', new THREE.BufferAttribute(k, 1));
    const o = new THREE.Points(q, mat); o.name = 'flag-lamps'; o.frustumCulled = false; o.renderOrder = 4; o.visible = false; mat.uniforms.uUp.value = 5000;
    o.onBeforeRender = (r, _s, c) => { mat.uniforms.uScale.value = (r.getDrawingBufferSize(SCREEN).y / 2) * c.projectionMatrix.elements[5]; };
    if (this.lights) { this.g.stage.scene.remove(this.lights.more); this.lights.more.geometry.dispose(); (this.lights.more.material as THREE.Material).dispose(); }
    this.g.stage.scene.add(o); this.lights = { tex, more: o }; this.map = null;
  }

  /** Up. Only at night, from the middle of any star, once all four burn. */
  go(i: number) {
    const { g } = this, S = STARS[i]; if (g.act || this.ride) return;
    this.ride = new Ride(g, { x: S.x, y: this.y[i], z: S.z }, this.five ? 5 : 4, () => this.lights, (seen) => { this.ride = null; if (seen) g.quests.complete('flag'); });
  }

  update(dt: number) {
    const { g } = this, P = g.player, H = this.halos;
    let near = -1, d = Infinity;
    for (let i = 0; i < 5; i++) { this.burn(i, dt); const e = Math.hypot(P.x - STARS[i].x, P.z - STARS[i].z); if (e < d) { d = e; near = i; } H.set(i, this.glows[i].level.value * (this.glows[i].way.value.z ? 0.8 + 0.2 * Math.cos((this.glows[i].at.value - 0.5) * 6.283) : 1)); }
    H.points.visible = U.uNight.value > 0.02 && (this.count > 0 || this.five);
    if (this.five !== this.painted > 4) this.distant();
    const S = STARS[near], y = this.y[near], dy = P.y - y;
    if (!this.ride && this.lit(near) && d < 45) audio.loop('hum', 0.22 * this.glows[near].level.value * Math.max(0, 1 - Math.hypot(d, dy) / 45) ** 1.5, 1);
    if (this.count === 4 && d < 400 || this.count === 3 && d < 300 || this.ride) this.paint(dt);
    if (g.act || !g.settled || dt <= 0) return;
    if (near < 4 && P.eyeY > y + 0.6 && Math.hypot(d, dy) < 60) g.quests.hint('flag');
    if (near === 4 && this.five && !g.quests.has('five') && d < 9 && Math.abs(dy) < 1.5) { this.n['flag:year'] ??= Number(NEW_YEAR.format(new Date())); g.quests.complete('five'); }
    if (d > 9 || Math.abs(dy) > 1.2 || g.races.on || !g.garage.walking || !P.grounded) { if (d > 14) this.told = false; return; }
    const box = Math.hypot(P.x - S.x - REACH[0], P.z - S.z - REACH[1]);
    if (near < 4 && !this.lit(near)) { if (box < 1.5) g.prompts.offer({ label: 'Switch on', dist: box, act: () => this.light(near) }); return; }
    if (d > 1.15 || this.count < 4 || this.since[near] >= 0 && this.since[near] < 4.7) return;
    if (deep(g)) g.prompts.offer({ label: g.quests.has('flag') ? 'Look from above' : 'Stand in the middle', dist: d, act: () => this.go(near) });
    else if (!this.told) { this.told = true; g.hud.say('It hums. It is waiting for the dark.', 5); }
  }

  /** The red of the stars from farther off than streets are loaded, a hand's breadth under the real ones. */
  private paintwork: THREE.Mesh | null = null; private painted = 0;
  private distant() {
    const n = this.five ? 5 : 4, S = new Shape(); if (n === this.painted) return; this.painted = n;
    for (let i = 0; i < n; i++) face(S, this.y[i] + 0.3, STARS[i].x, STARS[i].z);
    if (this.paintwork) { this.g.stage.scene.remove(this.paintwork); this.paintwork.geometry.dispose(); }
    const m = (this.paintwork = solid(S)); m.material = SWEPT; m.castShadow = false; m.name = 'flag-far'; this.g.stage.scene.add(m);
  }

  private raise() { const h = new Halos(STARS.map((s, i) => [s.x, this.y[i] + 1.1, s.z] as const)); this.g.stage.scene.add(h.points); return h; }
  /** The site is built again when the fifth has come. */
  bare() { return !this.five; }
}
const SCREEN = new THREE.Vector2();


export function flag(g: Game) {
  const F = new Flag(g), W = g.world; flags.push(F);
  g.quests.add(
    { id: 'flag', name: 'It was never a flag', secret: true, xp: 400, hint: 'Four red stars on four roofs. All in a row.', what: 'Lit the four stars at night and saw it from above.', count: () => (F.count ? `${F.count} of 4` : '') },
    { id: 'five', name: 'Number five', secret: true, xp: 200, what: 'Found enough of what nobody talks about. The empty frame at Ashland and Waveland is not empty any more.' },
  );
  g.news.add({ id: 'flag', ad: 'STARS, red, four, used once. Will not deliver. Roof access required.', head: 'CITY HAD MAP ALL ALONG.' });
  tee({ id: 'fivestars', name: 'Five star tee', color: 0xf4f3ee, need: { quest: 'five', text: '???' } }, (c, w, h) => {
    c.fillStyle = '#8fcbe8'; c.fillRect(w * 0.08, h * 0.24, w * 0.84, h * 0.09); c.fillRect(w * 0.08, h * 0.62, w * 0.84, h * 0.09); for (let i = 0; i < 5; i++) draw(c, w * (0.16 + 0.17 * i), h * 0.475, w * 0.082);
  });
  const pins: Mark[][] = [4, 5].map((n) => STARS.slice(0, n).map((s) => ({ x: s.x, z: s.z, name: 'A star', sub: s.corner, what: 'On the roof. Best at night.', icon: 'dot', color: '#e4002b' })));
  g.marks.push({ id: 'flag', title: 'Red stars', pins: () => (g.quests.has('flag') ? pins[F.five ? 1 : 0] : NONE) });

  STARS.forEach((s, i) => {
    W.clearing(outline(8 / 0.97).filter((_, k) => k % 2 === 0).map(([x, z]) => [s.x + x * 1.12, s.z + z * 1.12]), { trees: false, furniture: false, cars: false, roofs: true });
    const id = `flag-${i + 1}`; let bare = false;
    g.sites.add({ id, x: s.x, z: s.z, r: 'chunk', build() {
      const f = W.floor(s.x, s.z, 1e4); if (f.kind === 'roof') F.y[i] = f.y;
      bare = i === 4 && F.bare();
      const b = roof(W, s, F.y[i], F.glows[i], { bare, plate: i === 4 ? F.plate : s.plate, on: () => (F.lit(i) ? 1 : 0) }), was = b.update;
      b.update = (dt, dist) => { was?.(dt, dist); if (bare && !F.bare() && dist > 30) g.sites.drop(id); };
      return b;
    } });
  });
  g.each.push((dt) => F.update(dt));
  g.stage.before?.push(() => F.ride?.air());
}
const NONE: Mark[] = [];
