import * as THREE from 'three';
import type { Look } from '../../../core/save';
import { DISPLAY, M, solid } from '../../../game/art';
import type { Game } from '../../../game/game';
import { decalMaterial, U } from '../../../render/materials';
import { Shape } from '../../../world/build/shape';
import { ease } from '../../shows/kit';
import { Arms, type Hand } from './arms';
import { Crowd } from './crowd';
import { bun, TOPPING } from './fare';
import { bottle, Dog, Kitchen, Paper, shaker } from './kitchen';
import { Board, lying, paperHat } from './leaves';
import { food, LIGHT, pill, S } from './light';
import { Model, type P3 } from './model';
import { N } from './orders';
import { along, GAP, MID, SILL, TOP, TRACK, TUB } from './place';
import { BEATS, BOTTLE, type Bar } from './shift';

/** Everything one sees behind the counter, worked out from the bars of the shift and the time: nothing here decides anything. */
const { abs, exp, floor, max, min, PI, sin, atan, round } = Math;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, smooth = (k: number) => { k = clamp(k); return k * k * (3 - 2 * k); };
/** Dogs are drawn larger than life. */
const BIG = 1.3;
/** Share of a beat that a dog rests at a tub before it hops on, how high it hops, and seconds a topping falls. */
const REST = 0.26, HOP = 0.052, FALL = 0.085;
/** The right hand works over the right end of a dog, or the arm would hide it. */
const ASIDE = 0.105;
/** Beats after the last tub: the paper closes, flies, is caught. */
const SHUT = 7.36, CAUGHT = 8.06;
/** Where the bottle hangs as long as nobody mentions it. */
const HIGH = (tall: boolean) => (tall ? 2.29 : 2.09);

/** Where a dog is, in tubs from the first one, and how high, at `u` beats after its first tub. */
export function hop(u: number): [s: number, y: number] {
  if (u <= -1) return [-1 - 1.3 * (1 - smooth((u + 1.75) / 0.75)), 0];
  if (u >= BEATS - 1) return [BEATS - 1, 0];
  const i = floor(u), f = (u - i - REST) / (1 - REST);
  return f <= 0 ? [i, 0] : [i + f * f * (3 - 2 * f) * 0.35 + f * 0.65, HOP * 4 * f * (1 - f)];
}
/** When the card of tub `i` shows what is called in a bar: on its own the call goes twice as fast, beside a dog it follows half a beat behind it. */
export const called = (b: Bar, i: number) => b.at + b.beat * (b.job ? i + 0.5 : (i * b.beats) / BEATS);
/** The dog leaves for the first tub. */
export const leaves = (b: Bar) => b.at - b.beat * (1 - REST);

interface Served { bar: Bar | null; dog: Dog; drop: number[]; red: number; red_: THREE.Mesh }
interface Flight { mesh: THREE.Mesh; from: P3; to: P3; t0: number; t1: number; high: number; turn: number; then?: () => void }

/** Everything that takes a while to model. */
interface Made { kitchen: Kitchen; plain: THREE.BufferGeometry; tops: THREE.BufferGeometry[]; red: THREE.BufferGeometry; arms: Arms }
/** Makes a scene, a few milliseconds at a time: call it once a picture until it is done. */
export function* scene(g: Game): Generator<void, Scene> {
  const kitchen = new Kitchen(); yield* kitchen.make(); yield;
  const plain = bun().geometry(), tops: THREE.BufferGeometry[] = []; yield;
  for (const f of TOPPING) { tops.push(f().geometry()); if (tops.length % 3 === 0) yield; }
  const red = TOPPING[0]().geometry(); yield;
  const arms = new Arms(g.store.data.look); yield;
  return new Scene(g, { kitchen, plain, tops, red, arms });
}

export class Scene {
  readonly root = new THREE.Group();
  readonly kitchen: Kitchen;
  readonly crowd: Crowd;
  private arms: Arms;
  private paper = food('paper', { both: true }); private skin = food('dog', { skip: 0b00001 });
  private served: Served[] = []; private held: THREE.Mesh[] = []; private squeeze: THREE.Mesh; private shake: THREE.Mesh; private stand: THREE.Mesh; private salt: THREE.Mesh;
  private red = new THREE.Group(); private chain: THREE.Mesh;
  /** How often somebody has reached into a tub. What is in it gets less, and is full again for the next shift. */
  private used: number[] = Array(N).fill(0);
  private spill: THREE.Mesh[] = []; private spilt: number[] = Array(N).fill(-9);
  private packet: THREE.BufferGeometry; private flying: Flight[] = []; readonly sill: THREE.Mesh[] = []; private pack: THREE.Mesh[] = [];
  private face: number[] = Array(N).fill(0); private want: number[] = Array(N).fill(0); private pulse: number[] = Array(N).fill(-9);
  private flakes: ReturnType<typeof snow>; private steam: ReturnType<typeof steam>; private hat: THREE.Mesh; readonly best = new Board();
  private led: { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>; map: THREE.CanvasTexture; n: number };
  /** The picture is higher than wide: then the tubs go by behind the dog, instead of the dog along the tubs. */
  tall = false;
  private playing = false;
  private pressed = -9; private body = MID; private slide = 0; private flash = -9; private grab = -9;
  private r: P3 = [0, 0, 0]; private l: P3 = [0, 0, 0]; private jump = true;

