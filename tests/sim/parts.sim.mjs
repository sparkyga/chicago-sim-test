// The ready-made pieces for the neighborhoods (landmarks/hoods/parts.ts): each with its defaults and with odd values, how much it draws, gates in fences, steps and decks one can walk.
import { boot, suite } from './boot.mjs';
import { clear, group } from '../../src/landmarks/exteriors/kit';
import * as P from '../../src/landmarks/hoods/parts';

const t = suite('parts'), s = await boot({ radius: 200, settings: { life: 0 } }), { game: g, player: me, world: W } = s, X = 1350, Z = 1500, SOUTH = -Math.PI / 2;
clear(g, X, Z, 70, { trees: true, furniture: true, buildings: true });
/** Builds something in a group of its own, never put up by the game itself, and says how many triangles it has and whether every number is one. */
let n = 0;
const make = (f, x = 0, z = 0, a = SOUTH) => {
  let tri = 0, solid = 0, out; const id = `part${n++}`, site = group(g, id, X, Z, -1, (k) => { out = f(k.at(X + x, Z + z, a), k); tri = k.S.idx.n / 3 + (k.T.idx.n / 3) * 2; solid = k.solids.prisms.length + k.solids.segs.length + k.solids.posts.length; }), b = site.build(); let bad = 0;
  b.root.traverse((o) => { const q = o.geometry?.attributes.position?.array; if (q) for (const v of q) if (!Number.isFinite(v)) bad++; }); b.update?.(0.016, 10); b.dispose?.(); return { tri, solid, out, bad };
};
// ---------------------------------------------------------------- every piece --
const MOST = { portal: 500, nameStone: 40, pavilion: 560, parapet: 180, schoolSign: 80, flagpole: 80, annex: 400, mural: 4, steeple: 900, gableFront: 900, buttresses: 200, copperCross: 90, parishSign: 80, parkSign: 80,
  fieldhouse: 2000, backstop: 200, bleachers: 250, sprayPool: 900, drinkingFountain: 200, bikeRack: 500, bench: 220, cornerTurret: 700, canopy: 60, theatreMarquee: 250, waterTank: 450, paintedWall: 4 }, FREE = new Set(['nameStone', 'mural', 'copperCross', 'paintedWall']);
const ODD = {
  portal: [{ doors: 3, columns: true, name: 'A VERY LONG NAME OF A SCHOOL WITH A HYPHEN-IN IT', steps: 1.6 }, { arch: 'pointed', w: 0.9, h: 1.2, steps: 0 }, { arch: 'tudor', doors: 2, gable: 3, lamps: false, x: 0.9, z: -4 }, { arch: 'flat', columns: true, w: 6, h: 7, d: 0.1 }],
  nameStone: [{ y: 0, h: 0.05, w: 40 }, { plate: 0xffffff }], pavilion: [{ floors: 1, bays: 1, w: 2 }, { great: true, door: true, corners: true, w: 14, h: 22, floors: 6 }, { top: false }],
  parapet: ['stepped', 'curved', 'gable', 'flat'].map((shape) => ({ shape, w: 30, h: 0.3, name: 'X' })), schoolSign: [{ name: '', lines: [] }, { lines: ['A', 'B', 'C', 'D', 'E'], w: 6 }], flagpole: [{ flag: 'both', h: 30 }, { flag: 'none', h: 1, y: 12 }, { flag: 'city' }], annex: [{ kind: 'gym' }, { w: 1.2, d: 0.6, h: 1 }, { w: 40, h: 9, door: false }], mural: Array.from({ length: 18 }, (_, i) => ({ seed: i - 2, w: 3 + i * 2, h: 3 })),
  steeple: [...['spire', 'pyramid', 'dome', 'onion', 'battlements', 'gables', 'flat'].map((top, i) => ({ top, clock: true, bells: (i % 3) + 1, arch: ['flat', 'round', 'pointed', 'tudor'][i % 4], slits: 2, copper: i % 2 > 0 })), { w: 1.2, h: 3, bells: 0 }, { foot: 18, h: 26, w: 2.4, x: 0 }], gableFront: [{ window: 'three', arch: 'pointed', door: { doors: 3, columns: true } }, { w: 4, eaves: 4, peak: 6, window: 'arch', door: false }, { window: 'none', piers: false, finial: 'none' }],
  buttresses: [{ n: 1 }, { at: [], h: 3 }, { at: [1, 4], h: 14 }], copperCross: ['latin', 'celtic', 'orthodox', 'ball', 'vane', 'star', 'crescent', 'none'].map((kind) => ({ kind, turn: 1, h: 4 })), parishSign: [{ lines: [], w: 4 }], parkSign: [{ name: 'A', lines: [] }, { name: 'A VERY LONG NAME FOR SUCH A SMALL PLAYLOT PARK', lines: ['ONE', 'TWO', 'THREE'] }],
  fieldhouse: [{ w: 9, d: 20, front: 'portal', name: 'FIELD HOUSE' }, { w: 60, d: 30, h: 8, arch: false, name: 'A LONG NAME FIELD HOUSE' }, { w: 3, d: 3, front: 'none', chimney: false }], backstop: [{ w: 12, h: 8 }, { w: 1, wing: 0.5 }], bleachers: [{ rows: 1 }, { rows: 9, w: 14 }, { w: 0.8 }], sprayPool: [{ r: 2, seed: -1 }, { r: 9, seed: 2 }], bikeRack: [{ n: 1 }, { n: 9 }], bench: [{ w: 0.8 }, { w: 5 }],
  cornerTurret: ['cone', 'dome', 'flat'].map((top, i) => ({ top, y0: i * 3, copper: i > 0, r: 1 + i })), canopy: [{ kind: 'cloth', name: 'HOTEL' }, { name: 'LIBRARY', w: 12, d: 4 }], theatreMarquee: [{ up: 'PALACE', lines: [] }], waterTank: [{ y: 20, r: 3, h: 5 }, { legs: 0.5 }], paintedWall: Array.from({ length: 9 }, (_, i) => ({ seed: i - 1, w: 3 + i })).concat({ text: ['ONE'] }),
};
const call = (name, o) => (p) => P[name](...(name === 'nameStone' ? [p, 'BURLEY SCHOOL', o] : [p, o]));
for (const [name, most] of Object.entries(MOST)) {
  const plain = make(call(name, undefined)), odd = (ODD[name] ?? []).map((o) => make(call(name, o))), all = [plain, ...odd];
  t.ok(plain.tri <= most && all.every((r) => !r.bad) && Math.max(...all.map((r) => r.tri)) <= Math.max(1000, most * 1.8) && (FREE.has(name) || plain.solid > 0), `${name}: ${plain.tri} triangles of ${most}, ${odd.length} odd ones up to ${Math.max(0, ...odd.map((r) => r.tri))}${all.some((r) => r.bad) ? ', NOT A NUMBER' : ''}`);
}
for (const size of [1, 2, 3]) { const r = [0, 1, 2, 3, 4, -7].map((seed) => make((p) => P.playground(p, { size, seed }), 0, 0, seed)); t.ok(r.every((q) => q.tri <= 1500 && !q.bad && q.solid > 8), `playground ${size}: ${r[0].tri} triangles`); }

