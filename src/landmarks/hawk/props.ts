import * as THREE from 'three';
import { M, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import { bodies, parkedDepth, parkedMaterial } from '../../render/bodies';
import { srgb } from '../../world/build/plants';
import { Shape } from '../../world/build/shape';
import type { Solids } from '../../world/collision';
import { PAINT } from '../../world/palette';
import { carPrisms, type World } from '../../world/world';
import type { Place } from './places';

/** What the regulars have brought: a folding chair, a radio that is older than it looks, a bucket. And the sawhorses that close the street. */
const TUBE = 0xb9bec2, WEB = [0x2f7d57, 0xeceadf], WOOD = 0xc7a26a, ORANGE = 0xe8752a, WHITE = 0xf2f0e8;
/** Where the bucket stands, in the frame of the chair, and its size. */
export const BUCKET = { x: 0.12, z: 0.62, r: 0.15, h: 0.34 };

/** The chair with everything on and around it. +x is where somebody in it looks. */
export function corner(w: World, p: Place) {
  const [x, z, yaw] = p.chair, B = new Builder(x, w.surface(x, z).y, z, yaw + Math.PI / 2), D = B.draw, T = B.thin;
  // Two pairs of legs that cross, arms, and a seat and a back of woven bands.
  for (const s of [-0.27, 0.27]) {
    D.beam([0.24, 0.02, s], [-0.20, 0.44, s], 0.022, TUBE, M.GLOSS); D.beam([-0.26, 0.02, s * 1.04], [0.22, 0.42, s * 1.04], 0.022, TUBE, M.GLOSS);
    D.beam([-0.18, 0.42, s], [-0.34, 0.90, s], 0.022, TUBE, M.GLOSS); D.beam([0.22, 0.42, s * 1.04], [0.20, 0.62, s * 1.04], 0.022, TUBE, M.GLOSS);
    D.box(0.0, 0.63, s * 1.04, 0.44, 0.022, 0.05, WHITE);
  }
  for (const [a, b] of [[0.24, 0.02], [-0.26, 0.02], [-0.34, 0.90], [0.22, 0.42]]) D.beam([a, b, -0.28], [a, b, 0.28], 0.022, TUBE, M.GLOSS);
  for (let i = 0; i < 6; i++) { const q = -0.225 + i * 0.09, c = WEB[i % 2]; T.quad([-0.19, 0.428, q + 0.036], [0.21, 0.418, q + 0.036], [0.21, 0.418, q - 0.036], [-0.19, 0.428, q - 0.036], c, M.FABRIC); T.quad([-0.20, 0.46, q + 0.036], [-0.33, 0.88, q + 0.036], [-0.33, 0.88, q - 0.036], [-0.20, 0.46, q - 0.036], c, M.FABRIC); }
  for (let i = 0; i < 4; i++) { const a = -0.14 + i * 0.1; T.quad([a, 0.433, 0.26], [a + 0.066, 0.431, 0.26], [a + 0.066, 0.431, -0.26], [a, 0.433, -0.26], WEB[(i + 1) % 2], M.FABRIC); }
  // The radio on the pavement: a handle, a grille, one dial, an aerial that has been bent back.
  D.at(0.30, 0, -0.44, 0.5);
  D.box(0, 0.105, 0, 0.09, 0.19, 0.30, 0x7b2f2a); D.box(0.047, 0.105, -0.05, 0.006, 0.13, 0.16, 0xd9cfae, M.LOUVER); D.box(0.048, 0.125, 0.09, 0.006, 0.05, 0.07, 0xe9dfb8, M.LAMP);
  D.cylZ(0.055, 0.055, 0.09, 0.018, 0.012, 10, 0xd8d3c4); D.tube([[0, 0.2, -0.13], [0, 0.245, -0.10], [0, 0.245, 0.10], [0, 0.2, 0.13]], [0.009, 0.009, 0.009, 0.009], 6, 0x2b2a28);
  D.beam([-0.03, 0.2, 0.13], [-0.09, 0.62, 0.21], 0.006, TUBE, M.GLOSS);
  D.at(0, 0, 0);
  // A bucket for the day's catch.
  D.cyl(BUCKET.x, BUCKET.z, 0.01, BUCKET.h, BUCKET.r * 0.8, BUCKET.r, 16, 0x2d5fa8, 0, false); T.cyl(BUCKET.x, BUCKET.z, 0.04, BUCKET.h, BUCKET.r * 0.78, BUCKET.r - 0.008, 16, 0x24497f, 0, false);
  D.tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [BUCKET.x + 0.10 * Math.sin(a), BUCKET.h - 0.04 + 0.05 * Math.sin(a), BUCKET.z + Math.cos(a) * BUCKET.r * 1.02]; }), Array(9).fill(0.005), 5, 0xd8d8d2, 0, false);
  B.post(0, 0, 0.3, 0, 0.9); B.post(BUCKET.x, BUCKET.z, 0.15, 0, 0.35);
  return B;
}
/** So many balls in the bucket: the visitors' go back over the wall, so there are never more than nine. */
export function heap(n: number): THREE.Mesh | null {
  if (!n) return null;
  const S = new Shape(), r = 0.037;
  for (let i = 0; i < n; i++) { const k = Math.floor(i / 5), a = i * 2.51 + k, d = (i % 5 ? 0.07 : 0) + 0.015 * k; S.ball(BUCKET.x + Math.cos(a) * d, 0.2 + k * 0.062 + (i % 5 ? 0 : 0.03), BUCKET.z + Math.sin(a) * d, r, r, r, 8, WHITE, M.SIGN); }
  const m = solid(S); m.castShadow = false; m.name = 'heap';
  return m;
}
/** Sawhorses across the street, a pair of legs every two metres and a striped board. World metres, around the middle of the first one. */
export function bars(w: World, p: Place): THREE.Mesh {
  const S = new Shape(), [ox, oz] = p.bars[0] ?? p.chair, y0 = w.surface(ox, oz).y;
  for (const [x0, z0, x1, z1] of p.bars) {
    const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 2.5)), a = Math.atan2(-(z1 - z0), x1 - x0);
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, w0 = (l / n - 0.35) / 2;
      S.at(x - ox, w.surface(x, z).y - y0, z - oz, a + (i % 2 ? 0.05 : -0.04));
      for (const e of [-w0 + 0.18, w0 - 0.18]) for (const s of [-0.26, 0.26]) S.beam([e, 0, s], [e, 0.86, s * 0.12], 0.045, WOOD, M.BOARDS);
      for (const h of [0.88, 0.52]) { const m = Math.round((2 * w0) / 0.28); for (let q = 0; q < m; q++) S.box(-w0 + ((q + 0.5) * 2 * w0) / m, h, h > 0.8 ? 0 : 0.13, (2 * w0) / m, 0.16, 0.03, (q + (h > 0.8 ? 0 : 1)) % 2 ? ORANGE : WHITE, M.SIGN); }
    }
  }
  const m = solid(S); m.position.set(ox, y0, oz); m.name = 'sawhorses'; m.visible = m.castShadow = false;
  return m;
}

