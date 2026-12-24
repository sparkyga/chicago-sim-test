import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { seen } from '../../game/seen';
import type { Built } from '../../game/sites';
import { Shape } from '../../world/build/shape';
import { dry, shade } from './glass';
import { DOG } from './letters';
import { lie } from './shore';

const { sin, cos, min, max, exp, atan2, hypot, PI } = Math;
const FUR = 0xb07c43, DARK = 0x7d5529, PALE = 0xd9b98a, NOSE = 0x231d1b, RED = 0xd23a2c, SOLE = 0xf1ede2, LACE = 0xe9e4d6;

/** Pete's left one. Its heel is at the origin and its toe ahead. */
function sneaker(S: Shape) {
  S.tube([[-0.006, 0.010, 0], [0.0, 0.010, 0], [0.05, 0.009, 0], [0.10, 0.009, 0.002], [0.150, 0.010, 0.003], [0.164, 0.012, 0.003]], [[0.018, 0.010], [0.029, 0.011], [0.028, 0.011], [0.034, 0.011], [0.026, 0.011], [0.010, 0.008]], 9, SOLE);
  S.tube([[-0.004, 0.030, 0], [0.004, 0.033, 0], [0.045, 0.035, 0], [0.085, 0.031, 0.002], [0.125, 0.025, 0.003], [0.154, 0.020, 0.003]], [[0.018, 0.022], [0.026, 0.026], [0.026, 0.027], [0.030, 0.020], [0.024, 0.014], [0.008, 0.006]], 9, RED, M.FABRIC);
  S.tube([[0.012, 0.045, 0], [0.018, 0.064, 0], [0.020, 0.072, 0]], [[0.022, 0.024], [0.021, 0.026], [0.018, 0.024]], 9, RED, M.FABRIC, false); S.ball(0.020, 0.066, 0, 0.021, 0.004, 0.017, 7, 0x4a1a17);
  for (let i = 0; i < 4; i++) S.beam([0.052 + i * 0.017, 0.058 - i * 0.0075, -0.014], [0.056 + i * 0.017, 0.058 - i * 0.0075, 0.015], 0.0045, LACE);
  S.tube([[0.054, 0.058, 0.014], [0.050, 0.044, 0.036], [0.030, 0.016, 0.050], [0.010, 0.002, 0.071]], [0.0023, 0.0023, 0.0022, 0.002], 3, LACE); S.tube([[0.054, 0.058, -0.012], [0.066, 0.036, -0.038], [0.060, 0.012, -0.049]], [0.0023, 0.0023, 0.002], 3, LACE);
}

