// Be the player in the harbors: does a boat get out of Diversey Harbor, does a swimmer get out at the walls, does one get from a dock back to land?
import { boot } from '@/tests/sim/boot.mjs';
const s = await boot({ radius: 200, settings: { life: 0 } }), { world: W, player: P, garage: G } = s, f = (v) => v.toFixed(1);
// Out through the channel under the drive, bow east, full throttle, steering for the middle of it.
await s.put(1432, -1391, -Math.PI / 2);
G.summon('boat'); const v = G.current;
if (v) { v.place(1432, 0, -1391, -Math.PI / 2); let far = v.x; s.hold('KeyW', 45, () => { far = Math.max(far, v.x); }); console.log(`boat in the channel of Diversey Harbor: from x 1432 as far as x ${f(far)} (open lake from about 1560), depth under the bridge ${W.depth(1510, -1391, 27).toFixed(2)} m`); } else console.log('no boat there');
G.forget();
// Swimmers against the walls: every 12 m along a line just off the shore, pushing straight at it for five seconds.
const walls = [['Diversey, west wall', 1240, -1345, 1240, -1255, Math.PI / 2], ['Diversey, east wall', 1431, -1340, 1431, -1200, -Math.PI / 2], ['Belmont, east wall', 1112, -2630, 1140, -2560, -1.2]];
for (const [name, ax, az, bx, bz, yaw] of walls) { let n = 0, out = 0; const miss = []; for (let k = 0; k <= 8; k++) { const x = ax + ((bx - ax) * k) / 8, z = az + ((bz - az) * k) / 8; await s.put(x, z, yaw); if (!W.surface(x, z).water) continue; P.y = -0.3; P.yaw = yaw; n++; s.hold('KeyW', 5); if (P.y > 0.05) out++; else miss.push(`(${f(P.x)}, ${f(P.z)}) y ${P.y.toFixed(2)}`); } console.log(`${name}: ${out} of ${n} swimmers got out${miss.length ? `; not at ${miss.slice(0, 5).join('; ')}` : ''}`); }
// From the dock back up the gangway.
for (const [name, x, z, tx, tz] of [['Belmont, dock 8', 1108, -2645.1, 1126, -2651.5], ['Belmont, dock 1', 936, -2900.6, 952, -2905.4], ['Diversey, dock 3', 1250, -1323.5, 1230, -1323]]) { await s.put(x, z); s.face(tx, tz); const y0 = P.y; s.hold('KeyW', 9); console.log(`${name}: from the dock (y ${y0.toFixed(2)}) toward land on foot: ends at (${f(P.x)}, ${f(P.z)}) y ${P.y.toFixed(2)}, ${P.y > 1.6 ? 'ashore' : 'not ashore'}`); }
process.exit(0);
