// The postcards of 1909: when a picture fits, the afternoon in the street, whoever gets the card, and that nothing of it stays behind.
import { boot, dice, pause, suite } from './boot.mjs';
import { CARDS, NEAR } from '../../src/landmarks/postcards/cards';
import { advice, LASTS, off } from '../../src/landmarks/postcards';
import { doorsOf, Past, young } from '../../src/landmarks/postcards/past';
import { CLOSED } from '../../src/landmarks/street/closed';
import { People } from '../../src/render/people';
import { U } from '../../src/render/materials';
import { FRESH } from '../../src/core/save';
import { inPrism } from '../../src/world/collision';

const t = suite('postcards'), R = dice(1909), { sin, cos, hypot, PI } = Math;

// ------------------------------------------------------------------- the fit --
{
  let bad = 0, inside = 0;
  for (const c of CARDS) for (let i = 0; i < 200; i++) {
    const wide = i % 2 ? 1.2 : 3, d = R() * NEAR.d * wide, a = R() * 2 * PI, y = (R() * 2 - 1) * NEAR.yaw * wide, u = (R() * 2 - 1) * NEAR.up * wide, want = d <= NEAR.d && Math.abs(y) <= NEAR.yaw && Math.abs(u) <= NEAR.up;
    const o = off(c, c.x + cos(a) * d, c.z + sin(a) * d, c.yaw + y + 2 * PI * (i % 3 - 1), c.up + u); if ((o.far <= 1) !== want) bad++; if (want) inside++;
  }
  t.ok(!bad && inside > 200, `1600 random poses: ${inside} fit, and those are the ones within 1.5 m, 3 degrees across and 4 up`);
  const c = CARDS[0], at = (ahead, right, turn = 0) => advice(off(c, c.x - sin(c.yaw) * ahead + cos(c.yaw) * right, c.z - cos(c.yaw) * ahead - sin(c.yaw) * right, c.yaw - turn, c.up));
  t.ok(at(-4, 0) === 'a few steps ahead' && at(4, 0) === 'a few steps back' && at(0, 2) === 'a step to the left' && at(0, -9) === 'some way to the right' && at(0, 0, 0.1) === 'turn a little to the left', 'the pencil on the rim knows left from right');
  t.ok(young(6, 0, 1) && !young(1, 0, 1) && !young(2, 109, 1) && young(2, 110, 1), 'a house of 1909 stands, one of 1910 does not yet');
  const said = CARDS.flatMap((q) => [q.title, q.print, ...q.text, ...q.to, q.who.says, q.who.then ?? '']);
  t.ok(CARDS.length === 8 && new Set(CARDS.map((q) => q.id)).size === 8 && said.every((l) => !/[!]|\s\s/.test(l)), 'eight cards, none of them shouts');
}

const s = await boot({ radius: 330 }), { game: g, world: W, player: P } = s, B = g.postcards;
for (const k in FRESH) if (!(k in s.store.data)) t.ok(false, `save lost ${k}`);
const solid = () => { let n = 0; for (const c of W.chunks.values()) for (const p of c.solids.prisms) if (!W.collision.near((p.minX + p.maxX) / 2, (p.minZ + p.maxZ) / 2, 0.01, []).includes(p) && p.minX < p.maxX) n++; return n; };
const clean = () => { const l = []; if (B.now) l.push('a card'); if (B.day) l.push('the afternoon'); if (U.uAged.value || U.uPast.value.z) l.push('brown'); if (U.uPast.value.w !== 1) l.push('small trees'); if (g.spell.on === 'postcard') l.push('the spell'); if (CLOSED.box) l.push('a closed street'); if (People.away) l.push('hidden people'); if (g.ambience.hush) l.push('silence'); if (solid()) l.push('open walls'); for (const c of W.chunks.values()) for (const m of [c.walls?.mesh, c.props]) if (m && !m.layers.mask) l.push('hidden houses'); if (g.stage.scene.children.some((o) => /^postcard-(past|crowd|boat)/.test(o.name))) l.push('things'); return [...new Set(l)]; };
const settle = () => s.run(12, () => !B.day && !B.last && !B.rising, 1 / 30);
/** Stand where the picture was taken, a little beside it, with the card up. */
const lift = async (c, dx = 0.6, turn = 0.02) => { await s.put(c.x + dx, c.z, c.yaw + turn); s.run(0.2); B.take(c); s.run(0.6); P.pitch = c.up; P.yaw = c.yaw + turn; s.tap('Space'); };
const until = (phase, sec = 14) => s.run(sec, () => B.now?.phase === phase || !B.now, 1 / 30) && B.now?.phase === phase;

