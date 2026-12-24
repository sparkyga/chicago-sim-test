import type { Draw } from '../exteriors/kit';
import * as A from './art';
import { ORANGE, STEEL, WHITE, WOOD, type Zone } from './parts';

/** Ways to close a street. */
export type Front = 'boards' | 'bow' | 'jersey' | 'mixed' | 'plastic' | 'cage' | 'frames' | 'horses' | 'stakes';

/** Metres that stay open at one end of a row: enough for a person beside the fence that begins at the curb, and not enough for a car. */
export const GAP = 1.45;
/** The row across the street, with its sign at `s` of its length. The gap is on the side of `m`. */
export function front(Z: Zone, text: Draw, h: number, m: number, kind: Front, x = 0, s = 0.5) {
  const w = h * 2 - GAP, from = m > 0 ? -h : -h + GAP, at = (f: number) => from + w * f, cut = (l: number) => Math.max(1, Math.round(w / l)), posts = (z: number, X = x - 0.75) => Z.sign(X, z, text, { w: 1.5, h: 0.76, y: 1.5 });
  switch (kind) {
    case 'boards': case 'bow': { // in line, or in an arc with its middle pushed forward
      const n = cut(2.75), d = w / n, mid = Math.floor(n * s), arc = (f: number) => (kind === 'bow' ? -0.85 * (2 * f - 1) ** 2 : 0);
      for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, X = x + arc(f) + (kind === 'bow' ? 0 : (i % 2) * 0.12); Z.barricade(X, at(f), Math.min(d - 0.12, 2.75), { a: kind === 'bow' ? Math.atan2(arc(f + 0.05) - arc(f - 0.05), w * 0.1) : Z.rnd(-0.07, 0.07), lamps: i % 2 ? 1 : 2, text: i === mid ? text : undefined }); }
      return;
    }
    case 'mixed': {
      const n = cut(2.75), d = w / n, mid = Math.floor(n * s);
      for (let i = 0; i < n; i++) {
        const z = at((i + 0.5) / n);
        if (i % 2 === (mid + 1) % 2 && d > 2.2) { Z.jersey(x, z, 1, 0, Math.min(d, 3.05)); if (i % 4 === 1) Z.flasher(0, 0.82, 0); } else Z.barricade(x + (i % 2) * 0.12, z, Math.min(d - 0.12, 2.75), { a: Z.rnd(-0.07, 0.07), lamps: 2, text: i === mid ? text : undefined });
      }
      return;
    }
    case 'jersey': { const n = cut(3.05), u = w / n; for (let i = 0; i < n; i++) { Z.jersey(x, at((i + 0.5) / n), 1, 0, u); if (i % 2) Z.flasher(0, 0.82, 0); } posts(at((Math.floor(n * s) + 0.5) / n)); return; }
    case 'plastic': { const n = cut(1.95), u = w / n; for (let i = 0; i < n; i++) { Z.plastic(x + (i % 2) * 0.03, at((i + 0.5) / n), u - 0.03, i % 2 ? WHITE : ORANGE, Z.rnd(-0.03, 0.03)); if (i % 3 === 1) Z.flasher(0, 1.02, 0); } posts(at((Math.floor(n * s) + 0.5) / n), x - 0.62); return; }
    case 'cage': { // concrete with a fence on it, and a gate that somebody has chained
      const g = Math.min(4.4, Math.max(2.6, w * 0.42)), c = m * Math.min(0.9, (w - g) * 0.12), parts: [number, number][] = [[from, from + (w - g) / 2 + c], [from + (w + g) / 2 + c, from + w]];
      for (const [a, b] of parts) { const l = b - a, n = Math.max(1, Math.round(l / 3.05)), u = l / n; if (l < 0.7) continue; for (let i = 0; i < n; i++) { Z.jersey(x, a + u * (i + 0.5), 1, 0, u); Z.mesh(-u / 2 + 0.04, u / 2 - 0.04, 0.84, 2.3); } Z.put(x, (a + b) / 2).bump(-0.1, 0.1, -l / 2, l / 2, 0, 2.3); }
      Z.gate(x, from + w / 2 + c, g, text); const S = Z.S; S.box(0.04, 1.42, -g * 0.25, 0.02, 0.5, 0.86, STEEL); Z.face(0.84, 0.48, A.TAGS[Math.floor(Z.rnd() * A.TAGS.length)], 0.056, 1.42, -g * 0.25); Z.put(x, parts[0][1]).flasher(0, 2.25, 0); Z.put(x, parts[1][0]).flasher(0, 2.25, 0);
      return;
    }
    case 'frames': { // the small ones, tied together with tape
      const n = Math.max(3, Math.round(w / 1.45)), p: [number, number][] = [];
      for (let i = 0; i < n; i++) { const X = x + Z.rnd(-0.16, 0.16), z = at((i + 0.3 + Z.rnd(0, 0.4)) / n); p.push([X, z]); Z.frame(X, z, Z.rnd(-0.28, 0.28), i % 2 === 0); }
      Z.tape(p, 0.98); posts(at(s), x - 0.9);
      return;
    }
    case 'horses': { const n = cut(2.8), d = w / n; for (let i = 0; i < n; i++) Z.horse(x + (i % 2) * 0.16, at((i + 0.5) / n), d - 0.16, Z.rnd(-0.05, 0.05)); posts(at(n > 2 ? 0.5 / n : 0.5), x - 0.7); return; }
    case 'stakes': { // tape only: one ducks under it
      const n = Math.max(3, Math.ceil(w / 1.9)), p = Array.from({ length: n + 1 }, (_, i) => [x + Z.rnd(-0.1, 0.1), at(i / n)] as [number, number]);
      p.forEach(([X, z], i) => Z.stake(X, z, i % 3 === 1)); Z.tape(p, 0.98); Z.tape(p, 0.6, 0xf0f0ea); posts(at((Math.floor(n * s) + 0.5) / n), x - 0.7);
      for (let i = 0; i < Math.max(2, n >> 1); i++) Z.drum(x + 1.1 + Z.rnd(-0.2, 0.2), at((i + 0.5) / Math.max(2, n >> 1)));
    }
  }
}

