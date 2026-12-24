// The seaplane over an endless lake, without the game: for tuning how it flies in a second or two.
import '@/tests/sim/env.mjs';
import { Vehicle, byId } from '@/src/game/vehicles';
export { Vehicle, byId };
const PLAY = new Float32Array([[-3207.0, -3795.0], [500.0, -3861.0], [1750.0, -3885.0], [2300.0, -2272.0], [3050.0, 2142.0], [2200.0, 2150.0], [1546.0, 2174.0], [430.0, 2226.0], [-250.0, 2242.0], [-3076.0, 2304.0]].flat());
const inRing = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const zi = r[i + 1], zj = r[j + 1]; if (zi > z !== zj > z && x < ((r[j] - r[i]) * (z - zi)) / (zj - zi) + r[i]) c = !c; } return c; };
/** Open lake without a shore. */
export const lake = { play: PLAY, surface: () => ({ y: 0, cls: 27, water: true, loaded: true }), depth: () => 3, floor: () => ({ y: -3, cls: 27, kind: 'water', prism: null }), ceiling: () => Infinity, slab: () => false, open: () => 1, classAt: () => 27, inPlay: (x, z) => inRing(PLAY, x, z), clampToPlay: (x, z) => [x, z], collision: { resolve: (x, z) => ({ x, z, hx: 0, hz: 0 }), blocked: () => false } };
export const q0 = { fwd: 0, side: 0, up: 0, boost: false, jump: false, brake: false, yaw: 0, look: null, trick: false };
export const mk = (x = 2400, z = 1400, yaw = 0, W = lake) => { const v = new Vehicle(byId('plane'), W); v.place(x, 0, z, yaw); v.live = true; return v; };
