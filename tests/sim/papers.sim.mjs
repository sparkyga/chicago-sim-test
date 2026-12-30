// The paper round: the rules by themselves, the doors, bots with more or less steady hands, and every way to break off.
import { boot, dice, pause, suite } from './boot.mjs';
import { CLOSED } from '../../src/landmarks/street/closed';
import { AIR, CORNERS, DOG, FAR_MOST, HALL, HOUSES, issue, MAT, matOf, MEDALS, money, NEAR_MOST, OPEN, PAPERS, PAY, pick, Till, toss, WAY } from '../../src/landmarks/echo/rules';
import { BUNDLE, DOORS, doorsNear } from '../../src/landmarks/echo/street';
import { playing, ride, take } from './paperboy.mjs';

const t = suite('papers'), some = (l) => (l.length ? `: ${l.slice(0, 5).join(' | ')}` : ''), s = await boot({ radius: 330, time: '2026-10-06T07:20:00-05:00', save: { quests: {}, counts: {} } }), { game: G, player: P, world: W, store } = s;
await s.go(1060, 690);
for (let n = 0, k = 0, i = 0; i < 4000 && k < 150; i++) { s.frame(); await pause(2); const m = doorsNear(G).length; if (m === n) k++; else { k = 0; n = m; } } // every block around, or doors are missing

