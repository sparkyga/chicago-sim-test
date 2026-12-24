import { boot, pause, suite } from './boot.mjs';
const t = suite('tmpanimals'), s = await boot({ radius: 420, save: { tutorial: true } }), { game, player: P, world: W, conditions: sky } = s, F = game.animals, L = F.land;
await pause(300);
const birds = (b) => (b.all ?? (b.m ? [b.m] : b.c ? [{ bird: b.c }] : [])).map((m) => ({ q: m.bird ?? m.b, m })), climbs = (b, q) => b.state !== 'ground' || q.p[4] < -0.8;
const NOON = '2026-06-21T13:00:00-05:00', DUSK = '2026-06-21T20:35:00-05:00', NIGHT = '2026-06-21T23:10:00-05:00', JAN = '2026-01-20T12:00:00-06:00';
const PL = [[-307, -2215], [-1430, 1816], [-2226, 1315], [360, -99], [1050, -900], [1420, 300], [2098, 640], [2250, 1880], [1226, -300], [-1050, -2590], [-573, -3134], [860, -3210], [1640, -720], [-1716, -2394]];
const bad = new Map(); let looked = 0; const note = (b, k, q, m) => { const key = `${b.kind} ${k}`, e = bad.get(key) ?? { n: 0, ex: [] }; e.n++; if (e.ex.length < 4) e.ex.push(`(${q.x.toFixed(2)}, ${q.z.toFixed(2)}, ${q.y.toFixed(2)}) ${b.state ?? ''} ${m.trip ? 'trip' : ''} mode ${q.mode ?? q.act ?? ''} v ${(q.v ?? q.speed ?? 0).toFixed?.(2)} dist ${Math.hypot(q.x - P.x, q.z - P.z).toFixed(0)}`); bad.set(key, e); };
const t0 = Date.now(), limit = Number(process.env.SIM_SECONDS ?? 60) * 1000; let rounds = 0;
while (Date.now() - t0 < limit) for (const [time, o] of [[NOON, {}], [DUSK, {}], [NIGHT, {}], [JAN, { snowCover: 0.6 }]]) for (const [x, z] of PL) {
  if (Date.now() - t0 > limit) break; rounds++;
  sky.time = new Date(time); Object.assign(sky, { rain: 0, snow: 0, snowCover: 0, ...o }); await s.go(x, z); for (let i = 0; i < 900 && !W.isReady(P.x, P.z, 260); i++) { s.frame(); await pause(2); }
  F.fresh = true; s.run(0.5); let f = 0;
  s.run(10, () => { if (f++ % 10) return; for (const b of F.bands) for (const { q, m } of birds(b)) {
    looked++; if (b.kind === 'monarch' || m.trip || (b.kind === 'rat' && b.shown < 0.99) || (b.kind === 'squirrel' && climbs(b, q))) continue;
    if (W.collision.blocked(q.x, q.z, q.y + 0.08, q.y + 0.12)) note(b, 'in a wall', q, m);
    if (b.kind === 'cardinal' || m.at?.yaw !== undefined) continue;
    const g = W.surface(q.x, q.z), floor = g.water ? g.y : L.ground(q.x, q.z, q.y + 0.1), y = q.y + (q.low ?? 0) - (q.hop ?? 0);
    if (g.water !== !!q.afloat) note(b, g.water ? 'walks on water' : 'swims on land', q, m); if (Math.abs(y - floor) > 0.15) note(b, `off by ${(y - floor).toFixed(1)}`, q, m);
    if ((g.cls === 1 || g.cls === 2) && b.kind !== 'coyote') note(b, 'in the road', q, m);
    for (const e of L.trees(q.x, q.z, 3)) if (Math.hypot(e.x - q.x, e.z - q.z) < e.r * 0.045) note(b, 'in a trunk', q, m);
  } });
}
console.log(`${rounds} casts, ${looked} looks`); for (const [k, e] of [...bad].sort((a, b) => b[1].n - a[1].n)) console.log(`${k}: ${e.n}x\n   ${e.ex.join('\n   ')}`);
t.ok(true, 'x'); t.done();
