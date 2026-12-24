import * as THREE from 'three';
import { hat as wardrobe, type Scalp } from '../../anim/wardrobe';
import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { dry, shade } from '../bottle/glass';

const { sin, cos, PI } = Math;
type V = [number, number, number];
const SNOW = 0xf1f4f7, DIM = 0xdfe6ec, COAL = 0x1d1f22, FELT = 0x565b64, BAND = 0x8c2f2a, TWIG = 0x5b4433, CARROT = 0xe07a24;
/** Height of the eyes, for whoever looks at it. */
export const TALL = 1.36;

/** A felt hat that has been sat on: the crown leans back and to one side, its top has fallen in, and the front has a dent. The edge of the brim is at 0. */
function felt(S: Shape, x: number, y: number, z: number, k: number, color = FELT) {
  const n = 22, dark = 0x2f333a, ring = (r: number, h: number, dent = 0, fold = 0): V[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI, e = dent * Math.max(0, cos(a - 0.55)) ** 2.5, c = Math.abs(sin(a)); return [x + (cos(a) * r * (1 - e * 0.6) - h * 0.17) * k, y + (h * (1 - e * 0.25) - fold * (1 - c) * 0.05 + (r > 0.2 ? 0.024 * sin(a * 2 + 0.9) + 0.012 * sin(a * 3) : 0)) * k, z + (sin(a) * r * (1 - e * 0.35) + h * 0.13) * k]; });
  const rows: [V[], number][] = [[ring(0.255, 0), color], [ring(0.262, 0.012), color], [ring(0.160, 0.016), BAND], [ring(0.157, 0.052, 0.05), color], [ring(0.150, 0.10, 0.7), color], [ring(0.139, 0.155, 0.85, 0.5), color], [ring(0.112, 0.178, 0.5, 1), color], [ring(0.066, 0.152, 0.2, 1), dark], [ring(0.012, 0.118, 0, 0.8), dark]];
  for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i < n; i++) { const [a, c] = rows[r], [b] = rows[r + 1], j = (i + 1) % n; S.quad(a[j], a[i], b[i], b[j], c, M.FABRIC); }
  const under = ring(0.255, 0), inner = ring(0.15, 0.004); for (let i = 0; i < n; i++) { const j = (i + 1) % n; S.quad(under[i], under[j], inner[j], inner[i], dark, M.FABRIC); }
}

/** Into the Look tab. */
export const dented = () => wardrobe({ id: 'dented', name: 'Dented hat', color: FELT, need: { quest: 'snowman', text: '???' } }, (S, on: Scalp) => felt(S, on.x - 0.004, on.y + on.up * 0.42, 0, (on.side + 0.016) / 0.152), { hair: 'under' });

function snowballs(S: Shape) {
  // Three balls that somebody has rolled and patted: none quite round, none quite above the other.
  S.ball(0, 0.30, 0, 0.355, 0.325, 0.345, 18, SNOW); S.ball(-0.012, 0.76, 0.014, 0.262, 0.245, 0.255, 16, SNOW); S.ball(0.006, 1.115, -0.010, 0.188, 0.182, 0.184, 16, SNOW);
  for (const [x, y, z, r] of [[-0.12, 0.34, -0.12, 0.215], [0.02, 0.585, -0.10, 0.155], [-0.06, 0.59, 0.08, 0.165], [0.01, 0.975, 0.03, 0.125], [-0.04, 0.965, -0.05, 0.125]]) S.ball(x, y, z, r, r * 0.8, r, 12, 0xebeff3);
}
const twig = (S: Shape, p: V[], r = 0.011) => S.tube(p, p.map((_, i) => r * (1 - (0.45 * i) / (p.length - 1))), 5, TWIG);

/** An ordinary snowman. x is the way it looks. */
export class Body {
  readonly root = new THREE.Group();
  private still = new THREE.Group(); private arms: THREE.Object3D; private hold: THREE.Object3D; readonly carrot: THREE.Object3D; readonly shades: THREE.Object3D; readonly ticket: THREE.Object3D; private card: THREE.Object3D; private heap: THREE.Group; readonly dark: THREE.Mesh; private foot: THREE.Object3D;

