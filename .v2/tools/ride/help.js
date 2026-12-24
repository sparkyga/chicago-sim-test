// Runs in the page. Places to ride, keys, and cameras that hang on the vehicle.
window.G = sim.game; window.P = sim.game.player;
const cam0 = sim.stage.camera, WET = ['boat', 'jetski', 'swan', 'plane'];
/** Lake Shore Drive's trail, the lake, a street. x, z, yaw. */
window.SPOTS = { lawn: [1246, -1500, 3.2], lake: [2300, 300, 0.4], street: [-242, -2262, 0], trail: [-242, -2262, 0] };
window.view = null;
/** Go somewhere and get on. */
window.on = async (id, where, first = false) => {
  const s = Array.isArray(where) ? where : SPOTS[where ?? (WET.includes(id) ? 'lake' : 'lawn')];
  for (const k of [...sim.input.down ?? []]) sim.input.set(k, false);
  view = null;
  if (G.garage.riding) G.garage.retire(true); else G.garage.forget?.();
  sim.store.data.camera.foot = sim.store.data.camera.ride = first ? 'first' : 'third';
  await sim.teleport(s[0], s[1], s[2] ?? 0, -0.12);
  { const g = sim.world.surface(s[0], s[1]); if (!g.water) { P.y = sim.world.floor(s[0], s[1], g.y + 0.3).y; P.eyeY = P.y + 1.66; } }
  if (id) { G.garage.summon(id); sim.advance(0.6); }
  return G.garage.current;
};
window.keys = (list, on = true) => { for (const k of [list].flat()) sim.input.set(k, on); };
window.drive = (list, seconds, each) => { keys(list); for (let t = 0; t < seconds - 1e-6; t += 1 / 60) { each?.(t); sim.advance(1 / 60); } keys(list, false); };
window.run = (seconds) => sim.advance(seconds);
/** Camera that hangs on the vehicle: ahead, up, to its right, where it looks (same), angle of view. */
window.hang = (x, y, z, tx = 0, ty = 1, tz = 0, fov = 38) => { view = [x, y, z, tx, ty, tz, fov]; };
const VIEWS = { side: [0.1, 1.15, 5, 0.1, 0.95, 0], left: [0.1, 1.15, -5, 0.1, 0.95, 0], quarter: [3.4, 1.7, 3.6, 0, 0.95, 0], front: [5, 1.3, 0.01, 0, 0.95, 0], back: [-5, 1.7, 0.01, 0, 0.95, 0], rear: [-3.6, 1.9, 3.4, 0, 0.95, 0], top: [0.01, 6, 0, 0, 0.8, 0] };
window.look = (name, k = 1, up = 0) => { const v = VIEWS[name], m = [v[3], v[4] + up, v[5]]; hang(m[0] + (v[0] - v[3]) * k, m[1] + (v[1] - v[4]) * k, m[2] + (v[2] - v[5]) * k, ...m); };
/** The game's own camera again. */
window.own = () => { view = null; };
const draw = sim.draw.bind(sim);
sim.draw = () => {
  const v = G.garage.current;
  if (view && (v || window.pivot)) {
    const [x, z, y, yaw] = window.pivot ?? [v.x, v.z, v.y, v.yaw], s = Math.sin(yaw), c = Math.cos(yaw), at = (a, b, d) => [x - s * a + c * d, y + b, z - c * a - s * d], e = at(view[0], view[1], view[2]), t = at(view[3], view[4], view[5]), d = [t[0] - e[0], t[1] - e[1], t[2] - e[2]];
    const pos = cam0.position.clone(), rot = cam0.rotation.clone(), fov = cam0.fov, ghost = G.avatar.hidden;
    G.avatar.ghost('none'); cam0.position.set(...e); cam0.rotation.set(Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), 0); cam0.fov = view[6]; cam0.updateProjectionMatrix();
    sim.stage.render(0, view[1]);
    cam0.position.copy(pos); cam0.rotation.copy(rot); cam0.fov = fov; cam0.updateProjectionMatrix(); G.avatar.ghost(ghost);
  } else draw();
};
/** Traffic: come to a street, let it run, and hang the camera on a car of that kind (0 sedan, 1 SUV, 2 van, 3 taxi, 4 bus) that is near. `moving`: 1 only one that drives, -1 only one that stands. */
window.traffic = async (at = [560, -1735, 0], secs = 8) => { await sim.teleport(...at, -0.12); P.y = sim.world.floor(at[0], at[1], sim.world.surface(at[0], at[1]).y + 0.3).y; view = null; sim.advance(secs); return sim.game.street.traffic.cars.length; };
window.car = (kind, moving = 0) => {
  const T = sim.game.street.traffic;
  for (let tries = 0; tries < 40; tries++) {
    const c = T.cars.filter((c) => c.live !== false && c.age > 1 && (tries % 8 === 0 || Math.hypot(c.x - P.x, c.z - P.z) < 70) && (kind === undefined || c.kind === kind) && (!moving || (moving > 0 ? c.v > 2 : c.v < 0.5))).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    if (!c) { sim.advance(1); continue; }
    const id = c.id; P.x = c.x + 5 * Math.cos(c.yaw); P.z = c.z - 5 * Math.sin(c.yaw); P.y = c.y; P.eyeY = c.y + 1.66; P.yaw = c.yaw + 1.5; sim.advance(1 / 30); // the player stands beside it: then it is drawn in full
    if (c.live === false || c.id !== id || Math.hypot(c.x - P.x, c.z - P.z) > 9) continue;
    window.CAR = c; window.pivot = [c.x, c.z, c.y, c.yaw]; return `${c.kind} ${c.v.toFixed(1)} m/s after ${tries}`;
  }
  window.pivot = null; return 'none';
};
