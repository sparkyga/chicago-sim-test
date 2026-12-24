import * as THREE from 'three';
import type { Game } from '../game/game';
import type { Built } from '../game/sites';
import { lambert } from '../render/materials';
import { C } from '../world/classes';
import { inRing } from '../world/collision';
import { Floors } from '../world/walk';

/** Frozen water one can walk on, from December 15 to March 5. (Winter in the settings means January 20, so it is there as well.)
 *
 *  A sheet is a floor like any other: boats bump into it, swimmers get up onto it by themselves, bikes may cross it. `iceAt` tells other
 *  modules whether there is ice at a point right now and how high it lies. A new sheet is one more entry in `SHEETS`. */

/** How far the ice stands out of the water. */
export const OVER = 0.18;
export interface Sheet {
  id: string;
  /** Outline as x, z pairs, clockwise seen from above. It may reach a little under the land, and stays clear of docks. */
  ring: Float32Array;
  /** Somewhere in the middle: the ice is there as long as the ground around this point is loaded. */
  at: [number, number];
  /** Loose pancakes float this far around it. */
  skim: number;
}
const ring = (...p: number[]) => new Float32Array(p);
export const SHEETS: Sheet[] = [
  /** The slip north of Casimir, between docks H and I. No race course and no way of the boats leads through it. */
  { id: 'harbor', at: [1306, -1074], skim: 3.2, ring: ring(1339.2, -1087.2, 1343.4, -1084, 1342, -1079.8, 1336, -1076, 1331.5, -1074.6, 1327, -1071.6, 1321.5, -1070, 1316.5, -1066.6, 1310.5, -1064.6, 1305, -1061.6, 1299, -1060.6, 1294.5, -1061.4, 1290, -1061.3, 1286.4, -1062.4, 1279.4, -1061.2, 1273.9, -1072, 1281.5, -1074.4, 1286.5, -1077.2, 1291.2, -1078.2, 1296.5, -1081.3, 1300.5, -1081.9, 1306, -1085.6, 1311, -1085.6, 1317.5, -1089, 1324, -1091.9, 1331, -1094.6, 1337.5, -1094.2, 1340.5, -1090.6) },
  /** North Pond, half a metre inside its shore as OpenStreetMap has it (w4390641). */
  { id: 'northpond', at: [1070, -900], skim: 0.9, ring: ring(949.1, -928.6, 950.1, -948.2, 954.5, -962.4, 959.5, -971.7, 969.5, -984.5, 977.6, -1005.8, 976.2, -1032, 979.1, -1046.4, 984.2, -1061.4, 989.5, -1067.3, 998.3, -1072.1, 1014.4, -1074.4, 1019.7, -1077.2, 1022.3, -1071.9, 1025.7, -1069.4, 1029.3, -1068.4, 1033.6, -1068.7, 1037.4, -1071.3, 1047.2, -1060, 1056.8, -1042.3, 1059.2, -1033.2, 1062.8, -1026.8, 1068.7, -1020.2, 1079.8, -1014, 1094.4, -1003.9, 1101.3, -995, 1104.2, -981.9, 1100, -967.1, 1092.6, -954.1, 1093.2, -931.9, 1096.2, -911.2, 1113.3, -889.1, 1129, -879.7, 1137.5, -863.4, 1145.9, -839.8, 1148.3, -808.9, 1149.3, -778.9, 1158.7, -766.1, 1169, -760.7, 1175.8, -748.3, 1180, -732.7, 1188.5, -724.5, 1199.2, -709.3, 1204.3, -698.4, 1206.4, -687, 1204, -677.3, 1198.2, -673.6, 1187.8, -671.9, 1176.9, -673, 1167.7, -679.2, 1141.7, -685.7, 1132.5, -696.3, 1126.9, -723.9, 1123, -734.5, 1105, -747.9, 1094.8, -760.9, 1082.8, -788.8, 1082.1, -812.5, 1074.4, -829.3, 1061.4, -845.1, 1042.4, -847.9, 1020.8, -859.6, 993, -890.3, 972.7, -892.8, 958.3, -905.6) },
];

/** Does the water carry anybody on this day? In Chicago's winter time, which is what counts in these weeks. */
export function frozen(t: Date) { const d = new Date(t.getTime() - 6 * 3600000), m = d.getUTCMonth(), n = d.getUTCDate(); return (m === 11 && n >= 15) || m < 2 || (m === 2 && n <= 5); }

