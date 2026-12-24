// Pictures of "Thirteen" on one sheet: node .v2/tools/thirteen.cjs out.png [--weather snow] [--season winter] [--time night] [--size 960x540] [--cols 3] [--phone] moment ...
// Moments in the order of the show; a view behind @: eye (the player's), third, or x,y,z,tx,ty,tz with heights above the lawn.
const { writeFileSync } = require('fs');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require('../../tests/browser/lib.cjs');
(async () => {
  const a = process.argv.slice(2), out = a.shift(), o = { weather: 'snow', season: 'winter', time: 'night', size: '960x540', cols: 3 }, list = [];
  for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2); if (k === 'phone') o.phone = true; else o[k] = a[++i]; } else list.push(a[i]);
  const [w, h] = o.size.split('x').map(Number), dev = o.phone ? { viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : undefined;
  const { b, p, errs } = await open({ w, h, device: dev, settings: { weather: o.weather, season: o.season, time: o.time, life: o.life ? 1 : 0, ...(o.phone ? { viewRadius: 320 } : {}) }, save: { tutorial: true, xp: 900, quests: o.done ? { thirteen: 1 } : {} } });
  await p.evaluate(async () => {
    const { peek } = await import('/src/landmarks/thirteen.ts'), plan = await import('/src/landmarks/thirteen/plan.ts'), G = sim.game, P = G.player, foot = sim.store.data.camera, wait = (ms) => new Promise((r) => setTimeout(r, ms)); let at = 0;
    const run = (s, until) => { for (let t = 0; t < s; t += 1 / 30) { sim.advance(1 / 30, 1 / 30); if (until?.()) return; } }, walk = (x, z, r = 0.3, most = 16) => { sim.input.set('KeyW', true); run(most, () => { P.yaw = Math.atan2(P.x - x, P.z - z); return Math.hypot(P.x - x, P.z - z) < r; }); sim.input.set('KeyW', false); run(0.2); }, put = (s, up = 0.02) => { const [x, z] = plan.spot(s); P.place(x, z, plan.HEADING - Math.PI / 2); P.y = peek.flock.base + plan.back(Math.max(0, Math.min(17, Math.round((s - (s > 12 ? plan.GAP : 0)) / 1.25)))) + up; P.vy = 0; run(0.5); };
    const steps = [
      ['place', async () => { foot.foot = 'third'; await sim.teleport(710.3, -3533.1, 1.2, 0); P.place(710.3, -3533.1, 1.2); run(1.2); document.querySelector('.notes')?.replaceChildren(); }],
      ['sit', async () => { tap('KeyE'); run(4); }], ['count', async () => run(24, () => peek.clock > 19)], ['up', async () => run(30, () => peek.clock > 26.6)], ['still', async () => { run(6, () => peek.stage === 'out'); run(0.8); }], ['bits', async () => run(0.6)],
      ['door', async () => run(8, () => !peek.ansel.he.hidden)], ['out', async () => run(1.2)], ['oh', async () => { run(14, () => peek.stage === 'met'); run(1.05); }], ['points', async () => { run(14, () => peek.ansel.he.over === null ? false : peek.stage === 'met' && P.said); run(11.5); }], ['seek', async () => { run(2.6); }], ['stand', async () => { tap('KeyE'); run(2); }],
      ['foot', async () => { walk(...plan.spot(-1.6)); P.yaw = plan.HEADING - Math.PI / 2; run(0.4); }], ['third1', async () => { walk(...plan.spot(3.4), 0.3, 4); }], ['mid', async () => walk(...plan.spot(7), 0.3, 4)], ['gap', async () => walk(...plan.spot(11.4), 0.3, 6)], ['ten', async () => put(16.2)], ['top', async () => { put(21.8); walk(...plan.spot(plan.END + 0.4), 0.2, 4); P.yaw = plan.HEADING - Math.PI / 2; P.pitch = 0; run(0.4); }],
      ['take', async () => { tap('KeyE'); run(0.6); }], ['give', async () => { P.place(peek.ansel.x - 1.2, peek.ansel.z + 0.9, 0); P.yaw = Math.atan2(P.x - peek.ansel.x, P.z - peek.ansel.z); run(0.5); tap('KeyE'); run(0.85); }],
      ['wind', async () => { run(20, () => peek.ansel.he.over?.loop); run(1.0); }], ['wind2', async () => run(0.25)], ['bench', async () => { run(12, () => peek.stage === 'sit'); run(5); P.place(710.3, -3533.1, 1.2); run(1); tap('KeyE'); run(8, () => peek.stage === 'after'); }],
      ['look', async () => run(1.3)], ['look2', async () => run(0.9)], ['off', async () => run(2.2)], ['tip', async () => run(0.9)], ['shut', async () => run(4)],
      ['own1', async () => { const { EMOTES } = await import('/src/game/emotes.ts'); sim.store.data.quests.thirteen = 1; foot.foot = 'third'; const [x, z, yaw] = (window.where || '1246,-1500,0.4').split(',').map(Number); await sim.teleport(x, z, yaw, 0); run(5); G.gesture(EMOTES.findIndex((e) => e.id === 'hold')); run(0.64); }], ['own2', async () => { run(0.7); }], ['own3', async () => { walk(P.x - Math.sin(P.yaw) * 5, P.z - Math.cos(P.yaw) * 5, 0.4, 3); }],
      ['snap', async () => { const { EMOTES } = await import('/src/game/emotes.ts'); tap('KeyE'); run(3); G.gesture(EMOTES.findIndex((e) => e.id === 'hold')); run(0.62); }], ['own', async () => run(3)],
    ];
    window.go = async (name) => { if (name === 'own1') at = steps.findIndex((q) => q[0] === name); for (;;) { if (at >= steps.length) throw new Error(`no moment ${name}`); const [n, f] = steps[at++]; await f(); if (n === name) return; } };
    window.look = async (v) => {
      const c = sim.stage.camera, base = sim.world.surface(700, -3520).y, bare = (on) => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = on ? 'hidden' : ''; };
      if (v === 'eye' || v === 'third') { foot.foot = v === 'eye' ? 'first' : 'third'; bare(false); sim.advance(1 / 30, 1 / 30); sim.hud.tick(0.5); sim.draw(); return; }
      bare(true); const n = v.split(',').map(Number), y = base; const T = [n[3], y + n[4], n[5]], E = [n[0], y + n[1], n[2]], d = [T[0] - E[0], T[1] - E[1], T[2] - E[2]];
      const set = () => { c.position.set(...E); c.rotation.set(Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), 0); if (n[6]) { c.fov = n[6]; c.updateProjectionMatrix(); } G.rooms.update(c.position); peek.ansel?.people.update(c.position); peek.flock?.draw(c.position); if (peek.hang?.mesh) peek.hang.u.uCam.value.copy(c.position); };
      set(); for (let i = 0; i < 100; i++) { sim.world.see(c.position); if (sim.world.beyond.settled()) break; await wait(20); } set(); sim.stage.render(0, E[1] - base); if (n[6]) { c.fov = 72; c.updateProjectionMatrix(); }
    };
  });
  if (o.where) await p.evaluate((w) => { window.where = w; }, o.where); if (o.day) await p.evaluate((d) => { Object.defineProperty(sim.stage.air, "day", { get: () => d, set() {} }); sim.advance(1); }, Number(o.day));
  const shots = []; process.on('exit', () => {}); const kind = () => p.evaluate(async () => { const { peek } = await import('/src/landmarks/thirteen.ts'); return [peek.hang?.kind, sim.stage.air.yearday, sim.stage.air.day].join(' '); });
  for (const v of list) { const [m, view] = v.split('@'); if (m) await p.evaluate((n) => go(n), m); await p.evaluate((v) => look(v), view || 'third'); shots.push((await p.screenshot()).toString('base64')); }
  const cols = Math.min(Number(o.cols), shots.length), rows = Math.ceil(shots.length / cols), q = await (await b.newContext({ viewport: { width: cols * w, height: rows * h } })).newPage();
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px)}img{display:block;width:${w}px;height:${h}px}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot(out.endsWith('.jpg') ? { type: 'jpeg', quality: 88 } : {}));
  console.log(await kind()); console.log(`${out}: ${shots.length}${errs.length ? `\n${errs.join('\n').slice(0, 2500)}` : ', no console errors'}`); await b.close();
})().catch((e) => { console.log(e.message.slice(0, 1500)); process.exit(1); });
