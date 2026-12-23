import * as THREE from 'three';
import type { Look } from '../core/save';
import { geometry } from '../render/models';
import { decalMaterial } from '../render/materials';
import { Shape } from '../world/build/shape';
import { DISPLAY, drawFlag, paint, PROP, star } from './art';
import { BOTTOMS, GLASSES, HAIR_COLOR, HATS, pick, SKIN, TOPS, type Item } from './looks';
import { draw as drawFish } from '../landmarks/fishing/forms';

type V = [number, number, number];
/** Where the joints should be, in the avatar's frame: +x forward, +y up, +z right.
 *  Pairs are [right, left]. */
export interface Pose { hip: V; lean: number; twist?: number; hands: [V, V]; feet: [V, V]; toe?: [number, number]; look?: number; /** Which way the elbows point. */ bend?: [V, V] }

export const HIP = 0.9, THIGH = 0.43, SHIN = 0.42, ANKLE = 0.075, TORSO = 0.5, UPPER = 0.27, FORE = 0.25, SHOULDER = 0.19;
const DOWN = new THREE.Vector3(0, -1, 0), GLOSS = 10, LIT = 12;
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
    for (const p of Object.values(this.parts)) { this.root.remove(p); p.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
    this.parts = {};
    const skin = pick(SKIN, look.skin).color, top = pick(TOPS, look.top), low = pick(BOTTOMS, look.bottom), hair = pick(HAIR_COLOR, look.hairColor).color, long = top.sleeves === 'long', bare = look.bottom === 'shorts' || look.bottom === 'skirt', sheen = top.id === 'gold' ? GLOSS : 0;
    const add = (name: string, f: (S: Shape) => void) => { const S = new Shape(), g = new THREE.Group(); f(S); const m = new THREE.Mesh(geometry(S.done()), PROP); m.castShadow = m.receiveShadow = true; g.add(m); this.root.add(g); this.parts[name] = g; return g; };
    for (const k of ['R', 'L']) {
      const s = k === 'R' ? 1 : -1;
      add('thigh' + k, (S) => { if (bare) { S.tube([[0, 0.02, 0], [0, -THIGH, 0]], [0.075, 0.052], 9, skin); S.tube([[0, 0, 0], [0, -0.27, 0]], [0.082, 0.084], 10, low.color); } else S.tube([[0, 0, 0], [0, -0.2, 0], [0, -THIGH, 0]], [0.082, 0.077, 0.062], 10, low.color); S.ball(0, 0, 0, 0.082, 0.082, 0.082, 10, low.color); S.ball(0, -THIGH, 0, 0.056, 0.056, 0.056, 8, bare ? skin : low.color); });
      add('shin' + k, (S) => S.tube([[0, 0, 0], [0, -0.14, 0], [0, -SHIN, 0]], bare ? [0.052, 0.056, 0.036] : [0.062, 0.06, 0.05], 9, bare ? skin : low.color));
      add('foot' + k, (S) => { S.ball(0.055, -0.005, 0, 0.145, 0.062, 0.056, 10, 0xf1efe9, 0, -0.6, 1); S.box(0.055, -0.058, 0, 0.27, 0.034, 0.105, 0xd8d4ca); S.tube([[0, 0.0, 0], [0, 0.055, 0]], [0.05, 0.047], 8, 0xe4e1da); S.box(0.075, 0.045, 0, 0.09, 0.012, 0.05, 0xc4c0b6); if (look.bottom === 'waders') { S.ball(0.055, -0.003, 0, 0.153, 0.072, 0.064, 10, 0x2f3329, 0, -0.65, 1); S.box(0.055, -0.06, 0, 0.285, 0.034, 0.12, 0x1f221c); S.tube([[0, 0.0, 0], [0, 0.09, 0]], [0.062, 0.06], 9, 0x2f3329); } });
      add('upper' + k, (S) => { S.tube([[0, 0, 0], [0, -UPPER, 0]], [0.044, 0.037], 8, long ? top.color : skin); S.tube([[0, 0, 0], [0, -0.05, 0], [0, long ? -UPPER : -0.15, 0]], [0.06, 0.061, long ? 0.05 : 0.06], 9, top.color, sheen); S.ball(0, 0, 0, 0.06, 0.06, 0.06, 10, top.color, sheen); S.ball(0, -UPPER, 0, long ? 0.05 : 0.038, 0.04, 0.045, 7, long ? top.color : skin, sheen); if (top.id === 'perch') S.tube([[0, -0.125, 0], [0, -0.152, 0]], [0.0625, 0.0625], 9, 0xe57a25); });
      add('fore' + k, (S) => { S.tube([[0, 0, 0], [0, -FORE, 0]], long ? [0.05, 0.043] : [0.038, 0.029], 8, long ? top.color : skin, sheen); });
      add('hand' + k, (S) => { S.ball(0, -0.035, 0, 0.034, 0.055, 0.026, 8, skin); S.ball(0.03, -0.02, -0.012 * s, 0.014, 0.03, 0.014, 6, skin); });
    }
    const body = add('torso', (S) => {
      const c = top.color, puff = top.id === 'parka' ? 1.16 : top.id === 'hoodie' ? 1.07 : 1;
      S.tube([[0, -0.085, 0], [0, -0.05, 0], [0, 0.03, 0]], [[0.09, 0.07], [0.142, 0.1], [0.146, 0.106]], 14, low.color);
      S.tube([[0, -0.03, 0], [0, 0.1, 0], [0, 0.32, 0], [0, 0.42, 0], [0, 0.485, 0], [0, 0.51, 0]], ([[0.157, 0.114], [0.142, 0.106], [0.178, 0.12], [0.172, 0.105], [0.11, 0.075], [0.066, 0.058]] as [number, number][]).map(([a, b]) => [a * puff, b * puff]), 16, c, sheen);
      extras(S, look, low.color);
      S.tube([[0, 0.47, 0], [0.008, 0.58, 0]], [0.05, 0.046], 9, skin);
      if (look.bottom === 'skirt') S.tube([[0, 0.02, 0], [0, -0.16, 0], [0, -0.34, 0]], [[0.142, 0.106], [0.19, 0.16], [0.235, 0.2]], 16, low.color, 0, false);
      if (top.id === 'hoodie') { S.tube([[-0.06, 0.47, 0.09], [-0.1, 0.47, 0], [-0.06, 0.47, -0.09]], [0.05, 0.06, 0.05], 8, 0x8a9094); S.box(0.122, 0.08, 0, 0.02, 0.12, 0.2, 0x8d9397); }
      if (top.id === 'parka') { S.tube([[0.07, 0.49, 0.09], [-0.09, 0.51, 0.09], [-0.12, 0.51, 0], [-0.09, 0.51, -0.09], [0.07, 0.49, -0.09]], [0.035, 0.045, 0.05, 0.045, 0.035], 7, 0xe9dcc2); S.box(0.146, 0.2, 0, 0.01, 0.42, 0.025, 0x3a3f42); }
    });
    if (top.art) {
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
      S.box(0.113, 0.034, 0, 0.008, 0.007, 0.044, 0x7d3f36);
      const hat = look.hat !== 'none' && look.hat !== 'hotdog';
      if (look.hair === 'buzz') S.ball(-0.008, 0.106, 0, 0.12, 0.146, 0.113, 14, hair, 0, 0.18, 1);
      if (look.hair === 'short') { if (!hat) { S.ball(-0.014, 0.112, 0, 0.128, 0.156, 0.12, 14, hair, 0, 0.22, 1); S.ball(0.05, 0.215, 0.02, 0.075, 0.04, 0.085, 10, hair); } S.ball(-0.045, 0.085, 0, 0.09, 0.1, 0.113, 12, hair, 0, -0.75, 0.6); }
      if (look.hair === 'long') { if (!hat) S.ball(-0.012, 0.112, 0, 0.13, 0.158, 0.123, 14, hair, 0, 0.15, 1); S.tube([[-0.045, 0.13, 0], [-0.075, 0.0, 0], [-0.085, -0.13, 0]], [[0.12, 0.085], [0.125, 0.06], [0.1, 0.03]], 12, hair); }
      if (look.hair === 'bun') { if (!hat) S.ball(-0.012, 0.112, 0, 0.127, 0.154, 0.119, 14, hair, 0, 0.15, 1); S.ball(-0.04, 0.09, 0, 0.09, 0.09, 0.11, 12, hair, 0, -0.5, 0.6); S.ball(-0.13, hat ? 0.09 : 0.2, 0, 0.055, 0.055, 0.055, 10, hair); }
      if (look.hair === 'curly') { let q = 5; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const a = r() * 6.28, e = hat ? -0.25 + r() * 0.35 : -0.1 + r() * 1.5, x = Math.cos(a) * Math.cos(e), z = Math.sin(a) * Math.cos(e); if (x > 0.35 && e < 0.75) continue; S.ball(-0.012 + x * 0.118, 0.12 + Math.sin(e) * 0.13, z * 0.112, 0.048, 0.048, 0.048, 6, hair); } }
      const H = pick(HATS, look.hat);
      if (H.id === 'cap') { S.ball(-0.005, 0.135, 0, 0.135, 0.14, 0.125, 16, H.color, 0, 0.08, 1); S.box(0.165, 0.15, 0, 0.13, 0.012, 0.17, 0xd3243b); S.ball(-0.005, 0.275, 0, 0.014, 0.008, 0.014, 6, 0xd3243b); }
      if (H.id === 'beanie') { S.ball(-0.008, 0.135, 0, 0.134, 0.165, 0.126, 16, H.color, 0, 0.1, 1); S.tube([[-0.008, 0.13, 0], [-0.008, 0.175, 0]], [[0.133, 0.142], [0.13, 0.139]], 16, 0xf3f1ea); S.ball(-0.008, 0.315, 0, 0.04, 0.04, 0.04, 8, 0xf3f1ea); }
      if (H.id === 'fedora') { S.tube([[-0.005, 0.158, 0], [-0.005, 0.17, 0]], [[0.185, 0.215], [0.19, 0.22]], 18, H.color); S.tube([[-0.005, 0.165, 0], [-0.005, 0.2, 0]], [[0.127, 0.138], [0.126, 0.137]], 16, 0x1d1b1a); S.tube([[-0.005, 0.2, 0], [-0.01, 0.285, 0], [-0.015, 0.3, 0]], [[0.125, 0.136], [0.1, 0.12], [0.06, 0.08]], 16, H.color); }
      if (H.id === 'hotdog') { for (const s of [0.045, -0.045]) S.tube([[-0.17, 0.275, s], [-0.12, 0.262, s], [0.12, 0.262, s], [0.17, 0.275, s]], [0.02, 0.05, 0.05, 0.02], 9, 0xd99f57); S.tube([[-0.22, 0.32, 0], [-0.17, 0.3, 0], [0, 0.295, 0], [0.17, 0.3, 0], [0.22, 0.32, 0]], [0.012, 0.036, 0.038, 0.036, 0.012], 9, 0xa93c20, GLOSS); S.tube(Array.from({ length: 15 }, (_, i) => [-0.16 + i * 0.023, 0.335, Math.sin(i * 1.4) * 0.018]), Array(15).fill(0.008), 5, 0xf6c711); }
      if (H.id === 'bucket') { S.tube([[-0.005, 0.168, 0], [-0.005, 0.15, 0], [-0.005, 0.112, 0]], [[0.138, 0.128], [0.152, 0.142], [0.202, 0.19]], 18, H.color, 26, false); S.tube([[-0.005, 0.11, 0], [-0.005, 0.15, 0]], [[0.2, 0.188], [0.15, 0.14]], 18, 0x8f8462, 0, false); S.tube([[-0.005, 0.165, 0], [-0.008, 0.25, 0], [-0.008, 0.262, 0]], [[0.138, 0.128], [0.123, 0.113], [0.1, 0.092]], 18, H.color, 26); S.tube([[-0.005, 0.166, 0], [-0.006, 0.19, 0]], [[0.1395, 0.1295], [0.1355, 0.1255]], 18, 0x5d6b52, 0, false); S.ball(0.128, 0.185, 0.05, 0.012, 0.014, 0.012, 6, 0xe4002b); S.tube([[0.136, 0.18, 0.05], [0.15, 0.17, 0.056], [0.146, 0.158, 0.056]], [0.003, 0.003, 0.002], 4, 0xc9ced2); }
      if (H.id === 'burbot') { S.ball(-0.008, 0.135, 0, 0.136, 0.17, 0.128, 16, H.color, 26, 0.1, 1); S.tube([[-0.008, 0.118, 0], [-0.008, 0.172, 0]], [[0.137, 0.146], [0.134, 0.143]], 16, 0xd9a441, 26); for (let i = 0; i < 16; i++) { const a = (q: number, y: number, r: number) => [-0.008 + Math.cos(q) * 0.128 * r, y, Math.sin(q) * 0.136 * r], t = i * 0.3927; S.beam(a(t, i % 2 ? 0.225 : 0.19, i % 2 ? 0.9 : 0.985), a(t + 0.3927, i % 2 ? 0.19 : 0.225, i % 2 ? 0.985 : 0.9), 0.011, 0xf3f1ea); } }
      if (H.id === 'turtle') { S.ball(-0.005, 0.135, 0, 0.135, 0.14, 0.125, 16, H.color, 26, 0.08, 1); S.box(0.165, 0.15, 0, 0.13, 0.012, 0.17, 0x47532c); S.ball(-0.005, 0.275, 0, 0.014, 0.008, 0.014, 6, 0x47532c); S.ball(0.119, 0.207, 0.0, 0.014, 0.021, 0.025, 9, 0x2f9b57, GLOSS); S.ball(0.124, 0.233, 0.0, 0.009, 0.01, 0.009, 6, 0xf2c84b, GLOSS); for (const [y, z] of [[0.222, 0.023], [0.222, -0.023], [0.193, 0.024], [0.193, -0.024]]) S.ball(0.116, y, z, 0.008, 0.008, 0.008, 5, 0xf2c84b, GLOSS); }
      const G = pick(GLASSES, look.glasses);
      if (G.id !== 'none') for (const s of [1, -1]) {
        if (G.id === 'shades') S.box(0.12, 0.112, s * 0.045, 0.012, 0.045, 0.066, 0x111214, GLOSS);
        else S.tube(Array.from({ length: 13 }, (_, i) => [0.121, 0.112 + Math.sin(i * 0.5236) * 0.03, s * 0.045 + Math.cos(i * 0.5236) * 0.03]), Array(13).fill(0.0045), 5, G.color, 0, false);
        S.beam([0.12, 0.12, s * 0.078], [0.0, 0.12, s * 0.112], 0.006, G.color);
      }
      if (G.id !== 'none') S.box(0.122, 0.118, 0, 0.008, 0.007, 0.03, G.color);
    });
    if (this.back) this.wear(this.back); else this.reghost();
    this.set(this.now);
  }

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
    const k = 1 - Math.exp(-rate * dt), n = this.now, mix = (a: V, b: V): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], one = (a = 0, b = 0) => a + (b - a) * k;
    this.now = {
      hip: mix(n.hip, p.hip), lean: one(n.lean, p.lean), twist: one(n.twist, p.twist), look: one(n.look, p.look ?? extra.look ?? 0),
      hands: [mix(n.hands[0], p.hands[0]), mix(n.hands[1], p.hands[1])], feet: [mix(n.feet[0], p.feet[0]), mix(n.feet[1], p.feet[1])], toe: [one(n.toe?.[0], p.toe?.[0]), one(n.toe?.[1], p.toe?.[1])],
      bend: [mix(n.bend?.[0] ?? ELBOW, p.bend?.[0] ?? ELBOW), mix(n.bend?.[1] ?? ELBOW_L, p.bend?.[1] ?? ELBOW_L)],
    };
    this.set(this.now);
  }

  /** Jump straight to a pose, for portraits and vehicle changes. */
  snap(p: Pose) { this.now = structuredClone(p); this.set(this.now); }

  private set(p: Pose) {
    const P = this.parts, hip = new THREE.Vector3(...p.hip), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, p.twist ?? 0, -p.lean, 'ZYX'));
    P.torso.position.copy(hip); P.torso.quaternion.copy(q);
    const at = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyQuaternion(q).add(hip);
    P.head.position.copy(at(0.008, TORSO + 0.05, 0));
    P.head.quaternion.setFromEuler(new THREE.Euler(0, 0, -p.lean * 0.35 - (p.look ?? 0) * 0.6));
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
      const s = i ? -1 : 1, twist = new THREE.Vector3(0, -0.01, s * 0.074).applyAxisAngle(new THREE.Vector3(0, 1, 0), -(p.twist ?? 0) * 0.6).add(hip);
      limb(twist, p.feet[i], THIGH, SHIN, new THREE.Vector3(1, 0.15, s * 0.12), P['thigh' + k], P['shin' + k], P['foot' + k]);
      P['foot' + k].rotation.set(0, s * -0.09, p.toe?.[i] ?? 0);
      limb(at(0, TORSO - 0.075, s * SHOULDER), p.hands[i], UPPER, FORE, new THREE.Vector3(...(p.bend?.[i] ?? (i ? ELBOW_L : ELBOW))), P['upper' + k], P['fore' + k], P['hand' + k]);
      P['hand' + k].quaternion.copy(P['fore' + k].quaternion);
    });
  }
}

