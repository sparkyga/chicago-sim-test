import * as THREE from 'three';
import type { Look } from '../core/save';
import { geometry } from '../render/models';
import { decalMaterial } from '../render/materials';
import { Shape } from '../world/build/shape';
import { DISPLAY, drawFlag, paint, PROP, star } from './art';
import { BOTTOMS, GLASSES, HAIR_COLOR, HATS, pick, SKIN, TOPS, type Item } from './looks';
import { fishArt, trim } from '../landmarks/fishing/clothes';

type V = [number, number, number];
/** Where the joints should be, in the avatar's frame: +x forward, +y up, +z right.
 *  Pairs are [right, left]. */
export interface Pose { hip: V; lean: number; twist?: number; hands: [V, V]; feet: [V, V]; toe?: [number, number]; look?: number; /** The head turned to the left, in radians. Only `snap` keeps it. */ face?: number; /** Which way the elbows point. */ bend?: [V, V] }

export const HIP = 0.9, THIGH = 0.43, SHIN = 0.42, ANKLE = 0.075, TORSO = 0.5, UPPER = 0.27, FORE = 0.25, SHOULDER = 0.19;
const DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0), GLOSS = 10, LIT = 12;
/** Drawn into the shadow map but not on screen, for first person. */
const GHOST = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

const ELBOW: V = [-1, -0.55, 0.4], ELBOW_L: V = [-1, -0.55, -0.4];

export type Gait = 'stand' | 'air' | 'swim' | 'fly' | 'ride';

export class Avatar {
  readonly root = new THREE.Group();
  private parts: Record<string, THREE.Group> = {};
  private phase = 0;
  private clock = 0;
  private now: Pose = stand();
  private hidden: 'none' | 'limbs' | 'all' = 'none';

  constructor(look: Look) { this.dress(look); }