  constructor(card: THREE.Object3D) {
    const S = new Shape(), A = new Shape(), H = new Shape(), C = new Shape(), G = new Shape(), T = new Shape(), P = new Shape(), K = new Shape();
    snowballs(S);
    S.ball(0.176, 1.152, 0.068, 0.020, 0.024, 0.024, 7, COAL); S.ball(0.172, 1.171, -0.074, 0.018, 0.022, 0.023, 7, COAL); // never quite level
    for (const [i, y] of [[0, 1.030], [1, 1.021], [2, 1.019], [3, 1.024], [4, 1.034]] as const) S.ball(0.166 + 0.008 * sin(i * 0.78), y, 0.052 - i * 0.027, 0.010, 0.010, 0.011, 5, COAL);
    for (const [y, z, x] of [[0.88, 0.010, 0.214], [0.77, 0.004, 0.252], [0.655, 0.016, 0.226]]) S.ball(x, y, z, 0.018, 0.024, 0.024, 6, COAL);
    felt(S, 0.004, 1.232, -0.004, 0.98);
    // Arms of twigs: they hang a little, one with a bend.
    twig(A, [[0, 0.83, 0.22], [0.05, 0.78, 0.38], [0.09, 0.80, 0.50], [0.12, 0.76, 0.60]]); twig(A, [[0.09, 0.80, 0.50], [0.15, 0.82, 0.57]], 0.007); twig(A, [[0.09, 0.80, 0.50], [0.07, 0.74, 0.60]], 0.007);
    twig(A, [[0, 0.83, -0.22], [0.02, 0.84, -0.40], [0.10, 0.77, -0.56]]); twig(A, [[0.02, 0.84, -0.40], [0.00, 0.80, -0.53]], 0.007);
    // And with something held out.
    twig(H, [[0.02, 0.83, 0.21], [0.17, 0.77, 0.33], [0.36, 0.84, 0.26], [0.46, 0.86, 0.20]]); twig(H, [[0.36, 0.84, 0.26], [0.47, 0.82, 0.23]], 0.007); twig(H, [[0.36, 0.84, 0.26], [0.45, 0.90, 0.26]], 0.006);
    twig(H, [[0, 0.83, -0.22], [0.02, 0.84, -0.40], [0.10, 0.77, -0.56]]); twig(H, [[0.02, 0.84, -0.40], [0.00, 0.80, -0.53]], 0.007);
    C.tube([[0.165, 1.098, -0.004], [0.25, 1.092, 0.002], [0.318, 1.078, 0.012], [0.345, 1.070, 0.016]], [0.028, 0.021, 0.011, 0.003], 8, CARROT);
    for (const z of [0.068, -0.074]) { G.ball(0.192, 1.160, z, 0.016, 0.043, 0.054, 10, 0x101215, M.GLOSS); } G.box(0.196, 1.172, -0.003, 0.012, 0.012, 0.05, 0x101215, M.GLOSS); for (const s of [1, -1]) G.beam([0.186, 1.172, s * 0.12], [0.04, 1.165, s * 0.192], 0.012, 0x101215, M.GLOSS);
    T.box(0.185, 1.345, 0.062, 0.004, 0.10, 0.062, 0xf5efdc); T.box(0.1875, 1.372, 0.062, 0.003, 0.018, 0.05, 0x2a6db0); // in the band of the hat
    // What is left of it when it thaws.
    P.ball(0, 0.03, 0, 0.44, 0.13, 0.40, 14, DIM, 0, 0); P.ball(0.05, 0.11, 0.03, 0.27, 0.17, 0.26, 13, SNOW); P.ball(0.02, 0.28, 0.01, 0.15, 0.11, 0.145, 11, SNOW);
    P.ball(0.155, 0.315, 0.05, 0.018, 0.02, 0.022, 6, COAL); P.ball(0.158, 0.285, -0.055, 0.017, 0.02, 0.021, 6, COAL); felt(P, 0.01, 0.36, 0.01, 0.95); P.tube([[0.14, 0.275, 0], [0.21, 0.255, 0.006], [0.27, 0.225, 0.012]], [0.024, 0.016, 0.003], 7, CARROT);
    twig(P, [[0.10, 0.12, 0.22], [0.18, 0.07, 0.38], [0.24, 0.045, 0.52]]); twig(P, [[0.02, 0.12, -0.24], [0.10, 0.05, -0.42], [0.10, 0.03, -0.56]]); 
    K.ball(0.01, 0.03, 0.01, 0.405, 0.115, 0.395, 18, DIM); // the snow it has pushed together
    this.arms = solid(A); this.hold = solid(H); this.carrot = solid(C); this.shades = solid(G); this.ticket = solid(T); this.card = card; this.foot = solid(K); this.heap = new THREE.Group(); this.heap.add(solid(P));
    card.position.set(0.50, 0.93, 0.165); card.rotation.set(0, 0, 0.26); card.scale.setScalar(1.2);
    this.dark = shade(0.85); this.dark.rotation.y = 0.4;
    this.still.add(solid(S), this.arms, this.hold, this.carrot, this.shades, this.ticket, card, this.foot);
    dry(this.still); dry(this.heap); this.root.add(this.still, this.heap, this.dark); this.root.name = 'snowman'; this.look('stand');
  }

