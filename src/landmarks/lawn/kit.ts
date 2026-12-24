import * as THREE from 'three';
import { audio } from '../../core/audio';
import { ANKLE, HIP, type Pose } from '../../game/avatar';
import { DISPLAY, paint } from '../../game/art';
import type { Act, Game } from '../../game/game';
import { decalMaterial, lambert, propMaterial, U } from '../../render/materials';
import { geometry } from '../../render/models';
import { People } from '../../render/people';
import { el, text } from '../../ui/dom';
import { Shape } from '../../world/build/shape';

export type V3 = [number, number, number];
/** An act that tells a test how things stand. */
export interface Play extends Act { peek: () => Record<string, unknown> }
export const D = Math.PI / 180;
export const { sin, cos, abs, min, max, hypot, atan2, PI } = Math;
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (k: number) => { const q = clamp(k); return q * q * (3 - 2 * q); };
/** Shortest way round from one heading to another. */
export const turnTo = (from: number, to: number) => { let d = (to - from) % (PI * 2); if (d > PI) d -= PI * 2; else if (d < -PI) d += PI * 2; return d; };
/** Share of the way to go in dt seconds at a rate per second. */
export const lag = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
/** Heading, as the player uses it, from one point to another. */
export const yawTo = (ax: number, az: number, bx: number, bz: number) => atan2(ax - bx, az - bz);
/** Sure random numbers for scenery that must look the same each time. */
export const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Small things that come in several colours. Vertices with full alpha take the colour of the instance;
 *  half alpha also glows a little at night, for the aiming dots. */
const TINT = lambert({
  name: 'lawn-tint',
  vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;', vBegin: 'vCol = pcol;', fHead: 'varying vec4 vCol;',
  color: `vec3 c = pow(vCol.rgb, vec3(2.2)) * mix(vec3(1.0), diffuseColor.rgb, step(0.25, vCol.a));
    if (vCol.a > 0.25 && vCol.a < 0.75) { glow = c * (0.12 + 0.55 * uNight); diffuseColor.rgb = c; } else diffuseColor.rgb = weathered(c, n, w, 0.35);`,
});

/** Hand-built things under a roof or swept clean: neither snow nor rain on them. */
export const SWEPT = propMaterial();
{ const f = SWEPT.onBeforeCompile; SWEPT.customProgramCacheKey = () => 'lawn-swept'; SWEPT.onBeforeCompile = (s, r) => { f.call(SWEPT, s, r); s.fragmentShader = s.fragmentShader.replace('gDry = 1.0 - rm.a;', 'gDry = 1.0;'); }; }
/** There is enough snow on the ground that white things get lost in it. */
export const snowy = () => U.uSnow.value > 0.35;

