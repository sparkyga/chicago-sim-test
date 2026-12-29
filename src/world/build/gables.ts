import { roofY, type RoofParams } from '../collision';
import type { Pack } from '../format';

/** A gable over a front that steps back, for a porch or beside a bay. Its wall stands in one plane, that of the foremost wall, and hangs over the rest. */
export interface Gable { /** How far this plane lies before the wall at hand. */ off: number; /** From where to where it goes, in metres along the wall at hand. */ from: number; to: number; /** Where its point is. */ at: number }

/** The gable over wall i of a part with a pitched roof, if the front under it steps back. */
export function gableOf(a: Pack['a'], q: number, i: number, r: RoofParams, eave: number): Gable | null {
  const { pr0, rv0, vxy, vf } = a, s = rv0[pr0[q]], e = rv0[pr0[q] + 1]; if (i < s || i >= e || (vf[i] & 3) !== 2 || r.hipk >= 0) return null; // a roof that slopes to the street too has no gable
  const at = (k: number) => [vxy[k * 2] * 0.01, vxy[k * 2 + 1] * 0.01], next = (k: number) => (k + 1 < e ? k + 1 : s), [ax, az] = at(i), [bx, bz] = at(next(i)), L = Math.hypot(bx - ax, bz - az); if (L < 0.8) return null;
  const ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux; if (Math.abs(nx * r.ca - nz * r.sa) < 0.9) return null; // its long side looks at the street
  const W: { o: number; u0: number; u1: number }[] = [];
  for (let k = s; k < e; k++) { if ((vf[k] & 3) !== 2) continue; const [cx, cz] = at(k), [dx, dz] = at(next(k)), l = Math.hypot(dx - cx, dz - cz); if (l < 0.8 || ((dx - cx) * ux + (dz - cz) * uz) / l < 0.97) continue; const u = (x: number, z: number) => (x - ax) * ux + (z - az) * uz; W.push({ o: ((cx + dx) / 2 - ax) * nx + ((cz + dz) / 2 - az) * nz, u0: u(cx, cz), u1: u(dx, dz) }); }
  const off = Math.max(...W.map((w) => w.o)), near = W.filter((w) => w.o > off - 2.8).sort((m, n) => m.u0 - n.u0); if (near.length < 2 || off > 2.8 || off - Math.min(...near.map((w) => w.o)) < 0.35) return null;
  let high = 0; const up = (u: number) => roofY(r, ax + ux * u, az + uz * u) - eave;
  for (let k = 0; k + 1 < near.length; k++) { if (Math.abs(near[k + 1].u0 - near[k].u1) > 0.4) return null; if (Math.abs(near[k + 1].o - near[k].o) > 0.35) high = Math.max(high, up(near[k].u1)); }
  if (high < 0.5) return null; // the step is out at the eave
  const D = (u: number) => -(ax + ux * u - r.cx) * r.sa - (az + uz * u - r.cz) * r.ca - r.off, d0 = D(0), d1 = D(1);
  return { off, from: near[0].u0, to: near[near.length - 1].u1, at: Math.abs(d1 - d0) > 1e-3 ? -d0 / (d1 - d0) : (near[0].u0 + near[near.length - 1].u1) / 2 };
}
