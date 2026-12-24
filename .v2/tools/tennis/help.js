// Helpers for pic.cjs and for the console of the browser.
Object.assign(window, {
  AT: { irene: ['courts:29', 595.42, -3379.68], dana: ['courts:5', -2506.76, -1807.91], oskar: ['courts:36', 1403.37, -1570.66], etta: ['courts:34', 1558.64, 1113.97], dev: ['courts:hall', -2351.23, -694.4], roof: ['courts:19', -695.46, -3136.68], throop: ['courts:12', -802.61, 1287.59], throop2: ['courts:13', -945.45, 764.46], oz: ['courts:27', 466, -28] },
  P: sim.player,
  part(id, k, kind) { for (const [n, s] of sim.game.sites.live) if (n === id) { const all = []; s.root.traverse((m) => { if (m.userData[k]) all.push(m.userData); }); const o = kind ? all.find((u) => u.court?.kind === kind) ?? all[0] : all[0]; return o?.[k] ?? null; } return null; },
  run(s) { sim.advance(s, 1 / 60); },
  key(k, s = 1 / 60) { sim.input.set(k, true); sim.advance(s, 1 / 60); sim.input.set(k, false); sim.advance(1 / 60, 1 / 60); },
  clean() { sim.hud.tick(20); sim.hud.tick(20); sim.hud.waiting.length = 0; document.querySelector('.notes').replaceChildren(); document.querySelector('.gains').replaceChildren(); },
  /** To a place by its regular, beside the net of the court where they wait. `side` 1 or -1 is the side of the net. */
  async go(who, side = 1, kind) { const [id, x, z] = AT[who]; await sim.teleport(x, z, 0); run(0.5); window.ID = id; window.T = part(id, 'tennis', kind); window.Y = part(id, 'court', kind); if (!Y) return 'no court'; window.C = Y.courts.reduce((p, q) => (Math.hypot(p.x - x, p.z - z) < Math.hypot(q.x - x, q.z - z) ? p : q)); beside(side); run(0.5); return sim.game.prompts.current?.label ?? 'no prompt'; },
  beside(side = 1, u = 1.0, out = 0.3) { const [x, z] = C.world(u * side, C.side * (C.w + out)); Object.assign(P, { x, z, vx: 0, vy: 0, vz: 0 }); P.y = sim.world.floor(x, z, C.at(x, z) + 1).y; P.eyeY = P.y + 1.66; P.yaw = Math.atan2(x - C.x, z - C.z); P.pitch = -0.1; sim.game.rig.cut(); },
  /** Begin: 'points' or 'hit'. */
  async play(mode = 'points', seconds = 3) { key('KeyE'); await new Promise((r) => setTimeout(r, 30)); if (sim.game.asking) { const l = [...document.querySelectorAll('.ask .answers button')].map((b) => b.textContent); const i = l.findIndex((t) => (mode === 'points' ? /Points/ : /hitting/).test(t)); key(`Digit${i + 1}`); await new Promise((r) => setTimeout(r, 30)); } run(seconds); window.R = T.rally; return sim.game.act?.title ?? 'nothing began'; },
  hand: null,
  /** Somebody plays through the keys for so many seconds, or until `stop(R)` is true. */
  async bot(seconds, stop, who = 'ordinary') {
    if (!window.HM) window.HM = await import('/tests/sim/rackets.mjs');
    window.hand ??= new HM.Hand(HM.PEOPLE[who], Math.random);
    const down = (window.DOWN ??= {}), set = (k, on) => { if (!!down[k] !== on) { down[k] = on; sim.input.set(k, on); } }, press = (soft) => set(soft ? 'KeyC' : 'Space', true), release = () => { set('Space', false); set('KeyC', false); };
    for (let t = 0; t < seconds; t += 1 / 60) { const r = T.rally; window.R = r; const q = Object.create(r, { step: { value: () => {} } }), [x, z] = hand.act(q, press, release, 1 / 60); set('KeyW', x > 0.3); set('KeyS', x < -0.3); set('KeyD', z > 0.3); set('KeyA', z < -0.3); sim.advance(1 / 60, 1 / 60); if (stop?.(r)) break; }
    for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) set(k, false);
  },
  /** Stop at a moment of the near player's next stroke, seconds from the ball. */
  async stroke(dt = 0, kind, who) { let s = null; await bot(40, (r) => { const q = r.near.stroke; if (q?.hit && (!kind || q.kind === kind)) s = q; return s && r.t >= s.at + dt - 1 / 120; }, who); return s ? `${s.kind} q ${s.q.toFixed(2)} load ${s.load.toFixed(2)} y ${s.y.toFixed(2)}` : 'no stroke'; },
});
/** Stop when the rings have so many seconds to go, with the button down if the player holds it. */
window.rings = async (left, who) => { await bot(40, (r) => r.phase === 'live' && r.cue && r.cue.left <= left && r.cue.left > left - 0.05 && r.near.meet && !r.near.meet.volley, who); return `left ${R.cue?.left.toFixed(2)} load ${R.near.load ? (R.t - R.near.load.from).toFixed(2) : '-'} aim ${R.aim()?.map((v) => v.toFixed(1))}`; };
window.serveAt = async (dt, who) => { await bot(60, (r) => r.phase === 'toss' && r.server === 1 && r.t - r.since >= dt, who); return `${R.phase} ${(R.t - R.since).toFixed(2)}`; };
