import * as THREE from 'three';
import { lambert } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { apron, field, glassArt, GLASS, lamps, reelArt, SCORE, TIN } from './art';
import { along, RAIL } from './ball';
import { APRON, BALL, BAT, BLOCKS, BOARD, CUP, FIELD, LAMPS, LONG, MID, type P2, PULL, RAILS, REST, STAR, STARS, TANK, TANKS, WAY, WIDE } from './table';
import type { Note, Round } from './rules';

/** The machine: a cabinet on four legs, the table in it, a glass with a picture behind the score. It shows a `Round` and knows nothing about the rules.
 *  Its frame: on the floor below the middle of the front edge, +x away from the player, +y up, +z to the right. Few draw calls: all solid things of the table, also those that move,
 *  are one mesh, everything printed is another. */

const mm = 1 / 1000, TILT = (6.5 * Math.PI) / 180, D = Math.PI / 180;
/** Height of the front edge of the table above the floor. */
export const HIGH = 0.86;
type V3 = [number, number, number];
/** From the millimetres of the table into the frame of the table: x up the table, y off the wood, z to the right. */
const F = (u: number, v: number, h = 0): V3 => [v * mm, h * mm, (u - WIDE / 2) * mm];

// ---------------------------------------------------------------- light --
/** Bulbs in the table, [across, up, height, reach, strength], and one lamp over all of it. */
const BULBS = [[60, 440, 40, 260, 0.5], [410, 440, 40, 260, 0.5], [110, 300, 30, 170, 0.45], [358, 300, 30, 170, 0.45], [234, 560, 60, 300, 0.42], [90, 780, 50, 240, 0.6], [226, 860, 50, 280, 0.6], [400, 900, 50, 260, 0.5], [226, 1010, 50, 260, 0.6], [150, 640, 40, 220, 0.3], [330, 640, 40, 220, 0.3], [234, 150, 70, 300, 0.34], [450, 700, 40, 220, 0.35], [492, 300, 60, 260, 0.2]];
/** Light on a point of the table with this normal. */
function light(x: number, y: number, z: number, nx: number, ny: number, nz: number): V3 {
  let s = 0.3 + 0.24 * Math.max(0, ny) + 0.1 * Math.max(0, -nx);
  for (const [u, v, h, r, k] of BULBS) {
    const [bx, by, bz] = F(u, v, h), dx = bx - x, dy = by - y, dz = bz - z, d2 = dx * dx + dy * dy + dz * dz, R = r * mm;
    if (d2 > R * R) continue;
    const d = Math.sqrt(d2) + 1e-4, f = 1 - d2 / (R * R);
    s += k * f * f * Math.max(0, 0.35 + (0.65 * (nx * dx + ny * dy + nz * dz)) / d);
  }
  return [s * 1.0, s * 0.94, s * 0.82];
}

/** Bulbs of the machine: 1 is on, 0 is out. */
export const POWER = { value: 1 };
const shared = { uPower: POWER };
/** The light in the room, which falls on whatever does not shine by itself. */
export const LAMP = { value: 1 };

/** Moving parts of the table and where they stand: x, y, z and a turn about the upright axis. 0 is everything that does not move. */
const PART = { left: 1, right: 2, star: 3, gate: 7, flap: 8, stile: 9, ring: 10, sling: 13, rod: 15 } as const, PARTS = 16;

/** Solid things: colours in the corners, light worked out once. The fourth number of a colour says what it is: 10 lacquer and steel, 12 glows with the bulbs, 13 with the tank it is on. */
function solidMaterial(moves: THREE.Vector4[], tanks: { value: THREE.Vector3 }, power = POWER) {
  const m = lambert({
    name: 'pinball-solid', uniforms: { uPower: power, uMove: { value: moves }, uTanks: tanks },
    vHead: `attribute vec4 pcol;\nattribute vec3 bake;\nattribute float part;\nvarying vec4 vCol;\nvarying vec3 vBake;\nvarying vec3 vFN;\nvarying vec3 vFP;\nuniform vec4 uMove[${PARTS}];`,
    vNormal: 'vec4 mv = uMove[int(part + 0.5)]; float mc = cos(mv.w), ms = sin(mv.w); vec3 objectNormal = vec3(normal.x * mc + normal.z * ms, normal.y, -normal.x * ms + normal.z * mc);',
    vBegin: 'vCol = pcol; vBake = bake; transformed = vec3(position.x * mc + position.z * ms, position.y, -position.x * ms + position.z * mc) + mv.xyz; vFN = objectNormal; vFP = transformed;',
    fHead: 'varying vec4 vCol;\nvarying vec3 vBake;\nvarying vec3 vFN;\nvarying vec3 vFP;\nuniform float uPower;\nuniform vec3 uTanks;',
    color: `int k = int(vCol.a * 255.0 + 0.5); vec3 c = pow(vCol.rgb, vec3(2.2)), lit = vBake * uPower;
      diffuseColor.rgb = c; glow = c * lit;
      if (k == 10) { float f = pow(1.0 - abs(dot(n, V)), 3.0), s = pow(max(0.0, dot(reflect(-V, n), normalize(vec3(0.15, 0.95, 0.0)))), 24.0); glow = c * lit * (0.55 + 0.9 * f) + vec3(1.0, 0.92, 0.78) * (0.55 * s + 0.12 * f) * uPower; }
      else if (k == 12) glow = c * 1.35 * uPower;
      else if (k >= 13 && k <= 15) glow = c * (lit * 0.7 + vec3(1.0, 0.75, 0.4) * 1.5 * (k == 13 ? uTanks.x : k == 14 ? uTanks.y : uTanks.z));`,
    glow: '',
  });
  m.userData.own = true;
  return m;
}

/** Printed things: the wood, the tops of the blocks, the tin at the bottom. A thin coat of varnish gives back the lit glass at the far end. */
function printMaterial(map: THREE.Texture) {
  map.colorSpace = THREE.SRGBColorSpace;
  const m = lambert({
    name: 'pinball-print', uniforms: shared,
    vHead: 'attribute vec3 bake;\nvarying vec3 vBake;', vBegin: 'vBake = bake;', fHead: 'varying vec3 vBake;\nuniform float uPower;',
    color: 'float f = pow(1.0 - max(dot(n, V), 0.0), 4.0); glow = diffuseColor.rgb * vBake * uPower + vec3(1.0, 0.86, 0.62) * f * 0.5 * uPower;', glow: '',
  }, { map });
  m.userData.own = true;
  return m;
}