/** Heights of the sheets that are there now. */
const live = new Map<Sheet, number>();
/** Height of the ice at a point, or null where there is none at the moment. */
export function iceAt(x: number, z: number): number | null { for (const [s, y] of live) if (inRing(s.ring, x, z)) return y; return null; }
/** Called when a sheet has formed or gone, after everybody has been brought to safety. */
export const onIce: ((s: Sheet, there: boolean) => void)[] = [];

// ------------------------------------------------------------------- the look --
const SPOTS = 10;
const uSwept = { value: Array.from({ length: SPOTS }, () => new THREE.Vector4(0, 0, 0, 0)) };
let broom = 0;
/** Keep a round spot free of snow, with a hole of radius `hole` in the middle if there is one. Gives back a function that lets the snow in again. */
export function sweep(x: number, z: number, r: number, hole = 0) {
  const free = uSwept.value.findIndex((v) => !v.z), v = uSwept.value[free < 0 ? broom++ % SPOTS : free].set(x, z, r, hole);
  return () => { if (v.x === x && v.y === z) v.set(0, 0, 0, 0); };
}

let material: THREE.Material | null = null;
/** Gray-blue ice, milky here and black there, cracked into plates, with snow the wind has swept into drifts. Beyond the edge (`rim` above 0) it falls apart into pancakes. */
const look = () => (material ??= lambert({
  name: 'ice', uniforms: { uSwept },
  vHead: 'attribute float rim;\nvarying float vRim;', vBegin: 'vRim = rim;',
  fHead: `varying float vRim; uniform vec4 uSwept[${SPOTS}];
    /** x: distance to the nearest border between two plates, y: a number for the plate, z: distance to its middle. */
    vec3 plates(vec2 p) {
      vec2 i = floor(p), f = fract(p), at = vec2(0.0), to = vec2(0.0);
      float m = 9.0, b = 9.0;
      for (int v = -1; v < 2; v++) for (int u = -1; u < 2; u++) { vec2 g = vec2(u, v), r = g + vec2(h21(i + g), h21(i + g + 57.3)) - f; float d = dot(r, r); if (d < m) { m = d; to = r; at = g; } }
      for (int v = -1; v < 2; v++) for (int u = -1; u < 2; u++) { vec2 g = at + vec2(u, v), r = g + vec2(h21(i + g), h21(i + g + 57.3)) - f, e = r - to; if (dot(e, e) > 1e-4) b = min(b, dot(0.5 * (r + to), normalize(e))); }
      return vec3(b, h21(i + at + 3.1), sqrt(m));
    }`,
  color: `float px = max(fwidth(w.x), fwidth(w.y)), near = 1.0 - smoothstep(0.015, 0.06, px), mid = 1.0 - smoothstep(0.08, 0.4, px);
    vec3 c; float snow = 0.0, bare = 1.0;
    if (n.y < 0.6) { c = mix(vec3(0.16, 0.27, 0.33), vec3(0.42, 0.55, 0.62), 0.5 + 0.5 * vnoise(vec2(w.x + w.y, vWP.y * 6.0) * 1.7)); bare = 0.3; }
    else {
      bool loose = vRim > 0.02;
      vec2 bent = w + 0.9 * vec2(vnoise(w * 0.33), vnoise(w * 0.33 + 31.0));
      vec3 p = plates(loose ? w * 0.95 : bent * 0.135);
      if (loose) { // pancakes: broken plates worn round, rarer and smaller with the distance
        float r = min(0.47 - 0.055 * vRim + 0.10 * p.y - p.z, p.x * 1.35 - 0.035 - 0.012 * vRim) + 0.10 * (vnoise(w * 3.1) - 0.5);
        if (r < 0.0 || p.y > 1.12 - 0.27 * vRim) discard;
        c = mix(vec3(0.46, 0.55, 0.61), vec3(0.17, 0.25, 0.30), smoothstep(0.03, 0.13, r) * (0.55 + 0.45 * vnoise(w * 1.9 + 4.0)));
        snow = smoothstep(0.62 - 0.55 * uSnow, 0.80 - 0.45 * uSnow, vnoise(w * 1.3 + 8.0)); bare = 0.5 * (1.0 - snow);
        c = mix(c, vec3(0.78, 0.83, 0.90), snow * 0.9);
      } else {
        float a = vnoise(w * 0.075 + 5.0), b = vnoise(w * 0.42 + 11.0), fine = vnoise(w * 2.6);
        c = mix(vec3(0.045, 0.085, 0.105), vec3(0.20, 0.29, 0.345), smoothstep(0.22, 0.78, a * 0.62 + b * 0.38 + (p.y - 0.5) * 0.22)) * (0.92 + 0.16 * fine);
        // Pressure cracks between the plates, some wide and white, some hardly there; and hairlines close by.
        float e = p.x / 0.135, o = smoothstep(0.42, 0.72, vnoise(w * 0.14 + 70.0)), wide = 0.008 + 0.06 * o * o, k = (1.0 - smoothstep(wide, wide + 0.02 + px, e)) * mix(1.0, wide / (wide + px), 0.75) * smoothstep(0.02, 0.35, o);
        float l = abs(dot(w, vec2(0.94, 0.34)) + 1.9 * vnoise(w * 0.11 + 3.0) + 0.5 * vnoise(w * 0.7) - 9.0 * floor(dot(w, vec2(0.94, 0.34)) / 9.0) - 5.0); // now and then one that runs right across
        k = max(k, 0.8 * (1.0 - smoothstep(0.012, 0.035 + px, l)) * smoothstep(0.45, 0.6, vnoise(w * 0.045 + 21.0)));
        c = mix(c, vec3(0.55, 0.65, 0.71), k * 0.85);
        c = mix(c, vec3(0.36, 0.46, 0.52), 0.35 * mid * o * (1.0 - smoothstep(0.0, 0.35, e))); // light that spreads from a crack
        float h = abs(vnoise(w * 0.8 + 19.0) - 0.5) + 0.35 * abs(vnoise(w * 0.27 + 43.0) - 0.5);
        c = mix(c, vec3(0.46, 0.56, 0.62), near * 0.55 * (1.0 - smoothstep(0.004, 0.012 + px * 0.5, h)));
        // Snow lies in long drifts, the way the west wind leaves it.
        vec2 q = vec2(dot(w, vec2(0.91, 0.41)), dot(w, vec2(-0.41, 0.91)));
        float d = vnoise(q * vec2(0.075, 0.30)) * 0.58 + vnoise(q * vec2(0.31, 1.15) + 7.0) * 0.30 + vnoise(q * vec2(1.3, 3.1) + 3.0) * 0.12, t = mix(0.60, 0.34, uSnow);
        snow = smoothstep(t, t + 0.09, d);
        float foot = 0.0, wet = 0.0;
        for (int i = 0; i < ${SPOTS}; i++) { vec4 s = uSwept[i]; if (s.z <= 0.0) continue; float o0 = distance(w, s.xy), lump = vnoise(w * 2.6 + 31.0), o = o0 + 0.35 * (b - 0.5) + 0.42 * (lump - 0.5); snow *= smoothstep(s.z * 0.78, s.z * 1.02, o); float side = smoothstep(-0.25, 0.75, dot(w - s.xy, vec2(0.83, 0.56)) / max(o0, 0.05) + 1.3 * (vnoise(w * 0.9 + 5.0) - 0.5)); foot = max(foot, smoothstep(s.z * 0.80, s.z * 0.98, o) * smoothstep(s.z * (1.12 + 0.34 * side), s.z * 1.04, o) * side * smoothstep(0.18, 0.46, lump + 0.35 * side)); if (s.w > 0.0) wet = max(wet, smoothstep(s.w * 3.4, s.w * 1.2, distance(w, s.xy))); }
        snow = max(snow, foot); // what was shoveled away lies on one side, in lumps
        c = mix(c, vec3(0.30, 0.38, 0.42), 0.5 * wet);
        bare = 1.0 - snow;
        c = mix(c, vec3(0.80, 0.85, 0.92) * (0.88 + 0.12 * smoothstep(t, t + 0.35, d) + 0.05 * (fine - 0.5)), snow * 0.96);
      }
    }
    float up = max(dot(n, V), 0.0), fr = (0.05 + 0.60 * pow(1.0 - up, 4.0)) * bare;
    vec3 R = reflect(-V, normalize(n + vec3(vnoise(w * 1.7) - 0.5, 0.0, vnoise(w * 1.7 + 9.0) - 0.5) * 0.07)); R.y = abs(R.y) + 0.01;
    c *= 1.0 - fr;
    glow = skyAt(R) * fr + uSunCol * bare * (0.55 * pow(max(dot(R, uSunDir), 0.0), 140.0) + 0.05 * pow(max(dot(R, uSunDir), 0.0), 12.0));
    if (uNight > 0.0) glow += LAMP * uNight * fr * 1.3 * auxAt(w - V.xz * 7.0).x;
    diffuseColor.rgb = c * (1.0 - 0.22 * uWet * bare);`,
}));

