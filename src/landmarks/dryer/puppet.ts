import * as THREE from 'three';
import { audio } from '../../core/audio';
import { keyed, Sketch } from '../../anim/modes';
import type { Pose } from '../../anim/solve';
import { M, PROP2, solid } from '../../game/art';
import { type Emote, EMOTES } from '../../game/emotes';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import { noise } from './score';

/** The gesture "Sock": it comes out of a pocket and goes over the right hand, and from then on there are two of them. It talks, looks around, looks at you and squeaks twice. */
const LENGTH = 8.2, ON: [number, number] = [0.98, 1.5], OFF: [number, number] = [7.15, 7.5];
/** Where the sock looks at you, in the frame of the figure: toward the camera. Set before every pose. */
const YOU: [number, number, number] = [-1, 0.1, 0.2];
/** Seconds at which it says something, with the height of the tone, and at which it squeaks. */
const SAYS: [number, number][] = [[2.02, 640], [2.2, 760], [2.36, 700], [2.62, 880], [2.78, 660], [2.95, 740], [3.1, 990]], SQUEAKS = [5.62, 6.22];

/** The right wrist: time, place, where the fingers point, where the palm faces. The last two columns are for the head of the figure: to the side, and down. */
const WRIST: number[][] = [
  [0, 0.05, 0.87, 0.27, 0.05, -1, 0.05, 0, 0, -1, 0, 0.05], [0.5, 0.3, 1.12, 0.2, 0.12, 1, -0.05, 0, 0, -1, -0.15, 0.3], [1.0, 0.3, 1.13, 0.2, 0.12, 1, -0.05, 0, 0, -1, -0.25, 0.26], [1.5, 0.29, 1.11, 0.21, 0.12, 1, -0.05, 0, 0, -1, -0.28, 0.3],
  [1.86, 0.17, 1.4, 0.39, 0.1, 0.12, -1, 0, -1, -0.1, -0.75, 0.0], [3.2, 0.17, 1.41, 0.39, 0.08, 0.12, -1, 0, -1, -0.1, -0.8, 0.0],
  [3.55, 0.17, 1.42, 0.4, 0.85, 0.05, 0.5, 0, -1, 0, -0.5, 0.0], [3.95, 0.17, 1.42, 0.4, 0.82, 0.05, 0.56, 0, -1, 0, -0.3, 0.0], [4.25, 0.18, 1.43, 0.38, 0.75, 0.35, -0.6, 0.2, -1, 0, 0.35, -0.05], [4.75, 0.18, 1.43, 0.38, 0.72, 0.4, -0.62, 0.2, -1, 0, 0.4, -0.08],
];
const o1: number[] = [], o2: number[] = [], S = new Sketch(), { sin, cos, max, min, exp, PI, hypot } = Math;
const ease = (t: number, a: number, b: number) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Left hand: to the pocket, out with the sock, down over the other hand; at the end the same the other way round. */
const OTHER: number[][] = [[0, 0.05, 0.865, -0.265], [0.34, 0.09, 0.94, -0.2], [0.52, 0.09, 0.93, -0.19], [0.92, 0.32, 1.37, 0.16], [1.02, 0.32, 1.36, 0.17], [1.48, 0.28, 0.99, 0.17], [1.72, 0.24, 0.95, 0.02], [2.2, 0.06, 0.87, -0.26], [6.75, 0.06, 0.87, -0.26], [7.1, 0.28, 1.0, 0.16], [7.45, 0.32, 1.38, 0.15], [7.95, 0.09, 0.94, -0.2], [8.3, 0.05, 0.865, -0.265]];

/** How far it opens what would be a mouth. */
export function gape(t: number) { let k = 0; for (const [s] of SAYS) k = max(k, t > s && t < s + 0.16 ? sin(((t - s) / 0.16) * PI) * 0.7 : 0); for (const s of SQUEAKS) k = max(k, t > s && t < s + 0.34 ? sin(((t - s) / 0.34) * PI) : 0); return k; }