  /** Rebuild the figure for a new look. */
  dress(look: Look) {
    this.back?.removeFromParent();
    this.held?.removeFromParent();
    for (const p of Object.values(this.parts)) { this.root.remove(p); p.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
    this.parts = {};
    const skin = pick(SKIN, look.skin).color, top = pick(TOPS, look.top), low = pick(BOTTOMS, look.bottom), hair = pick(HAIR_COLOR, look.hairColor).color, long = top.sleeves === 'long', bare = look.bottom === 'shorts' || look.bottom === 'skirt';
    const add = (name: string, f: (S: Shape) => void) => { const S = new Shape(), g = new THREE.Group(); f(S); trim(name, S, look); const m = new THREE.Mesh(geometry(S.done()), PROP); m.castShadow = m.receiveShadow = true; g.add(m); this.root.add(g); this.parts[name] = g; return g; };
    for (const k of ['R', 'L']) {
      const s = k === 'R' ? 1 : -1;
      add('thigh' + k, (S) => { if (bare) { S.tube([[0, 0.02, 0], [0, -THIGH, 0]], [0.075, 0.052], 9, skin); S.tube([[0, 0, 0], [0, -0.27, 0]], [0.082, 0.084], 10, low.color); } else S.tube([[0, 0, 0], [0, -0.2, 0], [0, -THIGH, 0]], [0.082, 0.077, 0.062], 10, low.color); S.ball(0, 0, 0, 0.079, 0.079, 0.079, 10, low.color); const r = bare ? 0.0532 : 0.0632; S.ball(0, -THIGH, 0, r, r, r, 10, bare ? skin : low.color); }); // a knee as wide as both parts
      add('shin' + k, (S) => S.tube([[0, 0, 0], [0, -0.14, 0], [0, -SHIN, 0]], bare ? [0.052, 0.056, 0.036] : [0.062, 0.061, 0.06], 10, bare ? skin : low.color));
      add('foot' + k, (S) => { S.ball(0.055, -0.005, 0, 0.145, 0.062, 0.056, 10, 0xf1efe9, 0, -0.6, 1); S.tube([[0.055, -0.075, 0], [0.055, -0.041, 0]], [[0.056, 0.142], [0.057, 0.144]], 16, 0xd8d4ca); if (bare) S.tube([[0, 0.0, 0], [0, 0.055, 0]], [0.05, 0.047], 8, 0xe4e1da); S.box(bare ? 0.075 : 0.1, bare ? 0.045 : 0.043, 0, bare ? 0.09 : 0.055, 0.012, 0.05, 0xc4c0b6); }); // under long trousers there is no sock to see
      add('upper' + k, (S) => { S.tube([[0, 0, 0], [0, -UPPER, 0]], [0.044, 0.037], 8, long ? top.color : skin); S.tube([[0, 0, 0], [0, -0.05, 0], [0, long ? -UPPER : -0.15, 0]], [0.06, 0.061, long ? 0.05 : 0.06], 9, top.color); S.ball(0, 0, 0, 0.06, 0.06, 0.06, 10, top.color); const r = long ? 0.0508 : 0.0388; S.ball(0, -UPPER, 0, r, r, r, 9, long ? top.color : skin); });
      add('fore' + k, (S) => { S.tube([[0, 0, 0], [0, -FORE, 0]], long ? [0.05, 0.043] : [0.038, 0.029], 8, long ? top.color : skin); if (top.id === 'sweater') for (const [y, c] of KNIT) S.tube([[0, y - 0.205, 0], [0, y - 0.218, 0]], [0.0465, 0.046], 8, c, 0, false); });
      add('hand' + k, (S) => { S.ball(0, -0.035, 0, 0.034, 0.055, 0.026, 8, skin); S.ball(0.03, -0.02, -0.012 * s, 0.014, 0.03, 0.014, 6, skin); });
    }
    const body = add('torso', (S) => {
      const c = top.color, puff = top.id === 'parka' ? 1.16 : top.id === 'hoodie' || top.id === 'sweater' ? 1.07 : 1;
      S.tube([[0, -0.085, 0], [0, -0.05, 0], [0, 0.03, 0]], [[0.09, 0.07], [0.142, 0.1], [0.146, 0.106]], 14, low.color);
      S.tube([[0, -0.055, 0], [0, 0.03, 0], [0, 0.13, 0], [0, 0.32, 0], [0, 0.42, 0], [0, 0.485, 0], [0, 0.51, 0]], ([[0.176, 0.136], [0.162, 0.121], [0.146, 0.108], [0.178, 0.12], [0.172, 0.105], [0.11, 0.075], [0.066, 0.058]] as [number, number][]).map(([a, b]) => [a * puff, b * puff]), 16, c);
      S.tube([[0, 0.424, -0.185], [0, 0.436, -0.09], [0, 0.44, 0], [0, 0.436, 0.09], [0, 0.424, 0.185]], [0.06, 0.068, 0.07, 0.068, 0.06].map((r) => r * puff), 12, c); // shoulders
      S.tube([[0, 0.47, 0], [0.008, 0.58, 0]], [0.05, 0.046], 9, skin);
      if (look.bottom === 'skirt') S.tube([[0, 0.02, 0], [0, -0.16, 0], [0, -0.34, 0]], [[0.142, 0.106], [0.19, 0.16], [0.235, 0.2]], 16, low.color, 0, false);
      if (top.id === 'sweater') knit(S);
      if (top.id === 'hoodie') { S.tube([[-0.06, 0.47, 0.09], [-0.1, 0.47, 0], [-0.06, 0.47, -0.09]], [0.05, 0.06, 0.05], 8, 0x8a9094); S.box(0.122, 0.08, 0, 0.02, 0.12, 0.2, 0x8d9397); }
      if (top.id === 'parka') { S.tube([[0.07, 0.49, 0.09], [-0.09, 0.51, 0.09], [-0.12, 0.51, 0], [-0.09, 0.51, -0.09], [0.07, 0.49, -0.09]], [0.035, 0.045, 0.05, 0.045, 0.035], 7, 0xe9dcc2); S.box(0.146, 0.2, 0, 0.01, 0.42, 0.025, 0x3a3f42); }
    });
    if (top.art && look.bottom !== 'waders') { // the bib covers the picture
      const m = new THREE.Mesh(chest(), decalMaterial(shirtArt(top)));
      m.receiveShadow = true;
      body.add(m);
    }
    add('head', (S) => {
      S.ball(0, 0.1, 0, 0.118, 0.142, 0.108, 16, skin); S.ball(0.035, 0.035, 0, 0.082, 0.07, 0.078, 12, skin); // skull, jaw
      S.ball(0.122, 0.082, 0, 0.022, 0.024, 0.016, 7, skin); // nose
      for (const s of [1, -1]) {
        S.ball(-0.005, 0.088, s * 0.107, 0.022, 0.034, 0.012, 7, skin); // ear
        S.ball(0.1, 0.112, s * 0.043, 0.012, 0.018, 0.012, 7, 0x241c1a); S.ball(0.1115, 0.118, s * 0.047, 0.003, 0.005, 0.004, 4, 0xffffff, LIT);
        if (look.hair !== 'bald' || look.hat === 'none') S.box(0.106, 0.146, s * 0.043, 0.012, 0.009, 0.042, hair);
      }
      S.tube([[0.107, 0.041, -0.03], [0.1145, 0.033, -0.014], [0.1145, 0.033, 0.014], [0.107, 0.041, 0.03]], [0.0035, 0.005, 0.005, 0.0035], 5, 0x7d3f36); // a small smile
      const hat = look.hat !== 'none' && look.hat !== 'hotdog' && look.hat !== 'sweatband';
      if (look.hair === 'buzz') S.ball(-0.008, 0.106, 0, 0.12, 0.146, 0.113, 14, hair, 0, 0.18, 1);
      if (look.hair === 'short') { if (!hat) { S.ball(-0.014, 0.112, 0, 0.128, 0.156, 0.12, 14, hair, 0, 0.35, 1); S.ball(0.05, 0.215, 0.02, 0.075, 0.04, 0.085, 10, hair); } S.ball(-0.05, 0.11, 0, 0.09, 0.125, 0.118, 14, hair, 0, -0.72, 0.98); } // flush with the upper half
      if (look.hair === 'long') { if (!hat) S.ball(-0.012, 0.112, 0, 0.13, 0.158, 0.123, 14, hair, 0, 0.15, 1); S.tube([[-0.045, 0.13, 0], [-0.075, 0.0, 0], [-0.085, -0.13, 0]], [[0.12, 0.085], [0.125, 0.06], [0.1, 0.03]], 12, hair); }
      if (look.hair === 'bun') { if (!hat) S.ball(-0.012, 0.112, 0, 0.127, 0.154, 0.119, 14, hair, 0, 0.15, 1); S.ball(-0.05, 0.11, 0, 0.09, 0.122, 0.117, 14, hair, 0, -0.62, 0.98); S.ball(-0.13, hat ? 0.09 : 0.2, 0, 0.055, 0.055, 0.055, 10, hair); }
      if (look.hair === 'curly') { let q = 5; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const a = r() * 6.28, e = hat ? -0.25 + r() * 0.35 : -0.1 + r() * 1.5, x = Math.cos(a) * Math.cos(e), z = Math.sin(a) * Math.cos(e); if (x > 0.35 && e < 0.75) continue; S.ball(-0.012 + x * 0.118, 0.12 + Math.sin(e) * 0.13, z * 0.112, 0.048, 0.048, 0.048, 6, hair); } }
      const H = pick(HATS, look.hat);
      if (H.id === 'cap') { S.ball(-0.005, 0.135, 0, 0.135, 0.14, 0.125, 16, H.color, 0, 0.08, 1); S.box(0.165, 0.15, 0, 0.13, 0.012, 0.17, 0xd3243b); S.ball(-0.005, 0.275, 0, 0.014, 0.008, 0.014, 6, 0xd3243b); }
      if (H.id === 'beanie') { S.ball(-0.008, 0.135, 0, 0.134, 0.165, 0.126, 16, H.color, 0, 0.1, 1); S.tube([[-0.008, 0.13, 0], [-0.008, 0.175, 0]], [[0.133, 0.142], [0.13, 0.139]], 16, 0xf3f1ea); S.ball(-0.008, 0.315, 0, 0.04, 0.04, 0.04, 8, 0xf3f1ea); }
      if (H.id === 'fedora') { S.tube([[-0.005, 0.158, 0], [-0.005, 0.17, 0]], [[0.185, 0.215], [0.19, 0.22]], 18, H.color); S.tube([[-0.005, 0.165, 0], [-0.005, 0.2, 0]], [[0.127, 0.138], [0.126, 0.137]], 16, 0x1d1b1a); S.tube([[-0.005, 0.2, 0], [-0.01, 0.285, 0], [-0.015, 0.3, 0]], [[0.125, 0.136], [0.1, 0.12], [0.06, 0.08]], 16, H.color); }
      if (H.id === 'sweatband') band(S, look.hair, H.color);
      if (H.id === 'hotdog') { for (const s of [0.048, -0.048]) S.tube([[s, 0.29, -0.19], [s, 0.278, -0.15], [s, 0.27, 0], [s, 0.278, 0.15], [s, 0.29, 0.19]], [0.012, 0.047, 0.054, 0.047, 0.012], 12, 0xdba45f); S.tube([[0, 0.345, -0.235], [0, 0.322, -0.18], [0, 0.312, 0], [0, 0.322, 0.18], [0, 0.345, 0.235]], [0.01, 0.036, 0.039, 0.036, 0.01], 12, 0xb1432a, GLOSS); S.tube(Array.from({ length: 21 }, (_, i) => [Math.sin(i * 1.25) * 0.017, 0.353 + Math.abs(i - 10) ** 2 * 0.0001, -0.16 + i * 0.016]), Array(21).fill(0.0075), 6, 0xf6c711); }
      if (H.id === 'golfcap') { S.ball(0.012, 0.158, 0, 0.158, 0.088, 0.139, 18, H.color, 26, -0.05, 1); S.tube([[-0.006, 0.142, 0], [-0.006, 0.166, 0]], [[0.127, 0.138], [0.137, 0.149]], 18, 0x655c43, 26, false); S.ball(0.128, 0.163, 0, 0.058, 0.017, 0.092, 12, H.color, 26); S.ball(0.004, 0.246, 0, 0.013, 0.007, 0.013, 6, 0x4d4632); for (const z of [-0.07, 0, 0.07]) S.tube([[-0.112 + Math.abs(z) * 0.3, 0.194, z], [-0.04, 0.236 - Math.abs(z) * 0.2, z], [0.06, 0.236 - Math.abs(z) * 0.24, z], [0.124 - Math.abs(z) * 0.2, 0.2, z]], [0.0035, 0.0035, 0.0035, 0.003], 4, 0x9a9070, 0, false); }
      const G = pick(GLASSES, look.glasses);
      if (G.id !== 'none') for (const s of [1, -1]) {
        if (G.id === 'shades') S.box(0.12, 0.112, s * 0.045, 0.012, 0.045, 0.066, 0x111214, GLOSS);
        else S.tube(Array.from({ length: 13 }, (_, i) => [0.121, 0.112 + Math.sin(i * 0.5236) * 0.03, s * 0.045 + Math.cos(i * 0.5236) * 0.03]), Array(13).fill(0.0045), 5, G.color, 0, false);
        S.beam([0.12, 0.12, s * 0.078], [0.0, 0.12, s * 0.112], 0.006, G.color);
      }
      if (G.id !== 'none') S.box(0.122, 0.118, 0, 0.008, 0.007, 0.03, G.color);
    });
    if (this.held) this.parts.handR.add(this.held);
    if (this.back) this.wear(this.back); else this.reghost();
    this.set(this.now);
  }

