import * as THREE from 'three';
import { key } from '../../core/input';
import type { Game } from '../../game/game';
import { lambert } from '../../render/materials';
import { geometry } from '../../render/models';
import { card, judge } from '../../ui/card';
import { Shape } from '../../world/build/shape';
import { GOLD, PALE, Trail, Words } from '../baseball/cues';
import { Bag, CLUBS, fly, mild, points, YARD, type Field, type Shot } from './drive';
import { golf as sound } from './golfsounds';
import { audio, clamp, D, hypot, type Kit, type Play, lag, max, min, mix, PI, snowy, sin, cos, turnTo, type V3, yawTo } from './kit';
import { Ball3 } from './golfmarks';
import { Swing } from './swing';

// ------------------------------------------------------------------- flags --
/** Flags in the wind, all of a place in one draw call. One of them can be lit: it grows, shines, and everybody can see which one is meant. */
export class Flags {
  readonly mesh: THREE.InstancedMesh;
  private lit: THREE.InstancedBufferAttribute;
  private want: Float32Array;
  private wind = { value: new THREE.Vector2(1, 0) };
  /** `x`, `z` is what the numbers are counted from; heights are those of the world. `size` 1 is a flag on a green, 2.9 m high. */
  constructor(readonly at: { x: number; y: number; z: number; color: number; size?: number }[], private x: number, private z: number, plate = true) {
    const S = new Shape(), n = 9, cloth: number[] = [];
    S.cyl(0, 0, 0, 2.9, 0.035, 0.022, 6, 0xf3f1ea); if (plate) S.cyl(0, 0, 0.01, 0.03, 0.55, 0.55, 18, 0xf3f1ea); for (let i = 0; i < S.v; i++) cloth.push(-1);
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, h = (f: number) => 0.36 * (1 - 0.55 * f), v = S.v; S.quad([a, 2.5 - h(a), 0], [b, 2.5 - h(b), 0], [b, 2.5 + h(b), 0], [a, 2.5 + h(a), 0], 0xffffff, 255); const pos = [a, b, b, a]; for (let k = 0; k < S.v - v; k++) cloth.push(pos[k % 4]); }
    const g = geometry(S.done()); g.setAttribute('cloth', new THREE.Float32BufferAttribute(cloth, 1));
    this.lit = new THREE.InstancedBufferAttribute(new Float32Array(at.length), 1); this.want = new Float32Array(at.length); g.setAttribute('lit', this.lit);
    const m = lambert({
      name: 'golfflag', uniforms: { uBlow: this.wind },
      vHead: 'attribute vec4 pcol; attribute float cloth, lit; uniform vec2 uBlow; varying vec4 vCol; varying float vLit, vCloth;',
      vBegin: `vCol = pcol; vLit = lit; vCloth = cloth;
        if (cloth > -0.5) { // the cloth hangs down when nothing blows, and beats when it does
          float v = length(uBlow), up = smoothstep(0.2, 3.6, v), s = cloth, big = 1.0 + 1.25 * lit, y = position.y - 2.5, id = float(gl_InstanceID);
          vec2 dir = v > 0.01 ? uBlow / v : vec2(1.0, 0.0);
          float beat = sin(s * 5.5 - uTime * (4.0 + 1.6 * v) + id * 1.7) * 0.11 * s * (0.35 + up), a = mix(1.25, 0.10, up) + 0.10 * sin(uTime * 1.3 + id * 2.3) * (1.0 - 0.5 * up);
          vec2 l = vec2(cos(a), -sin(a)) * s * 0.95;
          transformed = vec3(dir.x * l.x - dir.y * beat, 2.5 + 0.36 * (big - 1.0) * 0.6 + l.y * big + y * big, dir.y * l.x + dir.x * beat); transformed.xz *= big;
        }`,
      vNormal: `vec3 objectNormal = vec3(normal);
        if (cloth > -0.5) { float v = length(uBlow), up = smoothstep(0.2, 3.6, v); vec2 d = v > 0.01 ? uBlow / v : vec2(1.0, 0.0); float k = 0.6 * cos(cloth * 5.5 - uTime * (4.0 + 1.6 * v) + float(gl_InstanceID) * 1.7) * (0.35 + up); objectNormal = normalize(vec3(-d.y - d.x * k, 0.3, d.x - d.y * k)); }`,
      fHead: 'varying vec4 vCol; varying float vLit, vCloth;',
      color: `vec3 c = pow(vCol.rgb, vec3(2.2)); if (vCloth > -0.5) c = diffuseColor.rgb;
        diffuseColor.rgb = c; glow = c * (vLit * (0.45 + 0.35 * sin(uTime * 5.0) * 0.4 + 0.5 * uNight) + (vCloth > -0.5 ? 0.12 * uNight : 0.05 * uNight));`,
    }, { side: THREE.DoubleSide });
    m.userData.own = true;
    this.mesh = new THREE.InstancedMesh(g, m, at.length);
    const M = new THREE.Matrix4(), c = new THREE.Color();
    at.forEach((f, i) => { const s = f.size ?? 1; this.mesh.setMatrixAt(i, M.makeScale(s, s, s).setPosition(f.x - x, f.y, f.z - z)); this.mesh.setColorAt(i, c.setHex(f.color, THREE.SRGBColorSpace)); });
    this.mesh.frustumCulled = false; this.mesh.name = 'golf-flags'; // no shadows: the cloth is bent in the shader, a shadow would be that of a stiff board
  }
  /** Take one out of its hole: 0 it stands, 1 it is gone. */
  pull(i: number, out: number) { const f = this.at[i], k = out * out * (3 - 2 * out), s = (f.size ?? 1) * (1 - k * k); this.mesh.setMatrixAt(i, new THREE.Matrix4().makeScale(s, s, s).setPosition(f.x - this.x, f.y + k * 1.6, f.z - this.z)); this.mesh.instanceMatrix.needsUpdate = true; }
  /** Light this one, or none with -1. */
  light(i: number) { this.want.fill(0); if (i >= 0) this.want[i] = 1; }
  update(dt: number, wind: readonly [number, number]) {
    this.wind.value.set(wind[0], wind[1]);
    let busy = false; for (let i = 0; i < this.want.length; i++) { const v = this.lit.getX(i), d = this.want[i] - v; if (Math.abs(d) > 0.002) { this.lit.setX(i, v + d * lag(6, dt)); busy = true; } }
    if (busy) this.lit.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
}

