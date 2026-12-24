import { audio } from '../../core/audio';
import { HALTS } from '../street/closed';
import { BUS, Car } from '../street/traffic';
import { atan2, ease, max, min, Once, type Play, type Stage, track } from './stage';

/** Lincoln Avenue: a bus stops, opens its door and waits. One is not going anywhere. It comes back to make sure. */
const LANE = 10.7, CURB = 8.75, HERE = -4.7;
/** Where its middle is, by its own clock: that stands still while something is in its way. */
const WAY: [number, number][] = [[0, -64], [5.6, -15], [7.8, -5.8], [8.8, HERE], [17.6, HERE], [20.4, 1.6], [23.6, 16], [24.9, 20], [25.5, 20.4], [27.4, 20.4], [28.6, 19], [34.2, -3.2], [35.4, HERE], [44.6, HERE], [47.6, 0.5], [51.2, 14], [57.5, 62], [59, 76]];

export function bus(s: Stage): Play {
  const c = new Car(), S = s.g.street, once = new Once(), out = (w: number, back: boolean) => CURB + (LANE - CURB) * (w < HERE ? 1 - ease(w, -30, -9) : back ? 0.12 : ease(w, 4, 24));
  Object.assign(c, { kind: BUS, route: 11, track: -1, len: 12, hw: 1.27, id: 1907, path: { len: 0 } });
  // Real traffic waits up the street until it is gone.
  const bars: (typeof HALTS)[number][] = [-73].flatMap((w) => [LANE, LANE - 3.2, LANE + 3.2].slice(0, 2).map((f): (typeof HALTS)[number] => { const [x, z] = s.at(f, w); return [x, s.ground(x, z), z, 1.2]; })); HALTS.push(...bars);
  let k = 0, last = WAY[0][1], v = 0, wait = 0;
  const place = (w: number) => { const f = out(w, k > 26 && k < 45), [x, z] = s.at(f, w), g = 3.6, a = s.at(out(w + g, false), w + g), b = s.at(out(w - g, false), w - g), y1 = s.ground(...a), y0 = s.ground(...b); c.x = x; c.z = z; c.y = (y0 + y1) / 2; c.pitch = atan2(y1 - y0, 2 * g); c.yaw = atan2(-(a[0] - b[0]), -(a[1] - b[1])); return [x, z]; };
  /** Another car where it wants to go. */
  const blocked = (dir: number) => (S?.traffic?.cars ?? []).some((q) => { const dx = q.x - s.x, dz = q.z - s.z, f = -Math.sin(s.yaw) * dx - Math.cos(s.yaw) * dz, w = Math.cos(s.yaw) * dx - Math.sin(s.yaw) * dz, d = (w - last) * dir; return Math.abs(f - out(last + dir * 8, false)) < 1.9 && d > 0 && d < 6.2 + q.len / 2 + 2.5 + Math.abs(v) * 0.7; });
  const P = { length: 60, gift: 42.5, step(t: number, dt: number) {
    if (S && !S.visitors.includes(c)) S.visitors.push(c);
    const want = track(WAY, k + dt) - last, stop = Math.abs(want) > 1e-3 && blocked(Math.sign(want)); wait += ((stop ? 0 : 1) - wait) * min(1, dt * 3); if (dt > 0) { const d = dt * wait; k += d; P.length += dt - d; P.gift += dt - d; }
    const w = track(WAY, k), was = v; v = (w - last) / dt; last = w; c.v = v; c.spin += v * dt; const [x, z] = place(w); c.hx = -Math.sin(c.yaw); c.hz = -Math.cos(c.yaw);
    c.brake = v < was - 0.4 * dt || Math.abs(v) < 0.05 ? 1 : 0; c.blink = k > 3.6 && k < 8.8 ? 1 : (k > 16.6 && k < 19) || (k > 43.4 && k < 47) ? -1 : 0;
    // Open, for longer than is polite. The second time it closes, thinks better of it, and closes.
    c.doors = ease(k, 9.4, 10.3) * (1 - ease(k, 15.7, 16.6)) + ease(k, 36.2, 37.1) * (1 - 0.6 * ease(k, 41.6, 42.3) + 0.42 * ease(k, 42.6, 43) - 0.82 * ease(k, 43.4, 44.1));
    const L = s.near(x, z, 85); audio.loop('engine', L * (0.16 + 0.22 * min(1, Math.abs(v) / 8)), 0.72 + 0.05 * Math.abs(v)); s.hush();
    const at = (when: number, f: (l: number) => void) => once.at(k, when, () => { const l = s.near(c.x, c.z, 60); f(l); s.hush(); });
    const air = (l: number, long: number, f = 2600) => audio.hiss(f, 0.5, 0.2 * l, long, 0, 0.03, 'bandpass', f * 0.4);
    at(8.7, (l) => air(l, 0.7)); at(9.4, (l) => { air(l, 0.35, 1900); audio.tone(988, 0.045 * l, 0.5, 'sine', 0.3); audio.tone(784, 0.045 * l, 0.7, 'sine', 0.62); }); at(15.7, (l) => { audio.tone(1240, 0.035 * l, 0.09, 'square'); air(l, 0.35, 1900); }); at(16.5, (l) => audio.play('door', 0.35 * l));
    at(17.3, (l) => air(l, 1.3, 1700));
    for (let i = 0; i < 9; i++) at(27.0 + i * 0.95 + i * 1e-4, (l) => audio.tone(1080, 0.05 * l, 0.36, 'square', 0, 0.01));
    at(35.3, (l) => air(l, 0.7)); at(36.2, (l) => { air(l, 0.35, 1900); audio.tone(988, 0.045 * l, 0.5, 'sine', 0.3); audio.tone(784, 0.045 * l, 0.7, 'sine', 0.62); }); at(39.4, (l) => { for (const f of [233, 294]) audio.tone(f, 0.05 * l, 0.12, 'sawtooth', 0, 0.02); });
    at(41.6, (l) => air(l, 0.25, 1500)); at(43.4, (l) => air(l, 0.3, 1300)); at(44.0, (l) => audio.play('door', 0.3 * l));
    // Hurt.
    at(44.5, (l) => { air(l, 2.2, 1500); audio.tone(262, 0.035 * l, 1.5, 'triangle', 0.1, 0.15, 165); });
    void max; void t;
  }, dispose() { const l = S?.visitors, i = l?.indexOf(c) ?? -1; if (i >= 0) l!.splice(i, 1); for (const b of bars) { const j = HALTS.indexOf(b); if (j >= 0) HALTS.splice(j, 1); } } };
  return P;
}
