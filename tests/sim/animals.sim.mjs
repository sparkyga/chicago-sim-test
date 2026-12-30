// The animals of the city: in the right place at the right hour, out of walls and roads, shy or not as they should be.
import { boot, pause, suite, THREE } from './boot.mjs';

const t = suite('animals'), s = await boot({ radius: 420, save: { tutorial: true } }), { game, player: P, world: W, conditions: sky } = s, F = game.animals, L = F.land;
await pause(300); // the net of streets and sidewalks

/** Stand somewhere at some time, with everything loaded and everybody there. */
const go = async (x, z, time, o = {}) => {
  if (time) sky.time = new Date(time);
  Object.assign(sky, { rain: 0, snow: 0, snowCover: 0, ...o });
  await s.go(x, z);
  for (let i = 0; i < 900 && !(W.isReady(P.x, P.z, 260) && game.sites.ready(P.x, P.z, 200)); i++) { s.frame(); await pause(2); } // nobody comes before the places made by hand stand
  fresh();
};
const fresh = () => { F.fresh = true; s.run(0.5); };
/** Move without a new cast. */
const step = (x, z, y = W.surface(x, z).y) => { P.x = x; P.z = z; P.y = y; P.vx = P.vy = P.vz = 0; F.last = [x, z]; };
const of = (k) => F.bands.filter((b) => b.kind === k), birds = (b) => (b.all ?? (b.m ? [b.m] : b.c ? [{ bird: b.c }] : [])).map((m) => ({ q: m.bird ?? m.b, m }));
const middle = (b) => { const l = birds(b); return { x: l.reduce((a, e) => a + e.q.x, 0) / l.length, z: l.reduce((a, e) => a + e.q.z, 0) / l.length }; };
/** Stand d metres from a point, with a clear way to it. */
const beside = (c, d) => { for (let i = 0; i < 24; i++) { const a = i * 0.2618, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; if (L.free(x, z, 0.35) && L.clear(x, z, c.x, c.z, 0.2)) { step(x, z); s.run(0.3); s.face(c.x, c.z); return true; } } return false; };
const walkTo = (b, seconds, until) => { s.input.set('KeyW', true); const r = s.run(seconds, () => { const c = middle(b); s.face(c.x, c.z); return until(); }); s.input.set('KeyW', false); return r; };

const NOON = '2026-06-21T13:00:00-05:00', DUSK = '2026-06-21T20:35:00-05:00', NIGHT = '2026-06-21T23:10:00-05:00', JANUARY = '2026-01-20T12:00:00-06:00', COLD = { snowCover: 0.6 };
const PLACES = [[-307, -2215], [-1430, 1816], [-2226, 1315], [360, -99], [1050, -900], [1420, 300], [2098, 640], [2250, 1880], [1226, -300], [-1050, -2590], [-573, -3134], [860, -3210], [1640, -720], [-1716, -2394]];

