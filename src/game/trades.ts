import * as THREE from 'three';
import * as H from '../anim/habits';
import type { Motion } from '../anim/clips';
import { B, Body } from '../anim/rig';
import type { Hands } from '../anim/speech';
import { audio } from '../core/audio';
import type { People, Person } from '../render/people';
import { Shape } from '../world/build/shape';
import { DISPLAY, M, paint, panel, sign, solid } from './art';
import type { Game } from './game';
import { phone } from './gear';

/** What locals do all day, and what they hold while they do it. A local gets one by name: `does: 'coffee'`. */
export interface Trade {
  /** What goes on while nobody talks to them: a loop from anim/habits.ts. */
  work: Motion;
  /** It takes the feet along. Otherwise it lies on top of somebody who stands and shifts their weight. */
  whole?: boolean;
  /** How the hands hold on to their thing while its owner looks at the player, listens or talks. Left out, both hang. */
  still?: Motion;
  /** Hands that are free to talk. */
  free?: Hands;
  /** Right and left: made when somebody appears. A hand hangs along -y with the thumb toward +x; the right palm looks along -z, the left one along +z. */
  holds?: () => [THREE.Object3D | null, THREE.Object3D | null];
  /** A pole in the right hand: its lower end stays on the ground, wherever the hand goes. */
  pole?: boolean;
  /** Called for every picture while they are near: what comes out of a bottle, what is there only some of the time. `t` is the time in the loop, or -1 while they do not work. */
  live?: (g: Game, q: Person, people: People, t: number, dt: number) => void;
}

// ------------------------------------------------------------------ things --
/** Where the middle of a fist is, for things that go through it along x: the right one, or with 1 the left one. */
const FIST = (side: 0 | 1) => [-0.066, side ? 0.036 : -0.036] as const;
const made = (f: (S: Shape) => void, both = false) => { const S = new Shape(); f(S); const m = solid(S, both); m.castShadow = false; return m; };
const V = new THREE.Vector3(), UP = new THREE.Vector3();