  private held: THREE.Object3D | null = null;
  /** Put something in the right hand, or take it away. The hand hangs along -y, +x is forward. */
  hold(o: THREE.Object3D | null) { this.held?.removeFromParent(); this.held = o; if (o) this.parts.handR.add(o); this.reghost(); }

  private back: THREE.Object3D | null = null;
  /** Hang something on the back, such as the jetpack. */
  wear(o: THREE.Object3D | null) {
    this.back?.removeFromParent();
    this.back = o;
    if (o) { o.position.set(-0.02, 0.3, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); this.parts.torso.add(o); }
    this.reghost();
  }

  /** Hide the figure from the camera while it still casts a shadow. `limbs` keeps
   *  arms and legs, for first person on a vehicle. */
  ghost(mode: 'none' | 'limbs' | 'all') {
    if (mode === this.hidden) return;
    this.hidden = mode;
    for (const [n, g] of Object.entries(this.parts)) {
      const off = mode === 'all' || (mode === 'limbs' && (n === 'head' || n === 'torso' || n.startsWith('upper')));
      g.traverse((o) => { if (o instanceof THREE.Mesh) { o.userData.mat ??= o.material; o.material = off ? GHOST : o.userData.mat; } });
    }
  }
  /** Apply the current mode again after parts were added. */
  private reghost() { const m = this.hidden; this.hidden = 'none'; this.ghost(m); }