/** The wind for whoever looks along `yaw`, in words. */
export function windFor([x, z]: readonly [number, number], yaw: number) {
  const v = hypot(x, z) * 2.237, ahead = -x * sin(yaw) - z * cos(yaw), right = x * cos(yaw) - z * sin(yaw), a = Math.abs(ahead) > 0.45 * hypot(x, z), b = Math.abs(right) > 0.45 * hypot(x, z);
  if (v < 1.2) return 'No wind';
  return `Wind ${Math.round(v)} mph${a ? (ahead > 0 ? ', helping' : ', against you') : ''}${b ? `, from the ${right > 0 ? 'left' : 'right'}` : ''}`;
}
export const feet = (m: number) => { const f = m / 0.3048; return f < 1 ? 'Inches' : f < 100 ? `${Math.round(f)} ft` : `${Math.round(f / 3)} yards`; };

// ------------------------------------------------------- a swing, and watching it --
/** What the games with a full swing have in common: the camera behind the ball, the cut to where it comes down, the trail, the words. */
export class Tee {
  readonly swing: Swing; readonly ball = new Ball3('lawn-golfball'); readonly trail = new Trail(120); readonly words: Words;
  private near = new Vec(); private look = 0; private yaw = 0; private pitch = 0;
  constructor(readonly g: Game, readonly kit: Kit) { this.swing = new Swing(g, kit, new Bag()); this.words = new Words(g, 2); g.stage.scene.add(this.ball.mesh, this.trail.mesh); }
  /** Opening angle of the lens, or 0 for the one of the settings. */
  zoom(fov: number) { const { stage, settings } = this.g, z = fov ? fov - settings.fov : 0; if (Math.abs(stage.zoom - z) > 0.01) { stage.zoom = z; stage.lens(); } }

