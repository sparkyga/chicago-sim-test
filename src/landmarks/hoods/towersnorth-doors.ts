import { M } from '../../game/art';
import { box, warm, write, type Kit } from '../exteriors/kit';
import { canopy, flagpole } from './parts';

/** Cloth over the way to a front door, as far as the walk to the curb goes. It hangs where the rules put the door of the building nearest to (x, z). */
export const awning = (x: number, z: number, name: string, color: number, d = 4.2) => (k: Kit) => {
  k.look(x, z);
  const c = k.g.world.chunkAt(x, z); if (!c) return;
  const x0 = Math.floor((x - k.g.world.man.x0) / 256) * 256 + k.g.world.man.x0, z0 = Math.floor((z - k.g.world.man.z0) / 256) * 256 + k.g.world.man.z0, D = c.doors; let best = 14, at = -1;
  for (let i = 0; i < D.length; i += 4) { const l = Math.hypot(x0 + D[i] - x, z0 + D[i + 1] - z); if (l < best) { best = l; at = i; } }
  if (at < 0) return;
  canopy(k.at(x0 + D[at], z0 + D[at + 1], D[at + 2]), { kind: 'cloth', w: 2.6, d, y: 2.7, color, name });
};

/** The court of 3550 N Lake Shore Drive: a hall of glass under three white roofs folded like paper, the drive in front of it and a pool with jets. */
export function court3550(k: Kit) {
  const p = k.wall(552.2, -3100.2, 534, -3140.2), { draw: D } = p, W = 0xf6f3ea, EDGE = 0x24282c, on = warm(), b = p.under(4, 0);
  // Each roof is a flat plate that folds down to two posts.
  const roof = (z: number, w: number, d: number, y: number) => {
    const z0 = z - w / 2, z1 = z + w / 2, t = 0.34, L: [number, number][] = [[z - w * 0.24, w * 0.26], [z + w * 0.24, w * 0.26]];
    D.box(d / 2, y + t / 2, z, d, t, w, EDGE, M.STEEL, 'bk'); D.box(d / 2, y + t + 0.02, z, d - 0.4, 0.04, w - 0.4, 0xb9b7ae, 0, 'bk');
    for (const [c, h] of L) {
      const g = b - 0.2, f = d * 0.55, foot = [f, y - 1.9, c], q: number[][] = [[0.05, y, c - h], [d, y, c - h], [d, y, c + h], [0.05, y, c + h]];
      for (let i = 0; i < 4; i++) D.tri(q[i], q[(i + 1) % 4], foot, W, M.CONCRETE);
      D.box(f, (g + y - 1.8) / 2, c, 0.34, y - 1.8 - g, 0.34, W, M.CONCRETE, 'tb'); p.post(f, c, 0.22, g, y);
    }
    void z0; void z1;
  };
  roof(0, 13, 9, b + 6.6); roof(-12.4, 10, 6.4, b + 4.7); roof(12.4, 10, 6.4, b + 4.7);
  // The hall behind them, its doors and its name.
  for (const [z, w, y] of [[0, 12, 6.6], [-12.4, 9.4, 4.7], [12.4, 9.4, 4.7]]) { D.quad([0.12, b, z + w / 2], [0.12, b, z - w / 2], [0.12, b + y, z - w / 2], [0.12, b + y, z + w / 2], 0x55666c, M.WINDOW); const n = Math.round(w / 2); for (let i = 0; i <= n; i++) D.box(0.18, b + y / 2, z - w / 2 + (i * w) / n, 0.12, y, 0.1, W, 0, 'tbk'); }
  D.box(0.3, b + 1.35, 0, 0.36, 2.7, 4.6, 0xe8e6de, M.STEEL, 'bk'); for (const z of [-1.55, 0, 1.55]) D.quad([0.5, b + 0.1, z + 0.62], [0.5, b + 0.1, z - 0.62], [0.5, b + 2.4, z - 0.62], [0.5, b + 2.4, z + 0.62], 0x3b474c, M.GLASS);
  p.board(5.4, 0.62, (c, w, h) => { box(c, 0, 0, w, h, '#1c1f22'); write(c, '3550 LAKE SHORE DRIVE', w / 2, h / 2, w * 0.92, h * 0.5, '#f4f1e6', { weight: 700 }); }, 0.62, b + 3.05, 0, { px: 56 });
  flagpole(k.at(546, -3101.5));
  // The long pool with a curb of concrete.
  const f = k.at(551.8, -3124.8, Math.atan2(20.1, -10.5) + Math.PI), R = 28, y = 0.32; let top = 0;
  const e = (r: number, i: number) => { const a = (i / R) * Math.PI * 2; return [Math.cos(a) * r * 8.6, Math.sin(a) * r * 2.9]; };
  for (let i = 0; i < R; i++) { const [x, z] = e(1.06, i); top = Math.max(top, f.under(x, z)); }
  const h = top + y;
  for (let i = 0; i < R; i++) {
    const [a, c] = e(1.06, i), [a1, c1] = e(1.06, i + 1), [m, n] = e(1, i), [m1, n1] = e(1, i + 1);
    f.draw.quad([a1, -0.4, c1], [a, -0.4, c], [a, h, c], [a1, h, c1], 0xc9c2b2, M.CONCRETE); f.draw.quad([a1, h, c1], [a, h, c], [m, h, n], [m1, h, n1], 0xd6d0c1, M.CONCRETE); f.draw.quad([m, 0, n], [m1, 0, n1], [m1, h, n1], [m, h, n], 0x9fc4c4, M.TILE);
    f.draw.tri([0, h - 0.12, 0], [m1, h - 0.12, n1], [m, h - 0.12, n], on ? 0x7fc6c9 : 0xa8a196, on ? M.POOL : M.CONCRETE);
  }
  f.block(Array.from({ length: 14 }, (_, i) => e(1.06, i * 2) as [number, number]), -0.4, h);
  if (on) for (const x of [-6, -3, 0, 3, 6]) f.draw.cyl(x, 0, h - 0.12, h + 1.3 + (x ? 0 : 0.5), 0.2, 0.03, 6, 0xe8f4f5, M.GLOSS, false);
}
