import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { cornice, each, win } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { band, flat, stage, type XZ } from '../exteriors/roofs';

/** Turrets and bays of pressed metal, as they stand and hang at the corner houses of Armitage Avenue and Halsted Street. */
export const DARK = 0x2a2826, Q = Math.PI / 2;
export interface Metal { body: number; trim: number; /** Panels between the windows, bands under them. */ panel?: number; lines?: number; frame?: number }

export interface Turret extends Metal {
  r: number; /** Where it begins, and where its wall ends. */ y0: number; y1: number;
  /** Sills of its windows. */ sills: number[]; h?: number;
  /** Which way it looks: only there it has windows. */ to: number; span?: number; n?: number;
  /** Diamonds in the panels between the windows. */ gems?: number;
  /** How deep the bowl under it is, 0 for none. */ bowl?: number; /** An iron column under the bowl. */ post?: number;
  /** Surface of its wall, such as brick; `plain` leaves out the panels. `knob` is the colour of a tall finial. */ code?: number; plain?: boolean; knob?: number;
  crown?: 'flat' | 'dome' | 'cone' | 'rings' | 'rail'; top?: number; roof?: number;
}
/** A round corner turret, twelve-sided so that every pane is flat. (x, z) is its middle on the map, y the street. */
export function turret(k: Kit, x: number, z: number, y: number, o: Turret) {
  const { r, y0, y1, n = 12, h = 1.9, body, trim, panel = body, frame = 0xd9d6cc, lines = 0, bowl = 1.1, crown = 'flat', roof = body, top = 2.4, span = 1.95 } = o, p = k.at(x, z, 0, y), D = p.draw, half = Math.PI / n, f = r * Math.cos(half), w = 2 * r * Math.sin(half), turn = o.to - half; // the middle of a side looks along `to`
  // Angles of stages run from east to south, those of frames from east to north.
  stage(D, 0, 0, y0, y1, r, r, n, body, o.code ?? 0, { turn });
  if (bowl) { stage(D, 0, 0, y0 - bowl, y0, r * 0.3, r * 1.02, n, body, 0, { turn }); band(D, 0, 0, y0 - 0.12, y0 + 0.16, r + 0.13, r + 0.13, 20, trim); D.ball(0, y0 - bowl - 0.05, 0, r * 0.22, 0.22, r * 0.22, 8, trim); }
  if (o.post) { D.cyl(0, 0, -0.1, y0 - bowl, 0.16, 0.13, 10, o.post); D.cyl(0, 0, -0.1, 0.5, 0.26, 0.22, 10, o.post); D.cyl(0, 0, y0 - bowl - 0.35, y0 - bowl, 0.14, 0.32, 10, o.post); p.post(0, 0, 0.2, -0.2, y0); }
  for (let i = 0; i < n; i++) {
    const a = o.to + i * 2 * half, d = Math.abs(((a - o.to + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (d > span) continue;
    p.frame(Math.cos(a) * f, 0, Math.sin(a) * f, -a);
    o.sills.forEach((s, j) => {
      if (i % 2 === 0) win(D, 0, s, 0, Math.min(1.15, w * 0.86), h, { cols: 1, rows: 2, trim, frame, surround: 0.09, lit: (i * 5 + j * 3) % 7 < 3 });
      else if (o.plain) return; else { D.box(0.03, s + h / 2, 0, 0.06, h + 0.1, w * 0.62, panel, 0, 'k'); if (o.gems) { const q = (u: number, v: number) => [0.075, s + h / 2 + v, u]; D.quad(q(w * 0.24, 0), q(0, -h * 0.42), q(-w * 0.24, 0), q(0, h * 0.42), o.gems); } else D.box(0.075, s + h / 2, 0, 0.03, h * 0.72, w * 0.34, trim, 0, 'k'); }
      for (const e of [w / 2 - 0.05, -w / 2 + 0.05]) D.box(0.05, s + h / 2, e, 0.1, h + 0.3, 0.12, trim, 0, 'ktb');
      if (lines) for (const v of [0.28, 0.5]) D.box(0.04, s - v, 0, 0.07, 0.09, w * 0.72, lines, 0, 'k');
    });
  }
  p.frame();
  if (!o.plain) for (const s of o.sills) for (const v of [s - 0.2, s + h + 0.18]) band(D, 0, 0, v - 0.08, v + 0.08, r + 0.1, r + 0.1, 20, trim);
  // Cornice with small blocks under it.
  band(D, 0, 0, y1 - 0.55, y1 - 0.4, r + 0.1, r + 0.1, 20, trim); for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; p.frame(Math.cos(a) * r, 0, Math.sin(a) * r, -a); D.box(0.14, y1 - 0.24, 0, 0.28, 0.26, 0.16, trim, 0, 'k'); } p.frame();
  band(D, 0, 0, y1 - 0.1, y1 + 0.2, r + 0.34, r + 0.42, 20, trim); D.cyl(0, 0, y1 + 0.14, y1 + 0.22, r + 0.42, r + 0.42, 20, roof);
  p.block(Array.from({ length: n }, (_, i): XZ => [Math.cos(turn + i * 2 * half) * r, Math.sin(turn + i * 2 * half) * r]), y0 - bowl * 0.4, y1 + 0.2);
  const u = y1 + 0.2;
  if (crown === 'cone') { stage(D, 0, 0, u, u + top, r + 0.3, 0.06, n, roof, M.SHINGLE, { turn }); D.cyl(0, 0, u + top - 0.3, u + top + 0.6, 0.06, 0.02, 6, trim); D.ball(0, u + top + 0.1, 0, 0.13, 0.13, 0.13, 6, trim); if (o.knob !== undefined) { const v = u + top - 0.45; for (const [a, b, c, d] of [[0, 0.25, 0.34, 0.3], [0.25, 0.95, 0.2, 0.3], [0.95, 1.1, 0.36, 0.36], [1.1, 1.7, 0.26, 0.05]]) D.cyl(0, 0, v + a, v + b, c, d, 10, o.knob); } }
  if (crown === 'dome') { // a drum, a ribbed dome, a knob
    const R = r * 0.86; stage(D, 0, 0, u, u + 0.95, R + 0.1, R, n, body, 0, { turn }); band(D, 0, 0, u + 0.9, u + 1.12, R + 0.16, R + 0.2, 20, trim);
    const N = 5, q = (t: number): [number, number] => [R * Math.cos(t * Q), u + 1.12 + R * 1.2 * Math.sin(t * Q)]; for (let i = 0; i < N; i++) { const [ra, ya] = q(i / N), [rb, yb] = q((i + 1) / N); stage(D, 0, 0, ya, yb, ra, Math.max(rb, 0.12), 16, roof, 0); }
    const t = u + 1.12 + R * 1.2; D.cyl(0, 0, t - 0.08, t + 0.18, 0.34, 0.2, 10, trim); D.cyl(0, 0, t + 0.18, t + 0.55, 0.2, 0.28, 10, trim); D.cyl(0, 0, t + 0.55, t + 0.85, 0.28, 0.05, 10, trim);
  }
  if (crown === 'rings') { let yy = u; for (const [e, hh] of [[0.84, 0.75], [0.66, 0.7], [0.5, 0.6]]) { D.cyl(0, 0, yy, yy + hh, r * e, r * e * 0.94, 16, body); band(D, 0, 0, yy + hh, yy + hh + 0.2, r * e + 0.14, r * e + 0.18, 18, trim); yy += hh + 0.2; } D.cyl(0, 0, yy, yy + 0.35, r * 0.4, 0.1, 14, trim); }
  if (crown === 'rail') for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, b = ((i + 1) / 14) * Math.PI * 2, R = r + 0.1, c = (t: number, v: number) => [Math.cos(t) * R, v, Math.sin(t) * R]; D.beam(c(a, u), c(a, u + 0.95), 0.05, DARK); for (const v of [0.5, 0.95]) D.beam(c(a, u + v), c(b, u + v), 0.045, DARK); }
  return p;
}

export interface Oriel extends Metal { /** Metres from the left end of the wall to its middle, for somebody who looks at it. */ at: number; w: number; d?: number; y0: number; y1: number; sills: number[]; h?: number; /** Its sides stand square to the wall. */ square?: boolean; hat?: 'flat' | 'gable' | 'hip' | 'tall'; roof?: number; pair?: boolean; code?: number }
/** A bay of pressed metal on a mapped wall; `p` stands in the middle of the wall (kit.wall), which is `l` long. */
export function oriel(p: Place, l: number, o: Oriel) {
  const { w, d = 0.95, y0, y1, h = 1.85, body, trim, panel = body, frame = 0xd9d6cc, hat = 'flat', roof = body, square = false, pair = false, code = 0 } = o, m = l / 2 - o.at, c = square ? 0 : d * 0.85, D = p.frame().draw, e = w / 2;
  const R: XZ[] = [[0, m + e], [d, m + e - c], [d, m - e + c], [0, m - e]];
  each(p, R, (S: Shape, L, i) => {
    if (i > 2) return;
    S.quad([0, y0, L / 2], [0, y0, -L / 2], [0, y1, -L / 2], [0, y1, L / 2], body, code);
    for (const s of [1, -1]) S.box(0.05, (y0 + y1) / 2, s * (L / 2 - 0.06), 0.1, y1 - y0, 0.14, trim, 0, 'ktb');
    for (const [v, t] of [[y0 + 0.1, 0.24], [y1 - 0.62, 0.12]]) S.box(0.07, v, 0, 0.16, t, L + 0.1, trim, 0, 'k');
    for (const s of o.sills) {
      const n = i === 1 && pair ? 2 : 1, ww = i === 1 ? (L - 0.55 - (n - 1) * 0.2) / n : L - 0.42;
      for (let j = 0; j < n; j++) win(S, 0, s, n > 1 ? (j - 0.5) * (ww + 0.2) : 0, Math.max(0.3, ww), h, { cols: 1, rows: 2, trim, frame, lit: (i + j * 2 + Math.round(s)) % 3 === 0 });
      S.box(0.04, s - 0.42, 0, 0.08, 0.34, L * 0.72, panel, 0, 'k'); S.box(0.06, s + h + 0.14, 0, 0.13, 0.14, L + 0.06, trim, 0, 'k');
    }
    cornice(S, 0, y1 - 0.45, 0, L, 0.32, 0.5, trim, { step: 0.4, ends: 0.12 });
  });
  p.frame(); flat(D, R, y1 + 0.06, roof); // seen from above, and below the slanted foot
  const lo: XZ[] = [[0, m + e * 0.72], [d * 0.35, m + e * 0.5], [d * 0.35, m - e * 0.5], [0, m - e * 0.72]]; for (let i = 0; i < 3; i++) { const a = R[i], b = R[i + 1], g = lo[i], q = lo[i + 1]; D.quad([g[0], y0 - 0.55, g[1]], [q[0], y0 - 0.55, q[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], body); }
  D.quad([0, y0 - 0.55, lo[0][1]], [0, y0 - 0.55, lo[3][1]], [lo[2][0], y0 - 0.55, lo[2][1]], [lo[1][0], y0 - 0.55, lo[1][1]], body);
  if (hat === 'gable') { const t = y1 + 0.05, g = e - c; D.quad([d + 0.12, t, m + g], [d + 0.12, t, m - g], [d + 0.12, t + 0.95, m], [d + 0.12, t + 0.95, m], body); for (const s of [1, -1]) { D.beam([d + 0.16, t, m + s * (g + 0.12)], [d + 0.16, t + 1.02, m], 0.17, trim); D.quad(...(s > 0 ? [[d + 0.12, t, m + g], [d + 0.12, t + 0.95, m], [0, t + 0.95, m], [0, t, m + g]] : [[d + 0.12, t + 0.95, m], [d + 0.12, t, m - g], [0, t, m - g], [0, t + 0.95, m]]) as [number[], number[], number[], number[]], roof); } }
  if (hat === 'hip') { const t = y1 + 0.06, A = [d * 0.35, t + 1.25, m]; for (let i = 0; i < 3; i++) { const a = R[i], b = R[i + 1]; D.quad([a[0], t, a[1]], [b[0], t, b[1]], A, A, roof, M.SHINGLE, true); } D.quad([0, t, m - e], [0, t, m + e], A, A, roof, M.SHINGLE, true); }
  if (hat === 'tall') { // a pyramid over the whole corner, half of it above the house behind
    const t = y1 + 0.06, g = e + 0.25, x1 = d + 0.25, x0 = x1 - g * 2, A = [(x0 + x1) / 2, t + 3.3, m], K = [[x1, t, m + g], [x1, t, m - g], [x0, t, m - g], [x0, t, m + g]]; for (let i = 0; i < 4; i++) D.quad(K[i], K[(i + 1) % 4], A, A, roof, M.SHINGLE, true); D.box((x0 + x1) / 2, t - 0.35, m, x1 - x0 - 0.3, 0.8, g * 2 - 0.3, body, 0, 'b'); D.cyl(A[0], m, t + 3, t + 3.9, 0.06, 0.02, 6, trim);
  }
  p.block(R, y0 - 0.3, y1 + 0.1);
}
/** Length of a wall of the map. */
export const long = (a: XZ, b: XZ) => Math.hypot(b[0] - a[0], b[1] - a[1]);