/** Ways to tell people on foot. Beside a painted hoarding nothing is hung on the wall. */
export function walk(Z: Zone, t: string[], z: number, w: number, k: number, painted: boolean) {
  const text = A.plate(t, k % 5 === 3 ? '#f07c22' : undefined);
  if (painted ? k % 2 : k % 3 === 1) { const l = Math.min(1.7, Math.max(1.05, w - 0.1)); Z.barricade(0.75, z, l, { a: Z.rnd(-0.1, 0.1), lamps: 1 }); const S = Z.S; S.box(0.03, 0.98, 0, 0.02, 0.52, Math.min(1.1, l), STEEL); Z.face(Math.min(1.08, l - 0.02), 0.5, text, 0.045, 0.98, 0); } // across the pavement
  else if (painted || k % 3 === 2) Z.easel(0.8, z, text, { a: Z.rnd(-0.35, 0.35), w: 0.86, h: 1.12, color: k % 2 ? ORANGE : 0x3a3d41 });
  else { const l = Math.min(1.5, w), S = Z.put(0, z).S; S.box(0.04, 1.28, 0, 0.02, 0.66, l, 0x9aa0a3); Z.face(l - 0.04, 0.62, text, 0.06, 1.28, 0); } // wired to the fence
}

/** Covered walkway in front of a house: pipes, planks and a painted parapet, from x0 back to x1. They go up for a winter and stay for ten years. */
export function canopy(Z: Zone, x0: number, x1: number, z: number, w: number, color: number, text: Draw) {
  const n = Math.max(2, Math.round((x0 - x1) / 2.4)), d = (x0 - x1) / n, H = 2.7, p = Z.p, S = Z.k.S;
  for (let i = 0; i < n; i++) {
    const c = x0 - d * (i + 0.5); Z.put(c, z);
    S.box(0, H, 0, d + 0.02, 0.1, w + 0.24, WOOD); for (const s of [1, -1]) { S.box(0, H + 0.42, s * (w / 2 + 0.12), d + 0.02, 0.86, 0.05, color); S.box(0, H - 0.1, s * w / 2, d, 0.12, 0.08, STEEL); }
    S.box(0, H - 0.08, 0, 0.1, 0.05, 0.36, 0xfff1cf, 1); // a lamp in every bay
    for (const s of [1, -1]) if (i % 2 === (s > 0 ? 0 : 1)) S.beam([d / 2, 0.3, s * w / 2], [-d / 2, H - 0.3, s * w / 2], 0.035, 0x8e969b);
  }
  for (let i = 0; i <= n; i++) for (const s of [1, -1]) { const X = x0 - d * i, W = z + (s * w) / 2, y = Z.under(X, W); Z.put(X, W); S.cyl(0, 0, 0, H, 0.045, 0.045, 6, 0x9aa0a3); S.box(0, 0.02, 0, 0.24, 0.05, 0.24, WOOD); p.post(X, Z.z(X, W), 0.07, y, y + H); }
  Z.put(x0, z).S.box(0.02, H + 0.42, 0, 0.05, 0.86, w + 0.28, color); Z.face(w + 0.2, 0.56, text, 0.05, H + 0.44, 0);
}