// ------------------------------------------------------- where everybody is --
const bad = {}, seen = {}, cost = { n: 0, cpu: 0 }, tris = { max: 0, where: '' }, note = (k, w) => { (bad[k] ??= []).push(w); };
let looked = 0;
/** On a trunk, or still nose down at the foot of it. */
const climbs = (b, q) => b.state !== 'ground' || q.p[4] < -0.8;
const T = [F.fowl, F.beasts], full = () => T.reduce((n, q) => n + q.near.n * q.triangles[0] + q.far.n * q.triangles[1], F.shades.n * 2) + (L.carts.n * L.carts.mesh.geometry.index.count) / 3;
for (const [name, time, o] of [['noon', NOON], ['dusk', DUSK], ['night', NIGHT], ['january', JANUARY, COLD]]) for (const [x, z] of PLACES) {
  await go(x, z, time, o);
  const c = process.cpuUsage();
  let f = 0;
  s.run(6, () => {
    if (f++ % 30) return;
    if (full() > tris.max) { tris.max = full(); tris.where = `${x}, ${z} ${name}`; }
    for (const b of F.bands) {
      (seen[name] ??= {})[b.kind] = Math.max(seen[name]?.[b.kind] ?? 0, F.bands.filter((q) => q.kind === b.kind).reduce((n, q) => n + birds(q).length, 0));
      for (const { q, m } of birds(b)) {
        looked++;
        const at = `(${q.x.toFixed(1)}, ${q.z.toFixed(1)}) ${name}`;
        if ([...q.p].some((v) => !Number.isFinite(v))) { note(`${b.kind} is nowhere`, at); continue; }
        if (!L.wild(q.x, q.z) && !m.trip) note(`${b.kind} in the zoo or the ballpark`, at);
        if (b.kind === 'monarch' || m.trip || (b.kind === 'rat' && b.shown < 0.99) || (b.kind === 'squirrel' && climbs(b, q))) continue;
        if (W.collision.blocked(q.x, q.z, q.y + 0.08, q.y + 0.12)) note(`${b.kind} in a wall`, at);
        if (b.kind === 'cardinal' || m.at?.yaw !== undefined) continue; // on a perch
        const g = W.surface(q.x, q.z), floor = g.water ? g.y : L.ground(q.x, q.z, q.y + 0.1), y = q.y + (q.low ?? 0) - (q.hop ?? 0);
        if (g.water !== !!q.afloat) note(`${b.kind} ${g.water ? 'walks on water' : 'swims on land'}`, at);
        if (Math.abs(y - floor) > 0.15) note(`${b.kind} ${y > floor ? 'floats' : 'sinks'} by ${Math.abs(y - floor).toFixed(2)}`, at);
        if ((g.cls === 1 || g.cls === 2) && b.kind !== 'coyote') note(`${b.kind} in the road`, at);
        for (const e of L.trees(q.x, q.z, 3)) if (Math.hypot(e.x - q.x, e.z - q.z) < e.r * 0.045) note(`${b.kind} in a tree trunk`, at);
      }
    }
  });
  const d = process.cpuUsage(c); cost.cpu += d.user + d.system; cost.n += f;
}
const faults = Object.entries(bad).map(([k, l]) => `${k} ${l.length}x, ${l[0]}`);
for (const [k, l] of Object.entries(seen)) console.log(`     ${k.padEnd(8)} ${Object.entries(l).map(([a, n]) => `${a} ${n}`).join(', ')}`);
t.ok(looked > 5000 && !faults.length, `${looked} looks at ${PLACES.length} places: nobody in a wall, a trunk, the road or the air${faults.length ? `\n     ${faults.join('\n     ')}` : ''}`);
t.ok(['pigeon', 'sparrow', 'gull', 'goose', 'mallard', 'squirrel', 'monarch'].every((k) => seen.noon[k]) && !seen.noon.rat && !seen.noon.coyote, 'a summer noon has its birds, squirrels and butterflies, and no rats');
t.ok(seen.dusk.rabbit > 0 && seen.night.rat > 0 && !seen.night.squirrel && !seen.night.sparrow && !seen.night.monarch, 'rabbits at dusk, rats at night, squirrels and sparrows in bed');
t.ok(['pigeon', 'gull', 'goose', 'squirrel'].every((k) => seen.january[k]) && !seen.january.mallard && !seen.january.monarch && !seen.january.rabbit, 'gulls, pigeons, geese and squirrels stay in winter, ducks and butterflies do not');
t.ok(tris.max < 25000, `at most ${tris.max} triangles (${tris.where})`);

