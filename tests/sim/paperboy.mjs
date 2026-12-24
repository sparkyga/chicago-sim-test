// Somebody who rides the paper round: steers along the way like a person on a bike and throws before the doors, more or less exactly.
import { AIR, COFFEE, CORNERS, matOf, NEAR_MOST, OPEN, WAY } from '../../src/landmarks/echo/rules';
import { playing } from '../../src/landmarks/echo/round';
import { BUNDLE } from '../../src/landmarks/echo/street';

const pause = () => new Promise((r) => setTimeout(r));

const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r() * 0.999999)) * Math.cos(6.2832 * r());
/** Walks up to the bundle and takes the round. */
export async function take(s, note = true) {
  s.store.data.counts['echo:note'] = note ? 1 : 0; if (note && s.store.data.counts['echo:mail']) s.store.data.counts['echo:mail'] = 2;
  if (s.go) await s.go(1060, 690); // so that all blocks are there: nothing is loaded while a bot rides
  await s.put(BUNDLE.x - 0.5, BUNDLE.z + 1.1, 0); s.run(0.3);
  if (s.game.prompts.current?.label !== 'Take the round') throw new Error(`no round: ${s.game.prompts.current?.label}`);
  s.tap('KeyE'); s.run(0.05); await pause();
  return playing();
}
/** Rides it to the end. `ms` is the scatter of the hand, `speed` in m/s, `rnd` random numbers. Gives the round. */
export function ride(s, { ms = 0, speed = 9, rnd = Math.random, seconds = 240, each } = {}) {
  const R = playing(), P = s.player, I = s.input, set = (k, on) => { if (I.held(k) !== on) I.set(k, on); };
  const plan = R.street.doors.map((d, i) => ({ d, i, late: (gauss(rnd) * ms) / 1000, state: 0 })); let hold = null;
  s.run(seconds, (t) => {
    if (!s.game.act || R.ended) return true;
    const v = s.garage.current, sp = Math.hypot(v.vx, v.vz), hx = -Math.sin(v.yaw), hz = -Math.cos(v.yaw);
    const ahead = WAY.at(Math.min(WAY.length, R.s + Math.max(4.2, sp * 0.62))), turn = Math.atan2(Math.sin(Math.atan2(v.x - ahead[0], v.z - ahead[1]) - v.yaw), Math.cos(Math.atan2(v.x - ahead[0], v.z - ahead[1]) - v.yaw));
    set('KeyA', turn > 0.035); set('KeyD', turn < -0.035);
    // Slower round the corners, as anybody would.
    const bend = CORNERS.some((q) => q - R.s > -3 && q - R.s < sp * sp / 11), want = bend ? Math.min(speed, 5.5) : speed;
    set('KeyW', sp < want); set('ShiftLeft', sp < want && want > 7.6); set('KeyS', sp > want + 1.2);
    if (hold) { if (t >= hold.until - 1 / 120) { set(hold.key, false); hold = null; } } else for (const p of plan) {
      if (p.state) continue;
      const [mx, mz] = matOf(p.d), side = Math.sign((mx - v.x) * -hz + (mz - v.z) * hx) || 1, w = Math.abs((mx - v.x) * -hz + (mz - v.z) * hx), far = w > NEAR_MOST + 0.3, need = far ? 0.24 : 0.05, e = (mx - v.x) * hx + (mz - v.z) * hz;
      if (Math.abs(p.d.nx * hx + p.d.nz * hz) > 0.35 || R.s < p.d.s - 26) continue; // not in this street yet
      if (e - sp * (AIR + need + 1 / 60 - p.late) <= 0) { p.state = 1; if (e < -4 || R.till.papers <= 0) continue; const key = side > 0 ? 'Mouse2' : 'Mouse0'; set(key, true); hold = { key, until: t + need }; break; }
    }
    return each?.(t, R);
  });
  for (const k of ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ShiftLeft', 'Mouse0', 'Mouse2']) set(k, false);
  return R;
}
export { COFFEE, OPEN, playing };
