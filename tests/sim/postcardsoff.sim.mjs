// The postcards of 1909, broken off at every moment: a teleport, a bike, a menu key, a storm, a winter night. Nothing may stay behind.
import { pause, suite } from './boot.mjs';
import { setup } from './postcardkit.mjs';
import { CARDS } from '../../src/landmarks/postcards/cards';

const t = suite('postcardsoff'), { s, g, B, clean, settle, lift, until } = await setup();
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
t.done();