// ------------------------------------------------- how they stand and move --
{
  // Lawns are drawn as large flat triangles. Feet belong on those, not on the finer heights of the map.
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0); let n = 0, off = 0, worst = '';
  for (const [x, z] of [[1575, 335], [959, -1275], [-1430, 1816], [1575, 335], [959, -1275], [-1430, 1816]]) { // twice, because who stands on a lawn is a matter of luck
    await go(x, z, NOON); s.run(1);
    const lawn = []; W.root.updateMatrixWorld(true); W.root.traverse((o) => { if (o.isMesh && o.material.name === 'ground') lawn.push(o); });
    for (const b of F.bands) if (Math.hypot(b.x - P.x, b.z - P.z) < 40) for (const { q, m } of birds(b)) {
      if (m.trip || q.afloat || m.at?.yaw !== undefined || b.kind === 'monarch' || b.kind === 'cardinal' || (b.kind === 'squirrel' && climbs(b, q))) continue;
      const y = q.lie.y; ray.set(new THREE.Vector3(q.x, y + 0.5, q.z), down); ray.far = 1;
      const hit = ray.intersectObjects(lawn, false)[0]; if (!hit) continue;
      n++; const e = Math.abs(hit.point.y - y); if (e > off) { off = e; worst = b.kind; }
    }
  }
  t.ok(n > 15 && off < 0.02, `${n} animals stand on the ground as it is drawn (at most ${(off * 100).toFixed(1)} cm off${worst ? `, a ${worst}` : ''})`);
}
{
  // Nothing jumps, spins like a top, or slides about without moving its legs.
  const last = new Map(), odd = {}, H = 1 / 60; let n = 0;
  for (const [x, z, time] of [[959, -1275, NOON], [1290, -520, NOON], [-307, -2215, NOON], [1575, 340, NOON], [1700, 600, DUSK], [-1716, -2394, NIGHT]]) {
    await go(x, z, time); last.clear();
    for (const f of [() => {}, () => { for (const f of game.onEmote) f('clap'); }]) { f(); s.run(12, () => {
      for (const b of F.bands) for (const { q, m } of birds(b)) {
        const o = last.get(q), turn = o && Math.abs(Math.atan2(Math.sin(q.yaw - o[3]), Math.cos(q.yaw - o[3]))) / H, v = o && Math.hypot(q.x - o[0], q.z - o[2]) / H, up = o && Math.abs(q.y - o[1]) / H;
        last.set(q, [q.x, q.y, q.z, q.yaw, b.state, !!m.trip]);
        if (!o || Math.hypot(b.x - P.x, b.z - P.z) > 90 || (b.shown ?? 1) < 0.9 || o[4] !== b.state) continue; // far away they move in steps; a squirrel changes its hold when it leaves a tree
        n++;
        const w = v > 22 || up > 13 ? 'jumps' : turn > 21 ? 'spins' : !m.trip && !o[5] && !q.afloat && q.pace !== undefined && b.kind !== 'monarch' && (b.state ?? 'ground') === 'ground' && v > q.pace + 0.6 ? 'slides' : null;
        if (w) odd[`${b.kind} ${w}`] ??= `(${q.x.toFixed(1)}, ${q.z.toFixed(1)}) ${v.toFixed(1)} m/s, up ${up.toFixed(1)}, turns ${turn.toFixed(0)}, legs ${q.pace.toFixed(2)}`;
      }
    }); }
  }
  t.ok(n > 10000 && !Object.keys(odd).length, `${n} steps, nobody jumps, spins or slides${Object.entries(odd).map(([k, w]) => `\n     ${k} ${w}`).join('')}`);
}

// ----------------------------------------------------------------- arrival --
{
  // The ground is there at once, the places made by hand come half a second later. Whoever is always at a place has to be there all the same, in full view.
  const gone = [], ready = game.sites.ready;
  for (const [kind, x, z] of [['goose', 1575, 340], ['pigeon', -307, -2215], ['mallard', 1056, -851], ['squirrel', 1265, 290], ['pigeon', -1430, 1816]]) {
    await go(x, z, NOON);
    let late = 30; game.sites.ready = function (...a) { return late <= 0 && ready.apply(this, a); };
    F.fresh = true; s.run(1.5, () => { late--; return false; }); game.sites.ready = ready;
    if (!of(kind).some((b) => Math.hypot(b.x - x, b.z - z) < 30)) gone.push(`${kind} at ${x}, ${z}`);
  }
  t.ok(!gone.length, `whoever arrives before the places made by hand finds the animals there too${gone.length ? `: not the ${gone.join('; ')}` : ''}`);
}