// -------------------------------------------------------------------- fences --
{
  const box = [[X - 20, Z - 15], [X + 20, Z - 15], [X + 20, Z + 15], [X - 20, Z + 15]], cases = [['in the middle by itself', box, { closed: true }], ['two given as places', box, { closed: true, gates: [[X, Z + 16], [X + 21, Z - 14.9]] }], ['metres along an open line', box.slice(0, 3), { gates: [0, 30, 500], gap: 3 }], ['one short piece', [[X, Z], [X + 2, Z]], {}], ['the same corner twice', [box[0], box[0], box[1], box[2]], {}]];
  for (const kind of ['ironFence', 'chainFence']) for (const [what, line, o] of cases) {
    let segs = [], gates = []; const r = make((_, k) => { gates = P[kind](k, line, o); segs = k.solids.segs; }), gap = o.gap ?? 2.4, long = P.stretches(line, o).length;
    const near = gates.map(([x, z]) => Math.min(99, ...segs.map((q) => { const dx = q.bx - q.ax, dz = q.bz - q.az, f = Math.max(0, Math.min(1, ((x - q.ax) * dx + (z - q.az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(q.ax + dx * f - x, q.az + dz * f - z); }))), free = long < gap ? 0.9 : gap / 2 - 0.08;
    t.ok(gates.length >= 1 && near.every((d) => d > free) && !r.bad && r.tri <= long * 7.5 + 170, `${kind}, ${what}: ${gates.length} gate(s), ${near.map((d) => (d * 2).toFixed(1)).join(' and ')} m clear, ${(r.tri / long).toFixed(1)} triangles a metre`);
  }
}

// ----------------------------------------------------------------- on foot --
{
  const walk = (x, z, secs) => { me.yaw = Math.atan2(-(x - me.x), -(z - me.z)); return s.hold('KeyW', secs, () => { me.yaw = Math.atan2(-(x - me.x), -(z - me.z)); return Math.hypot(x - me.x, z - me.z) < 0.3; }); }, over = () => me.y - W.surface(me.x, me.z).y;
  let gates = [];
  group(g, 'partswalk', X, Z, 300, (k) => {
    P.portal(k.at(X - 20, Z - 20, SOUTH), { steps: 1.2, doors: 3 }); P.playground(k.at(X + 15, Z - 15, 0), { size: 2, seed: 2 }); gates = P.ironFence(k, [[X - 30, Z + 4], [X + 30, Z + 4]]);
  });
  await s.go(X - 20, Z - 8); s.run(0.5);
  const y0 = W.surface(X - 20, Z - 14).y; walk(X - 20, Z - 19.1, 8); const up = me.y - W.surface(X - 20, Z - 13).y; t.ok(up > 1 && up < 1.4, `up the steps to the doors of a portal: ${up.toFixed(2)} m (${y0.toFixed(1)})`);
  await s.put(gates[0][0], Z + 8, 0); const a = walk(gates[0][0], Z, 6); await s.put(gates[0][0] + 9, Z + 8, 0); walk(gates[0][0] + 9, Z, 3); t.ok(a && me.z > Z + 4, `through the gate, and not through the fence beside it`);
  // Up the steps of the first tower, over the bridge, down the slide of the second.
  const px = X + 15 - 18 * 0.22, pz = Z - 15 - 13 * 0.18; await s.put(px - 4.2, pz, -Math.PI / 2); walk(px, pz, 5); const on = over(); walk(px + 5, pz, 5); const far = [me.x - px, over()]; walk(px + 9.6, pz, 6); s.run(0.6);
  t.ok(on > 1.3 && far[0] > 4.5 && far[1] > 1.2 && over() < 0.4 && me.x > px + 8, `playground: deck ${on.toFixed(2)} m up, over the bridge at ${far[1].toFixed(2)} m, down the slide to ${over().toFixed(2)} m`);
}
t.done();
