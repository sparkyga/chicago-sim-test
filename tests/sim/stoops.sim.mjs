// Houses that are drawn here instead of the mapped ones: their steps carry up to the door, their walls hold, drawn paving carries, and the Archbishop has all nineteen chimneys.
import { boot, suite } from './boot.mjs';
import { CHIMNEYS } from '../../src/landmarks/exteriors/archbishop';

const t = suite('stoops'), s = await boot({ settings: { life: 0 } }), { player: P } = s;
/** Name, where to start, the wall one walks at, and how many metres up its door is from there. */
const DOORS = [
  ['Upper School', 1541.5, 986.5, 1541.5, 995, 0.55], ['Middle School', 1599.3, 985, 1599.4, 992.9, 1.35], ['Lower School', 1655, 1047.2, 1661.3, 1047.2, 0.2], ['mansion', 1655.5, 1031, 1662.4, 1031, 1.3],
  ['golden house', 1632.4, 1036.1, 1622.9, 1036.1, 1.2], ['brownstone', 1632.4, 1044, 1622.6, 1044, 0.8], ['red house', 1632.4, 1051.1, 1622.4, 1051.1, 1.75], ['Fifteen Fifty', 1513.4, 1016.4, 1508.4, 1016.4, 0.2], ['Germania Club', 1510.8, 1041, 1510, 1041, 0],
];
const low = [], through = [];
for (const [n, x, z, tx, tz, up] of DOORS) {
  if (!(await s.go(x, z, { face: [tx, tz] }))) { low.push(`${n}: nobody gets there`); continue; }
  const y = P.y, l = Math.hypot(tx - x, tz - z); s.hold('KeyW', 6);
  const past = ((P.x - x) * (tx - x) + (P.z - z) * (tz - z)) / l - l;
  if (Math.abs(P.y - y - up) > 0.3 || past < -1.8) low.push(`${n}: ${(P.y - y).toFixed(2)} m up, ${(-past).toFixed(1)} m before the wall`);
  if (past > 0.2) through.push(`${n} by ${past.toFixed(1)} m`);
}
t.ok(!low.length, `steps and thresholds carry to ${DOORS.length} doors ${low.join('; ')}`);
t.ok(!through.length, `nobody walks through the walls behind them ${through.join('; ')}`);
// Paving that is drawn over the map's grass is a floor: feet stand on it, and small plants keep out from under it.
const paved = [];
for (const [n, x, z] of [['yellow bricks to the Tin Man', 494.5, -196.4], ['parking lot behind the lawn on Clark', 988, -92], ['before the Upper School', 1562, 987.5], ['walk of the Playboy Mansion', 1749.2, 1431.2]]) {
  await s.go(x, z); s.run(0.4); let floor = null; s.world.walks.each(x, z, (y) => { floor = Math.max(floor ?? -99, y); });
  if (floor === null || Math.abs(P.y - floor) > 0.02) paved.push(`${n}: ${floor === null ? 'no floor' : `feet at ${P.y.toFixed(2)}, floor at ${floor.toFixed(2)}`}`);
}
t.ok(!paved.length, `drawn paving carries whoever walks on it ${paved.join('; ')}`);
t.ok(CHIMNEYS.length === 19 && new Set(CHIMNEYS.map(([x, z]) => `${x},${z}`)).size === 19, `the Archbishop's house has ${CHIMNEYS.length} chimneys`);
t.done();