/** Lamps under the wood: they cover what is printed there and throw some light around. */
function lampMaterial(map: THREE.Texture, level: Float32Array) {
  map.colorSpace = THREE.SRGBColorSpace; map.premultiplyAlpha = false;
  const m = lambert({
    name: 'pinball-lamps', uniforms: { uLamp: { value: level } },
    vHead: `attribute float lamp;\nvarying float vL;\nuniform float uLamp[${LAMPS.length}];`, vBegin: 'vL = uLamp[int(lamp + 0.5)]; if (vL < 0.01) transformed = vec3(0.0, -99.0, 0.0);', fHead: 'varying float vL;',
    color: 'float a = diffuseColor.a, body = smoothstep(0.78, 0.92, a); glow = diffuseColor.rgb * a * vL * mix(0.75, 1.25, body); diffuseColor = vec4(0.0, 0.0, 0.0, body * min(1.0, vL * 1.3));', glow: '',
  }, { map, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  m.userData.own = true;
  return m;
}

/** Polished steel. What it shows is really there: the table under it, seen in its lower half, and the lamp and the lit glass above. */
function steelMaterial(art: THREE.Texture, eye: { value: THREE.Vector3 }) {
  const m = lambert({
    name: 'pinball-steel', uniforms: { ...shared, uArt: { value: art }, uEye: eye },
    vHead: 'varying vec3 vFP;\nvarying vec3 vFN;', vBegin: 'vFN = normal; vFP = (instanceMatrix * vec4(position, 1.0)).xyz;',
    fHead: 'varying vec3 vFP;\nvarying vec3 vFN;\nuniform sampler2D uArt;\nuniform vec3 uEye;\nuniform float uPower;',
    color: `vec3 fn = normalize(vFN), fv = normalize(uEye - vFP), r = reflect(-fv, fn), e; float fr = 0.62 + 0.38 * pow(1.0 - max(dot(fn, fv), 0.0), 3.0);
      if (r.y < -0.02) { vec3 h = vFP - r * (vFP.y / r.y); vec2 q = vec2(h.z * 1000.0 / ${WIDE}.0 + 0.5, h.x * 1000.0 / ${LONG}.0); float away = length(h - vFP); e = texture(uArt, clamp(q, 0.0, 1.0)).rgb * mix(0.8, 0.34, smoothstep(0.04, 0.4, away)) * smoothstep(-0.002, 0.02, vFP.y - 0.0005 + 0.012); }
      else { e = mix(vec3(0.17, 0.145, 0.12), vec3(0.42, 0.36, 0.29), r.y * r.y); e += vec3(1.0, 0.9, 0.7) * (smoothstep(0.93, 0.985, dot(r, normalize(vec3(0.25, 0.97, 0.0)))) * 1.9 + smoothstep(0.55, 0.75, r.x) * smoothstep(0.0, 0.1, r.y) * (1.0 - smoothstep(0.42, 0.55, r.y)) * 0.55); }
      diffuseColor.rgb = vec3(0.0); glow = e * fr * vec3(0.96, 0.98, 1.0) * mix(0.25, 1.0, uPower);`,
    glow: '',
  });
  m.userData.own = true;
  return m;
}
/** The soft shadow below a ball. */
const SHADE = lambert({ name: 'pinball-shade', vHead: 'varying vec2 vQ;', vBegin: 'vQ = position.xz / 0.021;', fHead: 'varying vec2 vQ;', color: 'float r = length(vQ); diffuseColor = vec4(0.0, 0.0, 0.0, 0.72 * (1.0 - smoothstep(0.25, 1.0, r)));', glow: '' }, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });

/** The picture at the back, lit from behind, and drums with digits. */
function glassMaterial(map: THREE.Texture) {
  map.colorSpace = THREE.SRGBColorSpace;
  const m = lambert({ name: 'pinball-glass', uniforms: shared, fHead: 'uniform float uPower;', color: 'glow = diffuseColor.rgb * (0.06 + 0.92 * uPower); diffuseColor.rgb *= 0.3;', glow: '' }, { map });
  m.userData.own = true;
  return m;
}
const DRUMS = 7;
function drumMaterial(map: THREE.Texture, at: Float32Array) {
  map.colorSpace = THREE.SRGBColorSpace; map.wrapT = THREE.RepeatWrapping;
  const m = lambert({
    name: 'pinball-drums', uniforms: { ...shared, uDrum: { value: at } },
    vHead: `attribute float drum;\nvarying float vH;\nuniform float uDrum[${DRUMS}];`, vBegin: 'vH = uv.y;', fHead: 'varying float vH;\nuniform float uPower;', vNormal: undefined,
    color: 'float b = 1.0 - 0.75 * pow(abs(vH * 2.0 - 1.0), 2.4); glow = diffuseColor.rgb * b * (0.05 + 0.95 * uPower); diffuseColor.rgb *= 0.25;', glow: '',
  }, { map });
  // Only the number in the window: a tenth of the strip, moved by the turn of its drum.
  const f = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { f.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2(uv.x, (uDrum[int(drum + 0.5)] + uv.y) / 10.0);'); };
  m.userData.own = true;
  return m;
}

// ----------------------------------------------------------------- shapes --
const WOOD = 0xb27c43, DARK = 0x6d4524, STEEL = 0xc3cace, WHITE = 0xece4d2, REDS = 0xc5332b;
/** A flat outline (counter-clockwise from above) drawn out to a height. */
function prism(S: Shape, at: readonly P2[], h0: number, h1: number, side: number, top: number | null, m = 0) {
  const n = at.length;
  at.forEach((p, i) => { const q = at[(i + 1) % n]; S.quad(F(p[0], p[1], h0), F(q[0], q[1], h0), F(q[0], q[1], h1), F(p[0], p[1], h1), side, m); });
  if (top !== null) for (const t of THREE.ShapeUtils.triangulateShape(at.map((p) => new THREE.Vector2(p[0], p[1])), [])) { const [a, b, c] = t.map((i) => F(at[i][0], at[i][1], h1)); S.quad(a, b, c, c, top, m); }
}
const post = (S: Shape, u: number, v: number, r: number, h0: number, h1: number, color: number, m = 0, n = 12) => { const [x, , z] = F(u, v); S.cyl(x, z, h0 * mm, h1 * mm, r * mm, r * mm, n, color, m); };
/** A rubber ring around a post, or a band around several of them. */
function band(S: Shape, at: P2[], r: number, h: number, color: number, round = 2.4) {
  const p: V3[] = [], n = at.length;
  at.forEach((q, i) => { const a = at[(i + n - 1) % n], b = at[(i + 1) % n], from = n === 1 ? 0 : Math.atan2(q[1] - a[1], q[0] - a[0]) - Math.PI / 2, to0 = n === 1 ? Math.PI * 2 : Math.atan2(b[1] - q[1], b[0] - q[0]) - Math.PI / 2; let to = to0; while (to < from) to += Math.PI * 2; const k = n === 1 ? 14 : Math.max(1, Math.ceil((to - from) / 0.5)); for (let j = 0; j <= k; j++) { const t = from + ((to - from) * j) / k; p.push(F(q[0] + Math.cos(t) * (r - round * 0.6), q[1] + Math.sin(t) * (r - round * 0.6), h)); } });
  p.push(p[0]);
  S.tube(p, p.map(() => round * mm), 6, color, 0, false);
}

/** The scoreboard stands on the stands and leans back a little: from a place on its picture to the table. */
const panel = (x: number, y: number, off = 0): V3 => { const h = y - SCORE.y; return F(x - SCORE.x + 16, 958 + h * 0.18 - off, 27 + h); };

/** Everything solid on the table, with the number of the moving part each corner belongs to. */
function solids() {
  const S = new Shape(), part: number[] = [], as = (k: number, f: () => void) => { f(); while (part.length < S.v) part.push(k); };
  as(0, () => {
    // The frame of the cabinet around it: rails of wood, a bar in front.
    prism(S, [[-26, -36], [0, -36], [0, 1096], [-26, 1096]], -70, 46, DARK, WOOD); prism(S, [[WIDE, -36], [WIDE + 26, -36], [WIDE + 26, 1096], [WIDE, 1096]], -70, 46, DARK, WOOD);
    prism(S, [[0, 1060], [WIDE, 1060], [WIDE, 1096], [0, 1096]], -20, 46, DARK, WOOD); prism(S, [[-26, -58], [WIDE + 26, -58], [WIDE + 26, -30], [-26, -30]], -70, 40, 0x9aa2a6, 0xc9d0d3, 10);
    // Blocks: their tops are printed.
    for (const b of BLOCKS) if (!b.id.startsWith('sling')) prism(S, b.at, 0, b.h - 0.6, b.id[2] === 'a' && b.id[0] === 's' && b.id !== 'stands' || b.id.startsWith('steps') ? 0x7a868a : b.id === 'left' ? 0x274f3a : b.id === 'right' ? 0x3a6f94 : b.id === 'stands' ? 0x2f5a42 : 0x24557f, null);
    prism(S, [[FIELD, -30], [FIELD + 6, -30], [FIELD + 6, 878], [FIELD, 878]], 0, 24, WOOD, 0xd9ac6b); post(S, BOARD, 878, 3, 0, 24, WOOD);
    for (const r of RAILS) {
      if (r.hidden || r.flap || r.m === 'star' || r.m === 'tank') continue;
      if (r.at.length === 1) { const [u, v] = r.at[0]; if (r.m === 'rubber') { post(S, u, v, 2.4, 0, 25, STEEL, 10, 10); band(S, [[u, v]], r.r, 13, WHITE); post(S, u, v, 3.6, 25, 27, REDS, 0, 12); } else if (r.id === 'steeple') { post(S, u, v, 2, 0, 24, STEEL, 10, 8); const [x, , z] = F(u, v); S.cyl(x, z, 0.024, 0.036, 0.0032, 0.0004, 8, REDS); } continue; }
      if (!r.r || r.m === 'rubber') continue;
      const wood = r.m === 'wood', h = wood ? 21 : 17, c = r.id === 'fence' ? 0x2f6b48 : wood ? 0xc99a5a : r.m === 'cloth' ? 0x8a3a30 : STEEL, m = r.m === 'steel' ? 10 : 0;
      r.at.forEach((p, i) => { post(S, p[0], p[1], r.r, 0, h, c, m, 10); const q = r.at[i + 1]; if (!q) return; const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (-(q[1] - p[1]) / l) * r.r, ny = ((q[0] - p[0]) / l) * r.r; prism(S, [[p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], [p[0] + nx, p[1] + ny]], 0, h, c, c, m); });
      if (r.id.startsWith('lane')) for (const p of r.at) post(S, p[0], p[1], 3.5, h, h + 2, REDS, 0, 10);
    }
    { const at = RAILS.find((r) => r.id === 'back')!.at; const [a, b] = at; S.tube([F(a[0] + 1.5, a[1] - 4, 14), F(b[0] + 1.5, b[1] + 4, 14)], [2.4 * mm, 2.4 * mm], 6, WHITE); }
    // The rim of the cup.
    { const [x, , z] = F(CUP.c[0], CUP.c[1]), n = 20; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, p = (t: number, r: number, h: number): V3 => [x + Math.cos(t) * r * mm, h * mm, z + Math.sin(t) * r * mm]; S.quad(p(b, CUP.r, 1), p(a, CUP.r, 1), p(a, CUP.r + 2, 0.8), p(b, CUP.r + 2, 0.8), STEEL, 10); S.quad(p(a, CUP.r, 1), p(b, CUP.r, 1), p(b, CUP.r, -14), p(a, CUP.r, -14), 0x3a2a20); S.quad(p(b, CUP.r, -9), p(a, CUP.r, -9), [x, -9 * mm, z], [x, -9 * mm, z], 0x1c1512); } }
    // Water tanks on their legs, with a hat.
    TANKS.forEach((t, i) => { const [x, , z] = F(t[0], t[1]); S.cyl(x, z, 0, 4 * mm, TANK * mm, TANK * mm * 0.94, 20, 0xe9dcc0); for (let k = 0; k < 4; k++) { const a = k * 1.5708 + 0.785; S.beam([x + Math.cos(a) * 0.012, 0.003, z + Math.sin(a) * 0.012], [x + Math.cos(a) * 0.01, 0.027, z + Math.sin(a) * 0.01], 0.0026, 0x4b3a2c); } S.cyl(x, z, 0.026, 0.046, 0.0165, 0.0165, 18, 0xa9693a, 13 + i); for (const h of [0.03, 0.036, 0.042]) S.cyl(x, z, h, h + 0.0012, 0.0169, 0.0169, 18, 0x3b2c22, 0, false); S.cyl(x, z, 0.046, 0.058, 0.0182, 0.001, 18, 0x57636a); });
    track(S);
    { const q = (x: number, y: number, o: number) => panel(SCORE.x + x, SCORE.y + y, o), { w, h } = SCORE; for (const [a, b] of [[[-3, -1], [w + 3, -1]], [[-3, h + 3], [w + 3, h + 3]], [[-2, -1], [-2, h + 3]], [[w + 2, -1], [w + 2, h + 3]]]) S.beam(q(a[0], a[1], -2), q(b[0], b[1], -2), 0.005, 0x15382a); S.quad(q(w, 0, -3), q(0, 0, -3), q(0, h, -3), q(w, h, -3), 0x15382a); }
    // Tin at the lower end, over the way out.
    prism(S, [[0, -30], [FIELD, -30], [FIELD, APRON + 34], [FIELD - 130, APRON + 8], [130, APRON + 8], [0, APRON + 34]], 0, 19, 0x173f2a, null);
  });
  for (const [k, side] of [[PART.left, 1], [PART.right, -1]] as const) as(k, () => bat(S, side));
  STARS.forEach((s, i) => as(PART.star + i, () => star(S, s.x, s.y, s.a)));
  as(PART.gate, () => { S.box(0, 0.011, 0.0215, 0.003, 0.018, 0.041, 0x2f8a55); for (const z of [0.004, 0.0125, 0.021, 0.0295, 0.038]) S.box(-0.002, 0.011, z, 0.0016, 0.019, 0.0022, 0x1c5a37); S.box(-0.0024, 0.018, 0.0215, 0.0016, 0.0024, 0.041, 0x1c5a37); });
  as(PART.flap, () => S.tube([[0, 0.012, 0], [0.092, 0.012, 0]], [0.0009, 0.0009], 5, STEEL, 10));
  as(PART.stile, () => S.tube([[0, 0.012, 0], [0.057, 0.012, 0]], [0.0009, 0.0009], 5, STEEL, 10));
  TANKS.forEach((_, i) => as(PART.ring + i, () => { const p = Array.from({ length: 21 }, (_, j): V3 => [Math.cos(j * 0.31416) * 0.0235, 0, Math.sin(j * 0.31416) * 0.0235]); S.tube(p, p.map(() => 0.0017), 6, STEEL, 10, false); for (const a of [0.8, 3.94]) S.tube([[Math.cos(a) * 0.0235, 0, Math.sin(a) * 0.0235], [Math.cos(a) * 0.012, 0.004, Math.sin(a) * 0.012]], [0.0012, 0.0012], 5, STEEL, 10); }));
  [1, -1].forEach((m, i) => as(PART.sling + i, () => { const p = ([[86, 350], [86, 286], [134, 249]] as P2[]).map((q): P2 => (m > 0 ? q : [2 * MID - q[0], q[1]])); band(S, m > 0 ? p : [p[0], p[2], p[1]], 3, 13, WHITE, 2.6); }));
  as(0, () => { for (const m of [1, -1]) for (const q of [[86, 350], [86, 286], [134, 249]]) post(S, m > 0 ? q[0] : 2 * MID - q[0], q[1], 2.4, 0, 27, STEEL, 10, 10); });
  as(PART.rod, () => { const tip = REST[1] - BALL; S.tube([F(REST[0], tip, 13), F(REST[0], tip - 7, 13)], [0.0058, 0.0062], 10, 0x4a3328); S.tube([F(REST[0], tip - 7, 13), F(REST[0], tip - 210, 13)], [0.0036, 0.0036], 8, STEEL, 10); S.tube([F(REST[0], tip - 16, 13), F(REST[0], tip - 19, 13)], [0.008, 0.008], 10, STEEL, 10); });
  return { S, part };
}
/** A flipper on its axle at the origin, pointing away from it along the level line toward the middle. `side` 1 is the left one. */
function bat(S: Shape, side: number) {
  const n = 8, { len, r0, r1 } = BAT, t = Math.asin((r0 - r1) / len), at: P2[] = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + t + ((Math.PI - 2 * t) * i) / n; at.push([len + Math.cos(a) * (r1 - 1.6), Math.sin(a) * (r1 - 1.6)]); }
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - t + ((Math.PI + 2 * t) * i) / n; at.push([Math.cos(a) * (r0 - 1.6), Math.sin(a) * (r0 - 1.6)]); }
  const o: P2[] = side > 0 ? at : at.map((p): P2 => [-p[0], p[1]]).reverse(), P = (p: P2, h: number): V3 => [p[1] * mm, h * mm, p[0] * mm], m = o.length;
  for (let i = 0; i < m; i++) S.quad(P(o[i], 5), P(o[(i + 1) % m], 5), P(o[(i + 1) % m], 23), P(o[i], 23), 0xf1e8d4);
  for (let i = 1; i + 1 < m; i++) S.quad(P(o[0], 23), P(o[i], 23), P(o[i + 1], 23), P(o[i + 1], 23), 0xf6eedc, 10);
  const ring = o.map((p) => P(p, 14)); ring.push(ring[0]); S.tube(ring, ring.map(() => 0.0024), 6, REDS, 0, false);
  S.cyl(0, 0, 0.023, 0.025, 0.005, 0.005, 12, STEEL, 10);
}
/** A star that stands on the wood and looks at the player. */
function star(S: Shape, u: number, v: number, a: number) {
  const c = Math.cos(a * D), s = Math.sin(a * D), P = (x: number, h: number, d: number): V3 => F(u + x * c + d * s, v + x * s - d * c, h), n = 12, p: P2[] = Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 8 : STAR + 0.8; return [Math.cos(t) * r, 15 + Math.sin(t) * r]; });
  for (let i = 0; i < n; i++) { const q = p[i], w = p[(i + 1) % n]; S.quad(P(0, 15, 2.6), P(q[0], q[1], 1.6), P(w[0], w[1], 1.6), P(w[0], w[1], 1.6), i % 2 ? 0xe23a30 : 0xc02a22, 10); S.quad(P(q[0], q[1], 1.6), P(q[0], q[1], -1.4), P(w[0], w[1], -1.4), P(w[0], w[1], 1.6), 0xf2e6cc); S.quad(P(0, 15, -1.4), P(w[0], w[1], -1.4), P(q[0], q[1], -1.4), P(q[0], q[1], -1.4), 0x7d221c); }
  S.beam(P(0, 2, 0), P(0, -30, 0), 0.006, 0x8a7a66);
}
/** The L: a ramp of tin out of the mouth, then two wires with hoops. */
function track(S: Shape) {
  const o = { x: 0, y: 0, z: 0, pull: 0, dx: 0, dy: 0 }, at = (s: number, side: number, up: number): V3 => { along(Math.max(0, s), o); return F(o.x / mm + o.dy * side, o.y / mm - o.dx * side, o.z / mm + up); }, L = RAIL.len, on = 0.135, wide = (s: number) => (s < 0.03 ? 25 - (s / 0.03) * 7 : 18), n = 9;
  for (let i = 0; i < n; i++) { const a = (on * i) / n, b = (on * (i + 1)) / n, w = wide(a), v = wide(b); S.quad(at(a, -w, 0.8), at(a, w, 0.8), at(b, v, 0.8), at(b, -v, 0.8), i % 2 ? 0xc5402f : 0xe9d9b4, 10); }
  // Its sides above the wood, from where it stands higher than the steps beside it.
  for (const m of [-1, 1]) for (let i = 4; i < n; i++) { const a = (on * i) / n, b = (on * (i + 1)) / n, q = (s: number, up: number) => at(s, m * 18, up); S.quad(q(a, 0.8), q(b, 0.8), q(b, 9), q(a, 9), 0x6e7b80, 10, true); }
  const line = (side: number, up: number, from: number, k = 46) => { const p = Array.from({ length: k + 1 }, (_, i) => at(from + ((L - from) * i) / k, side, up)); S.tube(p, p.map(() => 0.0014), 6, STEEL, 10); };
  line(-9.5, 1.4, on - 0.012); line(9.5, 1.4, on - 0.012); line(-15.5, 14, on - 0.02); line(15.5, 14, on - 0.02);
  for (let s = on + 0.02; s < L; s += 0.084) S.tube([at(s, -15.5, 14), at(s, -12.5, 4.5), at(s, -9.5, 0), at(s, 0, -1.4), at(s, 9.5, 0), at(s, 12.5, 4.5), at(s, 15.5, 14)], Array(7).fill(0.001), 5, STEEL, 10);
  for (const [s, side] of [[0.24, -1], [0.4, 1], [0.57, 1], [0.71, 1]]) { along(s, o); const u = o.x / mm + side * 17, v = o.y / mm, h = o.z / mm; S.tube([F(u + side * 2, v, s < 0.35 ? 25 : 0), F(u, v, h + 12)], [0.0016, 0.0016], 6, STEEL, 10); }
}