// ---------------------------------------------------------------- the way and the doors
{
  const real = doorsNear(G), l = pick(real), moved = l.map((d, i) => [i, Math.hypot(d.x - DOORS[i]?.x, d.z - DOORS[i]?.z)]).filter(([, m]) => !(m < 1.5));
  /** Where something of the map stands on the way. What moves is put aside meanwhile: a car that happens to pass is no fault of the way, and how far the traffic has come depends on how long the blocks took to load. */
  const inTheWay = () => { const out = [], M = W.collision.moving, cars = M.splice(0); for (let q = 0; q < WAY.length; q++) { const [x, z] = WAY.at(q), y = W.surface(x, z).y, r = W.collision.resolve(x, z, y, y + 1.7, 0.45, 0.4); if (r.hx || r.hz) out.push(`${q} m: ${x.toFixed(0)}, ${z.toFixed(0)}`); } M.push(...cars); return out; }, hit = inTheWay();
  t.ok(!hit.length, `${WAY.length.toFixed(0)} m down the middle of the road, ${CORNERS.length} corners, nothing in the way${some(hit)}`);
  { // the same with something put on the road at 205 m, where it crosses Orleans Street: as a wall it is found, as a car it is not
    const [x, z] = WAY.at(205), y = W.surface(x, z).y, wall = { minX: x - 1, maxX: x + 1, minZ: z - 1, maxZ: z + 1, z0: y - 1, z1: y + 2, rings: [new Float32Array([x - 1, z - 1, x + 1, z - 1, x + 1, z + 1, x - 1, z + 1])], style: 0 }, of = { prisms: [wall], segs: [], posts: [] }, M = W.collision.moving, before = M.length;
    W.collision.add(of); const asWall = inTheWay(); W.collision.remove(of); M.push(wall); const asCar = inTheWay(), kept = M.length === before + 1 && M.includes(wall); M.splice(M.indexOf(wall), 1);
    t.ok(asWall.length > hit.length && asWall.some((l) => l.startsWith('205 m')) && asCar.length === hit.length && kept && M.length === before, `a wall put on that road is found${some(asWall)}; a car in the same place is not, and it is still there afterwards`);
  }
  t.ok(l.length === HOUSES && !moved.length, `${l.length} of ${real.length} doors, and they are still where the round looks for them${some(moved.map(([i, m]) => `${i} by ${m.toFixed(1)} m`))}`);
  t.ok(DOORS.every((d, i) => !i || d.s - DOORS[i - 1].s >= 11), `never two within 11 m (${Math.min(...DOORS.slice(1).map((d, i) => d.s - DOORS[i].s)).toFixed(0)})`);
  t.ok(OPEN.length * PAY.hall + (HOUSES - OPEN.length) * PAY.mat + 100 === 775 && !OPEN.includes(DOG), 'the most there is: $7.75');
}
// ---------------------------------------------------------------- where a paper comes down
{
  const no = [], wide = [];
  for (const [i, d] of DOORS.entries()) for (const v of [5, 8, 12]) for (const lane of [-1.5, 0, 1.5]) {
    // Thrown so far before the door that it comes down exactly there: at 5 m/s 4.5 m, at 12 m/s eleven.
    const [ux, uz] = WAY.dir(d.s), [mx, mz] = matOf(d), q = WAY.at(d.s), w = Math.abs((mx - q[0]) * -uz + (mz - q[1]) * ux) - lane * d.side, along = (mx - q[0]) * ux + (mz - q[1]) * uz, at = (e) => [q[0] + ux * (along - v * AIR + e) - uz * lane, q[1] + uz * (along - v * AIR + e) + ux * lane];
    const f = (e, far) => { const [x, z] = at(e); return toss(DOORS, x, z, ux * v, uz * v, ux, uz, d.side, far); }, far = w > NEAR_MOST + 0.3, h = f(0, far);
    if (h.door !== i || h.fate !== (OPEN.includes(i) ? 'hall' : 'mat')) no.push(`${i} at ${v} m/s: ${h.fate} ${h.off.toFixed(1)}`);
    if (Math.abs(CORNERS.reduce((a, c) => (d.s > c ? Math.max(a, c) : a), 0) - d.s) < v * AIR + 1) no.push(`${i}: the corner is too close for ${v} m/s`);
    let a = 0; for (let e = -3; e <= 3; e += 0.02) if (/mat|hall/.test(f(e, far).fate)) a += 0.02; wide.push(a / v); if (Math.abs(a - 2 * MAT) > 0.2) no.push(`${i}: ${a.toFixed(2)} m wide`);
    if (w < 9) { const l = f(2, true); if (l.fate !== 'window') no.push(`${i}: thrown much too hard it is ${l.fate}`); }
  }
  t.ok(!no.length, `every mat can be hit from every lane at 5, 8 and 12 m/s${some(no)}`);
  t.ok(Math.max(...wide) < 0.34 && Math.min(...wide) > 0.12, `the right moment lasts from ${Math.min(...wide).toFixed(2)} to ${Math.max(...wide).toFixed(2)} s`);
  t.ok(toss(DOORS, 990, 795, 8, 0, 1, 0, 1, false).door === -1 && HALL < MAT && FAR_MOST > 15, 'where there is no door it lies on the lawn');
  const T = new Till(HOUSES), h = { x: 0, z: 0, off: 0 }; T.take({ ...h, door: 1, fate: 'step' }); const more = T.take({ ...h, door: 1, fate: 'mat' }), again = T.take({ ...h, door: 1, fate: 'mat' }), glass = T.take({ ...h, door: 2, fate: 'window' });
  t.ok(more === 15 && again === 0 && glass === -100 && T.cents === 0 && T.papers === PAPERS - 4, 'a door pays once, a window costs a dollar, and nobody goes home with less than nothing');
  t.ok(T.take({ ...h, door: DOG, fate: 'window' }) === 0 && !T.done(20), 'the window of 14 was broken before, and there is no dollar for throwing everything away');
  t.ok(issue(4.9) === null && issue(5) === 'morning' && issue(11) === null && issue(16) === 'evening' && issue(23.9) === 'evening' && money(775) === '$7.75', 'a morning edition and an evening edition');
}
// ---------------------------------------------------------------- rounds
const count = (R) => { const n = {}; for (const e of R.throws) n[e.fate] = (n[e.fate] ?? 0) + 1; return JSON.stringify(n).replace(/["{}]/g, ''); };
{
  const kids = () => s.stage.scene.children.filter((o) => o.name === 'echo-street').length, play = async (o, n) => { const l = []; for (let i = 0; i < n; i++) { await take(s); const R = ride(s, { ...o, rnd: dice(31 * i + (o.ms ?? 0) + 5) }); if (!R.ended) throw new Error(`not at the end: ${R.s.toFixed(0)} m`); l.push(R); s.run(0.4); s.tap('KeyE'); s.run(0.4); } return l; };
  const [a] = await play({ ms: 0, speed: 11 }, 1); t.ok(a.till.cents >= MEDALS[2] && a.till.bonus, `a perfect hand: ${money(a.till.cents)} in ${a.t.toFixed(0)} s (${count(a)})`);
  t.ok(!a.street.y.some(Number.isNaN) && G.quests.has('echo') && store.data.best.papers === a.till.cents, 'all doors were there, the quest is done, the best is kept');
  t.ok(G.garage.current && !G.garage.riding && !G.act && CLOSED.box === null && !G.garage.hands, 'left with E: beside the bike, and the street is open again');;
  const mean = (l) => l.reduce((q, R) => q + R.till.cents, 0) / l.length, fair = await play({ ms: 60, speed: 10 }, 2), rough = await play({ ms: 120, speed: 10 }, 2), slow = await play({ ms: 60, speed: 7.5 }, 1);
  t.ok(mean(fair) >= MEDALS[1] && mean(fair) < a.till.cents, `60 ms off: ${fair.map((R) => money(R.till.cents)).join(', ')}, at least silver`);
  t.ok(mean(rough) >= MEDALS[0] && mean(rough) < mean(fair), `120 ms off: ${rough.map((R) => money(R.till.cents)).join(', ')}, at least bronze, and less`);
  t.ok(!kids(), 'and however many rounds one rides, nothing of them stays in the scene');
  t.ok(!slow[0].till.bonus, `at 17 miles an hour the coffee is cold (${slow[0].t.toFixed(0)} s, ${money(slow[0].till.cents)})`);
}
// ---------------------------------------------------------------- the notes, the hours, giving up
{
  const c = store.data.counts, stand = async () => { await s.put(BUNDLE.x - 0.5, BUNDLE.z + 1.1, 0); s.run(0.4); return G.prompts.current?.label; }, tick = async (n = 6) => { for (let i = 0; i < n; i++) { s.frame(); await new Promise((r) => setImmediate(r)); } };
  c['echo:mail'] = 1; t.ok((await stand()) === 'Read the note', 'after silver there is mail'); s.tap('KeyE'); await tick(); t.ok(!G.question.root.hidden, 'it can be read'); s.tap('Digit1'); await tick(); t.ok(!!playing() && G.act?.game === 'papers' && c['echo:mail'] === 2, 'and from the note one starts right away');
  s.hold(['KeyW'], 2); const x = P.x; s.tap('KeyE'); t.ok(!!G.act && P.x > 955, 'E does not give up at full speed'); s.run(9); s.tap('KeyE'); s.run(0.3); t.ok(!G.act && !playing() && x > 0, 'but at a stop');
  G.garage.forget(); await take(s); s.hold(['KeyW'], 1.5); s.tap('Digit4'); s.run(0.3); t.ok(G.act && G.garage.def.id === 'bike', 'no other vehicle in the middle of it');
  s.tap('ArrowLeft'); s.run(0.3); s.tap('ArrowRight'); s.run(0.3); t.ok(playing().throws.length === 2 && playing().throws[0].z < P.z && playing().throws[1].z > P.z, 'left is left and right is right, with the arrow keys too');
  const yaw = P.yaw; s.input.set('ArrowLeft', true); s.run(0.5); s.input.set('ArrowLeft', false); t.ok(Math.abs(P.yaw - yaw) < 0.02, 'they do not steer meanwhile');
  G.goTo(-1880, -640); await s.go(-1880, -640); t.ok(!G.act && !playing() && CLOSED.box === null && !G.garage.hands, 'a teleport ends it');
  s.conditions.time = new Date('2026-10-06T13:00:00-05:00'); await s.go(1060, 690); t.ok((await stand()) === 'Look at the bundle', 'at noon the string is still on it'); s.tap('KeyE'); await tick(); s.tap('Digit1'); await tick(); t.ok(s.settings.time === 'sunset', 'and one can make it evening');
  s.conditions.time = new Date('2026-10-06T18:10:00-05:00'); t.ok((await stand()) === 'Take the round', 'then the evening edition is there');
}
// ---------------------------------------------------------------- January
{
  s.conditions.time = new Date('2027-01-12T17:00:00-06:00'); Object.assign(s.conditions, { snowCover: 0.9, snow: 0.5 }); await s.go(1060, 690); await take(s); const R = playing(); s.run(0.2); t.ok(!!R.street.ice, 'in winter there is ice before 14');
  const r = ride(s, { ms: 0, speed: 9 }); t.ok(r.ended && r.till.cents >= MEDALS[1], `and one still gets round: ${money(r.till.cents)}`); s.tap('Space'); s.run(0.3); t.ok(playing() && playing() !== r && playing().t < 1, 'Space goes again'); s.tap('KeyE'); s.run(0.3);
}
t.done();
