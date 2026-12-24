import * as THREE from 'three';
import { M, paint, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { dry } from '../bottle/glass';
import { at } from './walk';

const { sin, cos, PI, max } = Math;
/** What is kept free of snow on the lawn, from deep in the gangway to the sidewalk: metres up the aisle and to the side. */
export const path: [number, number][] = [[1.02, -0.055], [6.5, -0.055], [6.5, 0.055], [1.02, 0.055]];

/** The same on the sidewalk, as far as the print and once around it: a bare strip as wide as a hand is long, the snow in two little walls beside it, and the shovel, which is half a popsicle stick. */
export function shoveled(level: (x: number, z: number) => number): THREE.Object3D {
  const S = new Shape(), way: [number, number][] = [[1.16, 0], [0.95, 0.01], [0.75, -0.008], [0.55, 0.006], [0.40, 0], [0.30, 0]], round: [number, number][] = Array.from({ length: 15 }, (_, i) => { const a = -PI / 2 + ((i + 0.5) / 15) * 2 * PI + PI / 2; return [0.03 + cos(a) * 0.25, sin(a) * 0.27]; });
  const strip = (P: [number, number][], shut: boolean, half: number) => {
    const n = P.length, N = P.map((_p, i) => { const a = P[shut ? (i + n - 1) % n : max(0, i - 1)], b = P[shut ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), q = (i: number, off: number, up: number) => { const k = i % n, [x, z] = at(P[k][0] + N[k][0] * off, P[k][1] + N[k][1] * off); return [x, level(x, z) + up, z]; };
    for (let i = 0; i < (shut ? n : n - 1); i++) {
      const j = i + 1, h = (k: number, s: number) => 0.022 + 0.008 * sin((k % n) * 2.7 + s * 2), up = (a: number[], b: number[], c: number[], d: number[], col: number) => { const y = (b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]); if (y < 0) S.quad(a, b, c, d, col, M.CONCRETE); else S.quad(d, c, b, a, col, M.CONCRETE); };
      up(q(i, -half, 0.017), q(j, -half, 0.017), q(j, half, 0.017), q(i, half, 0.017), 0x8f8b84);
      for (const s of [1, -1]) { up(q(i, s * half, 0.016), q(j, s * half, 0.016), q(j, s * (half + 0.018), h(j, s) + 0.012), q(i, s * (half + 0.018), h(i, s) + 0.012), 0xe3e9f2); up(q(i, s * (half + 0.018), h(i, s) + 0.012), q(j, s * (half + 0.018), h(j, s) + 0.012), q(j, s * (half + 0.06), 0.004), q(i, s * (half + 0.06), 0.004), 0xf3f6fb); }
    }
  };
  strip(round, true, 0.045); strip(way, false, 0.05);
  { const [x, z] = at(0.78, 0.095), y = level(x, z); S.at(x, y, z, 1.1); S.tube([[0, 0.012, 0], [-0.03, 0.10, 0.006]], [0.0032, 0.003], 5, 0xd9b483); S.quad([-0.004, 0.03, -0.012], [0.012, 0.0, -0.013], [0.012, 0.0, 0.013], [-0.004, 0.03, 0.012], 0xb9bec4, M.GLOSS, true); S.at(0, 0, 0); }
  const g = new THREE.Group(), m = solid(S); m.castShadow = false; g.add(m); g.name = 'wedding-path'; return dry(g);
}

/** Four small feet have danced on the coin. One has to look closely. */
export function scratches(): THREE.Object3D {
  const t = paint(128, 128, (c, w) => { c.clearRect(0, 0, w, w); c.lineCap = 'round'; let r = 5; const d = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const R = w * (0.10 + 0.34 * d()), a = d() * 7, l = 0.12 + 0.5 * d(); c.strokeStyle = i % 3 ? `rgba(92,62,14,${0.35 + 0.4 * d()})` : `rgba(255,246,206,${0.5 + 0.4 * d()})`; c.lineWidth = 0.8 + d(); c.beginPath(); c.arc(w / 2, w / 2, R, a, a + l); c.stroke(); } });
  const m = new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); m.userData.own = true; const o = new THREE.Mesh(new THREE.PlaneGeometry(0.046, 0.046).rotateX(-PI / 2), m); o.name = 'wedding-scratches'; o.visible = false; return o;
}