function pose(t: number): Pose {
  S.rest(); const p = S.p, w = keyed(WRIST, min(t, 4.75), o1), l = keyed(OTHER, t, o2);
  // From 4.8 on it has seen you. It takes it a moment to believe it.
  const you = ease(t, 4.78, 5.1) * (1 - ease(t, 6.7, 7.05)), up = ease(t, 6.7, 7.05), hop = SQUEAKS.reduce((s, q) => s + (t > q ? 0.05 * exp(-(t - q) * 7) * sin(min(PI, (t - q) * 14)) : 0), 0), mix = (i: number, v: number, top: number) => { const a = w[i] + (v - w[i]) * you; return a + (top - a) * up; };
  const talk = gape(t) * (t < 4 ? 0.22 : 0.3), breath = 0.006 * sin(t * 2.1);
  S.hand(0, mix(1, 0.2 + YOU[0] * 0.08, 0.3), mix(2, 1.45, 1.12) + hop + breath, mix(3, 0.4 + max(0, YOU[2]) * 0.05, 0.2));
  S.tips(0, mix(4, YOU[0], 0.12), mix(5, YOU[1], 1) + talk, mix(6, YOU[2], -0.05)).palm(0, mix(7, 0, 0), mix(8, -1, 0), mix(9, 0, -1)).bend(0, -0.35, -1, 0.35);
  S.hand(1, l[1], l[2], l[3]); if ((t > 0.7 && t < 1.7) || (t > 6.95 && t < 7.7)) S.bend(1, -0.2, -0.6, -1);
  p.grip[0] = 0.08 + 0.1 * (1 - ease(t, 0.2, 0.5)); p.grip[1] = (t > 0.45 && t < 1.55) || (t > 7.05 && t < 7.9) ? 0.85 : 0.27;
  // The figure listens to it, looks where it looks, and then at you as well: over the shoulder, if you are behind.
  const face = w[10] + (max(-1.05, min(1.05, Math.atan2(-YOU[2], YOU[0]))) - w[10]) * you; p.face = face * (1 - up); p.look = (w[11] + (0 - w[11]) * you) * (1 - up); p.tilt = 0.09 * ease(t, 1.9, 2.4) * (1 - ease(t, 3.2, 3.6)) * sin(t * 2.6); if (t > 3.12 && t < 3.6) p.look += 0.16 * sin(((t - 3.12) / 0.48) * PI); // it nods
  p.twist = 0.1 * p.face; p.lean = 0.02 + 0.03 * ease(t, 1.7, 2.1) * (1 - you); p.hip[2] = 0.018 * sin(t * 0.9); p.hips[2] = -0.03 * sin(t * 0.9); p.shrug[0][0] = 0.1 * ease(t, 1.5, 1.9) * (1 - up);
  return p;
}

