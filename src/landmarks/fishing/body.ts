import * as THREE from 'three';
import { M, paint, solid } from '../../game/art';
import { lambert } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { blades, breast, draw, edge, feelers, FORMS, girth, PATCH, rootX, SHELLS, SKIN, type Form } from './forms';
import type { Junk, Kind } from './kinds';

/** Solid bodies: fish and turtles are 1 long with the nose at +x, back up; junk has its real size.
 *  Make one with `body()`, scale it to its length, and give it back with `scrap()`. */

/** Beat of the tail: phase, strength, a steady bend, and a glow of its own. Shared, since there is one fish at a time. */
export const WAG = { value: new THREE.Vector4(0, 0, 0, 0) };

/** Fish are always wet: they shine, and no snow settles on them. */
function skin(map: THREE.Texture) {
  map.colorSpace = THREE.SRGBColorSpace;
  const m = lambert({
    name: 'fish',
    uniforms: { uWag: WAG },
    vHead: 'uniform vec4 uWag;',
    vBegin: `{ float s = 0.5 - position.x, k = uWag.y * (0.12 + s * s); transformed.z += sin(uWag.x - s * 5.0) * k + uWag.z * (s - 0.35) * (s - 0.35); }`,
    fHead: 'uniform vec4 uWag;',
    color: `float f = pow(1.0 - abs(dot(n, V)), 3.0);
      if (vMapUv.x < ${(PATCH.w / SKIN.w).toFixed(4)} && vMapUv.y < ${(PATCH.h / SKIN.h).toFixed(4)}) f *= 0.15; // breast fins stand edge-on and would turn white
      glow = skyAt(reflect(-V, n)) * (0.05 + 0.26 * f) + diffuseColor.rgb * (0.06 * (1.0 - uNight) + uWag.w);`,
  }, { map, side: THREE.DoubleSide });
  m.userData.own = true;
  return m;
}

function geometry(f: Form) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], NX = 17, NR = 12, end = rootX(f), over = f.tail[1] * 0.16, last = end + over;
  /** x and y as in the drawing, z to the side; the drawing gives the colour. */
  const put = (x: number, y: number, z: number, u = SKIN.x + x * SKIN.s, v = SKIN.y - y * SKIN.s) => { pos.push(0.5 - x, y, z); uv.push(u / SKIN.w, 1 - v / SKIN.h); return pos.length / 3 - 1; };
  const wide = (c: number) => Math.sign(c) * Math.abs(c) ** 0.86;
  for (let i = 0; i <= NX; i++) {
    const x = i < NX ? (i / (NX - 1)) ** 1.3 * end : last, k = i < NX ? 1 : 0.35, [t, b] = edge(f, Math.min(x, end)), g = girth(f, Math.min(x, end)) * k;
    for (let j = 0; j < NR; j++) { const a = (j / NR) * Math.PI * 2, s = Math.sin(a); put(x, s > 0 ? s * t * k : -s * b * k, wide(Math.cos(a)) * g); }
    if (i) for (let j = 0; j < NR; j++) { const o = i * NR + j, p = o - NR, q = i * NR + ((j + 1) % NR), r = q - NR; idx.push(p, o, q, p, q, r); }
  }
  const flat = (p: [number, number][], at: (x: number, y: number) => number) => { const o = p.map(([x, y]) => at(x, y)); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(p.map(([x, y]) => new THREE.Vector2(x, y)), [])) idx.push(o[a], o[b], o[c]); };
  for (const b of blades(f)) flat(b.p, (x, y) => put(x, y, 0));
  const [bx, by, bl] = f.breast ?? [0.23, -0.05, 0.1], g = girth(f, bx);
  for (const s of [1, -1]) flat(breast(f), (x, y) => put(bx + (x - bx) * 0.78, by + (y - by) * 0.9, s * (g * 0.88 + (x - bx) * 0.62), 6 + ((x - bx) / bl) * (PATCH.w - 12), SKIN.h - PATCH.h * (0.55 + ((y - by) / bl) * 1.1)));
  // Eyes stand out a little.
  const [ex, ey, er] = f.eye, [et] = edge(f, ex), ez = girth(f, ex) * wide(Math.sqrt(Math.max(0, 1 - Math.min(1, ey / et) ** 2)));
  for (const s of [1, -1]) {
    const o = pos.length / 3, n = 8;
    put(ex, ey, s * (ez + er * 0.42));
    for (const [r, h] of [[0.72, 0.26], [1.08, -0.3]]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; put(ex + Math.cos(a) * er * r, ey + Math.sin(a) * er * r, s * (ez + er * h)); }
    for (let i = 0; i < n; i++) { const a = o + 1 + i, b = o + 1 + ((i + 1) % n); idx.push(o, a, b, a, a + n, b + n, a, b + n, b); }
  }
  // Barbels: thin strips, one on each side.
  const dark: [number, number] = [SKIN.x + 0.4 * SKIN.s, 4];
  for (const [a, b] of feelers(f)) for (const s of [1, -1]) {
    const z0 = s * girth(f, a[0]) * 0.55, z1 = z0 + s * Math.abs(b[0] - a[0] + 0.02) * 0.7;
    let p = -1;
    for (let i = 0; i <= 3; i++) { const t = i / 3, w = 0.0045 * (1.15 - t), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * Math.sin(t * Math.PI / 2), z = z0 + (z1 - z0) * t, q = put(x - w, y, z, ...dark); put(x + w, y, z, ...dark); if (p >= 0) idx.push(p, q, q + 1, p, q + 1, p + 1); p = q; }
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  G.setIndex(idx);
  G.computeVertexNormals();
  return G;
}