/** Corner lists for things that are printed: a grid on the wood, and the tops of the blocks. */
class Sheet {
  pos: number[] = []; nrm: number[] = []; uv: number[] = []; bake: number[] = []; idx: number[] = []; more: number[] = [];
  put(p: V3, n: V3, u: number, v: number, lit: V3 | null = null, extra = 0) { this.pos.push(...p); this.nrm.push(...n); this.uv.push(u, v); this.bake.push(...(lit ?? light(...p, ...n))); this.more.push(extra); return this.pos.length / 3 - 1; }
  tri(...i: number[]) { this.idx.push(...i); }
  quad(a: V3, b: V3, c: V3, d: V3, n: V3, r: readonly number[], lit: V3 | null = null, extra = 0) { const k = this.put(a, n, r[0], r[1], lit, extra); this.put(b, n, r[2], r[1], lit, extra); this.put(c, n, r[2], r[3], lit, extra); this.put(d, n, r[0], r[3], lit, extra); this.tri(k, k + 1, k + 2, k, k + 2, k + 3); }
  done(extra = '') { const g = new THREE.BufferGeometry(), f = (a: number[], n: number) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.pos, 3)); g.setAttribute('normal', f(this.nrm, 3)); g.setAttribute('uv', f(this.uv, 2)); g.setAttribute('bake', f(this.bake, 3)); if (extra) g.setAttribute(extra, f(this.more, 1)); g.setIndex(this.idx); return g; }
}
const canvas = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')!); const t = new THREE.CanvasTexture(e); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; };