/** Instances of one small shape. Unused ones have no size. */
export class Many {
  readonly mesh: THREE.InstancedMesh;
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private p = new THREE.Vector3(); private s = new THREE.Vector3(); private c = new THREE.Color(); private e = new THREE.Euler();
  constructor(S: Shape, readonly n: number, shadow = true) {
    this.mesh = new THREE.InstancedMesh(geometry(S.done()), TINT, n);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
    this.mesh.castShadow = shadow; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    for (let i = 0; i < n; i++) this.hide(i);
  }
  /** Position, turns about x, y, z, and size. */
  put(i: number, x: number, y: number, z: number, o: { rx?: number; ry?: number; rz?: number; s?: number; sy?: number; color?: number; quat?: THREE.Quaternion } = {}) {
    const s = o.s ?? 1;
    this.m.compose(this.p.set(x, y, z), o.quat ?? this.q.setFromEuler(this.e.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ')), this.s.set(s, s * (o.sy ?? 1), s));
    this.mesh.setMatrixAt(i, this.m); this.mesh.instanceMatrix.needsUpdate = true;
    if (o.color !== undefined) this.tint(i, o.color);
  }
  tint(i: number, color: number) { this.mesh.setColorAt(i, this.c.setHex(color, THREE.SRGBColorSpace)); this.mesh.instanceColor!.needsUpdate = true; }
  hide(i: number) { this.m.makeScale(0, 0, 0); this.mesh.setMatrixAt(i, this.m); this.mesh.instanceMatrix.needsUpdate = true; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.dispose(); }
}

/** One button that is held and let go. A menu, a teleport or a lost window in between is not a release. */
export class Hold {
  t = -1;
  constructor(private kit: Kit, private code = 'Space') {}
  get on() { return this.t >= 0; }
  /** 'down' when it starts, 'up' when it is let go, 'tap' when it was only touched, 'off' when something got in the way.
   *  `least` is how long it has to be held to count. */
  step(dt: number, least = 0.1): '' | 'down' | 'up' | 'tap' | 'off' {
    const I = this.kit.g.input;
    if (this.on && this.kit.broken) { this.t = -1; return 'off'; }
    if (!this.on) { if (!I.hit(this.code)) return ''; I.eat(this.code); this.t = 0; this.kit.broken = false; audio.hiss(760, 0.6, 0.05, 0.16, 0, 0.05, 'bandpass', 420); return 'down'; }
    this.t += dt;
    if (I.held(this.code)) return '';
    if (I.slipped(this.code)) { this.t = -1; return 'off'; }
    if (this.t < least) { this.t = -1; return 'tap'; }
    return 'up';
  }
  /** Seconds it was held; ready for the next press. */
  take() { const t = this.t; this.t = -1; return t; }
}

const DOTS = 14, BALL = DOTS;
const MARK = 'position:absolute;left:0;top:0;pointer-events:none;font:750 30px/1 var(--display);color:#fff;white-space:nowrap;text-shadow:0 1px 3px #17252fee,0 0 14px #17252f99;will-change:transform;transition:opacity .3s;';

/** What the four games share: aiming dots, a ball, words in the world, plain figures and the camera. */
export class Kit {
  /** Aiming dots, and one more ball for golf. */
  readonly dots: Many;
  readonly people = new People(6, 120, 30);
  /** A menu was open since the button went down. */
  broken = false;
  private words: { e: HTMLElement; tag: string; x: number; y: number; z: number; t: number; px: number; pz: number }[] = [];
  private keep = false;
  private focus = new THREE.Vector3(); private fresh = true; private back = 0;
  private v = new THREE.Vector3();
  private seen = false;

  constructor(readonly g: Game) {
    const S = new Shape();
    S.ball(0, 0, 0, 1, 1, 1, 8, 0xffffff, 128);
    this.dots = new Many(S, DOTS + 1);
    this.dots.mesh.visible = false; this.dots.mesh.name = 'lawn-dots';
    for (let i = 0; i < 4; i++) { const e = el('div'); e.style.cssText = MARK; e.hidden = true; g.hud.root.append(e); this.words.push({ e, tag: '', x: 0, y: 0, z: 0, t: 0, px: 0, pz: 0 }); }
    this.people.root.userData.people = this.people; // for film strips
    g.stage.scene.add(this.dots.mesh, this.people.root);
    g.each.push((dt) => this.each(dt));
  }

  private each(dt: number) {
    if (!this.g.input.active) this.broken = true;
    const cam = this.g.stage.camera, off = document.body.classList.contains('bare') || !this.g.input.active;
    for (const w of this.words) {
      if (w.t <= 0) continue;
      w.t -= dt;
      if (hypot(this.g.player.x - w.px, this.g.player.z - w.pz) > 30) w.t = 0; // somewhere else by now
      const v = this.v.set(w.x, w.y, w.z).project(cam), show = w.t > 0 && v.z < 1 && !off;
      w.y += dt * 0.12;
      w.e.hidden = !show;
      if (show) { w.e.style.transform = `translate(${((v.x + 1) * innerWidth / 2).toFixed(1)}px, ${((1 - v.y) * innerHeight / 2).toFixed(1)}px) translate(-50%, -100%)`; w.e.style.opacity = w.t < 0.35 ? '0' : '1'; }
    }
    if (this.people.all.length || this.seen) { this.seen = this.people.all.length > 0; this.people.update(cam.position); }
  }

  /** A word at a place in the world, for a moment. With a tag it takes the place of the last word with that tag. */
  word(t: string, x: number, y: number, z: number, seconds = 1.6, tag = '') {
    const w = (tag && this.words.find((q) => q.t > 0 && q.tag === tag)) || this.words.reduce((a, b) => (b.t < a.t ? b : a)), P = this.g.player;
    text(w.e, t); Object.assign(w, { tag, x, y, z, t: seconds, px: P.x, pz: P.z }); w.e.hidden = true; w.e.style.opacity = '1';
  }

  /** Hand the player over to a game. Call it with a fresh act; `end` clears up whatever happens. */
  start(a: Act, end: () => void) {
    const { g } = this;
    g.player.vx = g.player.vz = 0; g.player.autoRun = false;
    g.stage.zoom = 0; g.stage.lens();
    this.broken = false; this.fresh = true;
    this.dots.mesh.visible = true;
    const clean = () => {
      if (!this.keep) for (const w of this.words) { w.t = 0; w.e.hidden = true; }
      this.keep = false;
      this.clear(); this.dots.mesh.visible = false; g.stage.zoom = 0; g.stage.lens(); g.rig.cut(); g.player.autoRun = false; g.input.set('Space', false); end(); // or the last press would be a jump
    };
    a.cancel = clean;
    g.act = a;
  }
  /** Before a game: a vehicle parked where people will stand or throw is put away, and so is a jetpack on the back. `gap` is how far a place is from there. */
  room(gap: (x: number, z: number, y: number) => number) { const G = this.g.garage, v = G.current; if (v && (G.riding || gap(v.x, v.z, v.y) < max(...v.def.off) + v.def.r + 0.3)) G.retire(); }
  /** Leave by E or at the end, when the last word may stay for its moment. The player stands where the game put them. */
  stop(end = false) { const a = this.g.act; if (!end) audio.play('click', 0.7); this.keep = end; this.g.act = null; a?.cancel?.(); }

  /** How to play, for the line in the panel: the first three times, until the first try. */
  how(id: string, keys: string, fingers: string) {
    const { store, hud } = this.g, c = store.data.counts, k = `how:${id}`, n = c[k] ?? 0;
    if (n >= 3) return '';
    c[k] = n + 1; store.touch();
    return hud.how(keys, fingers);
  }

  /** Aim: heading from the mouse, the direction keys or the thumb stick, kept near `mid`. */
  aim(dt: number, mid: number, room: number, rate: number, o: { arrows?: boolean } = {}) {
    const { g } = this, P = g.player, r = g.input.move(false)[1], arrow = o.arrows === false ? 0 : (g.input.held('ArrowRight') ? 1 : 0) - (g.input.held('ArrowLeft') ? 1 : 0), want = clamp(r + arrow, -1, 1);
    // Starts slowly for fine work and speeds up while it is held.
    this.push = abs(want) > 0.05 ? min(1, this.push + dt * 1.1) : 0;
    P.yaw -= want * abs(want) * rate * (0.14 + 0.86 * this.push * this.push) * dt;
    if (room < PI) P.yaw = mid + clamp(turnTo(mid, P.yaw), -room, room);
  }
  private push = 0;
  /** Up and down on the keys or the stick, -1 to 1. */
  lean() { const { input } = this.g; return clamp(input.move(false)[0] + (input.held('ArrowUp') ? 1 : 0) - (input.held('ArrowDown') ? 1 : 0), -1, 1); }

  /** Dots along a line: `full` of them lit up to the strength, one marked where the last release was. */
  line(at: (k: number) => V3, n: number, lit: number, mark = -1, size = 0.03, white = !snowy()) {
    const m = mark < 0 ? -1 : Math.round(clamp(mark) * (n - 1)), plain = white ? 0xffffff : 0x2f4a63, c = this.g.stage.camera.position;
    for (let i = 0; i < DOTS; i++) {
      if (i >= n) { this.dots.hide(i); continue; }
      const [x, y, z] = at((i + 1) / n), on = lit > 0 && i / (n - 1) <= lit + 1e-6, close = clamp(hypot(x - c.x, y - c.y, z - c.z) / 2.4, 0.22, 1); // not in one's face
      this.dots.put(i, x, y, z, { s: close * size * (i === m ? 1.55 : on ? 1.2 : 1), color: on ? 0xf01a3c : i === m ? 0x4ab4ea : plain });
    }
  }
  noLine() { for (let i = 0; i < DOTS; i++) this.dots.hide(i); }
  ball(x: number, y: number, z: number, r: number, color = 0xffffff) { this.dots.put(BALL, x, y, z, { s: r, color }); }
  noBall() { this.dots.hide(BALL); }
  clear() { this.noLine(); this.noBall(); }

  /** Camera behind a point. The point is followed softly, the view follows the player's hand at once. */
  behind(dt: number, cam: THREE.PerspectiveCamera, at: V3, yaw: number, pitch: number, dist: number, side = 0, up = 0, rate = 7) {
    if (cam.aspect < 1) { dist *= 1.3; side *= 0.6; } // a phone held upright sees less to the sides
    const f = this.focus, W = this.g.world, cp = cos(pitch), bx = sin(yaw), bz = cos(yaw), sx = cos(yaw) * side, sz = -sin(yaw) * side;
    if (this.fresh) { f.set(...at); this.back = dist; } else f.lerp(this.v.set(...at), lag(rate, dt));
    // Something solid in between pulls the camera in at once; it moves out again slowly.
    let far = dist;
    for (let d = 0.35; d <= dist + 0.2; d += 0.2) { const y = f.y + up - sin(pitch) * d; if (W.collision.blocked(f.x + bx * cp * d + sx, f.z + bz * cp * d + sz, y - 0.12, y + 0.12)) { far = max(0.3, d - 0.35); break; } }
    this.back += (far - this.back) * (this.fresh || far < this.back ? 1 : lag(3, dt));
    this.fresh = false;
    const d = this.back, x = f.x + bx * cp * d + sx, z = f.z + bz * cp * d + sz, y = max(f.y + up - sin(pitch) * d, W.surface(x, z).y + 0.25);
    cam.position.set(x, y, z);
    cam.rotation.set(pitch, yaw, 0);
    return true;
  }
  /** Jump to the next camera place instead of gliding there. */
  cut() { this.fresh = true; }

  /** Stand the avatar somewhere in a pose. Yaw is the way it faces. */
  figure(dt: number, x: number, y: number, z: number, yaw: number, pose: Pose) {
    const A = this.g.avatar;
    A.root.position.set(x, y, z); A.root.rotation.set(0, yaw + PI / 2, 0);
    A.update(dt, 'ride', 0, { pose, exact: true });
  }
  /** A point in the avatar's frame (+x forward, +y up, +z right) as a point in the world. */
  near(x: number, y: number, z: number, yaw: number, p: V3): V3 { const a = yaw + PI / 2, c = cos(a), s = sin(a); return [x + p[0] * c + p[2] * s, y + p[1], z - p[0] * s + p[2] * c]; }
  /** Put the player's feet somewhere without moving the view. */
  feet(x: number, z: number, y?: number) { const P = this.g.player; P.x = x; P.z = z; P.y = y ?? this.g.world.floor(x, z, this.g.world.surface(x, z).y + 1).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; P.grounded = true; }
  /** The view key inside a game changes only the game's own view, not the setting for walking. */
  viewKey() {
    const { g } = this;
    if (!g.input.hit('KeyV')) return false;
    const c = g.store.data.camera, k = g.garage.walking ? 'foot' : 'ride';
    c[k] = c[k] === 'first' ? 'third' : 'first';
    return true;
  }
}

/** Hold something in front with both hands and swing it. `f` is the angle of the swing: 0 at the ball, positive back.
 *  `rise` is how much higher the ball lies than the feet stand, `reach` how far the arms go out forward and to the right
 *  because something tall keeps the feet from their place. */
export function swingPose(f: number, o: { rise?: number; reach?: readonly [number, number]; full?: boolean } = {}): { pose: Pose; hands: V3; shaft: V3 } {
  const r = o.full ? 0.60 : 0.50, dx = o.full ? 0.50 : 0.42, dy = -Math.sqrt(1 - dx * dx), c = cos(f), s = sin(f), lean = o.full ? 0.30 : 0.42, k = clamp(abs(f) / 2.4);
  const rise = o.rise ?? 0, [rx, rz] = o.reach ?? [0, 0], hands: V3 = [0.10 + r * dx * c + rx, 1.30 + rise + r * dy * c, r * s + rz], w = o.full ? f * 1.72 : f * 1.06, sx = o.full ? 0.62 : 0.40, sy = -Math.sqrt(1 - sx * sx), shaft: V3 = [sx * cos(w), sy * cos(w), sin(w)];
  const twist = clamp(-f * (o.full ? 0.42 : 0.16), -1.05, 1.15), shift = o.full ? -s * 0.06 : 0, up = o.full ? k * 0.05 : 0;
  return { hands, shaft, pose: {
    hip: [-0.06 + rx * 0.4, HIP - 0.05 + up, shift + rz * 0.4], lean: lean * (1 - 0.45 * k) - rise * 0.7 + rx * 0.3, twist, look: 0.5 * (1 - k * (f < 0 ? 1 : 0.4)),
    hands: [[hands[0] + shaft[0] * 0.045, hands[1] + shaft[1] * 0.045, hands[2] + shaft[2] * 0.045], [hands[0] - shaft[0] * 0.045, hands[1] - shaft[1] * 0.045, hands[2] - shaft[2] * 0.045]], bar: [shaft, shaft],
    feet: [[0.02, ANKLE + (f < -1.2 ? 0.05 : 0), o.full ? 0.21 : 0.15], [0.02, ANKLE, o.full ? -0.21 : -0.15]], toe: [f < -1.2 && o.full ? -0.7 : 0, 0],
    bend: [[-0.5, -0.6, 0.55], [-0.5, -0.6, -0.55]],
  } };
}

/** A club: grip at the origin, shaft along -y, face toward +x. */
export function clubShape(kind: 'putter' | 'iron' | 'wood', length: number, brass = false) {
  const S = new Shape(), STEEL = brass ? 0xc9a04a : 0xb9bec2, GRIP = brass ? 0x5a2f1c : 0x2a2c2f;
  S.tube([[0, 0.12, 0], [0, -0.16, 0]], [0.014, 0.012], 7, GRIP);
  S.tube([[0, -0.16, 0], [0, -length + 0.02, 0]], [0.0075, 0.0055], 6, STEEL, 10);
  if (kind === 'putter') { S.box(0, -length + 0.012, 0.035, 0.028, 0.026, 0.12, brass ? 0xd9ad4c : 0x8a9094, 10); S.box(0.0145, -length + 0.012, 0.035, 0.002, 0.018, 0.05, 0xe4002b); } else if (kind === 'iron') { S.quad([0.012, -length - 0.012, -0.012], [0.012, -length - 0.012, 0.085], [-0.012, -length + 0.05, 0.085], [-0.004, -length + 0.03, -0.012], STEEL, 10, true); } else { S.ball(-0.02, -length + 0.02, 0.045, 0.05, 0.032, 0.06, 10, 0x1d2733, 10); S.box(0.028, -length + 0.018, 0.045, 0.006, 0.045, 0.085, STEEL, 10); }
  return S;
}

const Y = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3(), B = new THREE.Matrix4();
/** Lay a club from the hands along the shaft, its face toward `dir` (a flat direction in the world). */
export function layClub(m: THREE.Object3D, hands: V3, shaft: V3, dir: [number, number]) {
  Y.set(-shaft[0], -shaft[1], -shaft[2]).normalize();
  X.set(dir[0], 0, dir[1]); X.addScaledVector(Y, -X.dot(Y));
  if (X.lengthSq() < 0.02) X.set(0, 1, 0).addScaledVector(Y, -Y.y);
  X.normalize(); Z.crossVectors(X, Y);
  m.position.set(...hands); m.quaternion.setFromRotationMatrix(B.makeBasis(X, Y, Z));
}

/** Signs and artwork of a place on one canvas, so they cost one draw call together. Each piece is drawn in metres
 *  times `px` and stood up facing the direction given by a turn, as in Shape.at. */
export class Boards {
  private pos: number[] = []; private nrm: number[] = []; private uv: number[] = []; private idx: number[] = [];
  private jobs: ((c: CanvasRenderingContext2D) => void)[] = [];
  private x = 0; private y = 0; private row = 0;
  constructor(readonly size = 1024, private px = 200) {}
  /** Reserve w by h metres of canvas and draw on it. Returns a stamp for `put`. */
  draw(w: number, h: number, f: (c: CanvasRenderingContext2D, w: number, h: number) => void, px = this.px) {
    const W = Math.ceil(w * px), H = Math.ceil(h * px);
    if (this.x + W + 4 > this.size) { this.x = 0; this.y += this.row; this.row = 0; }
    if (this.y + H + 4 > this.size) throw new Error('signs do not fit');
    const x = this.x + 2, y = this.y + 2;
    this.x += W + 4; this.row = max(this.row, H + 4);
    this.jobs.push((c) => { c.save(); c.beginPath(); c.rect(x - 1, y - 1, W + 2, H + 2); c.clip(); c.translate(x, y); f(c, W, H); c.restore(); });
    const s = this.size;
    return { w, h, u: [(x + 0.5) / s, 1 - (y + H - 0.5) / s, (x + W - 0.5) / s, 1 - (y + 0.5) / s] as [number, number, number, number] };
  }
  /** Number of the next corner, for whoever wants to move one later. */
  get next() { return this.pos.length / 3; }
  /** Corners counter-clockwise from the front, starting at the bottom left. `face` for one that has no size yet. */
  quad(s: { u: [number, number, number, number] }, a: V3, b: V3, c: V3, d: V3, face?: V3) {
    const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], wx = d[0] - b[0], wy = d[1] - b[1], wz = d[2] - b[2], n = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx], l = hypot(n[0], n[1], n[2]) || 1, k = this.pos.length / 3, [u0, v0, u1, v1] = s.u;
    this.pos.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) this.nrm.push(...(face ?? [n[0] / l, n[1] / l, n[2] / l]));
    this.uv.push(u0, v0, u1, v0, u1, v1, u0, v1); this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  /** Stand it up with its centre at a point, facing the turn `a`. */
  put(s: { w: number; h: number; u: [number, number, number, number] }, x: number, y: number, z: number, a: number, scale = 1) {
    const c = cos(a), n = sin(a), w = (s.w / 2) * scale, h = (s.h / 2) * scale, p = (k: number, v: number): V3 => [x - n * k, y + v, z - c * k];
    this.quad(s, p(-w, -h), p(w, -h), p(w, h), p(-w, h));
  }
  /** Lay it flat, its top edge toward the turn `a`. */
  flat(s: { w: number; h: number; u: [number, number, number, number] }, x: number, y: number, z: number, a: number) {
    const c = cos(a), n = sin(a), p = (k: number, v: number): V3 => [x + c * v + n * k, y, z - n * v + c * k];
    this.quad(s, p(-s.w / 2, -s.h / 2), p(s.w / 2, -s.h / 2), p(s.w / 2, s.h / 2), p(-s.w / 2, s.h / 2));
  }
  /** Four corners with their own places on the artwork, each from 0 to 1: across, and from the bottom up. */
  skew(s: { u: [number, number, number, number] }, p: V3[], at: number[][]) {
    const [u0, v0, u1, v1] = s.u, k = this.uv.length;
    this.quad(s, p[0], p[1], p[2], p[3]);
    at.forEach(([a, b], i) => { this.uv[k + i * 2] = mix(u0, u1, a); this.uv[k + i * 2 + 1] = mix(v0, v1, b); });
  }
  mesh(lit = 0) {
    const t = paint(this.size, this.size, (c) => { for (const f of this.jobs) f(c); }), g = new THREE.BufferGeometry();
    t.generateMipmaps = true; t.anisotropy = 8;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.idx);
    const mat = decalMaterial(t, lit);
    mat.userData.own = true;
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    return m;
  }
}

/** Lettering that fits its box, for `Boards.draw`. */
export function letters(c: CanvasRenderingContext2D, t: string, x: number, y: number, w: number, h: number, fill: string, weight = 750) {
  c.fillStyle = fill; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `${weight} ${h}px ${DISPLAY}`;
  const s = min(1, w / c.measureText(t).width);
  c.font = `${weight} ${h * s}px ${DISPLAY}`;
  c.fillText(t, x, y + h * 0.04);
}

export { audio };