/** Somebody's dog. It lies with its paws ahead (+x) and has found something. */
export class Finder {
  readonly root = new THREE.Group();
  private head = new THREE.Group(); private jaw = new THREE.Group(); private tail = new THREE.Group(); private tip = new THREE.Group(); private ears: THREE.Group[] = []; private trunk: THREE.Mesh;
  private t = 0; private up = 0; private turn = 0; private tug = 0; private wag = 0;
  constructor() {
    const B = new Shape(), H = new Shape(), J = new Shape(), T = new Shape(), E = new Shape(), K = new Shape(), Q = new Shape();
    B.tube([[-0.44, 0.132, 0.010], [-0.38, 0.142, 0.010], [-0.22, 0.152, 0.008], [0.0, 0.161, 0], [0.16, 0.181, 0], [0.26, 0.198, 0], [0.32, 0.207, 0]], [[0.056, 0.056], [0.126, 0.106], [0.147, 0.122], [0.158, 0.134], [0.150, 0.132], [0.116, 0.108], [0.05, 0.05]], 12, FUR); // its belly on the ground
    B.ball(0.262, 0.146, 0, 0.092, 0.108, 0.090, 10, PALE); B.ball(0.225, 0.234, 0, 0.104, 0.098, 0.094, 11, FUR);
    for (const s of [1, -1]) {
      B.ball(-0.29, 0.128, s * 0.108, 0.142, 0.124, 0.060, 9, FUR); B.tube([[-0.24, 0.055, s * 0.135], [-0.14, 0.036, s * 0.165], [-0.03, 0.030, s * 0.172], [0.015, 0.028, s * 0.172]], [0.040, 0.030, 0.029, 0.020], 7, s > 0 ? FUR : DARK); B.ball(0.012, 0.030, s * 0.172, 0.034, 0.026, 0.030, 7, PALE);
      B.ball(0.19, 0.142, s * 0.112, 0.074, 0.112, 0.042, 8, FUR); B.tube([[0.15, 0.075, s * 0.105], [0.19, 0.046, s * 0.105], [0.33, 0.036, s * 0.090], [0.45, 0.032, s * 0.080]], [0.040, 0.037, 0.031, 0.027], 7, FUR); B.ball(0.475, 0.031, s * 0.079, 0.042, 0.029, 0.033, 8, PALE); for (const z of [-0.012, 0.004, 0.019]) B.ball(0.508, 0.026, s * 0.079 + z, 0.011, 0.012, 0.009, 5, PALE);
    }
    this.trunk = solid(B);
    // Neck and head turn about the shoulders.
    H.tube([[-0.045, -0.030, 0], [0.015, 0.010, 0], [0.072, 0.052, 0], [0.110, 0.084, 0]], [[0.040, 0.046], [0.076, 0.082], [0.070, 0.074], [0.062, 0.066]], 12, FUR);
    H.tube([[0.070, 0.0515, 0], [0.096, 0.0715, 0]], [[0.0745, 0.0790], [0.0700, 0.0745]], 14, 0x2f6fa8); H.ball(0.137, -0.006, 0, 0.005, 0.013, 0.012, 6, 0xd9a93c, M.GLOSS); // its collar, and a tag
    H.ball(0.145, 0.112, 0, 0.092, 0.078, 0.078, 12, FUR); H.tube([[0.180, 0.100, 0], [0.230, 0.090, 0], [0.284, 0.083, 0], [0.312, 0.083, 0]], [[0.054, 0.050], [0.045, 0.038], [0.040, 0.032], [0.024, 0.021]], 11, PALE); H.ball(0.317, 0.097, 0, 0.016, 0.014, 0.020, 8, NOSE, M.GLOSS);
    for (const s of [1, -1]) { H.ball(0.208, 0.136, s * 0.038, 0.0115, 0.0125, 0.0105, 7, NOSE, M.GLOSS); H.ball(0.200, 0.1545, s * 0.037, 0.017, 0.0085, 0.012, 6, DARK); }
    J.tube([[0.0, 0, 0], [0.05, -0.006, 0], [0.095, -0.004, 0]], [[0.026, 0.013], [0.023, 0.011], [0.011, 0.007]], 9, PALE); J.ball(0.055, 0.006, 0, 0.036, 0.004, 0.013, 8, 0xd98a86);
    E.tube([[0, 0, 0], [-0.006, -0.040, 0.013], [0.004, -0.092, 0.014], [0.014, -0.116, 0.008]], [[0.030, 0.011], [0.038, 0.010], [0.029, 0.009], [0.008, 0.004]], 9, DARK);
    T.tube([[0, 0, 0], [-0.09, -0.028, 0], [-0.17, -0.060, 0]], [0.034, 0.032, 0.027], 9, FUR); K.tube([[0, 0, 0], [-0.08, -0.018, 0.006], [-0.16, -0.022, 0.014]], [0.027, 0.024, 0.006], 9, PALE);
    sneaker(Q);
    this.head.position.set(0.24, 0.245, 0); this.jaw.position.set(0.196, 0.062, 0); this.jaw.add(solid(J)); this.head.add(solid(H), this.jaw);
    for (const s of [1, -1]) { const e = new THREE.Group(), m = solid(s > 0 ? E : this.mirror()); e.position.set(0.120, 0.158, s * 0.063); e.add(m); this.ears.push(e); this.head.add(e); }
    const shoe = solid(Q); shoe.name = 'shoe'; shoe.position.set(0.268, 0.026, 0.030); shoe.rotation.set(0.25, PI / 2 + 0.22, -0.42); this.head.add(shoe); // held by the heel
    dry(this.head); // snow stays on its back, not on what it shakes
    this.tail.position.set(-0.43, 0.150, 0.01); this.tail.add(solid(T)); this.tip.position.set(-0.165, -0.058, 0); this.tip.add(solid(K)); this.tail.add(this.tip);
    const dark = shade(); dark.scale.set(1.34, 1, 0.66); dark.position.set(0.0, 0.016, 0); this.root.add(this.trunk, this.head, this.tail, dark);
    this.root.name = 'bottle-dog';
  }
  private mirror() { const E = new Shape(); E.tube([[0, 0, 0], [-0.006, -0.040, -0.013], [0.004, -0.092, -0.014], [0.014, -0.116, -0.008]], [[0.030, 0.011], [0.038, 0.010], [0.029, 0.009], [0.008, 0.004]], 9, DARK); return E; }