/** The knitting, from the cuff at 0 to the toe at 1: where a colour begins and ends, and rings in between. Colours meet in two rings, so that they stay sharp. */
const CREAM = 0xfbf2dd, RED = 0xdc2f2b, KNIT: readonly (readonly [from: number, to: number, rings: number, color: number])[] = [[0, 0.07, 2, 0xe9dfc9], [0.07, 0.15, 2, CREAM], [0.15, 0.24, 2, RED], [0.24, 0.31, 2, CREAM], [0.31, 0.4, 2, RED], [0.4, 0.56, 11, CREAM], [0.56, 0.79, 5, CREAM], [0.79, 0.9, 3, RED], [0.9, 1, 5, RED]];
const LINE: number[] = KNIT.flatMap(([a, b, n]) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1))), RINGS = LINE.length, SIDES = 16, /** The heel is a patch of its own on top: rows and columns. */ HR = 9, HC = 10;
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3(), E = new THREE.Vector3(), F = new THREE.Vector3(), N = new THREE.Vector3(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), T = new THREE.Quaternion();
/** The sock on the arm: a tube through elbow, wrist and fingers, made anew for every picture from where the bones are. */
class Tube extends THREE.Mesh<THREE.BufferGeometry, THREE.Material> {
  /** How far it is pulled over, 0 to 1, and how far the toe opens. */
  over = 0; open = 0;
  constructor(private g: Game) {
    const q = new THREE.BufferGeometry(), tube = RINGS * (SIDES + 1), n = tube + HR * (HC + 1), col = new Uint8Array(n * 4), idx: number[] = []; let ring = 0;
    for (const [, , m, color] of KNIT) for (let i = 0; i < m; i++, ring++) for (let j = 0; j <= SIDES; j++) {
      const k = ring * (SIDES + 1) + j; col.set([(color >> 16) & 255, (color >> 8) & 255, color & 255, M.FABRIC], k * 4);
      if (i && j) idx.push(k - SIDES - 2, k - SIDES - 1, k, k - SIDES - 2, k, k - 1);
    }
    for (let i = 0; i < HR; i++) for (let j = 0; j <= HC; j++) { const k = tube + i * (HC + 1) + j; col.set([(RED >> 16) & 255, (RED >> 8) & 255, RED & 255, M.FABRIC], k * 4); if (i && j) idx.push(k - HC - 2, k - HC - 1, k, k - HC - 2, k, k - 1); }
    q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); q.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); q.setAttribute('pcol', new THREE.BufferAttribute(col, 4, true)); q.setIndex(idx);
    super(q, PROP2); this.frustumCulled = false; this.castShadow = this.receiveShadow = true;
  }
  /** The renderer asks for this once the figure stands in its pose, so that hand and sock never part. */
  override updateMatrixWorld(force?: boolean) { if (this.visible) this.knit(); super.updateMatrixWorld(force); }
  knit() {
    const fig = this.g.avatar, w = fig.joint('handR'), e = fig.joint('foreR'), P = this.geometry.getAttribute('position') as THREE.BufferAttribute, O = this.geometry.getAttribute('normal') as THREE.BufferAttribute, k = this.over, bend = this.open * 0.55; Q.copy(fig.hand(0).quaternion);
    A.fromArray(e); B.fromArray(w); const tip = D.set(0, -1, 0).applyQuaternion(Q).clone(), back = C.set(0, 0, 1).applyQuaternion(Q).clone(), arm = A.sub(B).normalize().clone(); // along the fingers, out of the back of the hand, up the arm
    /** A place on its middle line, in metres from the wrist: below 0 on the arm, above it on the hand. */
    const at = (s: number, out: THREE.Vector3) => { if (s < 0) return out.copy(B).addScaledVector(arm, -s); const q = max(0, s - 0.09); return out.copy(B).addScaledVector(tip, min(s, 0.09) + q * cos(bend)).addScaledVector(back, q * sin(bend)); };
    const from = 0.2 - 0.375 * k, to = 0.205; // it begins at the finger tips
    // Where the wrist bends, the cloth of the arm and the cloth of the hand meet in a crease: neither goes through the plane between them.
    const crease = N.copy(tip).sub(arm).normalize().clone(), mid = at(0, new THREE.Vector3()).add(at(-0.028, E)).add(at(0.028, F)).multiplyScalar(1 / 3), put = (n: number, s: number, x: number, y: number, z: number) => { V.set(x, y, z); const d = (V.x - mid.x) * crease.x + (V.y - mid.y) * crease.y + (V.z - mid.z) * crease.z; if (s < 0 ? d > 0 : d < 0) V.addScaledVector(crease, -d); P.setXYZ(n, V.x, V.y, V.z); };
    for (let i = 0; i < RINGS + HR; i++) {
      const heeled = i >= RINGS, e1 = heeled ? ((i - RINGS) / (HR - 1)) * 2 - 1 : 0, v = heeled ? 0.4 : LINE[i], s = heeled ? from + (to - from) * (0.45 + 0.11 * e1) : from + (to - from) * v, /* the heel comes along with the cloth, and ends up on the wrist */ m0 = heeled ? HC : SIDES; at(s, A); at(s - 0.028, E); at(s + 0.028, F); A.add(E).add(F).multiplyScalar(1 / 3); const dir = F.sub(E).normalize(), u = E.copy(back).applyQuaternion(T.setFromUnitVectors(tip, dir)), r = C.crossVectors(dir, u); // the back of the hand, carried along: a wrist can bend by more than a right angle
      const end = max(0, (v - 0.88) / 0.12), round = Math.sqrt(max(0, 1 - end * end)), hand = min(1, max(0, (s + 0.02) / 0.06)), cuff = v < 0.07 ? 0.007 : 0, wide = (0.05 + 0.017 * hand + cuff) * round + (heeled ? 0.0055 : 0), deep = (0.05 - 0.010 * hand + cuff) * round + (heeled ? 0.0055 : 0), heel = 0.03 * exp(-(((s + 0.002) / 0.036) ** 2)) * k, thumb = 0.026 * exp(-(((s - 0.065) / 0.062) ** 2)) * k, aside = 0.019 * exp(-(((s - 0.055) / 0.055) ** 2)) * k;
      for (let j = 0; j <= m0; j++) { const q = heeled ? PI / 2 + ((j / HC) * 2 - 1) * 1.05 * Math.sqrt(1 - e1 * e1 * 0.96) : (j / SIDES) * PI * 2, c = sin(q), z = cos(q), h = deep + (c > 0 ? heel * c : -thumb * c), W = wide + (z < 0 ? -aside * z : 0), n = heeled ? RINGS * (SIDES + 1) + (i - RINGS) * (HC + 1) + j : i * (SIDES + 1) + j, a = u.x * c + r.x * z, b = u.y * c + r.y * z, d = u.z * c + r.z * z; put(n, s, A.x + u.x * c * h + r.x * z * W, A.y + u.y * c * h + r.y * z * W, A.z + u.z * c * h + r.z * z * W); const m = end * end; O.setXYZ(n, a * (1 - m) + dir.x * m, b * (1 - m) + dir.y * m, d * (1 - m) + dir.z * m); }
    }
    P.needsUpdate = O.needsUpdate = true;
  }
}