  /** Where the hands stay while the player walks around carrying something, or null. */
  carrying: Pose['hands'] | null = null;
  /** Move toward the pose for what the player is doing. */
  update(dt: number, gait: Gait, speed: number, extra: { pose?: Pose; vy?: number; turn?: number; look?: number; slope?: number } = {}) {
    this.clock += dt;
    const t = this.clock;
    let p: Pose, rate = 16;
    if (gait === 'ride') { p = extra.pose!; rate = 22; } else if (gait === 'air') {
      const up = Math.max(-1, Math.min(1, (extra.vy ?? 0) / 6));
      p = { hip: [0, HIP + 0.02, 0], lean: 0.14, hands: [[0.12, 1.15 - up * 0.1, 0.5], [0.12, 1.15 - up * 0.1, -0.5]], feet: [[0.16, 0.26 + 0.1 * up, 0.1], [-0.12, 0.12, -0.1]], toe: [-0.2, -0.5] };
      rate = 11;
    } else if (gait === 'swim') {
      // The water line is at chest height, so the stroke is upright breaststroke.
      this.phase += dt * (1.6 + speed * 0.9);
      const a = Math.sin(this.phase * 2), b = Math.cos(this.phase * 2), l = 0.35 + 0.25 * Math.min(1, speed / 2);
      p = { hip: [-0.12, HIP, 0], lean: l, hands: [[0.42 + 0.16 * b, 1.24, 0.34 + 0.22 * a], [0.42 + 0.16 * b, 1.24, -0.34 - 0.22 * a]], feet: [[-0.3 - l * 0.3, 0.2 + 0.12 * a, 0.12], [-0.3 - l * 0.3, 0.2 - 0.12 * a, -0.12]], toe: [-0.9, -0.9] };
    } else if (gait === 'fly') {
      const s = Math.min(1, speed / 22), w = Math.sin(t * 2.3) * 0.02;
      p = { hip: [-0.1 * s, HIP + 0.02, 0], lean: 0.1 + 0.75 * s, look: -0.5 * s, hands: [[0.17 + 0.1 * s, 1.06 - 0.16 * s, 0.3], [0.17 + 0.1 * s, 1.06 - 0.16 * s, -0.3]], feet: [[-0.12 - 0.5 * s, 0.16 + 0.16 * s + w, 0.1], [-0.2 - 0.55 * s, 0.12 + 0.22 * s - w, -0.1]], toe: [-0.6, -0.7] };
      rate = 7;
    } else if (speed < 0.3) {
      const b = Math.sin(t * 1.7) * 0.006;
      p = stand(); p.hip[1] += b * 0.5; p.hands[0][1] += b; p.hands[1][1] += b;
      rate = 10;
    } else {
      // Walk and run cycle: feet slide back while planted, then swing forward.
      const run = Math.max(0, Math.min(1, (speed - 4.4) / 3)), stride = 0.62 + speed * 0.19, plant = 0.62 - 0.27 * run;
      this.phase = (this.phase + (speed * dt) / (stride * 2)) % 1;
      const foot = (f: number): [number, number, number] => {
        const u = ((f % 1) + 1) % 1, h = stride * plant;
        if (u < plant) return [h * (0.5 - u / plant), ANKLE + Math.max(0, u / plant - 0.75) * 0.24, -Math.max(0, u / plant - 0.7) * 1.6];
        const v = (u - plant) / (1 - plant), e = v * v * (3 - 2 * v);
        return [h * (e - 0.5), ANKLE + Math.sin(v * Math.PI) * (0.11 + 0.26 * run) + 0.06 * (1 - v), -0.5 * (1 - v) + 0.25 * v];
      };
      const a = foot(this.phase), b = foot(this.phase + 0.5), sw = Math.sin(this.phase * 6.2832 + 0.9), amp = 0.2 + 0.14 * run, bob = Math.abs(Math.cos(this.phase * 6.2832)) * (0.02 + 0.05 * run);
      const arm = (s: number): V => run > 0.3 ? [0.1 + s * amp, 1.13 + s * 0.13, 0.25] : [0.03 + s * amp * 1.05, 0.9 + Math.abs(s) * 0.05, 0.25];
      const [r, l] = [arm(-sw), arm(sw)];
      p = { hip: [0, HIP - 0.02 - 0.05 * run + bob, 0], lean: 0.04 + 0.2 * run, twist: sw * (0.09 + 0.09 * run), hands: [r, [l[0], l[1], -l[2]]], feet: [[a[0], a[1], 0.085], [b[0], b[1], -0.085]], toe: [a[2], b[2]] };
      rate = 26;
    }
    if (this.carrying && gait !== 'ride') p = { ...p, hands: this.carrying };
    const k = 1 - Math.exp(-rate * dt), n = this.now, mix = (a: V, b: V): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], one = (a = 0, b = 0) => a + (b - a) * k;
    this.now = {
      hip: mix(n.hip, p.hip), lean: one(n.lean, p.lean), twist: one(n.twist, p.twist), look: one(n.look, p.look ?? extra.look ?? 0),
      hands: [mix(n.hands[0], p.hands[0]), mix(n.hands[1], p.hands[1])], feet: [mix(n.feet[0], p.feet[0]), mix(n.feet[1], p.feet[1])], toe: [one(n.toe?.[0], p.toe?.[0]), one(n.toe?.[1], p.toe?.[1])],
      bend: [mix(n.bend?.[0] ?? ELBOW, p.bend?.[0] ?? ELBOW), mix(n.bend?.[1] ?? ELBOW_L, p.bend?.[1] ?? ELBOW_L)],
    };
    this.set(this.now);
  }

  /** Change the pose for this frame, on top of whatever the body is doing: hands, elbows, twist. */
  adjust(f: (p: Pose) => void) { f(this.now); this.set(this.now); }
  /** The hand itself, for holding things. Its place is in the avatar's frame. */
  hand(i: 0 | 1): THREE.Object3D { return this.parts[i ? 'handL' : 'handR']; }

  /** Jump straight to a pose, for portraits and vehicle changes. */
  snap(p: Pose) { this.now = structuredClone(p); this.set(this.now); }
  /** One part of the figure by its name, such as 'head', for whoever wants to hide it for a while. */
  part(name: string): THREE.Object3D { return this.parts[name]; }
  /** Nothing hidden. */
  whole() { for (const p of Object.values(this.parts)) p.visible = true; this.hidden = 'all'; this.ghost('none'); }

  private set(p: Pose) {
    const P = this.parts, hip = new THREE.Vector3(...p.hip), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, p.twist ?? 0, -p.lean, 'ZYX'));
    P.torso.position.copy(hip); P.torso.quaternion.copy(q);
    const at = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyQuaternion(q).add(hip);
    P.head.position.copy(at(0.008, TORSO + 0.05, 0));
    P.head.quaternion.setFromEuler(new THREE.Euler(0, 0, -p.lean * 0.35 - (p.look ?? 0) * 0.6));
    if (p.face) P.head.rotateOnWorldAxis(UP, p.face);
    const limb = (root: THREE.Vector3, target: V, a: number, b: number, bend: THREE.Vector3, u: THREE.Object3D, l: THREE.Object3D, end: THREE.Object3D) => {
      const T = new THREE.Vector3(...target), d = T.clone().sub(root);
      let L = d.length();
      d.divideScalar(L || 1);
      if (L > a + b - 0.002) { L = a + b - 0.002; T.copy(root).addScaledVector(d, L); }
      L = Math.max(L, Math.abs(a - b) + 0.02);
      const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)), side = bend.clone().addScaledVector(d, -bend.dot(d)).normalize();
      const mid = root.clone().addScaledVector(d, x).addScaledVector(side, h);
      u.position.copy(root); u.quaternion.setFromUnitVectors(DOWN, mid.clone().sub(root).normalize());
      l.position.copy(mid); l.quaternion.setFromUnitVectors(DOWN, T.clone().sub(mid).normalize());
      end.position.copy(T);
    };
    ['R', 'L'].forEach((k, i) => {
      const s = i ? -1 : 1, twist = new THREE.Vector3(0, -0.01, s * 0.074).applyAxisAngle(new THREE.Vector3(0, 1, 0), (p.twist ?? 0) * 0.5).add(hip); // the hips follow a little, so the legs stay under the shirt
      limb(twist, p.feet[i], THIGH, SHIN, new THREE.Vector3(1, 0.15, s * 0.12), P['thigh' + k], P['shin' + k], P['foot' + k]);
      P['foot' + k].rotation.set(0, s * -0.09, p.toe?.[i] ?? 0);
      limb(at(0, TORSO - 0.075, s * SHOULDER), p.hands[i], UPPER, FORE, new THREE.Vector3(...(p.bend?.[i] ?? (i ? ELBOW_L : ELBOW))), P['upper' + k], P['fore' + k], P['hand' + k]);
      P['hand' + k].quaternion.copy(P['fore' + k].quaternion);
    });
  }
}