  /** The other view, with V: close to the ball, for whoever wants the ring larger. It stays until it is changed again; upright phones begin with it. */
  private close: boolean | null = null; private lean = 0;
  private get upright() { return this.g.stage.camera.aspect < 1; }
  view() { this.close = !(this.close ?? this.upright); }
  /** Behind the ball and above the head, the greens ahead. In the first moments of the flight the eye goes with the ball, and where
   *  there is a roof the camera leaves with it: `out` metres ahead of where it was. */
  behind(dt: number, cam: THREE.PerspectiveCamera, at: V3, yaw: number, shot: Shot | null, cut: boolean, out = 0) {
    this.lean += (((this.close ?? this.upright) ? 1 : 0) - this.lean) * (cut ? 1 : lag(7, dt)); const tall = this.upright, n = this.lean, back = mix(tall ? 4.6 : 3.45, tall ? 2.9 : 2.2, n), up = mix(tall ? 2.7 : 2.25, tall ? 1.9 : 1.7, n), side = tall ? mix(0.05, -0.1, n) : 0.12, fov = mix(tall ? 58 : 50, tall ? 62 : 56, n);
    this.look += ((shot && shot.t > 0.12 ? 1 : 0) - this.look) * (cut ? 1 : lag(shot ? 5 : 9, dt)); if (cut) this.look = 0;
    const r = shot && out ? clamp((shot.t - 0.12) / 0.6) : 0, go = out * r * r * (3 - 2 * r);
    const x = at[0] + sin(yaw) * (back - go) + cos(yaw) * side, z = at[2] + cos(yaw) * (back - go) - sin(yaw) * side, y = at[1] + up;
    let a = yaw, b = -mix(tall ? 0.235 : 0.32, tall ? 0.36 : 0.42, n);
    if (shot && this.look > 0.001) { const d = hypot(shot.x - x, shot.z - z), t = yawTo(x, z, shot.x, shot.z), q = Math.atan2(shot.y - y, d); this.yaw = cut ? t : this.yaw + turnTo(this.yaw, t) * lag(14, dt); this.pitch = cut ? q : this.pitch + (q - this.pitch) * lag(14, dt); a += turnTo(a, this.yaw) * this.look; b = mix(b, min(0.5, this.pitch - 0.05), this.look); } else { this.yaw = yaw; this.pitch = b; }
    cam.position.set(x, y, z); cam.rotation.set(b, a, 0);
    this.zoom(fov - (shot ? 15 * this.look : 0));
  }
  /** From the other side of a place, looking back at the one who hit it. `far` metres behind it, seen from `from`. */
  beyond(dt: number, cam: THREE.PerspectiveCamera, x: number, y: number, z: number, from: V3, shot: Shot, far: number, cut: boolean) {
    const W = this.g.world, l = hypot(x - from[0], z - from[2]) || 1, ux = (x - from[0]) / l, uz = (z - from[2]) / l;
    // As far behind it as the first wall allows.
    let d = far; for (let e = 2; e <= far + 1; e += 0.5) if (W.collision.blocked(x + ux * e - uz * 2.2, z + uz * e + ux * 2.2, y + 1.2, y + 2.6)) { d = max(2, e - 1.6); break; }
    const cx = x + ux * d - uz * 2.2, cz = z + uz * d + ux * 2.2, cy = max(y, W.surface(cx, cz).y) + 2.3;
    // Between flag and ball, nearer to the ball while it is high.
    const k = clamp((shot.y - y) / 14) * 0.75 + 0.2, tx = mix(x, shot.x, k), ty = mix(y + 0.6, shot.y, k), tz = mix(z, shot.z, k);
    if (cut) this.near.set(tx, ty, tz); else this.near.ease(tx, ty, tz, lag(9, dt));
    cam.position.set(cx, cy, cz); cam.rotation.set(clamp(Math.atan2(this.near.y - cy, hypot(this.near.x - cx, this.near.z - cz)), -0.5, 0.75), yawTo(cx, cz, this.near.x, this.near.z), 0);
    this.zoom(cam.aspect < 1 ? 64 : 50);
  }
  /** From the side of the place where a long one comes down: from the left or from the right, whichever is nearer to `mid`. */
  beside(dt: number, cam: THREE.PerspectiveCamera, at: V3, from: V3, shot: Shot, cut: boolean, mid: readonly [number, number]) {
    const W = this.g.world, l = hypot(at[0] - from[0], at[2] - from[2]) || 1, ux = (at[0] - from[0]) / l, uz = (at[2] - from[2]) / l, k = (mid[0] - at[0]) * -uz + (mid[1] - at[2]) * ux > 0 ? 15 : -15, x = at[0] - ux * 14 - uz * k, z = at[2] - uz * 14 + ux * k, y = max(at[1], W.surface(x, z).y) + 2.4;
    if (cut) this.near.set(shot.x, shot.y, shot.z); else this.near.ease(shot.x, shot.y, shot.z, lag(11, dt));
    cam.position.set(x, y, z); cam.rotation.set(clamp(Math.atan2(this.near.y - y, hypot(this.near.x - x, this.near.z - z)), -0.4, 0.95), yawTo(x, z, this.near.x, this.near.z), 0);
    this.zoom(cam.aspect < 1 ? 66 : 54);
  }
  /** The ball where it lies or flies, never too small to be seen, and its trail. */
  draw(at: V3 | null, shot: Shot | null, flown: boolean) {
    const cam = this.g.stage.camera, C = cam.position, k = Math.tan((cam.fov * D) / 2) * 2 / Math.max(320, innerHeight), p = shot ? [shot.x, shot.y, shot.z] : at, dye = snowy() ? 0xff7a26 : 0xffffff;
    if (!p) { this.ball.hide(); this.trail.clear(); return; }
    this.ball.put(p[0], p[1], p[2], max(0.0214, hypot(p[0] - C.x, p[1] - C.y, p[2] - C.z) * k * 2.3), dye, !shot || shot.state !== 'fly');
    if (!shot || !flown) { this.trail.clear(); return; }
    if (shot.state === 'fly') this.trail.add(shot.x, shot.y, shot.z, 0.7);
    const c = snowy() ? GOLD : PALE; this.trail.color.setRGB(c[0], c[1], c[2]); this.trail.draw(C, 0.0032, 0.03, 0.85, 0.22);
  }
  end() { this.swing.end(); this.ball.hide(); this.trail.clear(); this.words.clear(); this.zoom(0); this.look = 0; }
}
class Vec { x = 0; y = 0; z = 0; set(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; } ease(x: number, y: number, z: number, k: number) { this.x += (x - this.x) * k; this.y += (y - this.y) * k; this.z += (z - this.z) * k; } }

