import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import type { XZ } from './roofs';

const Q = Math.PI / 2;
/** Stained glass: dark borders, a few warmer panes down the middle. Quiet by day, lit from inside at night. */
const EDGE = [0x1a283d, 0x1d3338, 0x20273c], MID = [0x604b24, 0x2b435d, 0x522329, 0x28443b, 0x36536f, 0x583c20], STAIN = M.TAIL;

/** Window facing +x with its sill at y: coloured glass that glows at night, in a stone surround. Round or pointed at the top. */
export function light(D: Shape, x: number, y: number, z: number, w: number, h: number, o: { pointed?: boolean; trim?: number; tone?: number; plain?: number } = {}) {
  const { pointed = false, trim = 0xdccfb4, tone = 0, plain } = o, r = w / 2, t = 0.1 + w * 0.09, N = 4, foot = h - (pointed ? w * 0.866 : r), e = 0.09, inner: XZ[] = [[r, 0]], outer: XZ[] = [[r + t, 0]];
  for (let i = 0; i <= N; i++) {
    if (pointed) { const a = (Math.PI / 3) * (i / N), b = Math.acos(r / (w + t)) * (i / N); inner.push([w * Math.cos(a) - r, foot + w * Math.sin(a)]); outer.push([(w + t) * Math.cos(b) - r, foot + (w + t) * Math.sin(b)]); }
    else { const a = Q * (i / N); inner.push([r * Math.cos(a), foot + r * Math.sin(a)]); outer.push([(r + t) * Math.cos(a), foot + (r + t) * Math.sin(a)]); }
  }
  const P = (d: number, [s, v]: XZ, m: number) => [x + d, y + v, z + s * m], rows = Math.max(1, Math.round(foot / Math.max(0.8, w * 0.5)));
  let c = tone;
  // Each course is a border pane, a middle pane and a border pane.
  const glass = (a: XZ, b: XZ) => {
    if (plain !== undefined) { D.quad(P(0.03, a, 1), P(0.03, a, -1), P(0.03, b, -1), P(0.03, b, 1), plain, M.GLASS); return; }
    const m = Math.min(r * 0.52, b[0]), i = Math.min(r * 0.52, a[0]); c++;
    D.quad(P(0.03, a, 1), P(0.03, [i, a[1]], 1), P(0.03, [m, b[1]], 1), P(0.03, b, 1), EDGE[c % 3], STAIN); D.quad(P(0.03, [i, a[1]], -1), P(0.03, a, -1), P(0.03, b, -1), P(0.03, [m, b[1]], -1), EDGE[c % 3], STAIN);
    D.quad(P(0.03, [i, a[1]], 1), P(0.03, [i, a[1]], -1), P(0.03, [m, b[1]], -1), P(0.03, [m, b[1]], 1), MID[c % 6], STAIN);
  };
  for (let i = 0; i < rows; i++) glass([r, (foot * i) / rows], [r, (foot * (i + 1)) / rows]);
  for (let i = 1; i <= N; i++) glass(inner[i], inner[i + 1]);
  for (let i = 0; i <= N; i++) {
    const a = inner[i], b = inner[i + 1], p = outer[i], q = outer[i + 1];
    D.quad(P(e, p, 1), P(e, a, 1), P(e, b, 1), P(e, q, 1), trim); D.quad(P(e, a, -1), P(e, p, -1), P(e, q, -1), P(e, b, -1), trim);
    D.quad(P(0, p, 1), P(e, p, 1), P(e, q, 1), P(0, q, 1), trim); D.quad(P(e, p, -1), P(0, p, -1), P(0, q, -1), P(e, q, -1), trim);
  }
  D.box(x + 0.08, y - 0.1, z, 0.16, 0.2, w + t * 2 + 0.2, trim, 0, 'k');
  if (w > 1.3) D.box(x + 0.05, y + foot / 2, z, 0.05, foot, 0.1, trim, 0, 'ktb');
}
/** Plain sash window facing +x. */
export function sash(D: Shape, x: number, y: number, z: number, w: number, h: number, trim = 0xdccfb4, on = false) {
  D.box(x + 0.05, y - 0.08, z, 0.14, 0.16, w + 0.36, trim, 0, 'k'); D.box(x + 0.05, y + h + 0.12, z, 0.14, 0.24, w + 0.36, trim, 0, 'k');
  D.box(x + 0.02, y + h / 2, z, 0.05, h, w, on ? 0x8a7446 : 0x2b343b, on ? M.SIGN : M.GLASS, 'ktb'); D.box(x + 0.05, y + h * 0.5, z, 0.04, 0.09, w, trim, 0, 'k');
}
export function rose(D: Shape, x: number, y: number, z: number, r: number, trim: number) {
  D.tube([[x - 0.1, y, z], [x + 0.14, y, z]], [r * 1.16, r * 1.16], 24, trim);
  D.disc(x + 0.16, y, z, r, 24, EDGE[0], STAIN);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; D.disc(x + 0.19, y + Math.sin(a) * r * 0.64, z + Math.cos(a) * r * 0.64, r * 0.24, 10, MID[i % 2 ? 2 : 1], STAIN); }
  D.disc(x + 0.19, y, z, r * 0.28, 12, MID[0], STAIN);
}