export class Machine {
  readonly root = new THREE.Group();
  /** The table: everything that turns over in a raid. Its frame lies in the wood, x up the table. */
  readonly table = new THREE.Group();
  /** From the frame of the table to that of the machine. */
  private tilt = new THREE.Group();
  private moves = Array.from({ length: PARTS }, () => new THREE.Vector4());
  private tanks = { value: new THREE.Vector3() };
  private eye = { value: new THREE.Vector3() };
  private level = new Float32Array(LAMPS.length); private want = new Float32Array(LAMPS.length);
  private drums = new Float32Array(DRUMS);
  private balls: THREE.InstancedMesh; private shades: THREE.InstancedMesh;
  private m4 = new THREE.Matrix4(); private v3 = new THREE.Vector3();
  /** How far each tank and kicker has just moved, and stars on their way: 1 up. */
  private kick = new Float32Array(5); private up = new Float32Array(4).fill(1);
  /** The top turned over: 0 the table, 1 the other side of it, with a cloth and a game of checkers. */
  over = 0; private under: THREE.Mesh; private blind: THREE.Mesh;
  private shut = 1; private t = 0; private jolt = { x: 0, y: 0, vx: 0, vy: 0 };
  /** Points on the drums, which run after the real ones. */
  shown = 0; private due = 0;
  /** Told whenever a drum moves on by one: which one, 0 for the tens. */
  onDrum: (i: number) => void = () => {};

