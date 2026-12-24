import * as THREE from 'three';
import { M, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Built } from '../../game/sites';
import type { Room } from '../../render/rooms';
import { lambert, U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import type { World } from '../../world/world';
import { bags, CHAIRS, diamond, LAMPS, LIFT, lineSpot, type Field } from './plan';

/** A ball field in a park: dirt over the sand of the map, chalk, bags, a backstop, two benches, and a string of pennants where a fence would be. About 9,000 triangles.
 *  In snow somebody has shoveled the infield. */
const { abs, cos, hypot, max, min, PI, sin } = Math, D = PI / 180, q2 = Math.SQRT1_2;
type P2 = [number, number];
const POSTS = 0x4d5a55, STEEL = 0xaeb4b2, WOOD = 0xa9825a, CLOTH = [0x7fc4e6, 0xf3f1ea, 0xd3243b];

/** A mesh in the making: places, what lies there, corners. */
interface Layer { pos: number[]; lay: number[]; idx: number[] }
function mesh(L: Layer, mat: THREE.Material) {
  const g = new THREE.BufferGeometry(), nrm = new Float32Array(L.pos.length); for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
  g.setAttribute('position', new THREE.Float32BufferAttribute(L.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('lay', new THREE.Float32BufferAttribute(L.lay, 3)); g.setIndex(L.idx);
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = 'dirt'; m.renderOrder = 1; return m;
}
/** Dirt and chalk, worked out per pixel from the distances. The numbers of one field are uniforms, so all fields share one program. */
function dirt(p: Field, plain = false) {
  const m = lambert({
    name: 'ballfield',
    vHead: 'attribute vec3 lay;\nvarying vec3 vL;',
    vBegin: 'vL = lay;',
    fHead: 'varying vec3 vL;\nuniform vec4 uField, uMore;',
    uniforms: { uField: { value: new THREE.Vector4(p.base, p.mound, p.dirt[0], p.dirt[1]) }, uMore: { value: new THREE.Vector4(p.hard ? 1 : 0, 0, 0, plain ? 1 : 0) } }, // the last one is 1 for bare ground without a diamond
    color: `
      // f ahead of the plate, r to the right; a and b along the lines to first and to third.
      float f = vL.x, r = vL.y, B = uField.x, a = (f + r) * 0.70710678, b = (f - r) * 0.70710678, lo = min(a, b), hi = max(a, b);
      float px = max(length(fwidth(w)) * 0.7, 0.002), near = 1.0 - smoothstep(0.02, 0.10, px), nz = (vnoise(w * 1.3) - 0.5) * 0.5 + (vnoise(w * 5.0) - 0.5) * 0.18;
      #define COVER(d) clamp(0.5 - (d) / max(fwidth(d), 0.004), 0.0, 1.0)
      float disc = length(vec2(f - uField.z, r)) - uField.w, home = length(vec2(f - 0.4, r)) - 4.4, d;
      if (uMore.x > 0.5) { // grass between the bases
        d = min(home, length(vec2(f - uField.y + 0.45, r)) - 2.74);
        d = min(d, max(max(disc, B - 0.9 - hi), -1.9 - lo));
        d = min(d, max(max(abs(lo) - 0.9, hi - B), -hi));
        d = min(d, max(min(length(vec2(a - B, b - B)), length(vec2(hi - B, lo))) - 3.6, -1.9 - lo));
      } else d = min(home, max(disc, -2.6 - lo));
      d = uMore.w > 0.5 ? 9.0 : d + nz * (uMore.x > 0.5 ? 0.45 : 1.0);
      float line = step(8.5, vL.z), cover = max(COVER(d), smoothstep(0.10, 0.22, vL.z + 0.06 * nz) * (1.0 - line));
      // Chalk: the lines, two boxes, the circle of the pitcher. Where people stand it is half gone.
      float chalk = 0.0, worn = 0.55 + 0.45 * smoothstep(0.30, 0.62, vnoise(w * 3.1) * 0.6 + vnoise(w * 0.7) * 0.4);
      #define LINE(d, on) chalk = max(chalk, clamp(0.5 - (abs(d) - 0.05) / max(fwidth(d), 0.03), 0.0, 1.0) * (on))
      LINE(b + 0.05, step(1.9, a)); LINE(a + 0.05, step(1.9, b));
      vec2 e = abs(vec2(f - 0.36, abs(r) - 0.95));
      LINE(max(e.x - 1.07, e.y - 0.55), 1.0);
      if (uMore.x < 0.5) LINE(length(vec2(f - uField.y, r)) - 2.44, 1.0);
      if (uMore.w > 0.5) chalk = 0.0;
      chalk *= worn * mix(1.0, smoothstep(0.0, 0.8, max(e.x - 0.9, e.y - 0.4) + 0.4), step(max(e.x - 1.07, e.y - 0.55), 0.06));
      if (max(cover, chalk) < 0.02) discard;
      // Clay with sand in it, dragged in arcs with a mat; darker where feet have dug.
      float drag = length(vec2(f - uField.y, r)), dig = exp(-dot(e, e) * 1.6) + exp(-(f - uField.y) * (f - uField.y) * 0.5 - r * r * 0.5) + exp(-dot(vec2(a - B, b), vec2(a - B, b)) * 0.4) + exp(-dot(vec2(a - B, b - B), vec2(a - B, b - B)) * 0.4) + exp(-dot(vec2(a, b - B), vec2(a, b - B)) * 0.4);
      vec3 c = vec3(0.402, 0.262, 0.158) * (0.90 + 0.14 * vnoise(w * 0.35) + 0.07 * vnoise(w * 1.9) + 0.022 * sin(drag * 7.0 + 5.0 * vnoise(w * 0.22) + 2.0 * vnoise(w * 0.9)) * (1.0 - smoothstep(0.03, 0.16, px)) + near * (0.11 * (vnoise(w * 31.0) - 0.5) + 0.06 * (vnoise(w * 9.0 + 7.0) - 0.5)));
      c *= 1.0 - 0.17 * min(dig, 1.0) * (0.6 + 0.4 * vnoise(w * 6.0));
      c = mix(c, vec3(0.88, 0.87, 0.83), chalk * 0.92);
      if (cover < 0.98 && chalk < 0.02 && cover < h21(floor(gl_FragCoord.xy)) * 0.96) discard;
      // Shoveled out to a little behind the bases.
      float shovel = uMore.w > 0.5 ? 1.0 : smoothstep(-0.6, 0.8, length(vec2(f - 1.0 * B * 0.70710678, r)) - B * 0.94);
      diffuseColor.rgb = weathered(c, n, w, mix(0.30, 1.0, shovel));`,
  });
  m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -40;
  m.userData.own = true;
  return m;
}

export function ballfield(W: World, p: Field): Built {
  const d = diamond(p, W), y0 = W.surface(p.x, p.z).y, B = new Builder(p.x, y0, p.z, PI / 2 - d.aim), root = new THREE.Group(), S = B.draw, T = B.thin;
  /** Height of the ground at f, r over the origin. */
  const up = (f: number, r: number) => { const [x, , z] = B.world(f, 0, r); return d.y(x, z) - y0; };
  // ------------------------------------------------------------ dirt, chalk --
  const N = 2, put = (L: Layer, f: number, r: number, k: number) => { L.pos.push(f, up(f, r), r); L.lay.push(f, r, k); return L.pos.length / 3 - 1; };
  /** How much of the ground around a place is sand on the map, 0 to 1. */
  const sand = (f: number, r: number) => { let n = 0; for (let i = 0; i < 17; i++) { const a = i * 2.4, l = i ? 0.55 + 0.11 * i : 0, [x, , z] = B.world(f + l * cos(a), 0, r + l * sin(a)); if (W.classAt(x, z) === C.SAND) n++; } return n / 17; };
  /** All the sand that hangs together with a place, as cells of the grid: whatever is sand on the map belongs to the dirt, or a beach would lie around it. */
  const beach = (f: number, r: number, far: number) => {
    const m = new Map<string, number>(), todo: P2[] = [[Math.round(f / N), Math.round(r / N)]];
    while (todo.length) { const [i, j] = todo.pop()!, k = `${i},${j}`; if (m.has(k) || hypot(i * N - f, j * N - r) > far) continue; const v = sand(i * N, j * N); m.set(k, v); if (v > 0 || hypot(i * N - f, j * N - r) < 4) todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
    return m;
  };
  const lay = (L: Layer, near: (f: number, r: number) => boolean, m: Map<string, number>, box: [number, number, number, number]) => {
    const keep = new Map<string, number>(), v = (i: number, j: number) => { const k = `${i},${j}`; let q = keep.get(k); if (q === undefined) keep.set(k, (q = put(L, i * N, j * N, m.get(k) ?? 0))); return q; };
    for (let i = box[0]; i < box[1]; i++) for (let j = box[2]; j < box[3]; j++) {
      if (!near(i * N + 1, j * N + 1) && !m.get(`${i},${j}`) && !m.get(`${i + 1},${j}`) && !m.get(`${i},${j + 1}`) && !m.get(`${i + 1},${j + 1}`)) continue;
      const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), e = v(i, j + 1); L.idx.push(a, e, b, b, e, c);
    }
  };
  const reach = Math.ceil((p.dirt[1] + 26) / N), mine: Layer = { pos: [], lay: [], idx: [] };
  lay(mine, (f, r) => hypot(f - p.dirt[0], r) < p.dirt[1] + 2.4 || hypot(f, r) < 7, beach(p.dirt[0], 0, p.dirt[1] + 22), [-12, Math.ceil(p.dirt[0] / N) + reach, -reach, reach]);
  // One stands on the dirt, not in it.
  for (let i = 0; i < mine.idx.length; i += 3) { const v = [0, 1, 2].map((k) => { const j = mine.idx[i + k] * 3; return B.world(mine.pos[j], mine.pos[j + 1], mine.pos[j + 2]); }); B.floors.tri3(v[0], v[1], v[2], 0.1, C.DIRT); }
  // The foul lines go on over the grass to the pennants.
  for (const s of [1, -1]) { const [lf] = lineSpot(p, 45 * D * s), far = lf / q2; for (let l = p.dirt[0] * 0.8; l < far; l += 3) { const m = min(far, l + 3), g = [[l, -0.18], [m, -0.18], [m, 0.12], [l, 0.12]].map(([k, o]) => put(mine, (k - o) * q2, (k + o) * q2 * s, 9)); mine.idx.push(...(s > 0 ? [g[0], g[2], g[1], g[0], g[3], g[2]] : [g[0], g[1], g[2], g[0], g[2], g[3]])); } }
  const skin = dirt(p); root.add(mesh(mine, skin));
  // The other diamonds of the park are bare ground too, without chalk.
  const others = (p.stumps ?? []).filter(([x, z]) => hypot(x - p.x, z - p.z) > 40);
  if (others.length) {
    const L: Layer = { pos: [], lay: [], idx: [] };
    for (const [x, z] of others) { const [f, , r] = B.local(x, 0, z); let at: P2 | null = null; for (let l = 0; l < 30 && !at; l += 3) for (let a = 0; a < 8; a++) { const q: P2 = [f + l * cos(a * 0.785), r + l * sin(a * 0.785)]; if (sand(...q) > 0.5) { at = q; break; } } if (!at) continue; const m = beach(...at, 62), K = [...m.keys()].map((k) => k.split(',').map(Number)); lay(L, () => false, m, [min(...K.map((k) => k[0])) - 1, max(...K.map((k) => k[0])) + 1, min(...K.map((k) => k[1])) - 1, max(...K.map((k) => k[1])) + 1]); }
    if (L.idx.length) root.add(mesh(L, dirt(p, true)));
  }
  // -------------------------------------------------------------------- bags --
  const WHITE = 0xf3f1ea, on = (f: number, r: number, h: number) => up(f, r) + h;
  for (const [i, [f, r]] of bags(p).entries()) if (i < 3) bag(S, f, r, on(f, r, 0), WHITE);
  if (!p.hard) { const [f, r] = bags(p)[0]; bag(S, f + 0.27, r + 0.27, on(f, r, 0), 0xe8792b); } // the orange half of first base is for the runner
  { const y = on(0.2, 0, 0.025), h = 0.216; S.quad([0.216, y, -h], [0.216, y, h], [0.432, y, h], [0.432, y, -h], WHITE); S.quad([0, y, 0], [0.216, y, h], [0.216, y, -h], [0, y, 0], WHITE); }
  S.box(p.mound - 0.08, on(p.mound, 0, 0.02), 0, 0.15, 0.06, 0.61, WHITE);
  // ---------------------------------------------------------------- backstop --
  {
    const X = -p.back, mid = 3.0, wing = 5.2, a = 40 * D, H = 4.6, h = 3.4, pts: P2[] = [[X + wing * sin(a), -mid - wing * cos(a)], [X, -mid], [X, mid], [X + wing * sin(a), mid + wing * cos(a)]];
    pts.forEach((v, i) => { const w = pts[i + 1], top = i === 1 ? H : h; if (!w) return; const n = i === 1 ? 2 : 2, g0 = min(on(...v, 0), on(...w, 0));
      for (let k = 0; k <= n; k++) { const u = k / n, f = v[0] + (w[0] - v[0]) * u, r = v[1] + (w[1] - v[1]) * u; if (i && !k) { S.beam([f, on(f, r, -0.1), r], [f, g0 + (i === 1 || k ? top : H), r], 0.09, POSTS); continue; } S.beam([f, on(f, r, -0.1), r], [f, g0 + top, r], 0.09, POSTS); }
      T.quad([v[0], g0 + 0.9, v[1]], [w[0], g0 + 0.9, w[1]], [w[0], g0 + top, w[1]], [v[0], g0 + top, v[1]], STEEL, M.CHAINLINK);
      for (const y of [0.92, top * 0.55, top]) S.beam([v[0], g0 + y, v[1]], [w[0], g0 + y, w[1]], 0.05, POSTS);
      // Boards at the foot, painted once.
      T.quad([v[0], g0 + 0.06, v[1]], [w[0], g0 + 0.06, w[1]], [w[0], g0 + 0.92, w[1]], [v[0], g0 + 0.92, v[1]], 0x2f5e4b, M.BOARDS);
      const l = hypot(w[0] - v[0], w[1] - v[1]), nx = (-(w[1] - v[1]) / l) * 0.06, nz = ((w[0] - v[0]) / l) * 0.06; B.block([[v[0] + nx, v[1] + nz], [w[0] + nx, w[1] + nz], [w[0] - nx, w[1] - nz], [v[0] - nx, v[1] - nz]], g0 - 0.3, g0 + top);
    });
    // A hood that leans over the plate.
    const g0 = on(X, 0, 0); T.quad([X, g0 + H, -mid], [X, g0 + H, mid], [X + 1.5, g0 + H + 0.75, mid], [X + 1.5, g0 + H + 0.75, -mid], STEEL, M.CHAINLINK);
    for (const r of [-mid, 0, mid]) S.beam([X, g0 + H, r], [X + 1.5, g0 + H + 0.75, r], 0.06, POSTS); S.beam([X + 1.5, g0 + H + 0.75, -mid], [X + 1.5, g0 + H + 0.75, mid], 0.05, POSTS);
  }
  // ----------------------------------------------------------------- benches --
  for (const s of [1, -1]) {
    const cf = 2.4, cr = 8.8 * s, a = s * 45 * D, ux = cos(a), uz = sin(a), at = (u: number, v: number): P2 => [cf + ux * u - uz * v * s, cr + uz * u + ux * v * s], g = on(cf, cr, 0), L = 2.2;
    for (const u of [-L + 0.3, 0, L - 0.3]) for (const v of [-0.14, 0.14]) S.beam([at(u, v)[0], g - 0.1, at(u, v)[1]], [at(u, v)[0], g + 0.42, at(u, v)[1]], 0.045, STEEL);
    for (const v of [-0.12, 0.12]) S.beam([at(-L, v)[0], g + 0.44, at(-L, v)[1]], [at(L, v)[0], g + 0.44, at(L, v)[1]], 0.2, STEEL, M.GLOSS);
    B.block([at(-L, -0.24), at(L, -0.24), at(L, 0.24), at(-L, 0.24)], g - 0.2, g + 0.47);
    if (s > 0) { // a bag of bats, a drum of something orange, a jacket
      const [x, z] = at(-1.5, 0.75); S.tube([[x, g + 0.16, z], [x + ux * 0.95, g + 0.16, z + uz * 0.95]], [0.15, 0.15], 9, 0x2a3f63); for (const k of [-0.05, 0.05]) S.tube([[x + ux * 0.9, g + 0.18 + k, z + uz * 0.9 + k], [x + ux * 1.25, g + 0.2 + k, z + uz * 1.25 + k]], [0.02, 0.032], 7, WOOD, M.GLOSS);
      const [q, w] = at(1.1, 0); S.cyl(q, w, g + 0.54, g + 0.94, 0.17, 0.19, 12, 0xe8792b); S.cyl(q, w, g + 0.94, g + 1.0, 0.2, 0.2, 12, WHITE); S.box(q + 0.2, g + 0.60, w, 0.06, 0.05, 0.05, WHITE);
      const [j, k] = at(-0.4, 0); S.ball(j, g + 0.58, k, 0.30, 0.07, 0.19, 8, 0x8f3a30);
    } else { const [x, z] = at(0.9, 0.7); S.cyl(x, z, g, g + 0.36, 0.13, 0.16, 11, 0xd9dcd6); for (let i = 0; i < 4; i++) S.ball(x + 0.07 * cos(i * 1.7), g + 0.36, z + 0.07 * sin(i * 1.7), 0.065, 0.065, 0.065, 7, WHITE); const [j, k] = at(-1.2, 0); S.ball(j, g + 0.58, k, 0.27, 0.07, 0.18, 8, 0x4b6f63); }
  }
  // ---------------------------------------------------------------- pennants --
  {
    const n = Math.round(((typeof p.line === 'number' ? p.line : 104) * PI) / 2 / 5.2); let was: number[] | null = null;
    for (let i = 0; i <= n; i++) {
      const a = (-45 + (90 * i) / n) * D, [f, r] = lineSpot(p, a), g = on(f, r, -LIFT), top = g + 1.5, v = [f, top, r];
      S.beam([f, g - 0.15, r], [f, top + 0.12, r], 0.045, i % n ? WHITE : 0xf2c230);
      if (was) for (let k = 0; k < 7; k++) { const u = (k + 0.5) / 7, at = (e: number) => [was![0] + (v[0] - was![0]) * e, was![1] + (v[1] - was![1]) * e - 0.30 * 4 * e * (1 - e), was![2] + (v[2] - was![2]) * e], A = at(u - 0.055), Z = at(u + 0.055), m = at(u); T.quad(A, Z, [m[0], m[1] - 0.52, m[2]], A, CLOTH[(i * 7 + k) % 3], M.FABRIC); if (k < 6) S.beam(m, at(u + 1 / 7), 0.012, WHITE); }
      was = v;
    }
  }
  // ------------------------------------------------------------------- lights --
  const rooms: Room[] = [];
  if (p.lights) {
    for (const [f, r] of LAMPS) {
      const g = on(f, r, 0), H = 17, a = Math.atan2(-r, 34 - f), ux = cos(a), uz = sin(a); // they look at the infield
      S.tube([[f, g - 0.3, r], [f, g + H, r]], [0.17, 0.10], 9, STEEL, M.GLOSS, false); S.beam([f + uz * 1.7, g + H, r - ux * 1.7], [f - uz * 1.7, g + H, r + ux * 1.7], 0.10, STEEL); S.beam([f + uz * 1.7, g + H - 0.95, r - ux * 1.7], [f - uz * 1.7, g + H - 0.95, r + ux * 1.7], 0.10, STEEL);
      for (const e of [-1.35, -0.45, 0.45, 1.35]) for (const y of [0.05, -0.9]) { const x = f - uz * e, z = r + ux * e, q = g + H + y, w = (k: number, o: number, v: number) => [x + ux * o - uz * k, q + v, z + uz * o + ux * k]; S.beam([x, q, z], [x + ux * 0.16, q, z + uz * 0.16], 0.42, 0x3b4146); S.quad(w(-0.24, 0.2, -0.26), w(0.24, 0.2, -0.26), w(0.24, 0.12, 0.22), w(-0.24, 0.12, 0.22), 0xfff6e0, M.LAMP, true); }
      B.block([[f - 0.2, r - 0.2], [f + 0.2, r - 0.2], [f + 0.2, r + 0.2], [f - 0.2, r + 0.2]], g - 0.5, g + 3);
    }
    const [cx, , cz] = B.world(38, 0, 0); rooms.push({ x: cx, z: cz, a: PI / 2 - d.aim, hx: 62, hz: 66, y0: y0 - 4, y1: y0 + 34, level: 0, keep: 1, soft: 20, color: 0xf3f2ea });
    // A folding chair: tubes and a strip of cloth.
    CHAIRS.forEach(([f, r], i) => { const g = on(f, r, 0), a = Math.atan2(-r, 6 - f), ux = cos(a), uz = sin(a), at = (u: number, v: number, y: number) => [f + ux * u - uz * v, g + y, r + uz * u + ux * v], c = [0x3f6b8c, 0x8f3a30, 0x4b6f63, 0xc08a3a][i % 4]; for (const v of [-0.25, 0.25]) { S.beam(at(0.24, v, 0), at(-0.24, v, 0.80), 0.025, STEEL); S.beam(at(-0.24, v, 0), at(0.24, v, 0.42), 0.025, STEEL); } T.quad(at(0.22, -0.24, 0.41), at(0.22, 0.24, 0.41), at(-0.20, 0.24, 0.38), at(-0.20, -0.24, 0.38), c, M.FABRIC); T.quad(at(-0.17, -0.24, 0.52), at(-0.17, 0.24, 0.52), at(-0.25, 0.24, 0.82), at(-0.25, -0.24, 0.82), c, M.FABRIC); });
  }
  // ------------------------------------------------------- what the shovel left --
  const bank = new Shape(), cf = p.base * q2, Rb = p.base * 0.98;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * PI * 2, b = ((i + 1) / 60) * PI * 2, h = (k: number) => 0.24 + 0.16 * sin(k * 2.3) + 0.1 * sin(k * 5.1 + 1), at = (e: number, o: number, y: number) => { const f = cf + (Rb + o) * cos(e), r = (Rb + o) * sin(e); return [f, up(f, r) + y, r]; };
    if (cf + Rb * cos(a) < 0.5 && abs(Rb * sin(a)) < 3.2) continue; // the way in
    const j = (i + 1) % 60, [p0, p1, p2, q0, q1, q2_] = [at(a, -0.55, -0.02), at(a, 0, h(i)), at(a, 0.7, -0.02), at(b, -0.55, -0.02), at(b, 0, h(j)), at(b, 0.7, -0.02)];
    bank.quad(p0, q0, q1, p1, 0xe6ecf3); bank.quad(p1, q1, q2_, p2, 0xe6ecf3);
  }
  const piles = solid(bank); piles.name = 'banks'; piles.visible = false;

  const main = solid(S), thin = solid(T, true); main.castShadow = true; thin.castShadow = false;
  const box = new THREE.Group(); box.add(main, thin, piles, ...root.children); box.position.set(p.x, y0, p.z); box.rotation.y = PI / 2 - d.aim; box.name = `field:${p.id}`;
  return { root: box, solids: B.solids, floors: B.floors, rooms, update: () => { piles.visible = U.uSnow.value > 0.35; for (const r of rooms) r.level = 0.95 * U.uNight.value; } };
}
/** A bag, turned along the lines. */
function bag(S: Shape, f: number, r: number, y: number, color: number) {
  const h = 0.19, k = h * Math.SQRT2, t = 0.085, c = [[f + k, r], [f, r + k], [f - k, r], [f, r - k]], b = c.map(([x, z]) => [x, y - 0.03, z]), o = c.map(([x, z]) => [f + (x - f) * 0.9, y + t, r + (z - r) * 0.9]);
  S.quad(o[3], o[2], o[1], o[0], color); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(b[j], b[i], o[i], o[j], color); }
}
