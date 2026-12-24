import { M } from '../../game/art';
import type { Place } from '../exteriors/kit';
import type { Breed } from './parts';
import { apply, Body, rest, type Pose } from './motion';
import { Beast, COAT, freeze } from './rig';
import { stance, type Act, type Way } from './stances';

export interface Cast { /** Turn, 0 looks along +x of the place. */ a?: number; size?: number; color?: number; way?: Way; act?: Act; pose?: Partial<Pose>; /** Shift of the head to the side, and so on, from the walking motion. */ phase?: number }
/** An animal of the zoo as a statue, standing at a point of a place. Gives the highest point of its head there, for horns and such. */
export function bronze(p: Place, b: Breed, x: number, y: number, z: number, o: Cast = {}): [number, number, number] {
  const { a = 0, size = 1, color = 0x4f5450, way = 'prowler', act = 'stand', phase = 0.18 } = o, q = new Body(b), beast = new Beast(b.model, 0), S = p.draw, k = p.kit;
  apply(beast, q, { ...rest(), ...stance(way, act, q), ...o.pose }, { phase, amp: act === 'stand' ? 0.6 : 0, t: 2 });
  const m = freeze(beast, size, 0), c = Math.cos(a), s = Math.sin(a), C = Math.cos(p.a), D = Math.sin(p.a), k0 = S.v;
  let far = -1e9; for (let i = 0; i < m.v; i++) far = Math.max(far, m.pos[i * 3]);
  let head: [number, number, number] = [x, y, z], high = -1e9;
  for (let i = 0; i < m.v; i++) {
    const [px, py, pz, nx, ny, nz] = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2], m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]], dark = m.col[i * 4 + 3] === COAT.EYE || m.col[i * 4] < 60 ? 0.78 : 1, lx = x + px * c + pz * s, lz = z - px * s + pz * c, [X, Y, Z] = p.world(lx, y + py, lz), ax = nx * c + nz * s, az = -nx * s + nz * c;
    if (px > far * 0.55 && py > high) { high = py; head = [lx, y + py, lz]; }
    S.pos.push(X - k.x, Y - k.y, Z - k.z); S.nrm.push((ax * C + az * D) * 127, ny * 127, (-ax * D + az * C) * 127, 0); S.col.push(((color >> 16) & 255) * dark, ((color >> 8) & 255) * dark, (color & 255) * dark, M.GLOSS); S.v++;
  }
  for (const i of m.idx) S.idx.push(k0 + i);
  return head;
}