export function stand(): Pose { return { hip: [0, HIP, 0], lean: 0, hands: [[0.05, 0.86, 0.26], [0.05, 0.86, -0.26]], feet: [[0.02, ANKLE, 0.1], [-0.02, ANKLE, -0.1]], toe: [0, 0], twist: 0, look: 0 }; }

/** A terry band around the forehead, snug on whatever hair there is. */
function band(S: Shape, hair: string, c: number) {
  const [x, y, a, b, d] = ({ bald: [0, 0.1, 0.118, 0.142, 0.108], buzz: [-0.008, 0.106, 0.12, 0.146, 0.113], curly: [-0.012, 0.112, 0.161, 0.185, 0.156] } as Record<string, number[]>)[hair] ?? [-0.013, 0.112, 0.13, 0.158, 0.123];
  const ring = (rows: [number, number][], h: number) => S.tube(rows.map(([q]) => [x, q, 0]), rows.map(([q, o]): [number, number] => { const f = Math.sqrt(1 - ((q - y) / b) ** 2); return [d * f + o, a * f + o]; }), 20, h, 26, false);
  ring([[0.15, 0.001], [0.157, 0.006], [0.183, 0.007], [0.19, 0.002]], c);
  ring([[0.163, 0.0075], [0.168, 0.0077]], 0x24406e); ring([[0.173, 0.0078], [0.178, 0.008]], 0xc9382f);
}