/** The same sock with nobody in it. Out of the pocket and back into it, it hangs from the left hand, flat, and swings after it. */
class Limp extends THREE.Group {
  /** How much of it is out of the pocket, 0 to 1. */
  out = 0;
  private was: THREE.Vector3 | null = null; private sx = 0; private sz = 0;
  constructor(private g: Game) {
    super(); const S = new Shape(), n = 8, way: readonly (readonly [x: number, y: number, half: number, color: number])[] = [[0, 0.035, 0.036, 0xe9dfc9], [0, 0.012, 0.036, CREAM], [0.002, -0.014, 0.034, RED], [0, -0.042, 0.034, CREAM], [-0.002, -0.064, 0.034, RED], [0, -0.092, 0.034, CREAM], [0.005, -0.112, 0.035, RED], [0.024, -0.142, 0.037, CREAM], [0.052, -0.158, 0.035, CREAM], [0.08, -0.166, 0.034, RED], [0.108, -0.168, 0.022, RED], [0.116, -0.168, 0.004, RED]];
    const ring = (i: number) => { const [x, y, h] = way[i], p = way[max(0, i - 1)], q = way[min(way.length - 1, i + 1)], l = hypot(q[0] - p[0], q[1] - p[1]), u = -(q[1] - p[1]) / l, v = (q[0] - p[0]) / l; return Array.from({ length: n }, (_, k) => { const a = (k / n) * PI * 2; return [x + u * cos(a) * h, y + v * cos(a) * h, sin(a) * 0.011]; }); };
    for (let i = 0; i + 1 < way.length; i++) { const a = ring(i), b = ring(i + 1); for (let k = 0; k < n; k++) { const m = (k + 1) % n; S.quad(a[k], b[k], b[m], a[m], way[i][3], M.FABRIC, true); } }
    this.add(solid(S)); this.rotation.order = 'YXZ';
  }
  private palm(o: THREE.Vector3) { const A0 = this.g.avatar, w = A0.joint('handL'); return o.set(0, -0.07, 0).applyQuaternion(A0.hand(1).quaternion).add(V.set(w[0], w[1], w[2])); }
  /** What hangs comes after. */
  swing(dt: number) { const p = this.palm(new THREE.Vector3()), k = min(1, dt * 11), turn = (v: number) => max(-0.8, min(0.8, v * 0.3)); if (this.was && dt > 0) { this.sx += (turn((p.x - this.was.x) / dt) - this.sx) * k; this.sz += (turn((p.z - this.was.z) / dt) - this.sz) * k; } this.was = p; }
  rest() { this.was = null; this.sx = this.sz = 0; }
  override updateMatrixWorld(force?: boolean) { if (this.visible) { this.palm(this.position); this.scale.set(1, 0.2 + 0.8 * this.out, 1); this.rotation.set(this.sz, 0.85, -this.sx); this.updateMatrix(); } super.updateMatrixWorld(force); }
}

