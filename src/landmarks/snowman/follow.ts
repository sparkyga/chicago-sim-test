import type { Game } from '../../game/game';
import { seen } from '../../game/seen';
import { HEIGHT, RADIUS } from '../../player/player';
import { C } from '../../world/classes';

const { hypot, sin, cos, abs, atan2, PI } = Math;
/** Nobody shuffles through a street, a rail, water, a yard or a wall. */
const NOT = new Set<number>([C.STREET, C.HIGHWAY, C.ALLEY, C.SERVICE, C.PARKING, C.LOT_PAINT, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN, C.STEPS, C.BALLAST, C.TIES, C.POOL, C.BUILDING, C.LAKE, C.RIVER, C.POND, C.ICE, C.TRACK, C.INFIELD]);
export interface Spot { x: number; y: number; z: number }
/** Farther away than this nobody notices whether something of its size is there. */
export const FAR = 62;

/** Is this a place to stand, at about that height? Gives how high the snow lies there, or null. */
export function stands(g: Game, x: number, z: number, near: number, r = 0.42): number | null {
  const W = g.world; if (!W.inPlay(x, z)) return null;
  const f = W.floor(x, z, near + 0.8);
  if ((f.kind !== 'ground' && f.kind !== 'deck') || NOT.has(f.cls) || abs(f.y - near) > 1.1 || W.enclosed(x, z)) return null;
  if (W.ceiling(x, z, f.y + 0.5) < f.y + HEIGHT + 0.3 || W.slab(x, z, f.y + 0.5, f.y + 1.6) || g.rooms.at(x, f.y + 1, z)) return null;
  const p = W.collision.resolve(x, z, f.y + 0.05, f.y + 1.5, r, 0.3); if (p.hx || p.hz) return null;
  if (f.kind === 'deck') for (let i = 0; i < 6; i++) if (abs(W.floor(x + cos(i * PI / 3) * 0.9, z + sin(i * PI / 3) * 0.9, f.y + 0.5).y - f.y) > 0.35) return null; // not at an edge
  return f.y + (f.kind === 'ground' ? W.snow(x, z) * 0.75 : 0);
}
/** Can one see it, or will one in a moment? Generous: nothing of it may show. In three sizes, because `seen` looks past a corner only at the rim of its ball, and a large one can miss the gap that a small one finds. */
export const shows = (g: Game, p: Spot) => { const c = g.stage.camera.position; return hypot(p.x - c.x, p.z - c.z) < FAR && (seen(g, p.x, p.y + 0.72, p.z, 0.95) || seen(g, p.x, p.y + 0.75, p.z, 0.7) || seen(g, p.x, p.y + 0.8, p.z, 0.4)); };
/** Has one noticed it? Its middle has to be in the picture and not too far off. */
export const plain = (g: Game, p: Spot, far = 30) => { const c = g.stage.camera.position; return hypot(p.x - c.x, p.z - c.z) < far && seen(g, p.x, p.y + 0.9, p.z, 0.16); };

/** Seen from behind the player it stands to one side, or their own back would hide it. */
const CLOSE = [2.4, -2.4, 2, -2, 3, -3], ASIDE = [3.8, -3.8, 3.2, -3.2, 4.8, -4.8, 6, -6, 8, -8];

/** Where the player has walked: a crumb every 80 cm, so that whoever comes after them comes the way they came. */
export class Crumbs {
  private l: Spot[] = [];
  add(x: number, y: number, z: number) { const e = this.l[this.l.length - 1]; if (e) { const d = hypot(x - e.x, z - e.z); if (d < 0.8) return; if (d > 9) this.l.length = 0; } this.l.push({ x, y, z }); if (this.l.length > 110) this.l.shift(); }
  clear() { this.l.length = 0; }
  get long() { return this.l.length * 0.8; }

  /** A place `d` metres behind the player on the way they came, or a little farther back; a step to the side of it if there is room. It can be seen from where the player is, but they are not looking. */
  behind(g: Game, d: number, most = d + 14): Spot | null {
    const P = g.player, c = g.stage.camera.position, W = g.world, l = this.l; let way = 0, x = P.x, z = P.z;
    for (let i = l.length - 1; i >= 0; i--) {
      const q = l[i]; way += hypot(q.x - x, q.z - z); x = q.x; z = q.z;
      if (way < d) continue; if (way > most) return null;
      const far = hypot(q.x - P.x, q.z - P.z); if (far < d * 0.82 || hypot(q.x - c.x, q.z - c.z) < 1.9) continue;
      const n = l[Math.min(l.length - 1, i + 1)], k = hypot(n.x - q.x, n.z - q.z) || 1, sx = -(n.z - q.z) / k, sz = (n.x - q.x) / k;
      for (const o of !g.first ? (d < 6 ? CLOSE : ASIDE) : d < 6 ? [0, 0.6, -0.6, 1.6, -1.6] : [1.1, -1.1, 0.6, -0.6, 0, 2.6, -2.6, 4.2, -4.2, 6, -6, 8, -8]) { // whoever walks in the street has it beside them
        const X = q.x + sx * o, Z = q.z + sz * o, y = stands(g, X, Z, q.y); if (y === null) continue;
        const s = { x: X, y, z: Z }; if (hypot(X - P.x, Z - P.z) < d * 0.8 || shows(g, s) || W.hidden(P.x, P.eyeY, P.z, X, y + 0.9, Z)) continue; // never behind a corner
        return s;
      }
    }
    return null;
  }
}

/** Anywhere around the player where they do not look, between two distances. For whoever has lost them. */
export function around(g: Game, a: number, b: number, turn = 0): Spot | null {
  const P = g.player, W = g.world;
  for (let r = a; r <= b; r += 1.7) for (let i = 0; i < 16; i++) { const w = P.yaw + PI + turn + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.35, x = P.x - sin(w) * r, z = P.z - cos(w) * r, y = stands(g, x, z, W.floor(x, z, P.y + 1.5 + r * 0.1).y, 0.6); if (y === null) continue; const s = { x, y, z }; if (shows(g, s) || W.hidden(P.x, P.eyeY, P.z, x, y + 0.9, z)) continue; return s; }
  return null;
}

/** The edge of the lake near the player: dry sand with water ahead, and where one looks from there. `free` leaves out what the player sees. */
export function shore(g: Game, free: boolean): (Spot & { yaw: number }) | null {
  const P = g.player, W = g.world; let best: (Spot & { yaw: number }) | null = null, less = 1e9;
  for (let k = -11; k <= 11; k++) {
    const z = P.z + k * 1.7; let x = P.x - 6; while (x < P.x + 46 && !W.surface(x, z).water) x += 0.5;
    if (x >= P.x + 46 || !W.surface(x + 2, z).water) continue;
    const X = x - 1.5, y = stands(g, X, z, W.surface(X, z).y, 0.5), d = hypot(X - P.x, z - P.z); if (y === null || d < 4.5 || d > 30) continue;
    const s = { x: X, y, z, yaw: -PI / 2 }; if (free && shows(g, s)) continue;
    const off = abs(atan2(sin(atan2(P.x - X, P.z - z) - P.yaw), cos(atan2(P.x - X, P.z - z) - P.yaw))) * 5 + d; // close to where they look, or at least not behind them
    if (off < less && !W.hidden(P.x, P.eyeY, P.z, X, y + 0.8, z)) { less = off; best = s; }
  }
  return best;
}
export { RADIUS };