  /** Somebody wants the shoe. */
  keep() { this.tug = 1.5; }
  /** `near` 0 to 1: how close somebody is; `yaw` where they are, turned to the left of where it lies. */
  update(dt: number, near: number, yaw: number) {
    this.t += dt;
    const t = this.t, k = 1 - exp(-4.5 * dt), look = near > 0.05 || this.tug > 0 ? 1 : 0;
    this.up += (look - this.up) * k; this.turn += ((look ? max(-1.25, min(1.25, yaw)) : 0.12 * sin(t * 0.4)) - this.turn) * k; this.tug = max(0, this.tug - dt);
    const chew = 1 - this.up, g = this.tug > 0 ? min(1, this.tug * 2) : 0, bite = chew * (0.5 + 0.5 * sin(t * 11 + sin(t * 1.3) * 2)) * (sin(t * 0.55) > -0.55 ? 1 : 0);
    // Head down on the paws and at work, or up, with the shoe held high. It shakes its head at whoever pulls.
    this.head.rotation.set(0.24 * chew * sin(t * 2.1) + g * 0.30 * sin(t * 21), this.turn * (0.35 + 0.65 * this.up) + g * 0.26 * sin(t * 17), -0.74 * chew + 0.10 * this.up + 0.05 * bite + 0.03 * sin(t * 1.7), 'YZX');
    this.jaw.rotation.z = -0.24 - 0.16 * bite;
    this.ears.forEach((e, i) => { const s = i ? -1 : 1; e.rotation.set(s * (0.10 + 0.28 * g * (0.5 + 0.5 * sin(t * 21 + i))), 0, 0.55 * chew + 0.10 * sin(t * 2.3 + i) + 0.10 * this.up); });
    this.wag += dt * (3.2 + 9.5 * max(near, g));
    const w = 0.22 + 0.55 * max(near * this.up, g); this.tail.rotation.set(0, w * sin(this.wag), 0.06 + 0.05 * this.up); this.tip.rotation.set(0, w * 0.9 * sin(this.wag - 0.7), 0);
    this.trunk.scale.set(1, 1 + 0.014 * sin(t * 2.4), 1 + 0.010 * sin(t * 2.4));
  }
  dispose() { this.root.removeFromParent(); this.root.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); if (o.name === 'shade') (o.material as THREE.Material).dispose(); } }); }
}

/** Where it lies: on the way from the path to the water. */
const BED = { x: 2141.6, z: 609.4, yaw: -1.75 };
/** It is there for as long as Winnie asks about the shoe. `when` says so. */
export function dog(g: Game, when: () => boolean) {
  let it: Finder | null = null, noticed = 0, wuff = 3;
  const tell = () => { const c = g.store.data.counts; if (!c[DOG]) { c[DOG] = 1; g.store.touch(); } };
  g.sites.add({ id: 'bottle-dog', x: BED.x, z: BED.z, r: 150, build: (): Built => {
    if (!when()) return {};
    it = new Finder();
    const W = g.world, a = BED.yaw + PI / 2, f = [cos(a), -sin(a)], y = (u: number, v: number) => lie(W, BED.x + f[0] * u - f[1] * v, BED.z + f[1] * u + f[0] * v);
    it.root.position.set(BED.x, y(0, 0) - 0.006, BED.z); it.root.rotation.set(-atan2(y(0, 0.3) - y(0, -0.3), 0.6), a, atan2(y(0.45, 0) - y(-0.4, 0), 0.85), 'YZX'); // as the sand lies
    return { root: it.root, solids: { posts: [{ x: BED.x, z: BED.z, r: 0.34, y0: -1, y1: 1.2 }, { x: BED.x - sin(BED.yaw) * 0.3, z: BED.z - cos(BED.yaw) * 0.3, r: 0.26, y0: -1, y1: 1.2 }] }, update: (dt) => {
      if (!it) return;
      const P = g.player, d = hypot(P.x - BED.x, P.z - BED.z), to = atan2(BED.x - P.x, BED.z - P.z);
      it.update(dt, max(0, min(1, (7.5 - d) / 3)), atan2(sin(to - BED.yaw), cos(to - BED.yaw)));
      if (d < 9 && seen(g, BED.x, it.root.position.y + 0.3, BED.z, 0.3)) { if ((noticed += dt) > 1.2) tell(); }
      if (d < 7 && (wuff -= dt) < 0) { wuff = 9 + Math.random() * 9; const L = 0.10 * audio.near(BED.x, BED.z, 24); audio.tone(190, L, 0.10, 'sawtooth', 0, 0.012, 118, [420, 1.2]); audio.hiss(420, 1.1, L * 0.8, 0.09, 0, 0.012); } // with a mouth full of shoe
      if (d < 2 && !g.act && g.garage.walking) g.prompts.offer({ label: 'Take the shoe', dist: d * 0.5, act: () => { tell(); it?.keep(); for (let i = 0; i < 3; i++) audio.tone(104 + i * 6, 0.05, 0.34, 'sawtooth', i * 0.32, 0.05, 92, [300, 1.4]); g.hud.say('It is the dog\'s shoe now.'); } });
    }, dispose: () => { it = null; } };
  } });
  /** Comes and goes, but not under anybody's eyes. */
  let was = false, look = 0;
  g.each.push((dt) => { if ((look -= dt) > 0) return; look = 1; const w = when(); if (w === was) return; if (it && hypot(g.player.x - BED.x, g.player.z - BED.z) < 90 && seen(g, BED.x, it.root.position.y + 0.3, BED.z, 0.5)) return; was = w; g.sites.drop('bottle-dog'); });
}
