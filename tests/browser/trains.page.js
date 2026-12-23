// Helpers for the train suites. They run in the page.
(() => {
  const g = sim.game, T = g.trains, P = sim.player;
  sim.world.radius = 230;
  window.go = (s) => sim.advance(s, 1 / 30);
  window.at = (id) => T.stations.find((s) => s.plan.id === id);
  /** On the platform of `id`, facing an open door of a train of route `r` that came in `after` seconds ago. */
  window.meet = async (id, r, after = 3) => {
    const st = at(id), l = T.lines[r], h = l.halts.findIndex((k) => k.id === id), q = {};
    if (Math.hypot(P.x - st.plan.x, P.z - st.plan.z) > 200) await sim.teleport(...st.world(...st.plan.door));
    for (let i = 0; i < 300 && !g.sites.live.has(`station:${id}:near`); i++) go(1 / 30); // the platform is there
    go(0.2); T.fleet.clock = l.phase + 3 * T.HEADWAY + l.halts[h].from + after;
    const [sx, sz] = st.world(0, 0); P.x = sx; P.z = sz; T.fleet.update(0);
    const tr = T.fleet.list.find((k) => k.line === l && k.halt === h);
    l.car(T.fleet.constructor.carAt(tr, 3), q);
    const c = Math.cos(q.a), s = Math.sin(q.a), x = 3.55, z = 2.35 * tr.side;
    P.x = q.x + x * c + z * s; P.z = q.z - x * s + z * c; P.y = q.y + 1.12; P.vx = P.vy = P.vz = 0; P.yaw = q.a - Math.PI / 2 + (Math.PI / 2) * tr.side; P.pitch = 0;
    go(1 / 15); said();
    return tr;
  };
  /** Ride on until `f` holds or the seconds are over. Gives everything that was said. */
  window.until = async (f, limit, step = 1 / 30) => {
    const lines = []; let last = '';
    for (let s = 0; s < limit && !f(); s += 0.5) {
      sim.advance(0.5, step); const w = said(); if (w && w !== last) lines.push(w); last = w;
      for (let i = 0; i < 2000 && !sim.world.isReady(P.x, P.z, 200); i++) { sim.world.update(P.x, P.z); await new Promise((r) => setTimeout(r, 2)); } // the city loads along the way
    }
    return lines;
  };
  window.onPlat = (id) => { const st = at(id), [x, z] = st.local(P.x, P.z), q = st.on(x, z); return !!q && Math.abs(P.y - st.height(q, x, z)) < 0.06; };
  window.settle = async () => { for (let i = 0; i < 4000 && !(g.settled && g.sites.ready(P.x, P.z)); i++) { sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 4)); } sim.advance(0.3, 1 / 30); };
  /** Walk through points like someone holding W and steering. Gives the place where it got stuck, or null. */
  window.bot = (pts, near = 0.45) => {
    sim.input.set('KeyW', true);
    let bad = null;
    for (const [x, , z] of pts) {
      let best = 1e9, still = 0;
      for (let n = 0; n < 1500; n++) {
        const d = Math.hypot(x - P.x, z - P.z);
        if (d < near) break;
        if (d < best - 0.05) { best = d; still = 0; } else if (++still > 60) { bad = [x, z, P.x, P.y, P.z]; break; }
        P.yaw = Math.atan2(P.x - x, P.z - z); sim.advance(1 / 30, 1 / 30);
      }
      if (bad) break;
    }
    sim.input.set('KeyW', false); sim.advance(0.3, 1 / 30);
    return bad;
  };
})();