  constructor(private g: Game, made: Made) {
    const { root, paper, skin } = this, K = (this.kitchen = made.kitchen);
    this.arms = made.arms; root.add(K.root, this.arms.root);
    const first = new Dog(skin, paper, made);
    { const q = made.red, c = q.getAttribute('pcol') as THREE.BufferAttribute; for (let i = 0; i < c.count; i++) c.setXYZ(i, 0.93, 0.08, 0.05); for (const [i, d] of [first, new Dog(skin, paper, made)].entries()) { const m = new THREE.Mesh(q, skin); m.position.set(0.001, 0.0035, 0.004); m.scale.set(1.25, 1.06, 1.03); m.visible = false; d.group.add(m); d.group.scale.setScalar(BIG); d.group.visible = false; root.add(d.group); this.served.push({ bar: null, dog: d, drop: Array(N).fill(-9), red: -9, red_: m }); void i; } }
    for (let i = 0; i < N; i++) {
      const h = new THREE.Mesh(first.tops[i].geometry, skin); h.visible = false; root.add(h); this.held.push(h);
      const s = new Shape(), k = [0xf6bd10, 0x1fd052, 0xfffdf4, 0xe2452e, 0x86a03c, 0xbdd243, 0xf3eed6][i]; for (const [x, z, a] of [[0, 0, 0.021], [0.016, 0.018, 0.012], [-0.014, 0.02, 0.010], [0.012, -0.022, 0.011], [-0.02, -0.012, 0.008]]) s.ball(x, 0.001, z, a, 0.0045, a * 0.9, 9, k, i === 1 ? S.NEON : S.WET, 0);
      const m = new THREE.Mesh(new Model().shape(s).geometry(), K.wet); m.visible = false; root.add(m); this.spill.push(m);
    }
    const tool = (f: (s: Shape) => void, mat: THREE.Material = skin) => { const s = new Shape(); f(s); const m = new THREE.Mesh(new Model().shape(s).geometry(), mat); return m; };
    this.squeeze = tool((s) => bottle(s, 0, 0, 0, 0xf7c412, 0.95)); this.shake = tool((s) => shaker(s, 0, 0, 0)); this.squeeze.visible = this.shake.visible = false; root.add(this.squeeze, this.shake);
    this.stand = tool((s) => bottle(s, 0.05, -0.03, 0.055, 0xf7c412, 0.95), K.wet); K.tubs[0].group.add(this.stand); this.salt = tool((s) => shaker(s, 0.045, -0.03, 0.05), K.wet); K.tubs[6].group.add(this.salt);
    // The bottle nobody touches: upside down on a chain.
    this.red.add(tool((s) => { bottle(s, 0, 0, 0, 0xc8201a, 1.12); s.tube([[0, 0.05, 0], [0, 0.09, 0]], [0.0372, 0.0372], 14, 0xfdf6e6, M.GLOSS, false); s.tube([[0, -0.012, 0], [0, 0.004, 0]], [0.012, 0.012], 8, 0x8f979b, S.PAN); }, K.wet)); this.red.children[0].rotation.z = PI;
    this.chain = tool((s) => { for (let i = 0; i < 34; i++) { const y = i * 0.03; if (i & 1) s.box(0, y, 0, 0.012, 0.026, 0.004, 0xa9b0b4, S.PAN); else s.box(0, y, 0, 0.004, 0.026, 0.012, 0xc3c9cc, S.PAN); } }, K.wet); this.red.add(this.chain); root.add(this.red);
    const P = new Paper(paper); P.fold(1); this.packet = P.mesh.geometry;
    for (let i = 0; i < 3; i++) { const m = this.closed(); m.visible = false; root.add(m); this.sill.push(m); }
    for (let i = 0; i < 3; i++) { const m = this.closed(); m.visible = false; root.add(m); this.pack.push(m); }
    const pom = tool((s) => s.ball(0, 0, 0, 0.058, 0.055, 0.058, 9, 0xf7f1df), K.wet);
    // Held across the chest, on both palms.
    this.crowd = new Crowd(g, () => { const h = new THREE.Group(), m = new THREE.Mesh(this.packet, this.paper); m.scale.setScalar(1.02); m.rotation.set(PI / 2, 0, PI / 2, 'ZXY'); m.position.set(-0.11, -0.085, -0.075); h.add(m); return h; }, pom);
    this.flakes = snow(); root.add(this.flakes.points);
    this.led = this.board(); this.steam = steam();
    { const s = new Shape(); paperHat(s, lying); this.hat = solid(s, true); this.hat.position.set(0.24, 1.03, -8.92); this.hat.rotation.y = 0.95; this.hat.scale.setScalar(1.15); this.hat.visible = false; }
    root.add(this.led.mesh, this.steam.points, this.hat, this.best.mesh); this.record();
    root.name = 'rush';
    this.rest();
  }
  private closed() { const m = new THREE.Mesh(this.packet, this.paper); m.scale.setScalar(BIG * 0.94); return m; }

