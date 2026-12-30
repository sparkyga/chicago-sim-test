import { C } from '../classes';
import { P } from './props';

/** Ground on which a wheel rolls: a column of the L has no business there. */
const LANE = new Set<number>([C.ALLEY, C.SERVICE, C.STREET, C.HIGHWAY, C.PARKING, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]);
/** Nor here: walls, water, and where people walk. */
const NOT = new Set<number>([...LANE, C.NONE, C.BUILDING, C.LAKE, C.RIVER, C.POND, C.POOL, C.PATH, C.TRAIL, C.STEPS, C.SIDEWALK, C.WALL, C.TRACK]);
/** What went, until the list is closed up: no piece of street furniture has this number. */ const GONE = 255;
/** How far a column may step aside: the cross-beam above still lies on it. */
export const ASIDE = 3.4;
/** How far from the middle of a track the cross-beam goes to meet a column that stepped aside: see `tracks` in props.ts. */
export const ARM = 4.2;

/** Two tracks side by side share their columns, and the one between them often stands in the middle of the alley below. It steps to the edge of the lane, across the tracks first;
 *  where that has no room, or where another one of the same row stands beside the lane already, it goes, and the girders run on to the next. Numbers of the columns that moved and that went. */
export function besideLanes(a: Record<string, any>, size: number, cut = true): { moved: number[]; gone: number[] } {
  const out = { moved: [] as number[], gone: [] as number[] }, n = a.pt?.length ?? 0, cls = a.cls as Uint8Array | undefined; if (!n || !cls) return out;
  const k = size / 65535, at = (x: number, z: number) => cls[Math.max(0, Math.min(511, Math.floor(z * 2))) * 512 + Math.max(0, Math.min(511, Math.floor(x * 2)))];
  const ring = (x: number, z: number, r: number, bad: Set<number>) => { for (let q = 0; q < 8; q++) if (bad.has(at(x + r * Math.cos(q * 0.7854), z + r * Math.sin(q * 0.7854)))) return true; return bad.has(at(x, z)); };
  const all: number[] = []; for (let i = 0; i < n; i++) if (a.pt[i] === P.COLUMN) all.push(i);
  const lane = all.filter((i) => at(a.px[i] * k, a.py[i] * k) === C.ALLEY); if (!lane.length) return out;
  const m = size / 2, T: number[] = []; for (let l = 0; l + 1 < (a.t0?.length ?? 0); l++) for (let i = a.t0[l]; i + 1 < a.t0[l + 1]; i++) if (a.tf[i] & 1) T.push(m + a.txy[i * 2] * 0.01, m + a.txy[i * 2 + 1] * 0.01, m + a.txy[i * 2 + 2] * 0.01, m + a.txy[i * 2 + 3] * 0.01);
  const reach = (x: number, z: number) => { let d = 1e9; for (let q = 0; q < T.length; q += 4) { const ex = T[q + 2] - T[q], ez = T[q + 3] - T[q + 1], t = Math.max(0, Math.min(1, ((x - T[q]) * ex + (z - T[q + 1]) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - T[q] - ex * t, z - T[q + 1] - ez * t)); } return d; };
  const px = (a.px = a.px.slice()), py = (a.py = a.py.slice()), pt = (a.pt = a.pt.slice()), inLane = new Set(lane);
  for (const i of lane) {
    const x = px[i] * k, z = py[i] * k, t = (a.pa[i] / 256) * Math.PI * 2, ux = Math.cos(t), uz = -Math.sin(t); // along the tracks
    const near = all.some((j) => { if (inLane.has(j) || pt[j] !== P.COLUMN) return false; const dx = px[j] * k - x, dz = py[j] * k - z; return Math.abs(dx * ux + dz * uz) < 1.6 && Math.abs(dx * uz - dz * ux) < 4.6; });
    let best: [number, number, number] | null = null;
    if (!near) for (let d = 0.5; d <= ASIDE; d += 0.25) for (let q = 0; q < 16; q++) {
      const X = x + d * Math.cos(q * 0.3927), Z = z + d * Math.sin(q * 0.3927), run = Math.abs((X - x) * ux + (Z - z) * uz); if (X < 1 || Z < 1 || X > size - 1 || Z > size - 1 || ring(X, Z, 0.45, NOT) || reach(X, Z) > ARM) continue;
      const c = d + run * 1.5; if (!best || c < best[0]) best = [c, X, Z];
    }
    if (best) { px[i] = Math.round(best[1] / k); py[i] = Math.round(best[2] / k); out.moved.push(i); inLane.delete(i); } else { pt[i] = GONE; out.gone.push(i); }
  }
  if (cut && out.gone.length) for (const key of ['px', 'py', 'pt', 'pa', 'pv']) { const v = a[key]; a[key] = v.filter((_: number, i: number) => pt[i] !== GONE); }
  return out;
}