/** Paper cup with a lid. */
const cup = () => made((S) => { const [y, z] = FIST(0); S.tube([[-0.058, y, z], [0.05, y, z]], [0.027, 0.037], 14, 0xf1ece0); S.tube([[-0.03, y, z], [0.018, y, z]], [0.0325, 0.0365], 14, 0x8a6a4a, 0, false); S.tube([[0.05, y, z], [0.057, y, z], [0.064, y, z]], [0.0395, 0.0395, 0.034], 14, 0x33302d); });
/** Open on the palm of the left hand; shut when `set` says so. */
function book() {
  const g = new THREE.Group(), y0 = -0.17, y1 = -0.01, open = made((S) => {
    for (const k of [1, -1]) { const x = 0.108 * k, a = [0.012, 0.03], b = [0.012 + x, 0.05]; const q = (lift: number, c: number, inset = 0) => { const P = [[a[0], y0 + inset, a[1] + lift], [b[0] - inset * k, y0 + inset, b[1] + lift], [b[0] - inset * k, y1 - inset, b[1] + lift], [a[0], y1 - inset, a[1] + lift]]; S.quad(P[0], P[1], P[2], P[3], c); S.quad(P[3], P[2], P[1], P[0], c); }; q(0, 0x7d3a34); q(0.009, 0xf3ecdc, 0.006); for (let i = 0; i < 7; i++) { const u = -0.03 - i * 0.018, w = i === 6 ? 0.45 : 0.82; S.quad([a[0] + 0.012 * k, u - 0.003, a[1] + 0.0125], [a[0] + 0.012 * k + x * w * 0.88, u - 0.003, a[1] + 0.0125 + 0.0176 * w], [a[0] + 0.012 * k + x * w * 0.88, u, a[1] + 0.0125 + 0.0176 * w], [a[0] + 0.012 * k, u, a[1] + 0.0125], 0x9b9384); } }
  }, true), shut = made((S) => { S.box(0.01, -0.09, 0.034, 0.11, 0.16, 0.026, 0x7d3a34); S.box(0.014, -0.09, 0.034, 0.108, 0.152, 0.018, 0xf3ecdc); });
  g.add(open, shut); g.userData.set = (on: boolean) => { open.visible = on; shut.visible = !on; }; g.userData.set(true);
  return g;
}
/** A pole that stands on its lower end: drawn upward from x = 0. */
function pole(f: (S: Shape, y: number, z: number) => void) { const g = new THREE.Group(), [y, z] = FIST(0), m = made((S) => f(S, y, z)); m.name = 'pole'; g.add(m); return g; }
const broom = () => pole((S, y, z) => { S.tube([[0.12, y, z], [1.38, y, z]], [0.0125, 0.0115], 8, 0xb98f4c); S.box(0.115, y, z, 0.05, 0.05, 0.34, 0x6b4a2e); for (let i = 0; i < 9; i++) { const o = -0.15 + i * 0.0375; S.beam([0.1, y, z + o], [0.0, y - 0.02, z + o * 1.14], 0.03, i % 2 ? 0xc9a659 : 0xb8954a); } });
const fork = () => pole((S, y, z) => { S.tube([[0.3, y, z], [1.36, y, z]], [0.0135, 0.0125], 8, 0xa97f4a); S.tube([[0.24, y, z], [0.34, y, z]], [0.012, 0.018], 7, 0x5b6167); for (const o of [-0.075, 0, 0.075]) S.tube([[0.25, y, z], [0.2, y - 0.012, z + o], [0.0, y - 0.03, z + o * 1.05]], [0.007, 0.0065, 0.003], 5, 0x6d7479, M.GLOSS); });
/** The same word on both sides, which saves turning it. */
function paddle() {
  const g = pole((S, y, z) => { S.tube([[0, y, z], [2.3, y, z]], [0.014, 0.014], 8, 0xd9d4c6); S.tube([[2.13, y - 0.006, z], [2.13, y + 0.006, z]], [0.25, 0.25], 8, 0xe8641f); }), pole0 = g.children[0], [y, z] = FIST(0);
  for (const k of [1, -1]) { const p = panel(paint(256, 128, (c, w, h) => { c.fillStyle = '#e8641f'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1f21'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 104px ${DISPLAY}`; c.fillText('SLOW', w / 2, h * 0.55); }), 0.38, 0.19, 0.15); p.position.set(2.13, y - 0.0075 * k, z); p.rotation.set(0, 0, (-Math.PI / 2) * k); if (k < 0) p.scale.y = -1; p.castShadow = false; pole0.add(p); }
  return g;
}
const watch = () => made((S) => { S.tube([[0.012, -0.082, -0.028], [0.012, -0.082, -0.042]], [0.027, 0.027], 16, 0xc9cdd0, M.GLOSS); S.tube([[0.012, -0.082, -0.0422], [0.012, -0.082, -0.0432]], [0.022, 0.022], 16, 0xfaf6ea); S.beam([0.012, -0.082, -0.044], [0.02, -0.068, -0.044], 0.003, 0xc0392f); S.tube([[0.038, -0.07, -0.035], [0.05, -0.063, -0.035]], [0.006, 0.006], 7, 0x8b9296, M.GLOSS); S.tube([[-0.012, -0.095, -0.035], [-0.05, -0.08, -0.03], [-0.07, -0.02, -0.03], [-0.06, 0.05, -0.02]], [0.003, 0.003, 0.003, 0.002], 4, 0xb5342c); });
const clip = () => made((S) => { S.box(0.015, -0.13, 0.034, 0.225, 0.31, 0.006, 0x8a6a45); S.box(0.015, -0.14, 0.0385, 0.2, 0.26, 0.003, 0xf5f2ea); S.box(0.015, 0.012, 0.042, 0.08, 0.026, 0.012, 0x9aa1a5, M.GLOSS); for (let i = 0; i < 8; i++) S.box(0.0 + (i % 3) * 0.006, -0.05 - i * 0.026, 0.0405, 0.15 - (i % 3) * 0.03, 0.004, 0.001, 0x55616b); });
const pen = () => made((S) => S.tube([[0.03, -0.1, -0.02], [0.012, -0.165, -0.052]], [0.0045, 0.003], 6, 0x24406e));
const radio = () => made((S) => { const [y, z] = FIST(0); S.box(0.01, y, z, 0.13, 0.034, 0.055, 0x24282b); S.box(0.045, y - 0.0175, z, 0.04, 0.002, 0.04, 0x4b5257); S.tube([[0.075, y, z + 0.017], [0.2, y, z + 0.017]], [0.006, 0.004], 6, 0x1a1d1f); S.tube([[0.075, y, z - 0.014], [0.088, y, z - 0.014]], [0.007, 0.007], 7, 0xe08a1e); });
const crumbs = () => made((S) => { const [y, z] = FIST(1); S.box(0.03, y, z + 0.004, 0.17, 0.075, 0.052, 0xb99463, 0, 'r'); S.box(-0.02, y, z + 0.004, 0.05, 0.077, 0.054, 0xa9844f); }, true);
const rag = () => made((S) => { const P = [[-0.05, -0.05, -0.035], [0.07, -0.06, -0.045], [0.09, -0.15, -0.05], [-0.03, -0.17, -0.03]], Q = [[-0.03, -0.17, -0.03], [0.09, -0.15, -0.05], [0.06, -0.24, -0.02], [-0.05, -0.23, -0.055]]; S.quad(P[0], P[1], P[2], P[3], 0xb5473d); S.quad(Q[0], Q[1], Q[2], Q[3], 0xa53f36); S.ball(0.01, -0.07, -0.04, 0.045, 0.03, 0.022, 7, 0xb5473d); }, true);
const bottle = () => made((S) => { const [y, z] = FIST(0); S.tube([[-0.2, y, z], [-0.07, y, z], [-0.045, y, z], [0.03, y, z]], [0.038, 0.038, 0.016, 0.014], 12, 0x7fb48c, M.GLOSS); S.box(0.045, y - 0.02, z, 0.028, 0.075, 0.026, 0xf1efe8); S.box(0.014, y - 0.042, z, 0.055, 0.012, 0.014, 0xd8432f); });
/** Iron plates of the scoreboard, dark green with a white number. */
function plate() { const g = new THREE.Group(); g.add(made((S) => S.box(0, -0.09, -0.17, 0.34, 0.012, 0.3, 0x24483a))); for (const k of [1, -1]) { const p = sign('7', 0.26, 0.3, '#f4f1ea', '#24483a'); p.position.set(0, -0.09 - 0.008 * k, -0.17); p.rotation.set(0, 0, (-Math.PI / 2) * k); if (k < 0) p.scale.y = -1; p.castShadow = false; g.add(p); } return g; }

/** Something that has a certain place at one moment of a movement: `at` in the frame of the figure, lying the way it was built. From there on it goes with that hand. */
const SPOT = new Body(), HAND = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1), QH = new THREE.Quaternion();
function placed(o: THREE.Object3D, m: Motion, t: number, side: 0 | 1, at: [number, number, number]) {
  const g = new THREE.Group(), j = side ? B.handL : B.handR; m.sample(t, SPOT); SPOT.solve();
  HAND.compose(V.fromArray(SPOT.p, j * 3), QH.fromArray(SPOT.w, j * 4), ONE).invert(); HAND.multiply(new THREE.Matrix4().makeTranslation(...at)).decompose(o.position, o.quaternion, V); g.add(o); return g;
}
/** Turn something in a hand up or down until a point of it lies on the ground, wherever the ground is: sand has hills. */
const TIP = new THREE.Vector3(), SIDE = new THREE.Vector3();
function skim(g: Game, o: THREE.Object3D, at: THREE.Vector3, scale: number) {
  const c = o.children[0], p = TIP.copy(at).applyQuaternion(c.quaternion).add(c.position).multiplyScalar(scale).applyQuaternion(o.quaternion).add(o.position), dx = p.x - o.position.x, dz = p.z - o.position.z, l = Math.hypot(dx, dz), s = g.world?.surface(p.x, p.z);
  if (!s || l < 0.2 || s.water) return;
  const was = Math.atan2(p.y - o.position.y, l), want = Math.atan2(s.y + 0.03 - o.position.y, Math.hypot(l, p.y - o.position.y)), a = Math.max(-0.35, Math.min(0.35, want - was));
  o.quaternion.premultiply(QH.setFromAxisAngle(SIDE.set(-dz / l, 0, dx / l), a));
}
const binoculars = () => placed(made((S) => { const C = 0x25292b; for (const s of [1, -1]) { S.tube([[-0.045, 0, s * 0.036], [0.02, 0, s * 0.038], [0.095, 0, s * 0.043]], [0.021, 0.024, 0.034], 9, C); S.disc(0.098, 0, s * 0.043, 0.027, 9, 0x5a6f8a, M.GLASS); } S.box(0.012, 0.006, 0, 0.055, 0.024, 0.045, C); }), H.BIRDS, 0, 0, [0.172, 1.59, 0]);
/** A stick with a box and a ring, 0.9 m ahead of the figure and flat over the sand. `COIL` is the middle of the ring. */
const COIL = new THREE.Vector3(0.98, 0.015, 0);
const detector = () => placed(made((S) => {
  const grey = 0x3a4045, z = 0, x0 = -0.2, k = -0.77 / 0.64, y = (x: number) => 0.985 + (x - 0.17) * k - 0.03, e = 0.92;
  S.tube([[x0 + 0.13, y(x0 + 0.13), z], [0.3, y(0.3), z], [e, y(e), z]], [0.013, 0.013, 0.011], 7, grey); S.tube([[0.2, y(0.2) + 0.02, z], [0.215, y(0.215) + 0.1, z]], [0.014, 0.014], 6, 0x1d2023);
  S.box(0.31, y(0.31) + 0.05, z, 0.12, 0.05, 0.075, 0xd9a33a); S.box(0.31, y(0.31) + 0.077, z, 0.07, 0.006, 0.05, 0x2f4a3c, M.LIT);
  const h = y(e) - 0.015; S.tube(Array.from({ length: 17 }, (_, i) => [e + 0.06 + Math.cos(i * 0.3927) * 0.15, h, z + Math.sin(i * 0.3927) * 0.13]), Array(17).fill(0.017), 6, 0x24282b, 0, false); S.tube([[e - 0.07, h, z], [e + 0.19, h, z]], [0.012, 0.012], 5, 0x24282b); S.tube([[e + 0.06, h, z - 0.11], [e + 0.06, h, z + 0.11]], [0.012, 0.012], 5, 0x24282b);
}), H.DETECT_STILL, 0, 1, [0, 0, -0.21]);
/** Racket along the fingers, strings where the palm looks, and a ball. */
function racket() {
  const g = made((S) => { S.tube([[0, 0.12, -0.034], [0, -0.13, -0.034], [0, -0.2, -0.034]], [0.0165, 0.0165, 0.012], 8, 0x2b2f33); for (const s of [1, -1]) S.tube([[0, -0.19, -0.034], [s * 0.05, -0.29, -0.034], [s * 0.085, -0.33, -0.034]], [0.0085, 0.0085, 0.0095], 6, 0x3f6f9a); S.tube(Array.from({ length: 21 }, (_, i) => [Math.sin(i * Math.PI / 10) * 0.127, -0.45 - Math.cos(i * Math.PI / 10) * 0.158, -0.034]), Array(21).fill(0.0095), 6, 0x3f6f9a, 0, false); for (let i = -4; i <= 4; i++) { const a = i * 0.026, l = 0.152 * Math.sqrt(1 - (a / 0.13) ** 2), c = i * 0.033, d = 0.122 * Math.sqrt(1 - (c / 0.16) ** 2); S.beam([a, -0.45 - l, -0.034], [a, -0.45 + l, -0.034], 0.0022, 0xe9ecec); S.beam([-d, -0.45 + c, -0.034], [d, -0.45 + c, -0.034], 0.0022, 0xe9ecec); } }), o = new THREE.Group(), ball = made((S) => S.ball(0, 0, 0, 0.033, 0.033, 0.033, 10, 0xd3e04a));
  ball.name = 'ball'; o.add(g, ball); return o;
}
const juggled = (q: Person, people: People, t: number) => {
  const o = q.holds?.[0], ball = o?.children.find((c) => c.name === 'ball');
  if (!o || !ball) return;
  const u = t < 0 ? 1e3 : t % H.JUGGLE_ROUND, last = H.BOUNCE * H.BOUNCES, w = (u / H.BOUNCE) % 1, up = QH.copy(o.quaternion).invert();
  ball.visible = t >= 0;
  if (u < last || u > H.JUGGLE_ROUND) { ball.position.set(0.012 * Math.sin(Math.floor(u / H.BOUNCE) * 1.7), -0.45, -0.034).add(V.set(0, 0.04 + 4 * 0.46 * w * (1 - w), 0).applyQuaternion(up)); return; } // Galileo: up and down in 0.62 s is 46 cm
  people.hand(q, 1, V); o.worldToLocal(V); ball.position.copy(V);
};
const tickets = () => made((S) => { const y = -0.1, z = 0.05; S.tube([[-0.013, y, z], [0.013, y, z]], [0.042, 0.042], 16, 0xd6a441); S.tube([[-0.0135, y, z], [0.0135, y, z]], [0.012, 0.012], 10, 0x6b4a2e); S.quad([-0.012, y - 0.04, z + 0.01], [0.012, y - 0.04, z + 0.01], [0.012, y - 0.075, z + 0.045], [-0.012, y - 0.075, z + 0.045], 0xe8c06a); }, true);
const ticket = () => made((S) => { S.quad([-0.014, -0.1, -0.03], [0.014, -0.1, -0.03], [0.014, -0.165, -0.034], [-0.014, -0.165, -0.034], 0xe8c06a); }, true);

// ------------------------------------------------------------------ trades --
const once = (list: readonly number[], round: number, t: number, dt: number) => list.some((k) => { const u = ((t % round) - k + round) % round; return u < dt; });
export const TRADES = {
  coffee: { work: H.COFFEE, still: H.CUP_STILL, free: 'left', holds: () => [cup(), null] },
  read: { work: H.READ, still: H.BOOK_STILL, free: 'right', holds: () => [null, book()], live: (_g, q, _p, t) => (q.holds?.[1]?.userData.set as ((on: boolean) => void) | undefined)?.(t >= 0) },
  sweep: { work: H.SWEEP, whole: true, still: H.POLE_STILL, free: 'left', holds: () => [broom(), null], pole: true },
  lean: { work: H.LEAN_ON, still: H.POLE_STILL, free: 'left', holds: () => [fork(), null], pole: true },
  flag: { work: H.FLAGGING, still: H.POLE_STILL, free: 'left', holds: () => [paddle(), null], pole: true },
  list: { work: H.LIST, still: H.BOARD_STILL, free: 'right', holds: () => [pen(), clip()] },
  time: { work: H.TIME, still: H.WATCH_STILL, free: 'left', holds: () => [watch(), null] },
  call: { work: H.CALL, still: H.WATCH_STILL, free: 'left', holds: () => [phone(), null] },
  radio: { work: H.RADIO, still: H.CUP_STILL, free: 'left', holds: () => [radio(), null] },
  dome: { work: H.DOME, free: 'both' }, welcome: { work: H.WELCOME, free: 'both' },
  crumbs: { work: H.CRUMBS, still: H.BOOK_STILL, free: 'right', holds: () => [null, crumbs()], live: (g, q, p, t, dt) => { if (t >= 0 && once([1.62, 8.0], 15.8, t, dt)) { p.hand(q, 0, V); g.fx.burst(V.x, V.y, V.z, 7, 0.9, { color: [0xe7cf9c, 0xd9b877], size: 0.016, life: 0.7, up: 1.1, fall: 9, alpha: 0.95 }); } } },
  rag: { work: H.RAG, still: H.WATCH_STILL, free: 'left', holds: () => [rag(), null] },
  leaves: { work: H.LEAVES, still: H.CUP_STILL, free: 'left', holds: () => [bottle(), null], live: (g, q, p, t, dt) => { if (t >= 0 && once(H.SPRAYS, H.SPRAY_ROUND, t, dt)) { p.hand(q, 0, V); const f = -Math.sin(q.yaw), k = -Math.cos(q.yaw); g.fx.burst(V.x + f * 0.14, V.y + 0.05, V.z + k * 0.14, 6, 0.5, { color: 0xe6f4f8, size: 0.03, life: 0.45, up: 0.1, fall: 0.6, alpha: 0.4 }); audio.hiss(5200, 0.7, 0.05 * audio.near(q.x, q.z, 9), 0.09); } } },
  plates: { work: H.PLATES, whole: true, free: 'both', holds: () => [plate(), null], live: (_g, q, _p, t) => { const o = q.holds?.[0]; if (o) o.visible = t >= 0 && H.PLATE_THERE(t); } },
  chess: { work: H.chess(0.45, 0.8), whole: true, free: 'right' }, minding: { work: H.minding(0.41), whole: true, free: 'right', holds: () => [phone(), null], live: (_g, q, _p, t) => { const o = q.holds?.[0], u = t % 26.3; if (o) o.visible = t >= 0 && u > 5.9 && u < 15.4; } },
  birds: { work: H.BIRDS, still: H.BIRDS_STILL, free: 'left', holds: () => [binoculars(), null] }, leash: { work: H.LEASH, still: H.LEASH_STILL, free: 'right' }, detect: { work: H.DETECT, still: H.DETECT_STILL, free: 'right', holds: () => [null, detector()], live: (g, q) => { const o = q.holds?.[1]; if (o) skim(g, o, COIL, q.scale); } },
  juggle: { work: H.JUGGLE, still: H.RACKET_STILL, free: 'left', holds: () => [racket(), null], live: (_g, q, p, t) => juggled(q, p, t) },
  tickets: { work: H.TICKETS, still: H.ROLL_STILL, free: 'right', holds: () => [ticket(), tickets()], live: (_g, q, _p, t) => { const o = q.holds?.[0], u = t % 18.2; if (o) o.visible = t >= 0 && u > H.TICKET_AT - 0.5 && u < H.TICKET_DOWN; } },
} satisfies Record<string, Trade>;
export type TradeName = keyof typeof TRADES;
export const tradeOf = (n: TradeName): Trade => TRADES[n];

/** Poles touch the ground. Call it after the people have been drawn. */
export function stand(q: Person) {
  const o = q.holds?.[0], m = o?.children.find((c) => c.name === 'pole');
  if (!o || !m) return;
  UP.set(1, 0, 0).applyQuaternion(o.quaternion); V.set(0, -0.066, -0.036).multiplyScalar(q.scale).applyQuaternion(o.quaternion).add(o.position);
  m.position.x = -Math.min(1.35, Math.max(0.3, (V.y - q.y) / q.scale / Math.max(0.5, UP.y)));
}