  constructor(low = false) {
    const k = low ? 1.4 : 1.96, art = canvas(Math.ceil(WIDE * k), Math.ceil(LONG * k), (c) => field(c, k));
    this.tilt.position.y = HIGH; this.tilt.rotation.z = TILT; this.tilt.add(this.table);
    // Solid things.
    const { S, part } = solids(), g = geometry(S.done()), P = g.getAttribute('position').array, N = g.getAttribute('normal').array, n = part.length, bake = new Float32Array(n * 3);
    this.rest();
    for (let i = 0; i < n; i++) { const m = this.moves[part[i]], c = Math.cos(m.w), s = Math.sin(m.w), t = (x: number, z: number): [number, number] => [x * c + z * s, -x * s + z * c], [x, z] = t(P[i * 3], P[i * 3 + 2]), [nx, nz] = t(N[i * 4] / 127, N[i * 4 + 2] / 127); bake.set(light(x + m.x, Math.max(0.002, P[i * 3 + 1] + m.y), z + m.z, nx, N[i * 4 + 1] / 127, nz), i * 3); }
    g.setAttribute('bake', new THREE.BufferAttribute(bake, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(part, 1));
    const solid = new THREE.Mesh(g, solidMaterial(this.moves, this.tanks));
    // The wood, and what is printed on top of the blocks.
    const W = new Sheet(), nx = 12, ny = 24;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) W.put(F((WIDE * i) / nx, (1060 * j) / ny), [0, 1, 0], i / nx, ((1060 * j) / ny) / LONG);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; W.tri(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
    for (const b of BLOCKS) { const at = b.at.map((p) => W.put(F(p[0], p[1], b.h), [0, 1, 0], p[0] / WIDE, p[1] / LONG)); for (const t of THREE.ShapeUtils.triangulateShape(b.at.map((p) => new THREE.Vector2(p[0], p[1])), [])) W.tri(at[t[0]], at[t[1]], at[t[2]]); }
    { const { x, y, w, h } = SCORE, at = (u: number, v: number) => W.put(panel(u, v), [-0.98, 0.18, 0], u / WIDE, v / LONG, [1.05, 1, 0.88]), [a, b, c, d] = [at(x, y), at(x + w, y), at(x + w, y + h), at(x, y + h)]; W.tri(a, b, c, a, c, d); }
    const wood = new THREE.Mesh(W.done(), printMaterial(art));
    // Tin with two cards.
    const T = new Sheet(), tin = [[0, -30], [FIELD, -30], [FIELD, APRON + 34], [FIELD - 130, APRON + 8], [130, APRON + 8], [0, APRON + 34]], ti = tin.map(([u, v]) => T.put(F(u, v, 19.4), [0, 1, 0], u / TIN.w, (v + 0) / TIN.h));
    for (const t of THREE.ShapeUtils.triangulateShape(tin.map((p) => new THREE.Vector2(p[0], p[1])), [])) T.tri(ti[t[0]], ti[t[1]], ti[t[2]]);
    const cover = new THREE.Mesh(T.done(), printMaterial(canvas(low ? 768 : 1024, 258, (c) => { c.scale(1, 258 / ((TIN.h * (low ? 768 : 1024)) / TIN.w)); apron(c, (low ? 768 : 1024) / TIN.w); })));
    // Lamps.
    const L = new Sheet(); let where!: ReturnType<typeof lamps>;
    const sheet = canvas(1024, 1024, (c) => { where = lamps(c); });
    LAMPS.forEach((l, i) => { const m = l.r / 0.54, h = l.id.startsWith('ball') || l.id.startsWith('pull') ? 19.8 : 0.3, r = where.get(l.id)!; if (l.id.startsWith('inning')) { L.quad(panel(l.x - m, l.y - m, 0.6), panel(l.x + m, l.y - m, 0.6), panel(l.x + m, l.y + m, 0.6), panel(l.x - m, l.y + m, 0.6), [-1, 0, 0], r, [1, 1, 1], i); return; } L.quad(F(l.x - m, l.y - m, h), F(l.x + m, l.y - m, h), F(l.x + m, l.y + m, h), F(l.x - m, l.y + m, h), [0, 1, 0], r, [1, 1, 1], i); });
    const lights = new THREE.Mesh(L.done('lamp'), lampMaterial(sheet, this.level)); lights.renderOrder = 2;
    // Balls and their shadows.
    this.balls = new THREE.InstancedMesh(new THREE.SphereGeometry(BALL * mm, low ? 20 : 32, low ? 14 : 22), steelMaterial(art, this.eye), 3);
    this.shades = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.042, 0.042).rotateX(-Math.PI / 2), SHADE, 3); this.shades.renderOrder = 3;
    this.table.add(wood, solid, cover, lights, this.shades, this.balls);
    // The box at the back, with the glass.
    const B = new Sheet(), gx = 1.098, w = GLASS.w / 2 * mm, y0 = HIGH + 0.172, h = GLASS.h * mm, lean = 0.05, back = (z: number, y: number, d = 0): V3 => [gx + (y - y0) * lean - d, y, z];
    B.quad(back(-w, y0), back(w, y0), back(w, y0 + h), back(-w, y0 + h), [-1, 0, 0], [0, 0, 1, 1], [1, 1, 1]);
    const glass = new THREE.Mesh(B.done(), glassMaterial(canvas(low ? 768 : 1024, Math.round(((low ? 768 : 1024) * GLASS.h) / GLASS.w), (c) => glassArt(c, (low ? 768 : 1024) / GLASS.w))));
    const R = new Sheet();
    for (let i = 0; i < 6; i++) { const [u, v, dw, dh] = GLASS.drums(i), z = (u - GLASS.w / 2) * mm, y = y0 + v * mm, a = (dw / 2) * mm, b = (dh / 2) * mm; R.quad(back(z - a, y - b, 0.001), back(z + a, y - b, 0.001), back(z + a, y + b, 0.001), back(z - a, y + b, 0.001), [-1, 0, 0], [0, 0, 1, 1], [1, 1, 1], 5 - i); }
    const drums = new THREE.Mesh(R.done('drum'), drumMaterial(canvas(64, 1024, (c) => reelArt(c)), this.drums));
    this.under = checkers(low); this.table.add(this.under);
    { const a = 0.002, m = printMaterial(canvas(512, 320, blind)); const q = new Sheet(); q.quad([gx - 0.03, -h - 0.012, -w - a], [gx - 0.03, -h - 0.012, w + a], [gx - 0.03, 0, w + a], [gx - 0.03, 0, -w - a], [-1, 0, 0], [0, 0, 1, 1], [0.5, 0.45, 0.36]); this.blind = new THREE.Mesh(q.done(), m); this.blind.position.y = y0 + h; this.blind.visible = false; }
    this.root.add(this.tilt, glass, drums, this.blind, body(low));
    for (const m of [solid, wood, cover, lights, glass, drums, this.balls, this.shades]) { m.castShadow = m.receiveShadow = false; m.frustumCulled = false; }
  }

  /** Where the moving parts stand when nothing happens. */
  private rest() {
    const M = this.moves, at = (k: number, u: number, v: number, h = 0, a = 0) => { const [x, y, z] = F(u, v, h); M[k].set(x, y, z, a); };
    for (const m of M) m.set(0, 0, 0, 0);
    at(PART.left, MID - BAT.x, BAT.y, 0, 0); at(PART.right, MID + BAT.x, BAT.y, 0, 0);
    at(PART.gate, 1, 716, 0, 0.185); at(PART.flap, 466, 882, 0, -Math.atan2(38, 84)); at(PART.stile, 47, 866, 0, 0);
    TANKS.forEach((t, i) => at(PART.ring + i, t[0], t[1], 24));
  }

  /** Something has happened on the table. */
  heard(n: Note) {
    if (n.what === 'tank') this.kick[n.i] = 1; else if (n.what === 'sling') this.kick[3 + n.i] = 1; else if (n.what === 'shove') { this.jolt.vx = (n.pay || 1) * 0.5; this.jolt.vy = 0.55; }
  }

  /** Show the round as it stands. `eye` is the camera, in the world. */
  update(dt: number, r: Round | null, eye: THREE.Vector3) {
    const M = this.moves, f = r?.field; this.t += dt;
    const [L, Rr] = f ? f.bats : [{ a: BAT.rest * D }, { a: BAT.rest * D }];
    M[PART.left].w = L.a; M[PART.right].w = -Rr.a;
    for (let i = 0; i < 4; i++) { const up = !r || r.stars[i] ? 1 : 0; this.up[i] += Math.max(-dt * 14, Math.min(dt * 9, up - this.up[i])); M[PART.star + i].y = -0.0335 * (1 - this.up[i]); }
    this.shut += Math.max(-dt * 3, Math.min(dt * 3, (r?.open ? 0 : 1) - this.shut)); M[PART.gate].w = 0.185 - 1.35 * (1 - this.shut);
    for (let i = 0; i < 5; i++) { this.kick[i] = Math.max(0, this.kick[i] - dt * 11); const k = Math.sin(Math.min(1, this.kick[i]) * Math.PI); if (i < 3) M[PART.ring + i].y = (24 - 15 * k) * mm; else M[PART.sling + i - 3].z = (i === 3 ? 1 : -1) * 0.004 * k; }
    M[PART.rod].x = -WAY * mm * (r && r.pull >= 0 ? Math.min(1, r.pull / PULL.time) : 0);
    // The whole cabinet gives a little when it is pushed.
    const J = this.jolt; J.vx += (-J.x * 900 - J.vx * 26) * dt; J.vy += (-J.y * 900 - J.vy * 26) * dt; J.x += J.vx * dt; J.y += J.vy * dt; const o = this.over, e = o * o * (3 - 2 * o), up = Math.min(1, o * 5); this.tilt.position.set(J.y * 0.6, HIGH + 0.1 * e + 0.12 * Math.sin(e * Math.PI), J.x * 0.6); this.tilt.rotation.z = TILT * (1 - Math.min(1, o * 1.6)); this.table.rotation.x = Math.PI * e; this.under.visible = o > 0; this.blind.visible = o > 0; this.blind.scale.y = Math.max(0.01, up);
    this.lamps(dt, r);
    this.count(dt, r);
    let n = 0;
    this.table.worldToLocal(this.eye.value.copy(eye));
    if (f) for (const b of f.balls) { if (b.at === 'gone' || n > 2) continue; const h = b.at === 'cup' ? -0.007 : b.z; this.balls.setMatrixAt(n, this.m4.makeTranslation(b.y, h + BALL * mm, b.x - (WIDE / 2) * mm)); const s = 1 + Math.max(0, h) * 14; this.shades.setMatrixAt(n, this.m4.makeScale(s, 1, s).setPosition(b.y - 0.004 - Math.max(0, h) * 0.3, h < 0 ? -1 : (h > 0.004 ? 0.0004 : 0.0004), b.x - (WIDE / 2) * mm)); n++; }
    this.balls.count = this.shades.count = n;
    if (n) { this.balls.instanceMatrix.needsUpdate = true; this.shades.instanceMatrix.needsUpdate = true; }
    void this.v3;
  }

  private lamps(dt: number, r: Round | null) {
    const w = this.want, t = this.t, on = (id: string, v: number) => { const i = LAMPS.findIndex((l) => l.id === id); if (i >= 0) w[i] = v; }, blink = (hz: number) => (t * hz) % 1 < 0.55 ? 1 : 0.12;
    if (r) {
      for (let i = 0; i < 4; i++) { on(`goat${i}`, r.open ? blink(2.4) : r.goat[i] ? 1 : 0); on(`exit${i}`, r.exit === i ? (r.phase === 'serve' ? blink(2) : 1) : 0); on(`pull${i}`, r.exit === i && r.phase === 'serve' ? blink(2) : 0); on(`star${i}`, r.stars[i] ? 0 : 1); }
      for (let i = 0; i < 10; i++) on(`stop${i}`, i < (r.phase === 'bonus' ? Math.ceil(r.left / r.times) : r.stops) ? 1 : 0);
      on('double', r.times > 1 ? 1 : 0); for (let i = 0; i < 3; i++) on(`ride${i}`, i === Math.min(2, r.rides) ? 1 : i < r.rides ? 0.35 : 0);
      for (let i = 0; i < 9; i++) on(`inning${i}`, i < r.innings ? 1 : i === r.innings && r.held ? blink(4) : 0);
      on('orbit', r.tanks > 0 ? 0.2 : 1); on('park', 1); on('gate', r.open ? blink(2.4) : 0);
      for (let i = 0; i < 3; i++) { const k = r.tanks > 0 ? (r.tanks < 4 ? blink(3) : 1) : 0; on(`tank${i}`, Math.max(k * 0.8, this.kick[i])); on(`ball${i + 1}`, r.ball === i + 1 && r.phase !== 'over' ? 1 : 0); }
      this.tanks.value.set(Math.max(r.tanks > 0 ? 0.7 : 0.08, this.kick[0]), Math.max(r.tanks > 0 ? 0.7 : 0.08, this.kick[1]), Math.max(r.tanks > 0 ? 0.7 : 0.08, this.kick[2]));
    } else { LAMPS.forEach((l, i) => { w[i] = l.form === 'ring' ? 0 : Math.max(0, Math.sin(t * 2.2 - (l.y + l.x * 0.4) * 0.011)) > 0.72 ? 1 : 0; }); this.tanks.value.setScalar(0.12); } // it plays by itself while it waits
    // A bulb needs a moment to come up and a little longer to go out.
    for (let i = 0; i < w.length; i++) { const v = w[i] * POWER.value; this.level[i] += (v - this.level[i]) * (1 - Math.exp(-dt * (v > this.level[i] ? 32 : 13))); }
  }

  /** The drums run after the score: one click at a time, the big ones first, never more than half a second behind. */
  private count(dt: number, r: Round | null) {
    const goal = r?.score ?? this.shown;
    if (goal < this.shown) this.shown = goal;
    this.due -= dt;
    if (this.shown < goal && this.due <= 0) { const gap = goal - this.shown, i = gap >= 10000 ? 3 : gap >= 1000 ? 2 : gap >= 100 ? 1 : 0; this.shown += 10 ** (i + 1); this.due = Math.max(0.035, Math.min(0.1, 0.9 / Math.max(1, gap / 10 ** (i + 1)))); this.onDrum(i); }
    for (let i = 0; i < 6; i++) { const d = Math.floor(this.shown / 10 ** i) % 10; let q = d - this.drums[i]; if (q < -0.01) q += 10; const s = Math.min(q, dt * (q > 2 ? 40 : 14)); this.drums[i] = (this.drums[i] + s) % 10; }
  }

  /** Where to look from, so that the whole table and the score above it are in the picture, whatever its shape: place in the frame of the machine, pitch, and angle of view in degrees.
   *  On a tall picture one looks down more steeply, then the table fills it. The shares of the picture in `free` are left to buttons and words. */
  static frame(aspect: number, free = { top: 0.02, bottom: 0.02, side: 0.02 }) {
    const k = Math.min(1, Math.max(0, (1.25 - aspect) / 0.7)), e = (47 + 17 * k) * D, far = 1.5, x = 0.53 - Math.cos(e) * far, y = 0.93 + Math.sin(e) * far, all: V3[] = [];
    for (const z of [-0.262, 0.262]) all.push([0.012, HIGH + 0.02, z], [1.09, HIGH + 1.09 * Math.tan(TILT) + 0.045, z], [1.1, HIGH + 0.28, z]);
    let pitch = -e, tan = 0.4;
    for (let i = 0; i < 12; i++) {
      const c = Math.cos(pitch), s = Math.sin(pitch); let lo = 9, hi = -9, w = 0;
      for (const [px, py, pz] of all) { const dx = px - x, dy = py - y, deep = dx * c + dy * s, up = -dx * s + dy * c; lo = Math.min(lo, up / deep); hi = Math.max(hi, up / deep); w = Math.max(w, Math.abs(pz) / deep); }
      const y0 = -1 + 2 * free.bottom, y1 = 1 - 2 * free.top;
      tan = Math.max((hi - lo) / (y1 - y0), w / (aspect * (1 - 2 * free.side)));
      pitch += Math.atan((hi + lo) / 2 - (tan * (y0 + y1)) / 2);
    }
    return { x, y, pitch, fov: (2 * Math.atan(tan)) / D };
  }

  dispose() { this.balls.dispose(); this.shades.dispose(); }
}