  /** How it is about. */
  look(as: 'stand' | 'card' | 'ride' | 'lie' | 'heap', o: { carrot?: boolean; ticket?: boolean } = {}) {
    this.still.visible = as !== 'heap'; this.heap.visible = as === 'heap'; this.arms.visible = as !== 'card'; this.hold.visible = this.card.visible = as === 'card'; this.shades.visible = as === 'lie'; this.foot.visible = as === 'stand' || as === 'card'; this.carrot.visible = o.carrot ?? true; this.ticket.visible = !!o.ticket; this.dark.visible = as !== 'ride';
    const S = this.still;
    if (as === 'lie') { S.rotation.set(0, 0, 1.30); S.position.set(0.62, 0.30, 0); this.dark.scale.set(1.5, 1, 1); this.dark.position.set(0, 0.02, 0); } else { S.rotation.set(0, 0, 0.02); S.position.set(0, -0.02, 0); this.dark.scale.set(1, 1, 1); this.dark.position.set(0, 0.02, 0); }
  }
  free() { this.root.removeFromParent(); this.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
}

/** A towel, a paper umbrella in a cup of slush, and what else there is. Its long side runs along x, the feet at +x. */
export function towel(o: { shades: boolean; carrot: boolean }) {
  const S = new Shape(), n = 14, w = 0.98, l = 2.05, bump = (x: number, z: number) => 0.030 + 0.010 * sin(x * 5 + z * 3) + 0.008 * sin(z * 9 - x * 2);
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const x0 = (i / n - 0.5) * l, x1 = ((i + 1) / n - 0.5) * l, z0 = (j / 6 - 0.5) * w, z1 = ((j + 1) / 6 - 0.5) * w, c = i === 0 || i === n - 1 ? 0xf4f0e4 : i % 3 === 1 ? 0xf4f0e4 : i % 6 < 3 ? 0x2f74c0 : 0xd2432f; S.quad([x0, bump(x0, z1), z1], [x1, bump(x1, z1), z1], [x1, bump(x1, z0), z0], [x0, bump(x0, z0), z0], c, M.FABRIC, true); }
  // A cup of slush.
  const X = -0.45, Z = 0.72; S.cyl(X, Z, 0.01, 0.15, 0.034, 0.046, 12, 0xd2432f, M.GLOSS, false); S.cyl(X, Z, 0.012, 0.016, 0.034, 0.034, 12, 0xd2432f); S.ball(X, 0.145, Z, 0.043, 0.024, 0.043, 10, 0xe4f1f6);
  S.tube([[X + 0.012, 0.14, Z], [X + 0.045, 0.29, Z + 0.02]], [0.0022, 0.0022], 4, 0xcaa56a);
  const T: V = [X + 0.046, 0.292, Z + 0.02], ax: V = [0.21, 0.96, 0.13]; for (let i = 0; i < 8; i++) { const p = (k: number): V => { const a = (k / 8) * 2 * PI, u = cos(a) * 0.075, v = sin(a) * 0.075; return [T[0] + u - 0.03 * ax[0], T[1] - 0.03 - u * ax[0] - v * ax[2], T[2] + v - 0.03 * ax[2]]; }; S.quad(T, p(i + 1), p(i), T, i % 2 ? 0xf2b91d : 0xe0528a, 0, true); }
  if (o.shades) { for (const s of [1, -1]) S.ball(-0.62, 0.055, s * 0.055, 0.042, 0.012, 0.048, 9, 0x101215, M.GLOSS); S.beam([-0.62, 0.058, -0.02], [-0.62, 0.058, 0.02], 0.01, 0x101215, M.GLOSS); for (const s of [1, -1]) S.beam([-0.625, 0.055, s * 0.10], [-0.75, 0.05, s * 0.09], 0.009, 0x101215, M.GLOSS); }
  if (o.carrot) S.tube([[-0.30, 0.065, 0.10], [-0.22, 0.060, 0.15], [-0.155, 0.054, 0.185]], [0.028, 0.019, 0.004], 8, CARROT);
  const m = solid(S); dry(m); m.name = 'snowman-towel'; return m;
}