// --------------------------------------------------------------- all of them --
t.ok(!g.quests.count('postcards'), 'no word of it in the journal before the first card');
{
  const wrong = [], left = [], late = [], walled = [], rows = [], undone = [];
  for (const c of CARDS) {
    await s.put(c.mail[0] + cos(c.mail[2]) * 0.9, c.mail[1] - sin(c.mail[2]) * 0.9, 0); s.run(0.4);
    if (g.prompts.current?.label !== 'Pull it out') wrong.push(`${c.id}: ${g.prompts.current?.label ?? 'nothing'} at the mailbox`);
    // Wrong places first.
    await lift(c, 2.2, 0); if (until('snap', 1.5)) wrong.push(`${c.id} fits 2.2 m beside it`); g.leaveAct();
    await lift(c, 0, 0.09); if (until('snap', 1.5)) wrong.push(`${c.id} fits 5 degrees off`); g.leaveAct(); settle();
    await lift(c); const xp = s.store.data.xp;
    if (!until('free')) { wrong.push(`${c.id} does not open`); g.leaveAct(); settle(); continue; }
    const past = B.day.past, gone = past.slices.reduce((n, q) => n + q.houses.length, 0), lost = past.slices.reduce((n, q) => n + q.gone.length, 0);
    if (hypot(P.x - c.x, P.z - c.z) > 0.05 || Math.abs(P.yaw - c.yaw) > 0.01) wrong.push(`${c.id} is not taken from its place`);
    if (g.stage.conditions.time.getUTCHours() !== 21 || g.stage.conditions.snowCover) wrong.push(`${c.id} not at four in the afternoon`);
    // Everywhere one may stand when the houses come back there is a way out of them.
    const spots = []; let n = 0, moved = 0;
    for (let x = -57; x <= 57; x += 3) for (let z = -57; z <= 57; z += 3) if (hypot(x, z) < 58) spots.push([c.x + x, c.z + z]);
    const prisms = past.slices.flatMap((q) => q.gone);
    for (const [x, z] of spots) { const sf = W.surface(x, z); if (sf.water) continue; n++; const to = past.refuge(x, z), [X, Z] = to ?? [x, z]; if (to) moved++; if (prisms.some((p) => inPrism(p, X, Z)) || (to && W.collision.blocked(X, Z, W.surface(X, Z).y + 0.4, W.surface(X, Z).y + 1.7))) walled.push(`${c.id} ${x.toFixed(0)},${z.toFixed(0)}`); }
    let open = 0; s.run(LASTS + 16, (q) => { open = q; return !B.now; }, 1 / 30);
    if (!B.given(c)) undone.push(c.id); if (s.store.data.xp < xp + 30) undone.push(`${c.id}, no XP`);
    if (open < LASTS - 1 || open > LASTS + 14.5) late.push(`${c.id} ${open.toFixed(1)} s`);
    settle(); const l = clean(); if (l.length) left.push(`${c.id}: ${l.join(', ')}`);
    rows.push(`${c.id} ${gone} houses, ${lost} solids, ${moved} of ${n} spots moved, ${open.toFixed(0)} s`);
    await pause();
  }
  console.log(rows.map((r) => `     ${r}`).join('\n'));
  t.ok(!wrong.length, `every card fits where it was taken and nowhere else${wrong.length ? `: ${wrong.join('; ')}` : ''}`);
  t.ok(!undone.length, `every card reaches whoever it was for${undone.length ? `: not ${undone.join(', ')}` : ''}`);
  t.ok(!late.length, `the afternoon lasts 20 seconds, or until the last word${late.length ? `: ${late.join(', ')}` : ''}`);
  t.ok(!walled.length, `nobody ends up inside a house that comes back${walled.length ? `: ${walled.length}, ${walled.slice(0, 4).join('; ')}` : ''}`);
  t.ok(!left.length, `nothing stays behind${left.length ? `: ${left.join('; ')}` : ''}`);
  t.ok(g.quests.has('postcards') && g.quests.count('postcards') === '8 of 8', 'with the eighth the quest is done');
  const bare = []; for (const c of CARDS.filter((q) => !q.plate)) { await s.put(c.x, c.z, 0); s.run(0.3); const d = doorsOf(g, c)[0], r = g.sites.live.get(`postcard-plate-${c.id}`)?.root; if (!d || !r?.visible) bare.push(c.id); }
  t.ok(!bare.length, `the old numbers hang on their walls${bare.length ? `, but not at ${bare.join(', ')}` : ''}`);
}

// ------------------------------------------------------------- broken off --
{
  const c = CARDS[0], left = [], ways = { teleport: async () => { await s.go(c.x + 900, c.z); }, near: async () => { await s.go(c.x + 20, c.z - 4); }, bike: () => { s.tap('Digit1'); }, card: () => g.leaveAct(), storm: () => { Object.assign(s.conditions, { rain: 0.9, cloud: 1, wet: 1, thunder: true }); }, winter: () => { s.conditions.time = new Date('2026-01-20T23:00:00-06:00'); s.conditions.snowCover = 1; } }, was = { ...s.conditions };
  for (const [name, f] of Object.entries(ways)) for (const at of [0.3, 1.2, 2.5, 4, 6, 9, 14, 21]) {
    await lift(c); s.run(at, null, 1 / 30); await f(); s.run(0.3); if (B.now && (name === 'storm' || name === 'winter')) { until('free'); if (B.now?.phase !== 'free' || g.stage.conditions.snowCover || g.stage.conditions.rain) left.push(`${name} at ${at} s: no summer`); g.leaveAct(); }
    if (B.now && at > 1) { s.run(40, () => !B.now, 1 / 30); } else if (B.now) g.leaveAct();
    s.garage.leave?.(); s.garage.forget(); settle(); Object.assign(s.conditions, was); const l = clean(); if (l.length) left.push(`${name} at ${at} s: ${l.join(', ')}`);
    await pause();
  }
  t.ok(!left.length, `a teleport, a bike, a storm or winter in the middle of it: nothing stays behind${left.length ? `: ${left.slice(0, 5).join('; ')}` : ''}`);
}
// The preparations take their time, so that no picture has to wait.
{
  const c = CARDS[3]; await s.put(c.x, c.z, 0); let most = 0, n = 0; const p = new Past(g, c, c), all = []; while (!p.ready && n < 900) { const a = process.cpuUsage(); p.prepare(3); const b = process.cpuUsage(a); all.push((b.user + b.system) / 1000); n++; } all.sort((a, b) => b - a); most = all[2]; p.dispose();
  t.ok(p && n < 300 && most < 25, `Roscoe Street is ready after ${n} pictures, the third slowest step takes ${most.toFixed(0)} ms`);
}
t.done();