/** Its eyes: two buttons on the back of the hand, one a little loose. */
function buttons(): THREE.Object3D {
  const E = new Shape(); for (const [y, z, r] of [[-0.066, 0.025, 0.0205], [-0.071, -0.025, 0.0215]]) { const d = 0.043 + (z < 0 ? 0.004 : 0); E.ball(z, y, d, r, r, r * 0.6, 14, 0x241d44); E.ball(z - 0.0075, y + 0.0085, d + 0.0105, 0.006, 0.006, 0.0036, 6, 0xffffff); }
  const m = solid(E); m.castShadow = false; return m;
}

/** Put it on the wheel, and dress the hand while it runs. */
export function puppet(g: Game) {
  const sock: Emote = { id: 'sock', name: 'Sock', length: LENGTH, need: { quest: 'dryer', text: 'Dryer No. 7' }, icon: 'M7.5 21.5h6V13.6c0-1.2.9-2 2.1-2h1.6a3.6 3.6 0 0 0 0-7.2H11a4.6 4.6 0 0 0-3.5 4.4zM7.5 18.6h6M10.4 7.7v.01M13.8 7.4v.01M17 4.6c-1 .8-1.5 2-1.5 3.4s.5 2.6 1.5 3.4', pose };
  if (!EMOTES.some((e) => e.id === sock.id)) EMOTES.push(sock);
  let tube: Tube | null = null, limp: Limp | null = null, eyes: THREE.Object3D | null = null, last = 0; const v = new THREE.Vector3(), said = (t: number, a: number) => last < a && t >= a;
  g.each.push((dt) => {
    const m = g.emote, on = m?.e.id === 'sock', R = g.avatar.root;
    if (!on) { if (tube?.parent) { tube.removeFromParent(); limp!.removeFromParent(); limp!.rest(); eyes!.removeFromParent(); } last = 0; return; }
    const t = m.t; tube ??= new Tube(g); limp ??= new Limp(g); eyes ??= buttons();
    if (tube.parent !== R) { R.add(tube, limp); g.avatar.hand(0).add(eyes); }
    tube.over = ease(t, ON[0], ON[1]) * (1 - ease(t, OFF[0], OFF[1])); tube.open = gape(t); tube.visible = tube.over > 0.02; eyes.visible = tube.over > 0.82;
    limp.visible = (t > 0.46 && t < ON[0] + 0.08) || (t > OFF[1] - 0.05 && t < 7.94); limp.out = ease(t, 0.46, 0.66) * (1 - ease(t, 7.76, 7.94)); limp.swing(dt);
    // To the camera, as the hand sees it.
    v.copy(g.stage.camera.position); R.updateMatrixWorld(); R.worldToLocal(v); const d = hypot(v.x - 0.2, v.z - 0.4) || 1; YOU[0] = (v.x - 0.2) / d; YOU[1] = max(-0.3, min(0.6, (v.y - 1.5) / d)); YOU[2] = (v.z - 0.4) / d;
    if (last || t < 0.2) { const [x, z] = [g.player.x, g.player.z], L = audio.near(x, z, 9); for (const [s, f] of SAYS) if (said(t, s)) { audio.tone(f, 0.028 * L, 0.09, 'triangle', 0, 0.02, f * 1.16); audio.tone(f * 2.02, 0.008 * L, 0.07, 'sine', 0, 0.02, f * 2.2); } for (const s of SQUEAKS) if (said(t, s)) noise('squeeze', 0.75 * L); if (said(t, ON[0]) || said(t, OFF[0])) noise('fwip', 0.4 * L); if (said(t, 0.5) || said(t, 7.9)) audio.hiss(900, 0.7, 0.05 * L, 0.1, 0, 0.03); }
    last = t;
  });
}
