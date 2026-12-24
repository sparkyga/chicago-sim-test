// Prints a flight as a table: basic | land | tricks | stall | edge
import { mk, q0 } from './stub.mjs';
const log = (v, t, n = '') => console.log(`${t.toFixed(1).padStart(5)}s v ${v.flight.v.toFixed(1)} y ${v.y.toFixed(1)} yaw ${(v.yaw * 57.3).toFixed(0)} pitch ${(v.pitch * 57.3).toFixed(0)} roll ${(v.roll * 57.3).toFixed(0)} w ${(v.flight.turn * 57.3).toFixed(0)}/s sag ${v.flight.sag.toFixed(2)} (${v.x.toFixed(0)}, ${v.z.toFixed(0)}) ${v.grounded ? 'down' : 'air'} ${n}`);
const run = (v, plan, every = 0.5) => { let t = 0; for (const [sec, q, label] of plan) { console.log('--', label ?? JSON.stringify(q)); for (let k = 0; k < sec * 60; k++) { v.update(1 / 60, { ...q0, ...q }); t += 1 / 60; if (k % Math.round(every * 60) === 0) log(v, t, v.flight.news.splice(0).map((n) => `${n.what} ${n.n.toFixed(2)}`).join(', ')); } } return v; };
const what = process.argv[2] ?? 'basic';
if (what === 'basic') run(mk(), [[8, { fwd: 1 }, 'takeoff, W held'], [3, {}, 'hands off'], [3, { side: 1 }, 'hard left'], [3, {}, 'hands off'], [6, { up: 1 }, 'climb'], [3, {}, 'hands off'], [4, { up: -1 }, 'down'], [3, {}, 'off']]);
if (what === 'land') run(mk(2500, 1800), [[8, { fwd: 1 }], [16, { up: -1 }, 'hold C'], [8, {}, 'off']], 1);
if (what === 'tricks') run(mk(2500, 1800), [[7, { fwd: 1 }], [5, { up: 1, fwd: 1 }], [2, { fwd: 1 }], [0.1, { trick: true, fwd: 1 }, 'tap'], [2, { fwd: 1 }], [2, { trick: true, fwd: 1, side: 1 }, 'edge left held'], [2, { fwd: 1 }], [0.2, { trick: true, up: 1, fwd: 1 }, 'loop'], [6, { fwd: 1 }], [2, { trick: true, up: -1, fwd: 1 }, 'over'], [2, { fwd: 1 }]], 0.25);
if (what === 'stall') run(mk(2500, 1800), [[7, { fwd: 1 }], [5, { up: 1, fwd: 1 }], [16, { up: 1, fwd: -1 }, 'S and Space'], [5, {}]], 0.5);
if (what === 'edge') run(mk(2700, 1400, -Math.PI / 2), [[7, { fwd: 1 }], [12, {}]], 0.5);