function fish(id: string) {
  const mesh = new THREE.Mesh(geometry(FORMS[id]), skin(paint(SKIN.w, SKIN.h, (c) => draw(c, id, SKIN.x, SKIN.y, SKIN.s, { skin: true }))));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false; // the tail beats outside the box
  return mesh;
}

/** Length 1 along the shell, head and tail beyond it. */
function turtle(id: string) {
  const T = SHELLS[id], big = T.saw, S = new Shape();
  S.ball(0, 0, 0, 0.5, 0.25, 0.4, 14, T.shell, big ? M.ROCK : M.GLOSS, -0.08, 1);
  S.tube([[0, -0.03, 0], [0, 0.012, 0]], [[0.415, 0.515], [0.408, 0.507]], 18, T.edge, big ? 0 : M.GLOSS);
  S.ball(0, -0.02, 0, 0.44, 0.1, 0.33, 12, T.belly, 0, -1, 0.1);
  // Ridges between the plates.
  for (const z of [-0.13, 0.13]) S.tube(Array.from({ length: 7 }, (_, i) => { const x = -0.36 + i * 0.12; return [x, 0.25 * Math.sqrt(Math.max(0, 1 - (x / 0.5) ** 2 - (z / 0.4) ** 2)) + 0.004, z]; }), Array(7).fill(big ? 0.016 : 0.007), 4, big ? 0x6d6245 : 0x47543f);
  if (big) for (let i = 0; i < 5; i++) S.ball(-0.3 + i * 0.15, 0.25 * Math.sqrt(1 - ((-0.3 + i * 0.15) / 0.5) ** 2), 0, 0.05, 0.035, 0.03, 5, 0x6d6245);
  S.tube([[0.42, -0.02, 0], [0.56, 0.035, 0], [0.66, 0.05, 0]], big ? [0.125, 0.105, 0.085] : [0.08, 0.066, 0.06], 9, T.skin);
  S.ball(big ? 0.76 : 0.71, 0.055, 0, big ? 0.15 : 0.1, big ? 0.095 : 0.066, big ? 0.115 : 0.07, 11, T.skin);
  if (big) { S.tube([[0.86, 0.04, 0], [0.93, 0.02, 0]], [0.055, 0.012], 7, 0x3c3625); S.tube([[-0.44, -0.04, 0], [-0.7, -0.06, 0], [-0.98, -0.1, 0]], [0.065, 0.036, 0.006], 7, T.skin); for (let i = 0; i < 4; i++) S.ball(-0.56 - i * 0.1, 0.0 - i * 0.014, 0, 0.035, 0.035 - i * 0.006, 0.014, 4, 0x3c3625); } else { S.tube([[-0.46, -0.03, 0], [-0.6, -0.06, 0]], [0.035, 0.006], 6, T.skin); for (const s of [1, -1]) for (const y of [0.075, 0.035]) S.beam([0.56, y - 0.01, s * 0.058], [0.76, y, s * 0.062], 0.012, T.stripe); }
  for (const s of [1, -1]) {
    S.ball(big ? 0.8 : 0.755, 0.09, s * (big ? 0.085 : 0.05), 0.019, 0.019, 0.012, 6, big ? 0xc9b46a : 0xf0dc6a); S.ball(big ? 0.806 : 0.76, 0.092, s * (big ? 0.094 : 0.059), 0.009, 0.011, 0.006, 5, 0x0d0f10);
    for (const [x, dx] of [[0.3, 0.13], [-0.3, -0.12]]) { S.tube([[x, -0.04, s * 0.29], [x + dx, -0.1, s * 0.45], [x + dx * 1.45, -0.15, s * 0.53]], big ? [0.1, 0.085, 0.07] : [0.06, 0.05, 0.05], 7, T.skin); for (let i = -1; i < 2; i++) S.beam([x + dx * 1.45, -0.16, s * 0.53 + i * 0.03], [x + dx * 1.45 + 0.06, -0.185, s * 0.55 + i * 0.045], big ? 0.018 : 0.01, 0x2a261a); }
  }
  return solid(S);
}