const KNIT: [number, number][] = [[0, 0x24406e], [-0.022, 0xa5303a]];
/** Tennis sweater: cables down the front, a deep neck with two stripes, and the same stripes around the hem. */
function knit(S: Shape) {
  const R: [number, number, number][] = [[-0.055, 0.176, 0.136], [0.03, 0.162, 0.121], [0.13, 0.146, 0.108], [0.32, 0.178, 0.12], [0.42, 0.172, 0.105], [0.485, 0.11, 0.075], [0.51, 0.066, 0.058]];
  /** A point on the front of the chest, `off` out from it. */
  const on = (y: number, z: number, off = 0.004) => { let i = 0; while (i < R.length - 2 && y > R[i + 1][0]) i++; const k = (y - R[i][0]) / (R[i + 1][0] - R[i][0]), a = (R[i][1] + (R[i + 1][1] - R[i][1]) * k) * 1.07, b = (R[i][2] + (R[i + 1][2] - R[i][2]) * k) * 1.07; return [b * Math.sqrt(Math.max(0.02, 1 - (z / a) ** 2)) + off, y, z]; };
  for (const z of [-0.105, -0.052, 0.052, 0.105]) S.tube(Array.from({ length: 13 }, (_, i) => on(-0.01 + i * 0.026, z + 0.006 * Math.sin(i * 2.1), 0.001)), Array(13).fill(0.0085), 5, 0xe3dabf, 0, false);
  const N = 6, side = (i: number, s: number, low: number, off: number) => on(0.325 + low + (0.165 * i) / N, s * (0.078 * i) / N, off);
  for (let i = 0; i < N; i++) S.quad(side(i, 1, 0, 0.006), side(i, -1, 0, 0.006), side(i + 1, -1, 0, 0.006), side(i + 1, 1, 0, 0.006), 0xcfdfe8);
  for (const [y, c] of KNIT) for (const s of [1, -1]) S.tube(Array.from({ length: N + 1 }, (_, i) => side(i, s, y - 0.006, 0.006)), Array(N + 1).fill(0.0095), 5, c, 0, false);
  for (const [y, c] of KNIT) S.tube([[0, y - 0.012, 0], [0, y - 0.027, 0]], [[0.19, 0.147], [0.1925, 0.15]], 18, c, 0, false);
}