  /** The number of dogs served, on a sign as at a deli counter. */
  private board() {
    const e = document.createElement('canvas'); e.width = 256; e.height = 160; const map = new THREE.CanvasTexture(e), m = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.25), decalMaterial(map, 0.75)); m.material.userData.own = true; m.rotation.y = -PI / 2; m.visible = false;
    return { mesh: m, map, n: -1 };
  }
  count(n: number) {
    const L = this.led; if (L.n === n) return; L.n = n;
    const c = (L.map.image as HTMLCanvasElement).getContext('2d')!; c.fillStyle = '#120d0d'; c.fillRect(0, 0, 256, 160); c.strokeStyle = '#3a302c'; c.lineWidth = 8; c.strokeRect(4, 4, 248, 152);
    c.fillStyle = '#f5ead2'; c.font = `800 25px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NOW SERVING', 128, 28);
    // Seven segments: top, top right, bottom right, bottom, bottom left, top left, middle.
    const seg = (x: number, d: number) => { const on = [0b0111111, 0b0000110, 0b1011011, 0b1001111, 0b1100110, 0b1101101, 0b1111101, 0b0000111, 0b1111111, 0b1101111][d], w = 46, h = 92, y = 50, t = 11; [[x + 6, y, w - 12, t], [x + w - t, y + 6, t, h / 2 - 9], [x + w - t, y + h / 2 + 3, t, h / 2 - 9], [x + 6, y + h - t, w - 12, t], [x, y + h / 2 + 3, t, h / 2 - 9], [x, y + 6, t, h / 2 - 9], [x + 6, y + h / 2 - t / 2, w - 12, t]].forEach(([a, b, q, r], i) => { c.fillStyle = (on >> i) & 1 ? '#ff3b24' : '#32110e'; c.fillRect(a, b, q, r); }); };
    const s = String(n).padStart(2, '0'); [...s].forEach((d, i) => seg(128 - s.length * 31 + i * 62 + 8, Number(d))); L.map.needsUpdate = true;
  }

  /** Write the best shift on the pole sign. */
  record() { const d = this.g.store.data; this.best.write(d.best.rush ?? 0, d.counts['rush:ketchup'] ?? 0); }
  /** Nobody works: does the hat lie there, and is it late enough for a line and for steam in the window? */
  idle(hat: boolean, late: boolean) { this.hat.visible = hat; this.crowd.show(late); this.steam.set(late ? 1 : 0, -0.1, 1.35, -8.1, 1); }

  // ------------------------------------------------------------- on and off --
  /** As it stands there when nobody works: all pictures to the front, no dog. */
  rest() {
    this.playing = false; this.given = -1; this.face.fill(0); this.want.fill(0); this.face.forEach((f, i) => this.kitchen.turn(i, f));
    for (const s of this.served) { s.bar = null; s.dog.group.visible = false; }
    for (const m of [...this.sill, ...this.pack, ...this.held, ...this.spill, this.squeeze, this.shake, this.flakes.points, this.led.mesh]) m.visible = false;
    this.stand.visible = this.salt.visible = true; this.flying = []; this.spilt.fill(-9);
    this.kitchen.home(this.tall); this.used.fill(0); this.kitchen.tubs.forEach((t, i) => { this.level(i); t.card.scale.setScalar(1); });
    this.arms.root.visible = false;
    this.red.position.set(TRACK, HIGH(this.tall), along(BOTTLE)); this.red.rotation.set(0, 0, 0); this.red.visible = true;
    LIGHT.uGlow.value.set(1, 1, 0); for (let i = 0; i < 5; i++) pill(i, 0, 0, 0, 0, 0, 0, 0);
  }
  begin(look: Look) {
    this.rest(); this.playing = true; this.given = -1; this.jump = true; this.want.fill(1); this.face.fill(1); this.pressed = this.flash = this.grab = -9; this.pulse.fill(-9); this.body = MID;
    this.arms.wear(look);
    this.arms.root.visible = true; this.hat.visible = false; this.count(0);
  }

  // ---------------------------------------------------------------- it happens --
  private of(b: Bar): Served { const s = this.served[((b.n % 2) + 2) % 2]; if (s.bar !== b) { s.bar = b; s.drop.fill(-9); s.red = -9; } return s; }
  put(b: Bar, i: number, T: number) { this.used[i]++; this.level(i); this.of(b).drop[i] = T; this.pressed = T; this.pulse[i] = T; }
  private level(i: number) { this.kitchen.level(i, min(1, this.used[i] / 28)); }
  wrong(T: number) { this.flash = T; }
  touched(b: Bar, T: number) { this.of(b).red = T; this.pressed = this.grab = T; }
  /** Something falls beside a tub: `u` in beats of the bar. */
  beside(u: number, T: number) { const i = clamp(round(u), 0, N - 1), m = this.spill[i]; this.pressed = T; this.spilt[i] = T; m.visible = true; const [s] = hop(clamp(u, -1, 7)); m.position.set(TRACK - 0.02 + (this.tall ? 0.13 : 0), TOP + 0.002, (this.tall ? MID : along(s)) + 0.02); m.rotation.y = T * 7; }
  nothing(T: number) { this.pressed = T; }

  /** Pack number `j` of those that were sent back flies over the sill and stays there. */
  returned(j: number, from: P3, t0: number, t1: number, then: () => void) { const m = this.sill[j]; if (!m) return; m.visible = true; const to: P3 = this.tall ? [-0.12, SILL + 0.045, MID - 0.36 + j * 0.27] : [-0.12, SILL + 0.045, along(-0.05 + j * 1.05)]; this.flying.push({ mesh: m, from, to, t0, t1, high: 0.17, turn: 0.35 * (j - 1), then }); }

  /** For whoever has served forty: Ro puts one with everything in front of them. */
  private given = -1;
  gift(T: number) { this.given = T; }

  // --------------------------------------------------------------- every frame --
  /** `bars` that matter now, in order; T is the time of the game. */
  update(dt: number, T: number, bars: (Bar | null)[]) {
    const { kitchen: K } = this, tall = this.tall;
    // Which dog is on the counter, and where.
    let main: Bar | null = null, mu = -99;
    for (const s of this.served) if (s.bar && !bars.includes(s.bar)) s.bar = null;
    for (const b of bars) if (b?.job) { const u = (T - b.at) / b.beat; if (u > -1.75 && u < CAUGHT + 0.1) this.of(b); if (u > -1.75 && (u < 6.3 || !main)) { main = main && mu < 6.3 ? main : b; if (main === b) mu = u; } }
    // The belt, for upright pictures.
    let roll = -1;
    if (tall) {
      for (const b of bars) if (b) { const u = (T - b.at) / b.beat; if (b.job && u >= -1 + REST) roll = u < 7 ? hop(b.stop === undefined ? u : min(u, (b.stop - b.at) / b.beat))[0] : 7; else if (!b.job && u >= 0) { const v = min(1, u / b.beats) * BEATS, i = floor(v), f = v - i; roll = min(7, i + smooth(f * 1.6 - 0.6)); } }
      this.slide = roll;
      K.rail.forEach((t, i) => { const s = ((((i - roll + 4) % 8) + 8) % 8) - 4; t.position.z = MID + s * GAP; t.visible = abs(s) < 3.6; });
    }
    this.dogs(T, tall);
    if (this.given >= 0) { const { dog: d } = this.served[0], k = clamp((T - this.given) / 0.55), z = (tall ? MID : along(3.1)) - 0.9 * (1 - k) ** 3; d.group.visible = true; d.plain.visible = true; d.paper.fold(0); d.group.position.set(TRACK, TOP, z); d.group.rotation.set(0, 0, 0); d.group.scale.setScalar(BIG); d.tops.forEach((m) => { m.visible = true; m.position.set(0, 0.002, 0); m.scale.setScalar(1); m.geometry.setDrawRange(0, Infinity); }); pill(0, TRACK, TOP + 0.035, z - 0.14, TRACK, TOP + 0.035, z + 0.14, 0.036); }
    this.cards(dt, T, bars);
    this.bottleOf(dt, T, bars, tall);
    this.hands(dt, T, bars, main, tall);
    this.packets(T);
    this.spilt.forEach((t, i) => { const m = this.spill[i]; if (!m.visible) return; const k = T - t; m.scale.setScalar(k < 0.05 ? 0.5 + k * 10 : 1 - smooth((k - 2.6) / 0.4)); if (k > 3) m.visible = false; if (tall) m.position.z = MID + 0.02; });
    const f = T - this.flash; LIGHT.uGlow.value.z = f > 0 && f < 0.4 ? 1 - f / 0.4 : 0;
    { const c = this.g.stage.conditions; this.flakes.set(this.playing && (c.snow > 0.05 || c.rain > 0.05), c.rain > c.snow); }
    { const d = this.served.find((v) => v.dog.group.visible && v.dog.plain.visible)?.dog.group.position; this.steam.set(1, d?.x ?? 0, d ? d.y + 0.06 : -9, d?.z ?? 0, 0); }
  }

  private z(s: number) { return this.tall ? MID : along(s); }

  private dogs(T: number, tall: boolean) {
    let shade = 0;
    this.served.forEach((v) => {
      const { dog: d, bar: b } = v, G = d.group;
      if (!b) { G.visible = false; return; }
      const cut = b.stop === undefined ? -1 : T - b.stop, u = ((cut > 0 ? b.stop! : T) - b.at) / b.beat;
      if (u < -1.75 || u > CAUGHT || cut > 0.78) { G.visible = false; return; }
      let [s, y] = hop(u), z = this.z(s), x = TRACK, turn = 0;
      if (tall && u < 0) { const k = clamp((u + 1 - REST) / (1 - REST)); z = MID - 0.75 * (1 - (k * 0.65 + smooth(k) * 0.35)); y = HOP * 4 * k * (1 - k); }
      // The paper closes and the packet goes out through the window.
      if (cut > 0) y *= max(0, 1 - cut * 9);
      const shut = cut > 0 ? ease(cut, 0.45, 0.72) : ease(u, BEATS - 1, SHUT), fly = clamp((u - SHUT) / (CAUGHT - SHUT));
      d.paper.fold(shut);
      let k = 1;
      if (fly > 0) { const to = this.crowd.hands(), e = fly; x = mix(TRACK, to[0], e); z = mix(z, to[2], e); y = mix(0, to[1] - TOP, e) + 0.36 * 4 * e * (1 - e) * 0.9; turn = -0.5 * sin(e * PI); k = mix(1, 0.8, e); }
      // It lands with a little weight, and so does everything that falls on it.
      const f = u - floor(u), land = cut < 0 && u > -0.98 && u < 7 ? exp(-f * 16) * 0.10 : 0; let hit = 0;
      for (let i = 0; i < N; i++) { const q = T - v.drop[i] - FALL; if (q > 0 && q < 0.2) hit = max(hit, (i === 3 ? 0.13 : 0.075) * sin(min(1, q / 0.2) * PI)); }
      G.visible = true; G.position.set(x, TOP + y, z); G.rotation.set(0, 0, turn); G.scale.set(BIG * k * (1 + 0.4 * (land + hit)), BIG * k * (1 - land - hit), BIG * k);
      const open = shut < 0.86; d.plain.visible = open;
      d.tops.forEach((m, i) => {
        const t = T - v.drop[i], put = b.put[i]; m.visible = open && v.drop[i] > 0 && put !== null;
        if (!m.visible) return;
        const q = clamp(t / FALL), a = clamp((t - FALL) / 0.13), b1 = 1 + 0.16 * sin(a * PI) * (1 - a);
        m.position.set(0, 0.002 + (i === 0 ? 0 : 0.050 * (1 - q * q)), (i === 0 ? -clamp(put!, -1, 1) * 0.052 : mix(ASIDE / BIG * 0.8, -clamp(put!, -1, 1) * 0.052, q * (2 - q))));
        if (i === 0) { m.geometry.setDrawRange(0, q < 1 ? floor((m.geometry.index!.count * q) / 6) * 6 : Infinity); m.scale.set(1, 1, 1); } else m.scale.set(1 + 0.1 * (b1 - 1), (0.75 + 0.25 * q) / b1, i === 4 ? 1 : mix(0.34, 1, q * (2 - q)) * (1 + 0.25 * (b1 - 1)));
      });
      const r = v.red_; r.visible = open && v.red > 0; if (r.visible) { const q = clamp((T - v.red) / 0.12); r.geometry.setDrawRange(0, q < 1 ? floor((r.geometry.index!.count * q) / 6) * 6 : Infinity); }
      if (shade < 2) { const h = 0.11 * BIG * k; pill(shade === 0 ? 0 : 3, x, TOP + y + 0.035, z - h, x, TOP + y + 0.035, z + h, fly > 0.5 ? 0 : 0.036); shade++; }
    });
    for (; shade < 2; shade++) pill(shade === 0 ? 0 : 3, 0, 0, 0, 0, 0, 0, 0);
  }

  private cards(dt: number, T: number, bars: (Bar | null)[]) {
    for (let i = 0; i < N; i++) {
      // Whatever happened last to this card counts.
      let last = -1e9, to = this.want[i];
      for (const b of bars) if (b) {
        if (b.job && b.blind) { const t = leaves(b) + i * 0.018; if (t <= min(T, b.stop ?? T) && t > last) { last = t; to = 2; } }
        if (b.next) { const t = called(b, i); if (t <= min(T, b.stop ?? T) && t > last) { last = t; to = b.next.order.line[i] === 'x' ? 0 : 1; } }
      }
      if (to !== this.want[i] || last > T - dt - 1e-6) this.want[i] = to;
      // It only turns forward, a third at a time.
      const gap = ((((this.want[i] - this.face[i]) % 3) + 3) % 3); if (gap > 1e-3) this.face[i] = (this.face[i] + min(gap, dt * 9.5)) % 3;
      this.kitchen.turn(i, this.face[i]);
      const q = T - this.pulse[i], c = this.kitchen.tubs[i].card; c.scale.setScalar(1 + (q > 0 && q < 0.22 ? 0.13 * sin((q / 0.22) * PI) : 0));
      const again = T - last; c.position.y = 0.085 + (last > 0 && again < 0.16 ? 0.008 * sin((again / 0.16) * PI) : 0);
    }
  }

  /** The bottle hangs high until somebody says it. Then it comes down and swings through the middle on the half beat. */
  private bottleOf(dt: number, T: number, bars: (Bar | null)[], tall: boolean) {
    let down = 0, a = 0.03 * sin(T * 1.3), push = 0;
    for (const b of bars) if (b?.job?.red) { const cut = b.stop === undefined ? 0 : max(0, T - b.stop), u = (min(T, b.stop ?? T) - b.at) / b.beat + cut * 1.6, k = ease(u, -1.1, -0.1) * (1 - ease(u, b.red ? 3.7 : 4.0, b.red ? 4.7 : 5.0)); if (k > down) { down = k; a = 0.30 * k * sin((u - BOTTLE) * PI) * (u > BOTTLE ? 1 - 0.5 * clamp(u - BOTTLE) : 1); } }
    const q = T - this.grab; if (q > 0 && q < 0.5) push = sin(clamp(q / 0.16) * PI) * 0.035;
    const y = HIGH(tall) - (HIGH(tall) - 1.37) * down - push, z = tall ? MID + 0.0 : along(BOTTLE); this.red.position.set(TRACK, y, z); this.red.rotation.x = -a; void dt;
  }

  private hands(dt: number, T: number, bars: (Bar | null)[], main: Bar | null, tall: boolean) {
    const A = this.arms;
    const R: Hand = RIGHT, L: Hand = LEFT, gift = this.given >= 0, mid = tall ? MID : along(gift ? 3.1 : 1.6), free: P3 = [-0.965, 0.953, mid + (gift ? 0.31 : 0.35)]; let rx: number, ry: number, rz: number, lx: number, ly: number, lz: number, grip = 0.62, lift = 0, have = -1;
    // The next dog, if its time has come, or this one.
    let b = main && (main.stop === undefined || T - main.stop < 0.42) ? main : null, u = b ? (T - b.at) / b.beat : -9;
    for (const q of bars) if (q?.job && q !== b && q.stop === undefined) { const v = (T - q.at) / q.beat; if (v > -1.75 && v < 6.3 && (u >= 6.3 || u < -2)) { b = q; u = v; } }
    const tub = (i: number) => (tall ? MID + (((((i - this.slide + 4) % 8) + 8) % 8) - 4) * GAP : along(i)), over = (i: number): P3 => [TRACK + 0.012, i === 0 ? 1.225 : i === 6 ? 1.19 : 1.12, this.z(i) + ASIDE], dip = (i: number): P3 => [TUB - 0.035, i === 0 || i === 6 ? 1.07 : 1.012, tub(i) + 0.012];
    if (!b || u < -1.75) { // nothing to do: hands flat on the steel, keeping the time, or on both sides of what Ro has put there
      const c = bars.find((q) => q && T >= q.at - 0.1 && T < q.at + q.beats * q.beat), v = c ? (T - c.at) / c.beat : T * 1.6, tap = 0.010 * abs(sin(v * PI)); rx = free[0]; ry = free[1] + tap; rz = free[2]; lx = -1.02; ly = 0.945; lz = mid - (gift ? 0.31 : 0.20); grip = 0.16;
      R.palm[0] = 0.12; R.palm[1] = -1; R.palm[2] = -0.22; R.tips[0] = 0.74; R.tips[1] = -0.10; R.tips[2] = -0.62;
    } else {
      R.palm[0] = 0.15; R.palm[1] = -1; R.palm[2] = -0.1; R.tips[0] = 0.75; R.tips[1] = -0.65; R.tips[2] = -0.15;
      const i = clamp(floor(u + 0.5), 0, 6), f = u - i; let p: P3, q: P3, k: number, arc = 0.045;
      if (u < -0.5) { p = free; q = dip(0); k = smooth((u + 1.6) / 1.05); arc = 0.07; }
      else if (f < 0) { p = dip(i); q = over(i); k = smooth((f + 0.5) / 0.44); have = i; }
      else if (i < 6) { p = over(i); q = dip(i + 1); k = smooth((f - 0.13) / 0.36); have = f < 0.24 ? i : -1; }
      else { p = over(6); q = free; k = smooth((f - 0.16) / 0.55); have = f < 0.24 ? 6 : -1; arc = 0.02; }
      rx = mix(p[0], q[0], k); ry = mix(p[1], q[1], k) + arc * sin(k * PI); rz = mix(p[2], q[2], k);
      // The left hand guides the paper from the first tub to the last.
      const [s, y] = hop(clamp(u, 0, 6.2)), with_ = smooth((u + 0.75) / 0.75) * (1 - smooth((u - 6.2) / 0.5)), z = this.z(s);
      lx = mix(-1.02, TRACK - 0.085, with_); ly = mix(0.965, 0.958 + y, with_); lz = mix(mid - 0.2, z - 0.222, with_) + (u > 6.2 && u < 6.7 ? 0.07 * sin(((u - 6.2) / 0.5) * PI) : 0);
    }
    // A press: down it goes, and the fingers open.
    const t = T - this.pressed, dab = t >= 0 && t < 0.24 ? (t < 0.045 ? t / 0.045 : 1 - smooth((t - 0.045) / 0.195)) : 0; let gave = t >= 0 && t < 0.3 && have >= 0;
    if (b && have >= 0 && this.of(b).drop[have] > 0) gave = true;
    lift = dab * 0.042; if (gave && have !== 0 && have !== 6) grip = 0.1; if ((have === 0 || have === 6) && dab > 0) grip = 0.62 + 0.35 * dab;
    const g = T - this.grab; if (g >= 0 && g < 0.42) { const k = g < 0.07 ? g / 0.07 : 1 - smooth((g - 0.2) / 0.22); rx = mix(rx, TRACK - 0.01, k); ry = mix(ry, 1.42, k); rz = mix(rz, (tall ? MID : along(BOTTLE)) + 0.03, k); grip = mix(grip, 0.9, k); lift *= 1 - k; have = k > 0.5 ? -1 : have; }
    const e = this.jump ? 1 : 1 - exp(-dt * 40), P = this.r, Q = this.l; this.jump = false;
    P[0] += (rx - P[0]) * e; P[1] += (ry - P[1]) * e; P[2] += (rz - P[2]) * e; Q[0] += (lx - Q[0]) * e; Q[1] += (ly - Q[1]) * e; Q[2] += (lz - Q[2]) * e;
    this.body += ((tall ? MID : clamp(Q[2] + 0.222, along(-1), along(6))) + 0.215 - this.body) * (1 - exp(-dt * 13));
    R.at[0] = P[0]; R.at[1] = P[1] - lift; R.at[2] = P[2]; R.grip = grip; L.at[0] = Q[0]; L.at[1] = Q[1]; L.at[2] = Q[2];
    A.pose(-1.385, tall ? 0.90 : 0.95, this.body, 0, R, L); const H = A.spot(0, HOLD);
    // What is in the hand.
    this.held.forEach((m, i) => { m.visible = have === i && !gave && i > 0 && i < 6; if (m.visible) { m.position.set(H[0] + 0.01, H[1] - 0.125, H[2] - 0.01); m.scale.set(BIG, BIG, BIG * (i === 4 ? 0.92 : 0.34)); m.rotation.x = 0; } });
    const sq = this.squeeze, sh = this.shake; sq.visible = have === 0; sh.visible = have === 6; this.stand.visible = have !== 0; this.salt.visible = have !== 6;
    if (sq.visible) { sq.position.set(H[0] + 0.012, H[1] + 0.035, H[2] - 0.022); sq.rotation.set(0.30, 0, PI - 0.10); sq.scale.set(1 - 0.24 * dab, 1, 1 + 0.10 * dab); }
    if (sh.visible) { const w = t >= 0 && t < 0.26 ? sin(t * 70) * (1 - t / 0.26) : 0; sh.position.set(H[0] + 0.012, H[1] + 0.022 + 0.014 * w, H[2] - 0.022); sh.rotation.set(0.38 + 0.2 * w, 0, PI - 0.1); }
    pill(1, H[0], H[1] - 0.02, H[2], H[0] - 0.12, H[1] + 0.03, H[2] + 0.11, 0.036); pill(2, Q[0], Q[1] + 0.02, Q[2], Q[0] - 0.12, Q[1] + 0.05, Q[2] - 0.04, 0.03);
    if (this.red.position.y < 1.8) pill(4, this.red.position.x, this.red.position.y - 0.05, this.red.position.z, this.red.position.x, this.red.position.y - 0.2, this.red.position.z, 0.03); else pill(4, 0, 0, 0, 0, 0, 0, 0);
  }

  private packets(T: number) {
    for (let i = this.flying.length - 1; i >= 0; i--) {
      const f = this.flying[i], k = clamp((T - f.t0) / (f.t1 - f.t0)), m = f.mesh; m.visible = T >= f.t0;
      m.position.set(mix(f.from[0], f.to[0], k), mix(f.from[1], f.to[1], k) + f.high * 4 * k * (1 - k), mix(f.from[2], f.to[2], k)); m.rotation.set(0, f.turn * k, 1.1 * sin(k * PI) * (1 - k));
      if (k >= 1) { this.flying.splice(i, 1); f.then?.(); }
    }
  }

  /** The camera, in the frame of the hut: place, how far down it looks, height of the picture in degrees. */
  lens(aspect: number, T: number, bars: (Bar | null)[]): { x: number; y: number; z: number; pitch: number; fov: number } {
    void T; void bars;
    if (this.tall) { const w = 0.363 + max(0, aspect - 0.46) * 0.7, fov = (2 * atan(w / (1.542 * aspect)) * 180) / PI; return { x: -2.1, y: 2.05, z: MID + 0.03, pitch: -(54.5 - fov / 2) * (PI / 180), fov }; }
    const wide = aspect > 1.95, fov = clamp((2 * atan(0.775 / aspect) * 180) / PI, 33, 62) + (wide ? 2.6 : 0), low = wide ? 46.6 : 49.2;
    return { x: -2.15, y: 2.02, z: MID + 0.10 + 0.05 * (this.body - 0.215 - MID), pitch: -(low - fov / 2) * (PI / 180), fov };
  }
  /** Once somebody has served thirty, the sign blinks with the beat. */
  blink(on: boolean) { if (this.led.mesh.visible || !on) this.led.mesh.material.color.setScalar(on ? 0.42 : 1); }
  /** The sign with the number, if there is room for it: a phone has the panel in that corner. */
  sign(room: boolean) { const m = this.led.mesh; m.visible = room; if (room) { m.position.set(-0.3, 1.74, along(-0.15)); m.scale.setScalar(0.82); m.rotation.set(0, -PI / 2 + 0.49, 0); } }

  dispose() { this.arms.dispose(); this.crowd.dispose(); this.kitchen.dispose(); this.flakes.points.geometry.dispose(); }
}
const HOLD: P3 = [0, 0, 0], RIGHT: Hand = { at: [0, 0, 0], palm: [0.15, -1, -0.1], tips: [0.75, -0.65, -0.15], grip: 0.5 }, LEFT: Hand = { at: [0, 0, 0], palm: [0.3, -0.5, 1], tips: [0.75, -0.35, 0.4], grip: 0.25 };

/** Steam that curls into the light: over the bun warmer in the corner, over the dog on the counter, and out of the window while nobody works. */
function steam() {
  const n = 34, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.4, -8), 4);
  const u = { uTime: U.uTime, uAt: { value: new THREE.Vector4() }, uH: { value: 800 }, uOut: { value: 0 } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `uniform float uTime, uH, uOut; uniform vec4 uAt; varying float a; varying float r; void main() { vec3 s = position; float k = fract(uTime * (0.34 + 0.16 * s.y) + s.x); bool dog = s.z < 0.42; vec3 b = dog || uOut > 0.5 ? uAt.xyz : vec3(-0.42, 0.93, -9.36);
    float w = 0.05 + 0.16 * k; vec3 p = b + vec3(0.10 * (s.x - 0.5), k * (dog ? 0.30 : 0.75), dog ? 0.30 * (s.y - 0.5) : 0.10 * (s.y - 0.5)); p.x += sin(uTime * 1.3 + s.x * 30.0 + k * 5.0) * w * 0.5; p.z += cos(uTime * 1.1 + s.y * 30.0 + k * 6.0) * w * 0.6;
    if (uOut > 0.5) p = b + vec3(0.15 + 0.85 * k, 0.25 * s.y + 0.65 * k * k, 2.1 * (s.x - 0.5) + 0.12 * sin(uTime + s.y * 20.0));
    vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = uAt.w > 0.0 ? projectionMatrix * q : vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = min(200.0, (0.06 + (uOut > 0.5 ? 0.34 : dog ? 0.10 : 0.20) * k) * uH * projectionMatrix[1][1] * 0.5 / max(0.2, -q.z)); a = smoothstep(0.0, 0.18, k) * (1.0 - k) * (uOut > 0.5 ? 0.20 : dog ? 0.11 : 0.17); r = s.y * 6.3; }`,
    fragmentShader: `varying float a, r; void main() { vec2 q = gl_PointCoord - 0.5; q = mat2(cos(r), sin(r), -sin(r), cos(r)) * q; float d = length(q * vec2(1.0, 1.35)) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.95, 0.88), a * smoothstep(1.0, 0.1, d));
      #include <colorspace_fragment>
    }` });
  const o = new THREE.Points(g, m); o.renderOrder = 6; o.onBeforeRender = (r) => { u.uH.value = r.domElement.height; };
  return { points: o, set(on: number, x: number, y: number, z: number, out: number) { u.uAt.value.set(x, y, z, on); u.uOut.value = out; o.visible = on > 0; } };
}

/** Snow or rain behind the window: the weather of the city stays away from whoever is under a roof. Rain is a thin line in a square, 25 cm long. */
function snow() {
  const n = 260, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(3, 1, -8), 9);
  const u = { uTime: U.uTime, uNight: U.uNight, uH: { value: 800 }, uRain: { value: 0 } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `uniform float uTime, uRain, uH; varying float size; void main() { vec3 s = position; float v = mix(0.55 + 0.35 * s.y, 5.5 + 2.5 * s.x, uRain), sway = (1.0 - uRain) * 0.35 * sin(uTime * 0.7 + s.x * 40.0);
    vec3 p = vec3(0.7 + s.x * 5.5, mod(s.y * 3.4 - uTime * v, 3.4) - 0.3, -13.0 + mod(s.z * 10.0 + sway + uTime * 0.12, 10.0)); vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q;
    float k = projectionMatrix[1][1] / -q.z; gl_PointSize = size = uRain > 0.5 ? min(180.0, 0.25 * k * uH * 0.5) : clamp(k * 9.0, 1.5, 9.0) * (0.7 + 0.6 * s.z); }`,
    fragmentShader: `uniform float uNight, uRain; varying float size; void main() { vec2 c = gl_PointCoord - 0.5; float line = max(0.0, 1.0 - abs(c.x) * size / 1.1) * (1.0 - 2.0 * abs(c.y)) * 0.5, flake = 0.75 * smoothstep(1.0, 0.35, length(c) * 2.0);
      gl_FragColor = vec4(uRain > 0.5 ? mix(vec3(0.86, 0.90, 0.95), vec3(0.74, 0.72, 0.70), uNight) : mix(vec3(0.95), vec3(0.80, 0.78, 0.76), uNight), uRain > 0.5 ? line : flake);
      #include <colorspace_fragment>
    }` });
  const o = new THREE.Points(g, m); o.renderOrder = 4; o.visible = false; o.onBeforeRender = (r) => { u.uH.value = r.domElement.height; };
  return { points: o, set(on: boolean, rain: boolean) { o.visible = on; u.uRain.value = rain ? 1 : 0; } };
}