export function stand(): Pose { return { hip: [0, HIP, 0], lean: 0, hands: [[0.05, 0.86, 0.26], [0.05, 0.86, -0.26]], feet: [[0.02, ANKLE, 0.1], [-0.02, ANKLE, -0.1]], toe: [0, 0], twist: 0, look: 0 }; }

/** Things worn over the shirt: perch bars, the angler's vest, the bib of the waders. Rows follow the torso. */
function extras(S: Shape, look: Look, low: number) {
  const R: [number, number, number][] = [[-0.03, 0.157, 0.114], [0.1, 0.142, 0.106], [0.32, 0.178, 0.12], [0.42, 0.172, 0.105], [0.485, 0.11, 0.075]];
  const at = (y: number, a: number, k: number) => { let i = 0; while (i < R.length - 2 && y > R[i + 1][0]) i++; const [p, q] = [R[i], R[i + 1]], t = (y - p[0]) / (q[0] - p[0]); return [Math.cos(a) * (p[2] + (q[2] - p[2]) * t) * k, y, Math.sin(a) * (p[1] + (q[1] - p[1]) * t) * k]; };
  /** A strip up the body around angle a (0 in front), w0 wide below and w1 above. */
  const strip = (a: number, y0: number, y1: number, w0: number, w1: number, k: number, h: number, m = 0) => { const n = 5; for (let i = 0; i < n; i++) { const y = (j: number) => y0 + ((y1 - y0) * j) / n, w = (j: number) => w0 + ((w1 - w0) * j) / n; S.quad(at(y(i), a + w(i), k), at(y(i), a - w(i), k), at(y(i + 1), a - w(i + 1), k), at(y(i + 1), a + w(i + 1), k), h, m); } };
  if (look.top === 'perch') { for (let i = 0; i < 10; i++) strip((i + 0.5) * 0.6283, 0.03 + (i % 2) * 0.05, 0.47, 0.03, 0.15, 1.02, 0x3a4a22); S.tube([[0, -0.034, 0], [0, 0.0, 0]], [[0.161, 0.118], [0.158, 0.116]], 16, 0xe57a25, 0, false); }
  if (look.top === 'vest') {
    const V = 0xa99a68, F = 0x8d7f52;
    for (let i = 0; i < 15; i++) { const a = 0.42 + ((i + 0.5) * (6.2832 - 0.84)) / 15; strip(a, 0.0, 0.47, 0.186, 0.186, 1.065, V, 26); }
    for (const s of [1, -1]) {
      strip(s * 0.44, 0.0, 0.47, 0.03, 0.03, 1.075, F);
      for (const [y, h] of [[0.06, 0.1], [0.23, 0.085]]) { strip(s * 0.86, y, y + h, 0.27, 0.27, 1.13, V, 26); strip(s * 0.86, y + h - 0.03, y + h + 0.012, 0.29, 0.29, 1.155, F); for (const e of [-0.27, 0.27]) S.quad(at(y, s * 0.86 + e, 1.06), at(y, s * 0.86 + e, 1.13), at(y + h, s * 0.86 + e, 1.13), at(y + h, s * 0.86 + e, 1.06), F, 0, true); }
    }
    strip(-0.86, 0.36, 0.41, 0.2, 0.2, 1.1, 0xf1ead2); for (const [a, y, h] of [[-0.78, 0.372, 0xe4002b], [-0.9, 0.395, 0x2f6fb0], [-0.99, 0.375, 0xf2c84b]] as const) { const [x, , z] = at(y, a, 1.12); S.ball(x, y, z, 0.007, 0.009, 0.007, 5, h); }
  }
  if (look.bottom === 'waders') {
    S.tube([[0, -0.06, 0], [0, 0.0, 0], [0, 0.1, 0], [0, 0.29, 0]], [[0.168, 0.125], [0.164, 0.122], [0.158, 0.12], [0.186, 0.132]], 16, low, 0, false);
    S.tube([[0, 0.276, 0], [0, 0.296, 0]], [[0.188, 0.134], [0.189, 0.135]], 16, 0x3f4831, 0, false); S.tube([[0, 0.075, 0], [0, 0.1, 0]], [[0.163, 0.125], [0.163, 0.125]], 16, 0x2f3329, 0, false);
    for (const s of [1, -1]) { strip(s * 0.72, 0.28, 0.47, 0.13, 0.12, 1.06, 0x3f4831); strip(Math.PI - s * 0.55, 0.28, 0.47, 0.12, 0.14, 1.06, 0x3f4831); S.box(0.045, 0.478, s * 0.098, 0.12, 0.012, 0.034, 0x3f4831); S.box(-0.045, 0.478, s * 0.098, 0.1, 0.012, 0.034, 0x3f4831); }
    strip(0, 0.15, 0.25, 0.42, 0.42, 1.12, 0x55613f); strip(0, 0.236, 0.252, 0.43, 0.43, 1.135, 0x3f4831);
  }
}