const tees = new WeakMap<Game, Tee>();
export const teeOf = (g: Game, kit: Kit) => { let t = tees.get(g); if (!t) tees.set(g, (t = new Tee(g, kit))); return t; };

// ---------------------------------------------------------- ten balls at the flags --
export interface Stand {
  /** Name of the place, for the card. */
  name: string;
  /** The ball, and how far the tee is above the grass. */
  tee: V3; drop: number;
  /** Height of the floor for the feet. */
  floor: number;
  pins: { x: number; y: number; z: number }[];
  flags: Flags | null;
  field: Field;
  /** Said about a ball that ends somewhere special, instead of the distance. A place with such words also counts a ball where it was caught, not only one that lies free. */
  odd?: (s: Shot) => string;
  /** Clears up after the round. */
  end?: () => void;
}
const BALLS = 10, CUT = 1.5, BEFORE = 2, WAIT = 5.1, DEAF = 0.6;

/** Ten balls, each at a flag that lights up. */
export function pins(g: Game, kit: Kit, o: Stand) {
  const T = teeOf(g, kit), sw = T.swing, P = g.player, bag = (sw.bag = new Bag(o.drop)), wind = mild(g.stage.conditions.wind), F: Field = { ...o.field, wind }, [bx, by, bz] = o.tee;
  const far = o.pins.map((q) => hypot(q.x - bx, q.z - bz)), HOW = ['Hold Space to swing back, let go at the gold mark, tap when the ring is closed', 'Hold Swing, let go at the gold mark, tap when the ring is closed'] as const;
  let phase: 'aim' | 'fly' | 'told' | 'card' = 'aim', left = BALLS, sum = 0, now = -1, last = -1, clock = 0, wait = 0, cut = false, jump = true, tip = kit.how('swing', ...HOW), was = 0, best = 1e9, yaw = 0, word = '', mood: 'swing' | 'yes' | 'no' = 'swing';
  const got: [number, number][] = [], order = shuffle(o.pins.length);
  /** The next flag: each one twice, never the same one twice running. */
  function call() {
    now = order.shift() ?? 0; clock = 0; cut = false; jump = true; phase = 'aim'; mood = 'swing'; sw.ready(); T.trail.clear();
    yaw = yawTo(bx, bz, o.pins[now].x, o.pins[now].z); P.yaw = yaw; P.pitch = 0;
    sw.take(bag.pick(far[now] / YARD)); o.flags?.light(now); audio.tone(660, 0.05, 0.12, 'sine'); audio.tone(880, 0.04, 0.2, 'sine', 0.08);
  }
  const shotNow = () => sw.shot;
  /** The ball lies: what was it worth? */
  function count() {
    const s = fly(shotNow()!, F), q = o.pins[now], off = hypot(s.x - q.x, s.z - q.z), n = s.net && !o.odd ? 0 : points(off, far[now]), odd = o.odd?.(s) ?? '';
    phase = 'told'; wait = 0; left--; sum += n; last = n; got.push([now, n]); if (!s.net) best = min(best, off);
    word = odd || (s.net ? 'Net' : feet(off)); mood = n >= 9 ? 'yes' : 'swing';
    T.words.at(0, n ? `${word}, +${n}` : word, s.x, s.y + 0.8, s.z, 1.2, 34); T.words.clear(1);
    if (n >= 9) { audio.play('ching', 0.7); } else if (n) audio.tone(784, 0.05, 0.25, 'sine');
  }
  function end() {
    phase = 'card'; wait = 0; o.flags?.light(-1); T.words.clear();
    const r = judge(g, 'pins', sum); if (r.record) sound.best();
    card(g).show({ title: o.name, big: String(sum), unit: 'of 100', ...r, boxes: got.map(([i, n]) => ({ over: String(Math.round(far[i] / YARD)), n, how: n >= 8 ? 1 : n ? 0 : -1 })), facts: best < 1e8 ? [['Closest', feet(best)]] : [] }, Infinity);
  }
  const a: Play = {
    title: '', keys: [], game: 'pins', music: 'game', why: g.hud.how('Finish the ten balls first, or leave with E', 'Finish the ten balls first, or tap Leave'),
    peek: () => ({ game: 'pins', phase, left, points: sum, last, pin: now, yards: now < 0 ? 0 : far[now] / YARD, club: CLUBS[sw.club].id, full: sw.full, swing: sw.phase, e: sw.e, clock, cut, x: sw.shot?.x, y: sw.shot?.y, z: sw.shot?.z, state: sw.shot?.state ?? 'tee', yaw, word, tee: o.tee, drop: o.drop, to: o.pins[max(0, now)], wind }),
    update: (dt) => {
      const I = g.input;
      a.title = phase === 'card' ? o.name : `${Math.round(far[now] / YARD)} yards, ball ${BALLS - left + (phase === 'told' ? 0 : 1)} of ${BALLS}`;
      a.note = phase === 'card' ? '' : tip || (phase === 'aim' ? windFor(wind, yaw) : phase === 'told' ? `${sw.word}. ${sum} ${sum === 1 ? 'point' : 'points'} after ${got.length}` : sw.word);
      a.keys = phase === 'card' ? [key('Space', 'Space', 'Again'), key('KeyE', 'E', 'Leave')] : [key('Space', 'Space', phase === 'aim' ? 'Swing' : 'Next'), key('KeyE', 'E', 'Leave'), ...(phase === 'aim' ? [key('KeyV', 'V', 'View')] : []), ...(g.hud.touch ? [key('KeyC', 'C', CLUBS[sw.club].name)] : [key('KeyA', 'A D', 'Aim'), key('KeyW', 'W S', CLUBS[sw.club].name)])];
      if (kit.viewKey()) T.view();
      if (I.hit('KeyE') && (phase !== 'card' || wait > 0.25)) { I.eat('KeyE'); kit.stop(phase === 'card'); return; }
      if (phase === 'card') { wait += dt; if (I.hit('Space')) { I.eat('Space'); if (wait > DEAF) { kit.stop(true); pins(g, kit, o); } } return; }
      clubs(g, kit, sw, phase === 'aim', (v) => { was = v; }, was);
      if (phase === 'aim' && sw.phase !== 'gone') { kit.aim(dt, yaw, 0.5, 0.5); }
      if (phase === 'aim' || (phase === 'fly' && sw.phase === 'gone')) {
        const e = sw.update(dt, o.tee, P.yaw, F);
        if (e === 'hit') { phase = 'fly'; clock = 0; tip = ''; }
        if (e === 'off' && !tip) tip = g.hud.how(...HOW);
      }
      if (phase === 'fly') {
        clock += dt;
        const s = shotNow()!;
        if (!cut && clock > CUT && !sw.open) { cut = jump = true; const c = fly({ ...s, land: null }, F, 12); sw.skip(max(0, c.down - BEFORE - s.t), F); T.trail.clear(); }
        if (s.land && !landed) { landed = true; sound.land(cut ? 0.9 : 0.3); if (s.net) sound.net(0.5); }
        if (s.state === 'rest' || clock > WAIT || (clock > 0.35 && I.hit('Space') && !sw.open)) { const hurry = I.hit('Space'); I.eat('Space'); if (hurry && !cut) { cut = jump = true; } count(); if (hurry) wait = 0.35; }
      } else if (phase === 'told') { if ((wait += dt) > 0.9 || (wait > 0.12 && I.hit('Space'))) { I.eat('Space'); landed = false; if (left > 0) call(); else end(); } }
      const [fx, fz] = sw.stance(bx, bz, P.yaw); kit.feet(fx, fz, o.floor);
      sw.signs(dt, bx, o.floor + 0.045, bz, P.yaw, phase === 'aim' ? far[now] / YARD : 0);
      if (phase === 'aim') T.words.at(1, `${Math.round(far[now] / YARD)}`, o.pins[now].x, o.pins[now].y + 5.2, o.pins[now].z, 0.4, 30);
      T.words.update(dt); T.draw(o.tee, phase === 'aim' ? null : sw.shot, true);
    },
    view: (dt, cam) => { const q = o.pins[max(0, now)], c = jump; jump = false; if (cut && sw.shot) T.beyond(dt, cam, q.x, q.y, q.z, o.tee, sw.shot, 14, c); else T.behind(dt, cam, o.tee, P.yaw, phase === 'aim' ? null : sw.shot, c); return true; },
    pose: (dt) => { g.avatar.root.visible = true; const [fx, fz] = sw.stance(bx, bz, P.yaw), s = sw.shot; sw.body(dt, fx, o.floor, fz, P.yaw, o.tee, s ? [PI / 2 + turnTo(P.yaw, yawTo(bx, bz, s.x, s.z)), -clamp(Math.atan2(s.y - by - 1.4, hypot(s.x - bx, s.z - bz)), -0.2, 0.6)] : [PI / 2, 0], phase === 'told' && mood === 'yes' ? 'yes' : 'swing'); },
  };
  let landed = false;
  kit.room((x, z, y) => (Math.abs(y - o.floor) > 2 ? 9 : hypot(x - bx, z - bz) - 1.3));
  call();
  kit.start(a, () => { T.end(); o.flags?.light(-1); card(g).close(); P.pitch = 0; g.games.keep('pins', sum); o.end?.(); });
}
/** W and S, the stick, or one button on a phone choose the club. */
export function clubs(g: Game, kit: Kit, sw: Swing, open: boolean, keep: (v: number) => void, was: number, most = CLUBS.length - 1) {
  const v = kit.lean(), want = v > 0.6 ? 1 : v < -0.6 ? -1 : 0;
  if (open && sw.phase === 'ready') {
    if (want && want !== was) { sw.take(clamp(sw.club + want, 0, most)); audio.play('click'); }
    if (g.input.hit('KeyC')) { g.input.eat('KeyC'); sw.take((sw.club + most) % (most + 1)); audio.play('click'); }
  }
  keep(want);
}
/** Every one of n flags twice, never the same one twice running. */
export function shuffle(n: number, rnd: () => number = Math.random): number[] {
  for (let tries = 0; ; tries++) { const l = Array.from({ length: n * 2 }, (_, i) => i % n); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } if (tries > 200 || l.every((v, i) => !i || v !== l[i - 1])) return l; }
}
