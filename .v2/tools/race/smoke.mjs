// Does a race start, count and finish? A very simple driver steers toward one gate after the other.
import { boot } from '@/tests/sim/boot.mjs';
const err = console.error; console.error = (...a) => err('ERR', ...a.map((q) => q?.stack ?? q));
const id = process.argv[2] ?? 'oval', fps = Number(process.argv[3] ?? 60), s = await boot({ settings: { life: 0 } }), { game: g, input: I } = s, R = g.races, c = R.find(id), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
await s.put(c.at.x, c.at.z); s.run(0.5);
console.log('at the stand:', g.prompts.current?.label ?? 'nothing offered');
R.begin(id, false);
const r = R.on; let far = 0;
s.run(400, () => {
  const v = r.v, l = r.plan[r.next % r.plan.length], k = l.mark === 'left' ? 9 : l.mark === 'right' ? -9 : 0, e = wrap(Math.atan2(v.x - l.x - l.rx * k, v.z - l.z - l.rz * k) - v.yaw);
  I.set('KeyW', r.state === 'run' && (Math.abs(e) < 0.9 || v.speed < 6)); I.set('KeyA', e > 0.05); I.set('KeyD', e < -0.05); I.set('ShiftLeft', Math.abs(e) < 0.3);
  far = Math.max(far, v.speed);
  return r.state === 'over' || R.on !== r;
}, 1 / fps);
console.log(r.state, 'time', r.result?.time, 'missed', r.misses, 'laps', r.laps.map((q) => q.toFixed(2)).join(' '), 'top speed', far.toFixed(1), 'xp', r.result?.xp, 'ghost bytes', R.shelf.get(id)?.d.length);
s.run(1); s.tap('KeyR'); console.log('after R:', R.on?.state, 'ghost', !!R.on?.rival);
process.exit(0);
