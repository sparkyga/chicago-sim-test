import type { Pack } from '../format';
import { BORDERS } from './borders';

/** A worker knows only the ground of its own block of the map. Before the houses whose front looks over its edge, or stands beyond it, this list says how the ground goes on there: for every half
 *  metre along the edge how far it is to the first paving, and how far another house reaches that belongs to the next block. Written by tests/sim/borders.sim.mjs. */
export const LIES = { UNKNOWN: -1, FREE: 0, PAVED: 1, HOUSE: 2 } as const;
/** The digits of the list, and how many squares of half a metre lie along an edge of a block. */
export const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', LONG = 512;

/** By the middle of the block and the side (west, east, north, south): to the paving + 1, and 256 times how far the house goes. */
let all: Map<string, Uint16Array> | null = null;
function read() {
  const M = (all = new Map<string, Uint16Array>());
  for (const t of BORDERS.split(' ').filter(Boolean)) {
    const [x, z, k, l] = t.split(','), A = new Uint16Array(LONG); let u = 0, house = 0; M.set(`${x},${z},${k}`, A);
    for (let i = 0; i < l.length; i += 2) {
      const n = DIGITS.indexOf(l[i + 1]); if (l[i] === '_') u += n; else if (l[i] === '!') house = n; else { A.fill(DIGITS.indexOf(l[i]) + 1 + 256 * house, u, u + n); u += n; house = 0; }
    }
  }
  return M;
}
/** What is at a point outside a block, in metres from its corner? */
export function borderOf(a: Pack['a'], size: number): (x: number, z: number) => number {
  const at = (a as unknown as { mid?: number[] }).mid; if (!at) return () => LIES.UNKNOWN;
  const M = all ?? read(), E = [0, 1, 2, 3].map((k) => M.get(`${Math.round(at[0])},${Math.round(at[1])},${k}`)); if (!E.some(Boolean)) return () => LIES.UNKNOWN;
  return (x, z) => {
    const O = [-x, x - size, -z, z - size]; let k = -1; for (let i = 0; i < 4; i++) if (O[i] >= 0) { if (k >= 0) return LIES.UNKNOWN; k = i; } // beyond a corner nobody knows
    const v = k < 0 ? 0 : E[k]?.[Math.floor((k < 2 ? z : x) * 2)] ?? 0, d = k < 0 ? 0 : O[k] * 2; if (!v) return LIES.UNKNOWN;
    return d >= (v & 255) - 1 ? LIES.PAVED : d < v >> 8 ? LIES.HOUSE : LIES.FREE;
  };
}