/** The neighbours' cars along the closed street, as solid as those of the map. They look the way the traffic goes on their side. */
export function neighbours(w: World, p: Place): { mesh: THREE.InstancedMesh; solids: Solids } | null {
  if (!p.parked) return null;
  const mesh = new THREE.InstancedMesh(bodies(new THREE.BufferGeometry(), 0), parkedMaterial(), p.parked.length), m = new THREE.Matrix4(), c = new THREE.Color(), solids: Solids = { prisms: [], segs: [], posts: [] }, mid = p.parked.reduce((s, q) => s + q[0], 0) / p.parked.length;
  p.parked.forEach(([x, z, t], i) => {
    const y = w.surface(x, z).y, h = PAINT[(i * 5 + 3) % PAINT.length], a = Math.PI / 2 + (x > mid ? 0 : Math.PI) + 0.012 * Math.sin(i * 7); m.makeRotationY(a).setPosition(x, y, z); mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.setRGB(srgb((h >> 16) & 255) + t * 2, srgb((h >> 8) & 255), srgb(h & 255))); // the body rides on the red, as in world/build/plants.ts
    solids.prisms.push(...carPrisms(x, z, a, y, t));
  });
  mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = parkedDepth(); mesh.frustumCulled = false; return { mesh, solids };
}