/** What hangs down over the lit glass in a raid. */
function blind(c: CanvasRenderingContext2D) {
  c.fillStyle = '#d9cba4'; c.fillRect(0, 0, 512, 320); c.strokeStyle = '#7a2520'; c.lineWidth = 5; c.strokeRect(16, 16, 480, 288); c.fillStyle = '#7a2520'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [t, y, s] of [['HOT', 82, 88], ['TOWELS', 170, 88], ['AND NOTHING ELSE', 254, 38]] as const) { c.font = `800 ${s}px 'Big Shoulders Variable', Impact, sans-serif`; c.fillText(t, 256, y); }
}
/** The other side of the table: a checkered cloth, a board, a game half played, two cups. It hangs upside down below the wood. */
function checkers(low: boolean) {
  const S = new Shape(), y = -0.078, x0 = -0.075, x1 = 1.09, z = 0.3, n = 26, k = 14, c = (i: number, j: number) => (((i & 1) + (j & 1)) === 0 ? 0xc23a30 : (i + j) & 1 ? 0xe08d80 : 0xf3ead8);
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n, p = -z + (2 * z * j) / k, q = -z + (2 * z * (j + 1)) / k; S.quad([a, y, p], [b, y, p], [b, y, q], [a, y, q], c(i, j)); }
  // Its edges hang down on all four sides, once it lies on top.
  for (let i = 0; i < n; i++) for (const m of [-1, 1]) { const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n; for (let h = 0; h < 3; h++) S.quad([a, y + h * 0.045, m * (z + h * 0.004)], [b, y + h * 0.045, m * (z + h * 0.004)], [b, y + h * 0.045 + 0.045, m * (z + h * 0.004 + 0.004)], [a, y + h * 0.045 + 0.045, m * (z + h * 0.004 + 0.004)], c(i, h), 0, true); }
  for (let j = 0; j < k; j++) for (const x of [x0, x1]) { const p = -z + (2 * z * j) / k, q = -z + (2 * z * (j + 1)) / k; for (let h = 0; h < 3; h++) S.quad([x, y + h * 0.045, p], [x, y + h * 0.045, q], [x, y + h * 0.045 + 0.045, q], [x, y + h * 0.045 + 0.045, p], c(j, h + 1), 0, true); }
  const s = 0.044, bx = 0.5 - 4 * s, bz = -4 * s, top = y - 0.012; S.box(0.5, y - 0.006, 0, 8 * s + 0.03, 0.012, 8 * s + 0.03, 0x5a3a22);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) S.quad([bx + i * s, top - 0.0008, bz + j * s], [bx + i * s + s, top - 0.0008, bz + j * s], [bx + i * s + s, top - 0.0008, bz + j * s + s], [bx + i * s, top - 0.0008, bz + j * s + s], (i + j) & 1 ? 0x2a2320 : 0xd9b98a);
  for (const [i, j, red] of [[0, 1, 1], [0, 5, 1], [1, 2, 1], [1, 6, 1], [2, 3, 1], [3, 4, 1], [2, 7, 1], [7, 0, 0], [7, 4, 0], [6, 1, 0], [6, 5, 0], [5, 6, 0], [4, 1, 0], [5, 2, 0]]) { const x = bx + (i + 0.5) * s, q = bz + (j + 0.5) * s; S.cyl(x, q, top - 0.009, top, 0.0165, 0.0165, 16, red ? 0xc5332b : 0x1c1a1a, 10); }
  for (const [x, q] of [[0.17, 0.17], [0.86, -0.18]]) { S.cyl(x, q, y - 0.008, y, 0.05, 0.042, 16, 0xf0ebdf, 10); S.cyl(x, q, y - 0.075, y - 0.008, 0.036, 0.026, 16, 0xf0ebdf, 10, true); S.cyl(x, q, y - 0.0705, y - 0.0702, 0.032, 0.032, 14, 0x3a2416); }
  const g = geometry(S.done()), N = g.getAttribute('normal').array, m = g.getAttribute('position').count, bake = new Float32Array(m * 3); for (let i = 0; i < m; i++) { const v = 0.15 + 0.32 * Math.max(0, -N[i * 4 + 1] / 127) + 0.07 * Math.abs(N[i * 4] / 127); bake.set([v, v * 0.95, v * 0.84], i * 3); }
  g.setAttribute('bake', new THREE.BufferAttribute(bake, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(new Float32Array(m), 1)); void low;
  const mat = solidMaterial(Array.from({ length: PARTS }, () => new THREE.Vector4()), { value: new THREE.Vector3() }, LAMP), o = new THREE.Mesh(g, mat); o.visible = false; o.castShadow = o.receiveShadow = false; return o;
}