// ----------------------------------------------------------------- pigeons --
await go(-1430, 1816, NOON);
{
  let flew = 0, back = 0, tried = 0, clipped = 0, air = 0; const far = [];
  // Now and then all but one sit on a ledge or are up already: then others are looked for, until two at least were walked into.
  for (let k = 0; k < 6 && tried < 2; k++) { if (k) { step(-1430, 1816); fresh(); } for (const b of of('pigeon').filter((q) => !q.perched).slice(0, 6)) {
    if (!F.bands.includes(b) || b.flying || !beside(middle(b), 10)) continue;
    tried++;
    s.run(2); // time to look round for a place to go
    const c0 = middle(b);
    if (!walkTo(b, 6, () => b.flying)) { console.log(`     the one at ${c0.x.toFixed(1)}, ${c0.z.toFixed(1)} stays: player at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}, there ${F.bands.includes(b)}, gone ${b.gone}`); continue; }
    flew++;
    s.run(45, () => { if (b.flying) for (const { q, m } of birds(b)) if (m.trip?.t > 0.1) { air++; if (W.collision.blocked(q.x, q.z, q.y + 0.05, q.y + 0.15)) clipped++; } return !b.flying; });
    const c1 = middle(b), d = Math.hypot(c1.x - c0.x, c1.z - c0.z);
    if (!b.flying && !b.gone && d < 70) back++;
    far.push(d.toFixed(0));
  } }
  t.ok(tried > 1 && flew === tried && back === tried, `${tried} flocks walked into: ${flew} go up, ${back} settle again nearby (${far.join(', ')} m away)`);
  t.ok(clipped <= air * 0.01, `they fly round the houses (${clipped} of ${air})`);
}
{
  await go(-307, -2215, NOON);
  const b = of('pigeon').filter((q) => !q.perched && !q.flying)[0];
  beside(middle(b), 8); s.run(1.5);
  const calm = !b.flying;
  for (const f of game.onEmote) f('wave'); s.run(0.3); const wave = b.flying;
  for (const f of game.onEmote) f('clap'); s.run(0.3);
  t.ok(calm && !wave && b.flying, 'a clap sends pigeons up, a wave does not');
}

// ------------------------------------------------------------------- geese --
{
  await go(1575, 340, NOON);
  const b = of('goose').find((q) => !q.wet);
  let ok = !!b && beside(middle(b), 9), close = 1e9, start = 0, through = false;
  if (ok) {
    walkTo(b, 6, () => b.foe); const f = b.foe?.bird; ok = !!f;
    if (f) {
      start = Math.hypot(P.x - f.x, P.z - f.z); s.run(5); close = Math.hypot(P.x - f.x, P.z - f.z);
      for (const g of game.onEmote) g('clap'); s.run(0.4);
      ok = !b.flying;
      // Nobody walks through a goose.
      s.input.set('KeyW', true); s.run(1.5, () => { s.face(f.x, f.z); if (Math.hypot(P.x - f.x, P.z - f.z) < 0.35) through = true; }); s.input.set('KeyW', false);
    }
  }
  t.ok(ok && start - close > 0.7 && !through, `a goose hisses, comes from ${start.toFixed(1)} to ${close.toFixed(1)} m, ignores a clap and stands its ground`);
}

// ------------------------------------------------------ squirrel and rabbit --
{
  await go(959, -1275, NOON);
  let up = false, down = false, long = 0, sunk = -9;
  /** Legs that are drawn out to the ground, or hips in the lawn: what goes wrong when it takes hold of the bark or lets go. At a dead run a joint may give by a centimetre. */
  const whole = (b) => { const c = b.c, P = c.body.P, k = c.body.k; for (const l of k.legs) { const d = (i, j) => Math.hypot(...[0, 1, 2].map((e) => l.p[i][e] - l.p[j][e])), A = P.at(l.j[1], ...l.p[1]), a = [A.x, A.y, A.z], B = P.at(l.j[4], ...l.p[4]); long = Math.max(long, Math.hypot(B.x - a[0], B.y - a[1], B.z - a[2]) / (P.size * (d(1, 2) + d(2, 3) + d(3, 4)))); } if (b.state === 'ground') sunk = Math.max(sunk, L.ground(c.x, c.z, c.y + 0.1) - (c.y + P.at(k.body, ...k.hip).y)); };
  for (const b of of('squirrel').slice(0, 4)) {
    if (up && down) break;
    if (b.state !== 'ground' || !beside(b.c, 10)) continue;
    up = false; down = false;
    walkTo(b, 8, () => { whole(b); up ||= b.state === 'climb' && b.h > 1; return up; });
    const far = { x: b.x, z: b.z }; for (let i = 0; i < 16; i++) { const x = far.x + Math.cos(i * 0.39) * 22, z = far.z + Math.sin(i * 0.39) * 22; if (L.free(x, z, 0.4)) { step(x, z); break; } }
    if (up) s.run(60, () => { whole(b); down = b.state === 'ground'; return down; }); if (down) s.run(1, () => whole(b));
  }
  t.ok(up && down && long < 1.3 && sunk < 0, `a squirrel runs up a tree and comes down again, on legs of its own length (${(long * 100).toFixed(0)} % at the most)`);
  await go(1700, 600, DUSK);
  let gone = 0; // whether one is out just now is a matter of luck
  for (let i = 0; i < 10 && !gone; i++) { if (i) fresh(); const r = of('rabbit')[0]; if (!r || !beside(r.c, 9)) continue; walkTo(r, 5, () => r.bolt > 0); s.run(3); gone = Math.hypot(r.x - P.x, r.z - P.z); }
  t.ok(gone > 7, `a rabbit runs ${gone.toFixed(0)} m away`);
}