// ------------------------------------------------------------------ the shape --
type P2 = [number, number];
/** Cut a polygon off at a line across one axis. */
function cut(p: P2[], axis: 0 | 1, at: number, keep: 1 | -1): P2[] {
  const out: P2[] = [], side = (q: P2) => (q[axis] - at) * keep;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], u = side(a), v = side(b); if (u >= 0) out.push(a); if (u >= 0 !== v >= 0) { const t = u / (u - v); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
  return out;
}
const area = (p: P2[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

/** Drawing and floor of a sheet whose top lies at height y. In squares of CELL metres, so that nobody who asks for the floor has to look through all of it. */
export function sheet(s: Pick<Sheet, 'ring' | 'skim'>, y: number): Built {
  const CELL = 8, R: P2[] = Array.from({ length: s.ring.length / 2 }, (_, i) => [s.ring[i * 2], s.ring[i * 2 + 1]]), X = R.map((p) => p[0]), Z = R.map((p) => p[1]), x0 = Math.floor(Math.min(...X) / CELL), x1 = Math.floor(Math.max(...X) / CELL), z0 = Math.floor(Math.min(...Z) / CELL), z1 = Math.floor(Math.max(...Z) / CELL);
  const floors = new Floors(), ox = (x0 + x1 + 1) * CELL / 2, oz = (z0 + z1 + 1) * CELL / 2, pos: number[] = [], nrm: number[] = [], rim: number[] = [], idx: number[] = [], put = (x: number, h: number, z: number, n: number[], r = 0) => { pos.push(x - ox, h, z - oz); nrm.push(...n); rim.push(r); return pos.length / 3 - 1; }, UP = [0, 1, 0];
  for (let j = z0; j <= z1; j++) {
    const row = cut(cut(R, 1, j * CELL, 1), 1, (j + 1) * CELL, -1);
    for (let i = x0; i <= x1 && row.length > 2; i++) {
      const p = cut(cut(row, 0, i * CELL, 1), 0, (i + 1) * CELL, -1).filter((a, k, l) => { const b = l[(k + 1) % l.length]; return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 1e-4; });
      if (p.length < 3 || Math.abs(area(p)) < 0.02) continue;
      const v = p.map(([x, z]) => put(x, 0, z, UP));
      for (const t of THREE.ShapeUtils.triangulateShape(p.map(([x, z]) => new THREE.Vector2(x, z)), [])) {
        const [a, b, c] = t.map((k) => p[k]), turn = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
        if (Math.abs(turn) < 1e-4) continue;
        if (turn > 0) idx.push(v[t[0]], v[t[2]], v[t[1]]); else idx.push(v[t[0]], v[t[1]], v[t[2]]);
        floors.tri3([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], 0.2, C.ICE);
      }
    }
  }
  // Its side, and what floats around it.
  const way = area(R) > 0 ? 1 : -1, out = (i: number): P2 => { const a = R[(i + R.length - 1) % R.length], b = R[i], c = R[(i + 1) % R.length], n = (p: P2, q: P2) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [((q[1] - p[1]) / l) * way, (-(q[0] - p[0]) / l) * way]; }, m = n(a, b), o = n(b, c), x = m[0] + o[0], z = m[1] + o[1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  R.forEach((a, i) => {
    const j = (i + 1) % R.length, b = R[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [((b[1] - a[1]) / l) * way, 0, (-(b[0] - a[0]) / l) * way], quad = (p: number[]) => { if (way > 0) idx.push(p[0], p[1], p[2], p[0], p[2], p[3]); else idx.push(p[0], p[2], p[1], p[0], p[3], p[2]); };
    quad([put(a[0], 0, a[1], n), put(b[0], 0, b[1], n), put(b[0], -OVER - 0.12, b[1], n), put(a[0], -OVER - 0.12, a[1], n)]);
    if (!s.skim) return;
    const u = out(i), v = out(j), h = 0.035 - OVER;
    quad([put(a[0], h, a[1], UP, 0.03), put(b[0], h, b[1], UP, 0.03), put(b[0] + v[0] * s.skim, h, b[1] + v[1] * s.skim, UP, s.skim), put(a[0] + u[0] * s.skim, h, a[1] + u[1] * s.skim, UP, s.skim)]);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('rim', new THREE.Float32BufferAttribute(rim, 1)); g.setIndex(idx);
  const m = new THREE.Mesh(g, look());
  m.position.set(ox, y, oz); m.receiveShadow = true;
  return { root: m, floors };
}

// ----------------------------------------------------------- winter and spring --
/** Bring whoever is on the ice or in its way to safety: up onto the shore before it melts, out into open water before it closes. */
function clearOff(g: Game, s: Sheet, forms: boolean) {
  const { player: P, garage: G, world: W } = g, v = G.current, on = (x: number, z: number, h: number) => inRing(s.ring, x, z) && Math.abs(h - W.surface(x, z).y) < 1.6;
  if (v && on(v.x, v.z, v.y)) {
    const wet = v.def.kind === 'water';
    if (forms === wet) { // a boat in the freezing slip, or a bike on the melting one
      // A boat gets a place with a free way ahead of its bow, so that full throttle leads somewhere. Docks lie low between: it has to fit all along.
      const CLEAR = 16, way = (x: number, z: number, yaw: number) => { let d = 2; for (; d < CLEAR; d += 2) { const a = x - Math.sin(yaw) * d, b = z - Math.cos(yaw) * d; if (!W.surface(a, b).water || inRing(s.ring, a - Math.sin(yaw) * 3, b - Math.cos(yaw) * 3) || v.fits(a, b, yaw) === null) break; } return d; };
      let to: [number, number, number, number] | null = null, far = 0;
      for (let r = 4; r < 80 && far < (wet ? CLEAR : 1); r += 2) for (let i = 0; i < 24 && far < (wet ? CLEAR : 1); i++) {
        const x = v.x + Math.cos(i * 0.2618) * r, z = v.z + Math.sin(i * 0.2618) * r;
        if (inRing(s.ring, x, z) || W.surface(x, z).cls === C.PIER || (forms && [0, 1, 2, 3, 4, 5].some((k) => inRing(s.ring, x + Math.cos(k) * 3.5, z + Math.sin(k) * 3.5)))) continue;
        for (let t = 0; t < 6.2 && far < (wet ? CLEAR : 1); t += 0.785) { const h = v.fits(x, z, v.yaw + t); if (h === null) continue; const n = wet ? way(x, z, v.yaw + t) : 1; if (n > far) { to = [x, h, z, v.yaw + t]; far = n; } }
      }
      if (to) { v.place(...to); if (G.riding) { P.x = v.x; P.y = v.y; P.z = v.z; P.yaw = v.yaw; } } else { if (G.riding) G.leave(true); G.retire(true); }
      if (G.riding) { g.rig.cut(); return; }
    }
  }
  if (forms || !G.walking || !on(P.x, P.z, P.y)) return; // someone who swims where it forms comes up by themselves
  // Real land first: a dock is an island to some.
  let at: [number, number] | null = null;
  for (let r = 2; r < 90 && !at; r += 2) for (let i = 0; i < 20 && !at; i++) { const x = P.x + Math.cos(i * 0.3142) * r, z = P.z + Math.sin(i * 0.3142) * r, q = W.surface(x, z); if (!q.water && q.cls !== C.PIER && W.inPlay(x, z)) at = g.openSpot(x, z); }
  if (!at) return;
  g.arrive(at[0], at[1], Math.atan2(at[0] - P.x, at[1] - P.z));
  g.hud.say('The ice has gone. You are back on shore.', 5);
}

export function ice(g: Game) {
  for (const s of SHEETS) g.sites.add({ id: `ice:${s.id}`, x: s.at[0], z: s.at[1], r: 'chunk', build: () => {
    if (!frozen(g.stage.conditions.time)) return {};
    const y = g.world.surface(...s.at).y + OVER, b = sheet(s, y);
    live.set(s, y);
    clearOff(g, s, true);
    for (const f of onIce) f(s, true);
    return { ...b, dispose: () => { live.delete(s); } };
  } });
  let t = 0;
  g.each.push((dt) => {
    if ((t -= dt) > 0) return;
    t = 0.5;
    const cold = frozen(g.stage.conditions.time);
    for (const s of SHEETS) {
      const id = `ice:${s.id}`;
      if (!g.sites.live.has(id) || live.has(s) === cold) continue;
      if (!cold) { clearOff(g, s, false); g.sites.drop(id); for (const f of onIce) f(s, false); } else g.sites.drop(id); // built again in the next frame, as what it is now
    }
  });
}