/** Legs, sides, the front with the plunger and the slot for coins, and the box at the back. In the frame of the machine. */
function body(low: boolean) {
  const S = new Shape(), wz = (WIDE / 2 + 26) * mm, x1 = 1.1, rise = Math.tan(TILT);
  // Sides: level below, their upper edge goes with the table.
  const y = (x: number) => HIGH + x * rise - 0.066, side = (z: number, m: number) => { const q = (a: V3, b: V3, c: V3, d: V3, h: number) => (m > 0 ? S.quad(a, b, c, d, h) : S.quad(d, c, b, a, h)); q([x1, 0.56, z], [-0.06, 0.56, z], [-0.06, y(-0.06), z], [x1, y(x1), z], 0x7a4e2a); q([x1 - 0.06, 0.585, z + m * 0.002], [0.0, 0.585, z + m * 0.002], [0.0, y(0) - 0.03, z + m * 0.002], [x1 - 0.06, y(x1 - 0.06) - 0.03, z + m * 0.002], 0xb27c43); for (let i = 0; i < 4; i++) { const cx = 0.24 + i * 0.2, cy = 0.7 + cx * rise * 0.5; for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.2832 + 1.5708, b = a + 0.5236, c = a - 0.5236, r = 0.052, p = (t: number, e: number): V3 => [cx + Math.cos(t) * e, cy + Math.sin(t) * e, z + m * 0.004]; q([cx, cy, z + m * 0.004], p(m > 0 ? b : c, r * 0.5), p(a, r), p(m > 0 ? c : b, r * 0.5), 0xc5332b); } } };
  side(wz, 1); side(-wz, -1);
  S.quad([-0.06, 0.56, -wz], [-0.06, 0.56, wz], [-0.06, y(-0.06), wz], [-0.06, y(-0.06), -wz], 0xa8733c); S.quad([-0.06, 0.56, wz], [-0.06, 0.56, -wz], [x1, 0.56, -wz], [x1, 0.56, wz], 0x3a2818);
  // A door for the coins, the knob of the plunger.
  S.box(-0.064, 0.66, 0, 0.008, 0.13, 0.17, 0x8e979b, 10); for (const z of [-0.04, 0.04]) S.box(-0.07, 0.69, z, 0.006, 0.035, 0.012, 0x2b2f31); S.box(-0.07, 0.635, 0, 0.006, 0.03, 0.06, 0x2b2f31);
  S.tube([[-0.06, HIGH - 0.05, 0.237], [-0.1, HIGH - 0.052, 0.237]], [0.012, 0.012], 10, 0xb9c0c4, 10); S.ball(-0.115, HIGH - 0.053, 0.237, 0.017, 0.017, 0.017, 10, 0xc5332b, 10);
  // Legs of turned wood.
  for (const [x, h] of [[0.0, 0.6], [1.03, 0.6]]) for (const m of [-1, 1]) { const z = m * (wz - 0.03); S.beam([x, h, z], [x + (x < 0.5 ? -0.03 : 0.03), 0.03, z + m * 0.015], 0.052, 0x7a4e2a); S.cyl(x + (x < 0.5 ? -0.03 : 0.03), z + m * 0.015, 0, 0.03, 0.02, 0.016, 10, 0x8e979b, 10); }
  // The box at the back: a frame around the glass.
  const gw = (GLASS.w / 2) * mm, gh = GLASS.h * mm, y0 = HIGH + 0.172, bx = 1.1; for (const m of [-1, 1]) S.box(bx + 0.085, y0 + gh / 2 - 0.02, m * (gw + 0.02), 0.2, gh + 0.12, 0.04, 0x7a4e2a); S.box(bx + 0.085, y0 + gh + 0.035, 0, 0.21, 0.07, gw * 2 + 0.09, 0xc5332b); S.box(bx + 0.085, y0 - 0.045, 0, 0.21, 0.09, gw * 2 + 0.08, 0x8a5a2f); S.box(bx + 0.14, y0 + gh / 2, 0, 0.08, gh, gw * 2, 0x241b14);
  const g = geometry(S.done()), P = g.getAttribute('position').array, N = g.getAttribute('normal').array, n = P.length / 3, bake = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const up = N[i * 4 + 1] / 127, s = 0.05 + 0.05 * Math.max(0, up) + 0.1 * Math.max(0, (P[i * 3 + 1] - 0.4) * 0.5); bake.set([s, s * 0.88, s * 0.7], i * 3); }
  g.setAttribute('bake', new THREE.BufferAttribute(bake, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(new Float32Array(n), 1));
  void low;
  const m = new THREE.Mesh(g, solidMaterial(Array.from({ length: PARTS }, () => new THREE.Vector4(0, 0, 0, 0)), { value: new THREE.Vector3() }));
  m.castShadow = m.receiveShadow = false;
  return m;
}
