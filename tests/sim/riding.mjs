// Moments of every ride for film strips: strip.mjs out.png ride:bike:start. Also used by the suite `riding`.
// Each brings the player into the moment and says how long it lasts and which keys are down meanwhile.
const WET = new Set(['boat', 'jetski', 'swan', 'plane']), AIR = new Set(['heli', 'lcar', 'jetpack']), LAKE = [2300, 300, 0.4], ROAD = [-242, -2262, 0], LAWN = [1246, -1500, 3.2];
/** Bends need room: on the street one ends up in what stands beside it. */
const WIDE = new Set(['left', 'right', 'hard', 'swing']);
const NAMES = ['Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyC', 'KeyE', 'KeyH', 'ShiftLeft'];
const only = (s, keys) => { for (const k of NAMES) s.input.set(k, keys.includes(k)); };
/** `on2` and `off2` are the other way of getting on and off, `on` and `off` always the usual one. */
const choose = (s, n) => { const c = s.garage.current?.model.craft; if (!c) return; c.all ??= [c.plan, ...(c.also ?? [])]; c.plan = c.all[Math.min(n, c.all.length - 1)]; c.also = undefined; };
/** Third person, on foot, everything let go. */
export async function fresh(s, x, z, yaw = 0, y) {
  s.input.clear?.(); only(s, []); s.settings.life = 0; // no traffic in the way
  s.game.act?.cancel?.(); s.game.act = null; s.game.emote = null; s.garage.forget(); s.player.autoRun = false;
  s.store.data.camera.foot = s.store.data.camera.ride = 'third';
  await s.put(x, z, yaw, y);
  const W = s.world, P = s.player, g = W.surface(x, z); if (y === undefined && !g.water) { P.y = W.floor(x, z, g.y + 0.3).y; P.eyeY = P.y + 1.66; } // on the street, not on a truck
  s.run(0.4);
}
export const spot = (id) => (WET.has(id) ? LAKE : id === 'lawn' || AIR.has(id) ? LAWN : ROAD);
/** On it, and settled. */
export async function aboard(s, id, at = spot(id)) { await fresh(s, ...at); if (!s.garage.summon(id)) throw new Error(`${id}: ${s.said.at(-1)}`); s.run(1); }
const up = AIR;
/** Keys that make it go, for vehicles that fly too. */
const GO = (id) => (id === 'jetpack' ? ['KeyW'] : ['KeyW']);
/** name: [seconds before, keys before, seconds, keys by time] */
const MOMENTS = {
  idle: () => ({ pre: [], length: 3, keys: () => [] }),
  start: (id) => ({ pre: [], length: 1.8, keys: () => GO(id) }),
  ride: (id) => ({ pre: [[2, GO(id)]], length: 1.6, keys: () => GO(id) }),
  sprint: (id) => ({ pre: [[1.2, GO(id)], [1.2, [...GO(id), 'ShiftLeft']]], length: 1.4, keys: () => [...GO(id), 'ShiftLeft'] }),
  coast: (id) => ({ pre: [[2.5, GO(id)]], length: 1.6, keys: () => [] }),
  left: (id) => ({ pre: [[2.2, GO(id)]], length: 1.8, keys: (t) => (t < 0.2 ? GO(id) : [...GO(id), 'KeyA']) }),
  right: (id) => ({ pre: [[2.2, GO(id)]], length: 1.8, keys: (t) => (t < 0.2 ? GO(id) : [...GO(id), 'KeyD']) }),
  hard: (id) => ({ pre: [[2.4, [...GO(id), 'ShiftLeft']]], length: 2, keys: (t) => [...GO(id), 'ShiftLeft', t < 1 ? 'KeyA' : 'KeyD'] }),
  brake: (id) => ({ pre: [[2.6, GO(id)]], length: 1.8, keys: () => ['KeyS'].filter(() => true), until: (s) => s.garage.current.speed < 0.3 }),
  stop: (id) => ({ pre: [[1.1, GO(id)], [0.4, ['KeyS']]], length: 2.4, keys: () => [] }),
  roll: (id) => ({ pre: [[0.55, GO(id)]], length: 3.2, keys: () => [] }),
  back: () => ({ pre: [[0.4, ['KeyS']]], length: 1.8, keys: () => ['KeyS'] }),
  hop: (id) => ({ pre: [[1.8, GO(id)]], length: 1.3, keys: (t) => (t > 0.1 && t < 0.2 ? [...GO(id), 'Space'] : GO(id)) }),
  takeoff: () => ({ pre: [[0.3, []]], length: 1.4, keys: () => ['Space'], ground: true }),
  land: (id) => ({ pre: [[0.2, [...GO(id), 'KeyC']]], length: 2.2, keys: (t) => (t < 1.5 ? [...GO(id), 'KeyC'] : []) }),
  landrun: (id) => ({ pre: [[1.35, [...GO(id), 'KeyC']]], length: 1.8, keys: () => (id === 'jetpack' ? [...GO(id), 'KeyC'] : ['KeyC']) }),
  // Down from `up` metres: slowly, as fast as it goes, and out of a fast flight. And going another way all of a sudden.
  landsoft: () => ({ pre: [[0.1, []]], length: 1.8, keys: () => ['KeyC'], over: 1.5 }), landhard: () => ({ pre: [[0.1, []]], length: 2.4, keys: () => ['KeyC'], over: 13 }), landfast: (id) => ({ pre: [[0.7, [...GO(id), 'ShiftLeft']]], length: 2.4, keys: () => [...GO(id), 'KeyC'], over: 9 }),
  reverse: (id) => ({ pre: [[1.4, GO(id)]], length: 2, keys: (t) => (t < 0.2 ? GO(id) : ['KeyS']) }), aside: () => ({ pre: [[1, []]], length: 2.4, keys: (t) => (t < 1.2 ? ['KeyD'] : ['KeyA']) }),
  swing: (id) => ({ pre: [[1.2, GO(id)]], length: 2.2, keys: () => GO(id), turn: 1.3 }),
  descend: () => ({ pre: [], length: 2, keys: () => ['KeyC'] }),
  horn: (id) => ({ pre: [[1.8, GO(id)]], length: 1, keys: (t) => (t > 0.2 && t < 0.3 ? [...GO(id), 'KeyH'] : GO(id)) }),
  off: () => ({ pre: [[0.5, []]], length: 1.4, keys: (t) => (t < 0.05 ? ['KeyE'] : []), foot: true }),
  offgo: (id) => ({ pre: [[1, GO(id)]], length: 1.4, keys: (t) => (t < 0.05 ? ['KeyE', 'KeyW'] : ['KeyW']), foot: true }),
};
export const WHATS = Object.keys(MOMENTS).concat('on', 'ongo', 'onfar', 'on2', 'off2', 'offgo2', 'call', ...['around', 'behind', 'back', 'thigh', 'shake', 'tap'].flatMap((w) => [`at${w}`, `onway${w}`]));
/** The moment `what` of the ride `id`. */
export async function moment(s, id, what, at) {
  const other = /^(on|off|ongo|offgo)2$/.test(what) ? 1 : 0; if (other) what = what.slice(0, -1);
  const model = () => { const v = s.garage.current; return v ? [v.model.root] : []; };
  if (what === 'call') { await fresh(s, ...(at ?? spot(id))); s.garage.summon(id); return { length: 1.2, with: model }; }
  await aboard(s, id, at ?? (WIDE.has(what) && !WET.has(id) ? LAWN : undefined)); if (/^o(n|ff)/.test(what)) choose(s, other);
  if (up.has(id) && !/^(on|off|idle|takeoff)/.test(what)) { only(s, ['Space']); s.run(1.6); only(s, []); s.run(0.4); }
  if (what === 'on' || what === 'ongo' || what === 'onfar') {
    s.run(0.4); s.tap('KeyE'); s.run(1.2); const v = s.garage.current, P = s.player, q = what === 'onfar' ? v.forward(Math.min(...v.def.off) - v.def.r - 1.1, 0.5) : v.forward(v.def.door?.[0] ?? v.def.seat?.hip[0] ?? 0, (v.def.door?.[1] ?? -1) * (v.def.r + 0.62));
    P.x = q[0]; P.z = q[1]; P.yaw = v.yaw + 1.3 * (v.def.door?.[1] ?? -1); s.run(0.6);
    return { length: 1.4, with: model, at: () => ({ x: v.x, y: v.y, z: v.z, yaw: v.yaw }), self: true, each: (t) => only(s, t < 0.05 ? ['KeyE'] : what === 'ongo' ? ['KeyW'] : []) };
  }
  const own = /^(at|on)(?:way)?(around|behind|back|thigh|shake|tap)$/.exec(what); // what they do by themselves, at a light (atshake) or on the way (onwayshake)
  if (own) { if (own[1] === 'on') { only(s, GO(id)); s.run(2.2); } else s.run(1); const H = s.game.aboard.habit; H.wait = 1e9; let t0 = 0; return { length: 3.4, with: model, each: (t) => { only(s, own[1] === 'on' ? GO(id) : []); if (!t0 && t > 0.15) { t0 = 1; H.begin(own[2], 1); } } }; }
  const m = MOMENTS[what]?.(id); if (!m) throw new Error(`No moment called ${what}. There are: ${WHATS.join(', ')}`);
  if (m.over) { const V = s.garage.current; V.y = s.world.floor(V.x, V.z, V.y + 0.3).y + m.over; V.vy = 0; s.player.y = V.y; V.grounded = false; }
  for (const [secs, keys] of m.pre) { only(s, keys); s.run(secs); }
  let over = false;
  const v = s.garage.current, flat = !up.has(id) && !WET.has(id);
  // Seen from a level place under the vehicle, so that one sees it lean and jump.
  return { length: m.length, with: () => (v.model.root.parent ? [v.model.root] : []), at: () => ({ x: v.x, y: flat ? s.world.floor(v.x, v.z, v.y + 0.3).y : v.y, z: v.z, yaw: v.yaw }), self: true, each: (t, dt = 1 / 60) => { over ||= !!m.until?.(s); if (m.turn) s.player.yaw += m.turn * dt; only(s, over ? [] : m.keys(t)); } };
}

