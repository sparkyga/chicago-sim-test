import { U } from '../../../render/materials';
import type { World } from '../../../world/world';
import { inCut, inField, isDirt } from '../ground';
import { BASKET } from '../outfield';
import { FENCE, FOUL, POLES, diamondY, fieldY, toHome, type P3 } from '../plan';
import { DIRT, GRASS, R, SEATS, SNOW, STREET, deflect, type Ball, type Ground, type Surroundings } from '../../baseball/flight';

/** The ballpark as a ball meets it: ivy, basket, brick, seats, and the streets beyond.
 *  On the field everything comes from the plan, so a forecast costs little and always agrees with the ball. */
export type Event =
  /** Off the ivy, or down into the basket. */ 'ivy' | 'basket'
  /** Over the wall between the poles, and off one of them. */ | 'over' | 'pole'
  /** First touch of the ground: in play, or not. */ | 'fair' | 'foul'
  /** Past the outer edge of the building. */ | 'street'
  /** Something hard: the brick in foul ground, a seat, a board, a house. */ | 'thud';

interface Edge { ax: number; az: number; bx: number; bz: number; ha: number; hb: number; /** Points to the field. */ nx: number; nz: number; l: number }
const edges = (line: P3[], flip: number): Edge[] => line.slice(1).map(([bx, bz, hb], i) => { const [ax, az, ha] = line[i], l = Math.hypot(bx - ax, bz - az); return { ax, az, bx, bz, ha: fieldY(ax, az) + ha, hb: fieldY(bx, bz) + hb, nx: (-(bz - az) / l) * flip, nz: ((bx - ax) / l) * flip, l }; });
/** Both run so that the field lies on the right-hand side of the outfield wall and on the left of the foul wall. */
const WALL = edges(FENCE, 1), BRICK = edges(FOUL, -1);

/** Where the way of a ball crosses an edge moved `out` metres into the field: share of the edge, or -1. */
function cross(e: Edge, out: number, x0: number, z0: number, x1: number, z1: number) {
  const d0 = (x0 - e.ax) * e.nx + (z0 - e.az) * e.nz - out, d1 = (x1 - e.ax) * e.nx + (z1 - e.az) * e.nz - out;
  if (d0 < 0 || d1 >= 0) return -1;
  const k = d0 / (d0 - d1), x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, u = ((x - e.ax) * (e.bx - e.ax) + (z - e.az) * (e.bz - e.az)) / (e.l * e.l);
  return u >= -0.002 && u <= 1.002 ? u : -1;
}
/** Is a point on fair ground? Angles are taken from the tip of the plate. */
export const fair = (x: number, z: number) => { const [f, r] = toHome(x, z); return f > 0 && Math.abs(r) <= f; };

/** A ball in the park. `say` hears what happens to it. Without a world it only knows the field, for forecasts. */
export class Park implements Surroundings {
  wind: [number, number] = [0, 0];
  /** Set when the ball has left the field over a wall. */
  gone = false;
  /** Fair or foul, once that is known. */
  ruling: 'fair' | 'foul' | null = null;
  homer = false;
  street = false;
  say: (e: Event, b: Ball) => void = () => {};
  constructor(private world: World | null) {}

  /** Ready for the next ball. */
  reset() { this.gone = this.homer = this.street = false; this.ruling = null; this.ux = 1e9; }

  floor = (x: number, z: number, y: number) => {
    // High over the field nothing matters, and most of a flight is spent there.
    if (!this.gone && (y > 9 || inField(x, z))) return y > 9 ? 5.9 : diamondY(x, z);
    if (!this.world) return this.gone ? -1e9 : fieldY(x, z);
    return this.world.floor(x, z, y).y;
  };
  private under: Ground = GRASS; private ux = 1e9; private uz = 0;
  ground = (x: number, z: number) => {
    // A rolling ball asks all the time; half a metre on it is still the same ground.
    if (Math.abs(x - this.ux) + Math.abs(z - this.uz) < 0.5) return this.under;
    this.ux = x; this.uz = z;
    if (U.uSnow.value > 0.3) return (this.under = SNOW);
    if (!this.gone && inField(x, z)) return (this.under = isDirt(x, z) ? DIRT : GRASS);
    // The walkways and the streets are hard, the rows full of benches and seats.
    return (this.under = !inCut(x, z) || (z < -3215.2 && x > -496) || x > -371.2 ? STREET : SEATS);
  };

  solid = (b: Ball, x0: number, y0: number, z0: number) => {
    if (!this.gone) this.walls(b, x0, y0, z0); else this.beyond(b, x0, y0, z0);
    if (this.ruling === null && b.hits > 0) { this.ruling = fair(b.x, b.z) ? 'fair' : 'foul'; this.say(this.ruling, b); }
  };

