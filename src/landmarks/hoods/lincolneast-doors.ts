import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import { front, mute, type W as Win } from './goldcoast-kit';
import { B, CUT, says } from './lincolneast-kit';

/** The stone porch of 2340 North Lincoln Park West, after a postcard of about 1925 (Newberry Library, on Commons): a door under a flat pointed arch, a row of five lancets over it, a shield on
 *  the parapet, and two slender eight-sided posts that rise over it and end in twisted tips. */
export function porch2340(k: Kit) {
  const st = 0xcfc5ae, dk = 0xa89e88, f = front(k, [[1098.37, -535.55], [1100.19, -535.68], [1100.08, -540.1], [1098.09, -539.97]], 8.2, [[8.2, st, CUT]]), [s, q, n] = f.panels, L = q.l, m = L / 2, o: Win = { rows: [], sill: false, frame: 0x4a4038, trim: dk };
  q.door(m, 0.1, 1.5, 2.6, 0x3b2a20, { arch: 'seg', leaves: 2, ring: 0.28, trim: dk }); q.box(m, 3.25, 2.7, 0.16, 0.16, dk); for (const e of [-1.35, 1.35]) q.box(m + e, 2.4, 0.14, 0.9, 0.14, dk);
  for (let i = 0; i < 5; i++) { const u = m + (i - 2) * 0.62; q.win(u, 4.5, 0.42, 1.7, { ...o, arch: 'round', glass: 0x4d5a5e, rows: [0.5] }); q.box(u - 0.31, 4.4, 0.1, 2.1, 0.12, dk); } q.box(m + 1.55, 4.4, 0.1, 2.1, 0.12, dk);
  s.win(s.l / 2, 4.5, 0.9, 1.7, { ...o, arch: 'round' }); n.win(n.l / 2, 4.5, 0.9, 1.7, { ...o, arch: 'round' }); for (const y of [3.75, 6.75]) f.course(y, y + 0.26, 0.14, st); f.course(4.1, 4.25, 0.08, dk);
  q.box(m, 7.05, 1.5, 1.7, 0.2, st); { const S = q.go(m, 0.24); S.box(0, 7.85, 0, 0.06, 0.8, 0.62, dk, CUT); S.tri([0.03, 7.45, 0.31], [0.03, 7.1, 0], [0.03, 7.45, -0.31], mute(dk), CUT); S.ball(0, 8.75, 0, 0.16, 0.28, 0.3, 7, st, CUT); }
  for (let u = 0.5; u < L; u += 0.55) if (Math.abs(u - m) > 0.9) q.box(u, 8.2, 0.3, 0.4, 0.3, st, CUT, -0.2); f.done();
  for (const u of [0.1, L - 0.1]) { const S = q.go(u, 0.12); S.cyl(0, 0, -0.4, 8.6, 0.42, 0.36, 8, st, CUT); for (const y of [0.5, 3.8, 6.8, 8.6]) S.cyl(0, 0, y, y + 0.22, 0.5, 0.5, 8, dk, CUT); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 0.3 - i * 0.03; S.cyl(Math.cos(a) * 0.05, Math.sin(a) * 0.05, 8.8 + i * 0.3, 9.1 + i * 0.3, r, r * 0.92, 7, i % 2 ? st : 0xbdb39c, CUT); } S.ball(0, 11.1, 0, 0.16, 0.34, 0.16, 7, st, CUT); f.p.frame(); }
}
/** Park West, 322 West Armitage, a theatre of 1916 made into a hall for concerts in 1977. No photo: a grey closed front, as people describe it, fields between flat piers, and a flat canopy with
 *  lamps and the name over a row of doors. */
export function parkWest(k: Kit) {
  const g = 0x9a9a96, d = 0x7f807d, f = front(k, [[1027.26, 144.05], [1028.25, 173.79], [1046.08, 173.16]], 12.6, [[1.2, 0x6f706e, CUT], [12.6, g, CUT]]), [w, q] = f.panels, L = q.l, nq = 4;
  for (const [p, n] of [[q, nq], [w, 7]] as const) { const c = p.l / n; for (let i = 0; i < n; i++) { const u = c * (i + 0.5); p.box(u, 5.6, c - 1.5, 5.0, 0.03, d); p.box(u, 10.6, c - 1.5, 0.2, 0.1, g); if (p === w && i % 2) p.win(u, 1.6, 1.3, 1.5, { rows: [0.5], frame: 0x3a3d40, trim: g }); } for (let i = 0; i <= n; i++) p.box(Math.min(p.l - 0.4, Math.max(0.4, c * i)), 1.2, 0.75, 10.4, 0.16, g); }
  w.door(w.l - 3.4, 0.1, 1.9, 2.4, 0x3a3d40, { leaves: 2 }); for (let i = 0; i < 5; i++) q.win(L / 2 + (i - 2) * 1.5, 0.08, 1.3, 2.6, { cols: 2, rows: [], sill: false, frame: 0xb7b9b8, glass: 0x2a2f33, on: true });
  for (const u of [2.0, L - 2.0]) { q.box(u, 1.0, 1.5, 2.0, 0.1, 0x2b2d2f, 0); q.box(u, 1.12, 1.26, 1.76, 0.02, u < 5 ? 0x5a4a7a : 0x8a5a3a, M.SHOW, 0.1); }
  q.box(L / 2, 3.3, 10.6, 0.95, 2.2, 0x2b2d30, 0); q.box(L / 2, 3.27, 10.2, 0.03, 2.0, 0xfff0d0, M.LAMP, 0.1); says(q, L / 2, 3.78, 8.6, 0.72, 'PARK WEST', 0x2b2d30, '#f1ede2', 2.23); f.course(4.9, 5.15, 0.1, g); f.cornice(11.7, 0.9, 0.4, d); f.done();
  const e = front(k, [[1046.21, 176.52], [1056.87, 176.29]], 10.4, [[1.0, 0x8c8478, CUT], [10.4, 0x8f6a56, B]]), r = e.panels[0]; for (const y of [4.6, 7.4]) r.wins(0.6, r.l - 0.6, 4, y, 1.2, 1.8, { rows: [0.5], head: 0.25, trim: 0xcfc5ae, frame: 0x2a2c2e }); r.wins(0.6, r.l - 3.2, 2, 0.8, 2.6, 2.4, { cols: 3, rows: [], frame: 0x2a2c2e, sill: false }); r.door(r.l - 1.7, 0.1, 1.2, 2.5, 0x2f3a34, {}); e.course(3.8, 4.05, 0.1, 0xcfc5ae); e.cornice(9.6, 0.8, 0.35, 0x5b4a3e, 0.6); e.done();
}