// -------------------------------------------------------- rat, carts, coyote --
{
  await go(-1716, -2394, NIGHT);
  const all = [...L.carts.rows.values()].flatMap((r) => r.carts), /* square by square, for the squares are not always furnished in the same order */ places = () => JSON.stringify([...L.carts.rows].filter(([k]) => { const [i, j] = k.split(':').map(Number); return Math.hypot((i + 0.5) * 46 + 1716, (j + 0.5) * 46 + 2394) < 60; }).sort(([p], [q]) => (p < q ? -1 : 1)).map(([k, r]) => [k, r.carts.map((c) => [c.x, c.z, c.a, c.blue])])), alone = all.filter((c) => !W.collision.blocked(c.x - Math.cos(c.a) * 0.75, c.z + Math.sin(c.a) * 0.75, c.y + 0.4, c.y + 0.6)).length, was = places();
  let near = 0, rats = 0;
  for (let i = 0; i < 6 && !rats; i++) { fresh(); rats = of('rat').length; }
  for (const b of of('rat')) if (b.dens.some((d) => Math.hypot(d.x - b.c.x, d.z - b.c.z) < 5)) near++;
  t.ok(all.length > 5 && !alone && rats && near === rats, `${all.length} carts stand along the walls, ${rats} rats live there`);
  // Wait for one to come out where one can walk up to it.
  let b = null; const c = all[0];
  for (let i = 0; i < 3 && !b; i++) { if (i) { step(-1716, -2394); fresh(); } s.run(90, () => { const q = of('rat').find((r) => r.shown > 0.9 && !r.fled && r.away <= 0); if (q && (beside(q.c, 9) || beside(q.c, 7.5))) b = q; return b; }); }
  if (b) walkTo(b, 6, () => b.away > 0);
  s.run(0.7);
  t.ok(b && b.shown < 0.05, 'a rat is under a cart before anybody gets there');
  const f = [Math.cos(c.a), -Math.sin(c.a)]; step(c.x + f[0] * 2, c.z + f[1] * 2); s.face(c.x, c.z); s.hold('KeyW', 1.5);
  t.ok(Math.hypot(P.x - c.x, P.z - c.z) > 0.55, 'a cart is solid');
  await go(2098, 640, NOON); await go(-1716, -2394, NOON);
  const now = places(); if (now !== was) console.log(`     by night ${was}\n     by day   ${now}`);
  t.ok(was.length > 100 && now === was && !of('rat').length, 'the carts are in the same places by day, the rats are not to be seen');
}
{
  // It comes from the side into view, looks, and is gone for good a little later.
  let came = 0, eyes = 0, left = 0;
  for (const [x, z, yaw] of [[1500, 620, 0.4], [820, -3420, 2.9], [1330, -1760, 0.4]]) {
    await go(x, z, NIGHT);
    P.yaw = yaw;
    let b = null, look = false;
    for (let i = 0; i < 40 && !b; i++) { F.prowl = 0; F.night = 0; s.run(0.2); b = of('coyote')[0]; }
    if (!b) continue;
    if (Math.hypot(b.x - P.x, b.z - P.z) > 30) came++;
    s.run(100, () => { look ||= b.state === 'look'; return b.gone; });
    if (look) eyes++;
    s.run(0.1);
    if (b.gone && !F.bands.includes(b)) left++;
  }
  t.ok(came > 1 && eyes === came && left === came, `a coyote comes by at night (${came} of 3 parks), looks (${eyes}) and trots off (${left})`);
  await go(1100, -900, NOON); F.prowl = 0; s.run(2);
  t.ok(!of('coyote').length, 'and never at noon');
}

