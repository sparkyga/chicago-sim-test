import * as THREE from 'three';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { lambert } from '../../render/materials';
import { C } from '../../world/classes';
import { Floors } from '../../world/walk';
import type { Post } from './shore';

const { sin, min, max, hypot } = Math;
/** How far the shelf reaches along the shore and out over the water, and how high it stands. */
const HALF = 12, NA = 48, NU = 12, HIGH = 0.34;
const smooth = (a: number, b: number, v: number) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The same bumps on every visit. */
const hash = (i: number, j: number) => { const q = sin(i * 127.1 + j * 311.7) * 43758.5453; return q - Math.floor(q); };
const bump = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (hash(i, j) * (1 - s) + hash(i + 1, j) * s) * (1 - t) + (hash(i, j + 1) * (1 - s) + hash(i + 1, j + 1) * s) * t; };

/** Snow blown over gray ice, and where the waves reach it, ice alone: blue-gray, wet, with pebbles of slush frozen in. */
const SHELF = lambert({
  name: 'shelf', vHead: 'attribute float lip;\nvarying float vLip;', vBegin: 'vLip = lip;', fHead: 'varying float vLip;',
  color: `float a = vnoise(w * 1.9), b = vnoise(w * 6.5 + 3.0), c = vnoise(w * 23.0), snow = smoothstep(0.80, 0.42, vLip + 0.42 * (a - 0.5) + 0.22 * (b - 0.5)) * smoothstep(0.15, 0.6, n.y + 0.2 * (b - 0.5));
    vec3 ice = mix(vec3(0.20, 0.33, 0.40), vec3(0.48, 0.62, 0.68), 0.6 * b + 0.4 * c) * (0.9 + 0.2 * a);
    diffuseColor.rgb = mix(ice, vec3(0.80, 0.85, 0.92) * (0.93 + 0.09 * b + 0.05 * (c - 0.5)), snow);
    float f = pow(1.0 - max(dot(n, V), 0.0), 4.0); vec3 R = reflect(-V, n); glow = (skyAt(R) * (0.05 + 0.5 * f) + uSunCol * 0.5 * pow(max(dot(R, uSunDir), 0.0), 60.0)) * (1.0 - snow);`,
});

/** In deep winter the spray builds a shelf along the edge of the lake: mounds of snow and ice with a gray lip that hangs over the water. */
export function rim(g: Game, p: Post): Built {
  const W = g.world, [ox, oz] = p.out, F = new Floors(), pos: number[] = [], lip: number[] = [], idx: number[] = [], top: [number, number, number][][] = [];
  for (let i = 0; i <= NA; i++) {
    const a = -HALF + (2 * HALF * i) / NA, x = p.x - oz * a, z = p.z + ox * a, d = p.edge(a), e = smooth(0, 3.2, HALF - Math.abs(a)), out = (1.05 + 1.1 * bump(a * 0.55, 2) + 0.35 * bump(a * 2.3, 5)) * e, back = (1.3 + 1.1 * bump(a * 0.4, 9) + 0.3 * bump(a * 1.9, 4)) * e + 0.02;
    const row: [number, number, number][] = [];
    for (let j = 0; j <= NU; j++) {
      // From the sand over the back of the shelf to its lip, down, and a little under it.
      const t = j / NU, over = t > 0.86, u = over ? out * (1 - 0.10 * ((t - 0.86) / 0.14)) : -back + (back + out) * (t / 0.86), k = min(1, t / 0.86), X = x + ox * (d + u), Z = z + oz * (d + u), s = W.surface(X, Z), ground = u < 0 ? W.surface(x + ox * (d + min(u, -0.3)), z + oz * (d + min(u, -0.3))).y : 0;
      const flat = hypot(a, u + 0.3) < 1.3 ? 0.35 : 1; // even where the bottle lies
      const h = HIGH * e * (smooth(0, 0.42, k) * (0.62 + 0.38 * k)) * (0.75 + (0.55 * bump(a * 0.9, k * 3) + 0.34 * bump(a * 2.6, k * 7 + 20)) * flat), y = over ? (1 - (t - 0.86) / 0.14) * h * 0.92 - 0.10 * ((t - 0.86) / 0.14) : max(ground - 0.03 + h, u < 0 ? s.y - 0.03 + h : h);
      pos.push(X - p.x, y, Z - p.z); lip.push(max(0, (k - 0.55) / 0.45) + (over ? 0.6 : 0));
      if (!over) row.push([X, y, Z]);
      if (i && j) { const o = i * (NU + 1) + j, b = o - NU - 1; idx.push(b - 1, o, o - 1, b - 1, b, o); }
    }
    top.push(row);
  }
  for (let i = 2; i <= NA; i += 2) for (let j = 2; j < top[i].length; j += 2) { const [a, b] = [top[i - 2], top[i]]; if (Math.abs(-HALF + (2 * HALF * i) / NA) < HALF - 0.6) F.quad(a[j - 2], a[j], b[j], b[j - 2], 0.3, C.ICE); }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('lip', new THREE.Float32BufferAttribute(lip, 1)); G.setIndex(idx); G.computeVertexNormals();
  { const N = G.getAttribute('normal'); if (N.getY(5 * (NU + 1) + 4) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; G.setIndex(idx); G.computeVertexNormals(); } }
  const root = new THREE.Group(), m = new THREE.Mesh(G, SHELF);
  m.receiveShadow = true; root.add(m); root.position.set(p.x, 0, p.z);
  return { root, floors: F };
}