/** How near the camera comes to what is drawn of the player's own body, and to the vehicle, within the picture: metres ahead of the lens. `three` is the module. */
export function near(s, THREE, triangles) {
  const cam = s.stage.camera, up = Math.tan((cam.fov / 2) * Math.PI / 180), wide = up * 1.78, S = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.33, 0.33, 0.34]], q = new THREE.Vector3(), I = new THREE.Matrix4(), c = cam.position, out = [];
  cam.updateMatrixWorld(true);
  for (const o of [s.game.avatar.root, s.garage.current?.model.root]) {
    let d = 9, at = null;
    if (o) { o.updateMatrixWorld(true); const V = triangles(o, I).V; for (let k = 0; k < V.length; k += 9) { if (Math.abs(V[k] - c.x) + Math.abs(V[k + 1] - c.y) + Math.abs(V[k + 2] - c.z) > 1.4) continue; for (const [a, b, e] of S) { q.set(V[k] * a + V[k + 3] * b + V[k + 6] * e, V[k + 1] * a + V[k + 4] * b + V[k + 7] * e, V[k + 2] * a + V[k + 5] * b + V[k + 8] * e).applyMatrix4(cam.matrixWorldInverse); const z = -q.z; if (z > 0.005 && z < d && Math.abs(q.y) < up * z && Math.abs(q.x) < wide * z) { d = z; at = q.toArray().map((n) => +n.toFixed(2)); } } } }
    out.push([d, at]);
  }
  return out;
}