function junk(id: string) {
  const S = new Shape();
  switch (id) {
    case 'boot': // brown work boot, toe at +x
      S.tube([[-0.05, 0.05, 0], [-0.055, 0.14, 0], [-0.06, 0.25, 0]], [[0.045, 0.062], [0.046, 0.058], [0.052, 0.066]], 12, 0x6a4526, M.FABRIC, false); S.tube([[-0.06, 0.247, 0], [-0.058, 0.2, 0]], [[0.045, 0.058], [0.04, 0.05]], 12, 0x2b1c12);
      S.ball(0.03, 0.035, 0, 0.135, 0.062, 0.052, 12, 0x6a4526, M.FABRIC, -0.6, 1); S.ball(0.115, 0.03, 0, 0.055, 0.045, 0.05, 10, 0x553619, 0, -0.6, 1); S.box(0.02, -0.012, 0, 0.29, 0.03, 0.1, 0x231c17); S.box(-0.085, -0.035, 0, 0.08, 0.03, 0.095, 0x231c17);
      for (let i = 0; i < 5; i++) S.beam([-0.005 - i * 0.004, 0.1 + i * 0.03, -0.028], [-0.005 - i * 0.004, 0.105 + i * 0.03, 0.028], 0.008, 0xd9c49a); S.tube([[-0.1, 0.24, 0.03], [-0.13, 0.17, 0.05], [-0.1, 0.1, 0.055]], [0.012, 0.014, 0.01], 5, 0x4c7a3a); break; // with some weed
    case 'token': // twice its size, or nobody would know what it is
      S.tube([[-0.004, 0, 0], [0.004, 0, 0]], [0.062, 0.062], 22, 0xc9a24a, M.GLOSS); S.tube([[-0.0065, 0, 0], [0.0065, 0, 0]], [0.034, 0.034], 18, 0xe9e6dc, M.GLOSS); for (let i = 0; i < 12; i++) { const a = i * 0.5236; S.ball(0, Math.cos(a) * 0.049, Math.sin(a) * 0.049, 0.0075, 0.005, 0.005, 4, 0xe6c878, M.GLOSS); } break;
    case 'ticket': // the orange envelope every driver here knows
      S.box(0, 0, 0, 0.012, 0.115, 0.24, 0xf08a1c, M.FABRIC); S.box(0.0075, 0.03, -0.02, 0.003, 0.022, 0.16, 0xf7f5ee); for (let i = 0; i < 3; i++) S.box(0.0075, -0.005 - i * 0.018, -0.035 - i * 0.012, 0.003, 0.005, 0.13 - i * 0.024, 0x2b2621); S.box(0.0075, 0.03, 0.09, 0.003, 0.03, 0.03, 0xc8102e); break;
    case 'shades': for (const s of [1, -1]) { S.ball(0, 0, s * 0.036, 0.008, 0.024, 0.031, 12, 0x15171a, M.GLASS); S.tube([[0.002, 0.012, s * 0.066], [-0.06, 0.012, s * 0.07], [-0.13, -0.004, s * 0.068]], [0.0035, 0.0035, 0.003], 5, 0xb5342b, M.GLOSS); } S.tube([[0.004, 0.012, -0.066], [0.007, 0.018, -0.03], [0.007, 0.01, 0], [0.007, 0.018, 0.03], [0.004, 0.012, 0.066]], Array(5).fill(0.0042), 5, 0xb5342b, M.GLOSS); S.tube([[-0.1, 0.0, 0.07], [-0.12, -0.05, 0.06], [-0.1, -0.09, 0.066]], [0.006, 0.007, 0.004], 4, 0x4c7a3a); break;
    case 'duck': // a drake that sits on the water, bill at +x, water line at y = 0
      S.tube([[-0.24, 0.1, 0], [-0.16, 0.06, 0], [-0.02, 0.045, 0], [0.12, 0.06, 0], [0.19, 0.09, 0]], [[0.018, 0.03], [0.072, 0.085], [0.095, 0.115], [0.085, 0.1], [0.04, 0.05]], 12, 0xb9b4aa, M.FABRIC); S.ball(0.13, 0.075, 0, 0.085, 0.075, 0.09, 10, 0x6b3a22, M.FABRIC); S.ball(-0.21, 0.1, 0, 0.07, 0.03, 0.05, 8, 0x1d2124); S.tube([[-0.25, 0.11, 0], [-0.31, 0.135, 0]], [[0.012, 0.035], [0.005, 0.02]], 6, 0xf4f1e6);
      for (const s of [1, -1]) S.tube([[0.08, 0.1, s * 0.085], [-0.06, 0.105, s * 0.11], [-0.2, 0.11, s * 0.06]], [[0.045, 0.02], [0.05, 0.022], [0.012, 0.012]], 7, 0x8d857a, M.FABRIC);
      S.tube([[0.16, 0.1, 0], [0.185, 0.17, 0], [0.19, 0.22, 0]], [0.042, 0.034, 0.036], 9, 0x1f6b45, M.GLOSS); S.tube([[0.172, 0.135, 0], [0.178, 0.152, 0]], [0.041, 0.04], 9, 0xf7f5ee); S.ball(0.2, 0.245, 0, 0.052, 0.046, 0.042, 10, 0x1f6b45, M.GLOSS); S.tube([[0.24, 0.24, 0], [0.3, 0.23, 0]], [[0.017, 0.022], [0.008, 0.021]], 7, 0xe0b32c); for (const s of [1, -1]) S.ball(0.218, 0.258, s * 0.036, 0.007, 0.007, 0.006, 6, 0x14100c, M.GLOSS); break;
    default: { // folding chair, aluminium and green webbing, seat facing +x
      const A = 0xc9ced1, t = (p: number[][]) => S.tube(p, p.map(() => 0.012), 6, A, M.GLOSS);
      for (const s of [0.27, -0.27]) { t([[0.24, 0, s], [-0.2, 0.42, s], [-0.32, 0.82, s]]); t([[-0.24, 0, s], [0.26, 0.4, s]]); t([[0.26, 0.4, s], [-0.18, 0.41, s]]); t([[0.24, 0.62, s], [-0.24, 0.6, s]]); t([[0.24, 0.62, s], [0.26, 0.4, s]]); S.box(0.0, 0.628, s, 0.4, 0.02, 0.05, 0xe8e4d8); }
      for (const [x, y] of [[0.24, 0], [-0.24, 0], [0.26, 0.4], [-0.32, 0.82]]) t([[x, y, 0.27], [x, y, -0.27]]);
      for (let i = 0; i < 5; i++) { const g = i % 2 ? 0xf1eee2 : 0x3f9b5c, z = -0.2 + i * 0.1; S.quad([-0.18, 0.415, z + 0.04], [0.25, 0.408, z + 0.04], [0.25, 0.408, z - 0.04], [-0.18, 0.415, z - 0.04], g, M.FABRIC, true); S.quad([-0.2, 0.43, z + 0.04], [-0.2, 0.43, z - 0.04], [-0.318, 0.81, z - 0.04], [-0.318, 0.81, z + 0.04], g, M.FABRIC, true); const u = i / 4; S.quad([-0.15 + u * 0.36, 0.42, -0.26], [-0.08 + u * 0.36, 0.42, -0.26], [-0.08 + u * 0.36, 0.42, 0.26], [-0.15 + u * 0.36, 0.42, 0.26], g, M.FABRIC, true); }
    }
  }
  return solid(S);
}

export function body(k: Kind | null, j: Junk | null): THREE.Mesh { return k ? (k.turtle ? turtle(k.id) : fish(k.id)) : junk(j!.id); }

export function scrap(o: THREE.Mesh) {
  o.removeFromParent();
  o.geometry.dispose();
  const m = o.material as THREE.MeshLambertMaterial;
  if (m.userData.own) { m.map?.dispose(); m.dispose(); }
}