  private walls(b: Ball, x0: number, y0: number, z0: number) {
    // Between the lines the nearest wall is 106 m away, and nothing stands within 12 m of the plate.
    const [f, r] = toHome(b.x, b.z), d = f * f + r * r;
    if (d < 150 || (Math.abs(r) < f && d < 105 * 105)) return;
    if (d > 8000) {
      for (const p of POLES) {
        const dx = b.x - p.x, dz = b.z - p.z;
        if (dx * dx + dz * dz < 0.05 && b.y < fieldY(p.x, p.z) + p.h && b.y > fieldY(p.x, p.z) + 3.5) { const l = Math.hypot(dx, dz) || 1; deflect(b, dx / l, dz / l, 0.5, 0.6); this.ruling = 'fair'; this.homer = true; this.say('pole', b); return; }
      }
      for (const e of WALL) {
        const out = R + 0.12, u = cross(e, out, x0, z0, b.x, b.z);
        if (u < 0) { this.basket(b, e, x0, z0); if (b.state === 'rest') return; continue; }
        const top = e.ha + (e.hb - e.ha) * u, y = (y0 + b.y) / 2;
        if (y > top + 0.12) { if (this.ruling === null) this.ruling = 'fair'; this.gone = true; this.homer = b.hits === 0; this.say('over', b); return; }
        // The ivy swallows most of it. Bare vines in winter do less.
        b.x = x0; b.z = z0;
        deflect(b, e.nx, e.nz, 0.16 + 0.2 * (1 - U.uLeaf.value), 0.45);
        this.say('ivy', b);
        return;
      }
    }
    for (const e of BRICK) {
      const u = cross(e, R, x0, z0, b.x, b.z);
      if (u < 0) continue;
      if (Math.min(y0, b.y) > e.ha + (e.hb - e.ha) * u + 0.1 + R) { this.ruling ??= 'foul'; this.gone = true; this.say('foul', b); return; }
      b.x = x0; b.z = z0;
      deflect(b, e.nx, e.nz, 0.42, 0.8);
      this.say('thud', b);
      return;
    }
  }
  /** The wire basket along the top of the wall: whatever drops in from above stays there. */
  private basket(b: Ball, e: Edge, x0: number, z0: number) {
    if (b.vy > 0) return;
    const d = (b.x - e.ax) * e.nx + (b.z - e.az) * e.nz;
    if (d > BASKET.out || d < 0) return;
    const u = ((b.x - e.ax) * (e.bx - e.ax) + (b.z - e.az) * (e.bz - e.az)) / (e.l * e.l);
    if (u < 0 || u > 1) return;
    const top = e.ha + (e.hb - e.ha) * u, mesh = top - BASKET.down + (BASKET.up + BASKET.down) * (d / BASKET.out);
    if (b.y - R > mesh) return;
    if (b.y < mesh - 0.4) return; // under it already
    const was = (x0 - e.ax) * e.nx + (z0 - e.az) * e.nz;
    if (was > BASKET.out && b.y < top + BASKET.up - 0.05) { deflect(b, e.nx, e.nz, 0.12, 0.4); this.say('ivy', b); return; } // against its outside
    b.y = mesh + R; b.vx = b.vy = b.vz = 0; b.state = 'rest'; b.hits++;
    this.ruling = 'fair'; this.homer = true;
    this.say('basket', b);
  }

  /** Over the wall: bleachers, boards, streets and houses are whatever the player would bump into. */
  private beyond(b: Ball, x0: number, y0: number, z0: number) {
    const W = this.world;
    if (!W) return;
    if (!this.street && !inCut(b.x, b.z)) { this.street = true; this.say('street', b); }
    if (b.y < fieldY(b.x, b.z) - 30) { b.state = 'rest'; return; }
    const lo = b.y - R, hi = b.y + R;
    if (W.collision.blocked(b.x, b.z, lo, hi)) {
      const p = W.collision.resolve(b.x, b.z, lo, hi, R + 0.02, 0), l = Math.hypot(p.hx, p.hz);
      b.x = x0; b.y = y0; b.z = z0;
      if (l > 1e-3 && deflect(b, p.hx / l, p.hz / l, 0.38, 0.7)) this.say('thud', b); else { b.vx *= -0.3; b.vz *= -0.3; b.hits++; }
    }
    // Under a roof or a deck.
    if (b.vy > 0 && W.slab(b.x, b.z, y0 + R, b.y + R) && !W.slab(b.x, b.z, y0 - R, y0)) { b.y = y0; b.vy *= -0.3; b.vx *= 0.6; b.vz *= 0.6; b.spin = 0; b.hits++; this.say('thud', b); }
  }
}