// ---------------------------------------------------- season, weather, amount --
{
  const count = async (time, o, n = 4) => { let k = 0; for (const [x, z] of [[-1430, 1816], [-307, -2215], [1226, -300]]) { await go(x, z, time, o); for (let i = 0; i < n; i++) { k += F.count; fresh(); } } return k; };
  const dry = await count(NOON), wet = await count(NOON, { rain: 0.9 });
  t.ok(wet < dry * 0.6 && wet > 0, `fewer in the rain (${dry} to ${wet})`);
  let young = 0, late = 0;
  await go(1470, 310, '2026-05-28T12:00:00-05:00'); for (let i = 0; i < 10; i++) { young += of('mallard').reduce((n, b) => n + b.young.length, 0); fresh(); }
  await go(1470, 310, '2026-09-10T12:00:00-05:00'); for (let i = 0; i < 10; i++) { late += of('mallard').reduce((n, b) => n + b.young.length, 0); fresh(); }
  t.ok(young > 0 && !late, `ducklings in late spring (${young}) and not in fall (${late})`);
  await go(-1430, 1816, NOON);
  const mean = (l) => { s.settings.life = l; let n = 0; for (let i = 0; i < 12; i++) { fresh(); n += F.count / 12; } return n; }, one = mean(1), two = mean(2), none = mean(0);
  s.settings.life = 1;
  t.ok(none === 0 && !F.root.visible && two > one * 1.15, `the setting for life: 0, ${one.toFixed(0)}, ${two.toFixed(0)}`);
}

// --------------------------------------------------------- coming and going --
{
  await go(2098, 640, NOON);
  const old = [...F.bands];
  await go(-2226, 1315, NOON);
  t.ok(old.length > 2 && !F.bands.some((b) => old.includes(b)) && F.bands.every((b) => Math.hypot(b.x - P.x, b.z - P.z) < 320), 'after a teleport the old ones are gone and new ones are near');
  // An hour later everybody is a day animal or a night animal as fits.
  sky.time = new Date(NIGHT); s.run(3);
  t.ok(!of('squirrel').length && !of('sparrow').length, 'a jump of the clock brings the animals of that hour');
  // Stand still for two minutes: whoever is new comes in unseen or from afar.
  sky.time = new Date(NOON); await go(-307, -2215, NOON);
  const known = new Set(F.bands); let pop = 0, late = 0;
  s.run(100, () => { for (const b of F.bands) if (!known.has(b)) { known.add(b); late++; if (Math.hypot(b.x - P.x, b.z - P.z) < 40 && birds(b).some(({ q }) => !L.unseen(q.x, q.y, q.z, 0.3))) pop++; } });
  t.ok(!pop, `nobody pops up in front of the player (${late} newcomers)`);
}

// ----------------------------------------------------------------- spotted --
{
  const C = s.store.data.counts;
  for (const k of Object.keys(C)) if (k.startsWith('seen:')) delete C[k];
  await go(1575, 340, NOON);
  let b = of('goose').find((q) => !q.wet); for (let i = 0; i < 12 && !b; i++) { fresh(); b = of('goose').find((q) => !q.wet); } // sometimes all of them are out on the water
  const c = middle(b), alone = () => { for (const q of of('goose')) if (q !== b) F.bands.splice(F.bands.indexOf(q), 1); }; alone(); // only these: now and then another flock comes down where one happens to look
  beside(c, 12);
  P.yaw += Math.PI; for (const k of Object.keys(C)) if (k.startsWith('seen:')) delete C[k];
  s.run(2, alone); const behind = !!C['seen:goose'];
  F.hush = 0; const xp = s.store.data.xp; s.face(c.x, c.z); s.run(2);
  const got = s.store.data.xp - xp, kinds = Object.keys(C).filter((k) => k.startsWith('seen:'));
  s.run(4); const again = s.store.data.xp - xp - got, more = Object.keys(C).filter((k) => k.startsWith('seen:')).length - kinds.length;
  t.ok(!behind && C['seen:goose'] === 1 && got >= 5 && (again === 0 || more > 0), `spotting a goose: only on screen, ${got} XP for ${kinds.length} kind(s), once`);
}
console.log(`     ${(cost.cpu / 1000 / cost.n).toFixed(2)} ms of processor time for a whole frame of the game`);
{
  await go(2098, 640, NOON);
  const up = F.constructor.prototype.update; let cpu = 0, n = 0;
  F.update = function (dt) { const c = process.cpuUsage(); up.call(this, dt); const d = process.cpuUsage(c); cpu += d.user + d.system; n++; };
  s.run(15); delete F.update;
  t.ok(cpu / 1000 / n < 1, `${(cpu / 1000 / n).toFixed(2)} ms of it for ${F.count} animals at the beach`);
}
t.done();