/** Curved patch that sits on the front of the shirt. */
function chest() {
  const pos: number[] = [], uv: number[] = [], nrm: number[] = [], idx: number[] = [], N = 10, rows: [number, number, number][] = [[0.1, 0.156, 0.1165], [0.13, 0.151, 0.1125], [0.21, 0.165, 0.1175], [0.32, 0.183, 0.1245], [0.4, 0.1785, 0.1125]];
  rows.forEach(([y, a, b], j) => {
    for (let i = 0; i <= N; i++) { const t = ((i / N) * 2 - 1) * 0.86, z = -Math.sin(t) * a, x = Math.cos(t) * b; pos.push(x, y, z); nrm.push(Math.cos(t), 0, -Math.sin(t)); uv.push(i / N, (y - rows[0][0]) / 0.3); if (i && j) { const o = j * (N + 1) + i, c = o - N - 1; idx.push(c - 1, c, o, c - 1, o, o - 1); } }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

const ART = new Map<string, THREE.Texture>();
export function shirtArt(t: Item) {
  let a = ART.get(t.id);
  if (!a) ART.set(t.id, (a = paint(256, 256, (c, w, h) => {
    // Only the print is drawn, on the cloth of the shirt itself. What is less than half there is left out, but gives the edges their colour.
    c.globalAlpha = 0.3; c.fillStyle = `#${t.color.toString(16).padStart(6, '0')}`; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
    drawArt(c, t.art!, w, h);
  })));
  return a;
}

export function drawArt(c: CanvasRenderingContext2D, art: NonNullable<Item['art']>, w: number, h: number) {
  const text = (s: string, y: number, px: number, fill: string, wt = 800) => { c.fillStyle = fill; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${wt} ${px}px ${DISPLAY}`; c.fillText(s, w / 2, y); };
  switch (art) {
    case 'flag': c.save(); c.translate(w * 0.12, h * 0.26); drawFlag(c, w * 0.76, h * 0.46); c.restore(); break;
    case 'stripe': c.fillStyle = '#24406e'; for (let i = 0; i < 6; i++) c.fillRect(0, h * (0.06 + i * 0.17), w, h * 0.07); break;
    case '606': text('THE', h * 0.2, 44, '#f4efdc'); text('606', h * 0.52, 132, '#f4efdc', 900); c.strokeStyle = '#e8b04a'; c.lineWidth = 9; c.beginPath(); c.moveTo(w * 0.1, h * 0.86); c.bezierCurveTo(w * 0.35, h * 0.72, w * 0.6, h * 0.98, w * 0.9, h * 0.82); c.stroke(); break;
    case 'ketchup': c.fillStyle = '#c22a1c'; c.beginPath(); c.moveTo(w * 0.42, h * 0.24); c.lineTo(w * 0.58, h * 0.24); c.lineTo(w * 0.65, h * 0.38); c.lineTo(w * 0.65, h * 0.84); c.lineTo(w * 0.35, h * 0.84); c.lineTo(w * 0.35, h * 0.38); c.fill(); c.fillRect(w * 0.465, h * 0.1, w * 0.07, h * 0.15); c.strokeStyle = '#17252f'; c.lineWidth = 18; c.beginPath(); c.arc(w / 2, h * 0.5, w * 0.36, 0, 7); c.moveTo(w * 0.25, h * 0.25); c.lineTo(w * 0.75, h * 0.75); c.stroke(); break;
    case 'dibs': c.strokeStyle = '#f7f5ee'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); for (const [a, b, d, e] of [[0.3, 0.62, 0.68, 0.62], [0.68, 0.62, 0.8, 0.22], [0.34, 0.62, 0.7, 0.86], [0.64, 0.62, 0.3, 0.86], [0.3, 0.46, 0.7, 0.46]]) { c.moveTo(w * a, h * b); c.lineTo(w * d, h * e); } c.stroke(); c.strokeStyle = '#3f9b5c'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(w * (0.7 + 0.025 * i), h * (0.54 - 0.085 * i)); c.lineTo(w * (0.52 + 0.025 * i), h * (0.54 - 0.085 * i)); } c.stroke(); text('DIBS', h * 0.16, 62, '#17252f', 900); break;
    case 'goby': case 'golden': fishArt(c, art, w, h, text); break;
    case 'bags': { // a board seen by whoever throws, and four bags that knew where to go
      text("IT'S CALLED", h * 0.075, 34, '#17252f'); text('BAGS', h * 0.295, 92, '#c4202c', 900);
      const q = (x: number, y: number): [number, number] => [w * (0.5 + (x - 0.5) * (0.62 - 0.2 * y)), h * (0.97 - 0.5 * y)];
      c.fillStyle = '#b98d58'; c.beginPath(); for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) c.lineTo(...q(x, y)); c.fill(); c.fillStyle = '#24406e'; c.beginPath(); for (const [x, y] of [[0.06, 0.02], [0.94, 0.02], [0.94, 0.97], [0.06, 0.97]]) c.lineTo(...q(x, y)); c.fill();
      const [hx, hy] = q(0.5, 0.76); c.fillStyle = '#0f1418'; c.beginPath(); c.ellipse(hx, hy, w * 0.065, h * 0.036, 0, 0, 7); c.fill();
      c.fillStyle = '#e4002b'; for (const [x, y, a] of [[0.45, 0.5, 0.2], [0.57, 0.3, -0.3], [0.4, 0.14, 0.5]]) { const [bx, by] = q(x, y); c.save(); c.translate(bx, by); c.rotate(a); c.beginPath(); c.roundRect(-15, -11, 30, 22, 5); c.fill(); c.restore(); }
      break;
    }
    case 'goat': {
      c.fillStyle = '#f7f5ee'; c.beginPath(); c.ellipse(w / 2, h * 0.5, w * 0.15, h * 0.22, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(w * 0.44, h * 0.68); c.lineTo(w * 0.5, h * 0.9); c.lineTo(w * 0.56, h * 0.68); c.fill();
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * w * 0.2, h * 0.42, w * 0.09, h * 0.035, s * 0.35, 0, 7); c.fill(); c.lineWidth = 13; c.strokeStyle = '#d9b36a'; c.beginPath(); c.moveTo(w / 2 + s * w * 0.06, h * 0.32); c.quadraticCurveTo(w / 2 + s * w * 0.1, h * 0.1, w / 2 + s * w * 0.27, h * 0.14); c.stroke(); }
      c.fillStyle = '#1d3f8f'; for (const s of [-1, 1]) c.fillRect(w / 2 + s * w * 0.07 - 9, h * 0.44, 18, 7);
      star(c, w * 0.18, h * 0.78, 15); star(c, w * 0.82, h * 0.78, 15); break;
    }
  }
}