/** Curved patch that sits on the front of the shirt. */
function chest() {
  const pos: number[] = [], uv: number[] = [], nrm: number[] = [], idx: number[] = [], N = 10, rows: [number, number, number][] = [[0.1, 0.143, 0.109], [0.21, 0.162, 0.117], [0.32, 0.183, 0.125], [0.4, 0.18, 0.113]];
  rows.forEach(([y, a, b], j) => {
    for (let i = 0; i <= N; i++) { const t = ((i / N) * 2 - 1) * 0.86, z = -Math.sin(t) * a, x = Math.cos(t) * b; pos.push(x, y, z); nrm.push(Math.cos(t), 0, -Math.sin(t)); uv.push(i / N, j / (rows.length - 1)); if (i && j) { const o = j * (N + 1) + i, c = o - N - 1; idx.push(c - 1, c, o, c - 1, o, o - 1); } }
  });
  // Seen from the front, the wearer's right is on the left of the picture.
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv.map((q, i) => (i % 2 ? q : 1 - q)), 2));
  g.setIndex(idx);
  return g;
}

const ART = new Map<string, THREE.Texture>();
export function shirtArt(t: Item) {
  let a = ART.get(t.id);
  if (!a) ART.set(t.id, (a = paint(256, 256, (c, w, h) => { c.fillStyle = `#${t.color.toString(16).padStart(6, '0')}`; c.fillRect(0, 0, w, h); drawArt(c, t.art!, w, h); })));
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
    case 'goby': text('NOT FROM', h * 0.2, 56, '#24485a', 900); drawFish(c, 'goby', w * 0.05, h * 0.52, w * 0.92); text('AROUND HERE', h * 0.84, 46, '#24485a', 900); break;
    case 'goat': {
      c.fillStyle = '#f7f5ee'; c.beginPath(); c.ellipse(w / 2, h * 0.5, w * 0.15, h * 0.22, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(w * 0.44, h * 0.68); c.lineTo(w * 0.5, h * 0.9); c.lineTo(w * 0.56, h * 0.68); c.fill();
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * w * 0.2, h * 0.42, w * 0.09, h * 0.035, s * 0.35, 0, 7); c.fill(); c.lineWidth = 13; c.strokeStyle = '#d9b36a'; c.beginPath(); c.moveTo(w / 2 + s * w * 0.06, h * 0.32); c.quadraticCurveTo(w / 2 + s * w * 0.1, h * 0.1, w / 2 + s * w * 0.27, h * 0.14); c.stroke(); }
      c.fillStyle = '#1d3f8f'; for (const s of [-1, 1]) c.fillRect(w / 2 + s * w * 0.07 - 9, h * 0.44, 18, 7);
      star(c, w * 0.18, h * 0.78, 15); star(c, w * 0.82, h * 0.78, 15); break;
    }
  }
}
