// Made-up players in the real game, with its waters, shadows and shores:   node .v2/tools/fishing/go.mjs .v2/tools/fishing/ingame.mjs lure 1578.8 -1108 -1.57 [minutes] [time]
import { boot, dice } from '@/tests/sim/boot.mjs';
import { bell } from '@/src/landmarks/fishing/odds';
import { FIGHT, KNOW, worker } from '@/tests/sim/anglers.mjs';
const [way = 'bobber', x = '1893.9', z = '214.5', yaw = '-2.75', minutes = '12', time = '2026-12-23T15:00:00-06:00'] = process.argv.slice(2), rnd = dice(7);
const s = await boot({ radius: 200, time, save: { hoods: ['The lakefront', 'Lake Michigan', 'Lincoln Park'], fish: { casts: 300, landed: 90, got: { five: 1, kinds5: 1, ten: 1 }, rod: 'spin', tackle: way } } }), F = s.game.fishing, L = s.store.data.fish; for (const q of ['perch', 'goby', 'coho', 'brown', 'drum', 'rockbass', 'shad', 'bluegill', 'largemouth', 'smallmouth', 'laker', 'burbot', 'steelhead', 'crappie', 'pike', 'pumpkin', 'alewife']) L.kinds[q] ??= { n: 1, len: 1, lb: 1, at: 1 };
for (const who of ['careless', 'average', 'good']) {
  const B = FIGHT[who]; await s.put(+x, +z, +yaw); s.run(3); s.tap('KeyE'); s.run(2); const a = F.angler; if (!a) { console.log('no rod', s.game.prompts.current?.label); break; }
  const n0 = L.landed, l0 = L.lost, xp0 = s.store.data.xp; let hold = false, react = 0, seen = [], lean = 0, work = null, style = 'steady', want = 0.6, idle = 0, follows = 0, fresh = false, waited = 0, fought = 0, turn = 0, T = 0, sat = 0;
  for (let i = 0; i < +minutes * 3600; i++) {
    T += 1 / 60; const p = a.phase; if (p !== 'fight') { seen = []; if (p !== 'round') lean = 0; }
    if (p === 'ready') { hold = (idle += 1 / 60) > B.idle; if (hold) { want = 0.35 + 0.6 * rnd(); const sp = F.shoal.spots.find((q) => q.kind !== 'weeds' && !q.gone && q.life - q.t > 6); if (sp && rnd() < B.sign) { s.player.yaw = Math.atan2(s.player.x - sp.x, s.player.z - sp.z); want = Math.min(0.97, Math.max(0.05, (Math.hypot(sp.x - s.player.x, sp.z - s.player.z) - 3.5) / 16.5)); } } }
    else if (p === 'load') { idle = 0; if (a.power >= want - 0.03 || a.t > 1.4) { hold = false; fresh = true; work = worker(rnd); } }
    else if (p === 'wait') { waited += 1 / 60; if (F.seat >= 0) sat += 1 / 60; if (a.biting) { react ||= Math.max(0.17, B.react[0] + B.react[1] * bell(rnd)); hold = a.t - a.plan.at > react; } else { react = 0; hold = false; } }
    else if (p === 'swim') { if (fresh) { fresh = false; style = a.swim.who && rnd() < KNOW[who === 'careless' ? 'newcomer' : who][0] ? a.swim.who.taste : 'steady'; if (a.swim.who) follows++; } hold = work(a.swim, style, 1 / 60); }
    else if (p === 'round') { if ((turn -= 1 / 60) <= 0) { lean = lean > 0 ? -1 : 1; turn = 0.5; } hold = false; }
    else if (p === 'fight') { fought += 1 / 60; react = 0; seen.push([a.tension, a.fish.dir, a.fish.move.name, a.limit]); const q = seen[Math.max(0, seen.length - 1 - Math.round(B.lag * 60))]; if (B.hi > 9) hold = true; else if (q[0] > q[3] - 1 + B.hi || q[2] === 'jump') hold = false; else if (q[0] < Math.min(B.lo, q[3] - 0.32)) hold = true; lean = B.lean ? -q[1] : 0; }
    else hold = false;
    s.input.set('Space', hold); s.input.set('KeyA', lean < 0); s.input.set('KeyD', lean > 0); s.frame(); if (!F.angler) { console.log('gone after', T.toFixed(0), 's'); break; }
  }
  for (const k of ['Space', 'KeyA', 'KeyD']) s.input.set(k, false); if (F.angler) s.tap('KeyE'); s.run(0.4);
  const h = 60 / +minutes; console.log(`${way} ${who.padEnd(8)} ${((s.store.data.xp - xp0) * h).toFixed(0)} XP an hour, ${((L.landed - n0) * h).toFixed(0)} landed, ${((L.lost - l0) * h).toFixed(0)} lost, waits ${(waited / T * 100).toFixed(0)}% (sits ${(sat / T * 100).toFixed(0)}%), fights ${(fought / T * 100).toFixed(0)}%${way === 'lure' ? `, a follower every ${(T / Math.max(1, follows)).toFixed(0)} s` : ''}`);
}
process.exit(0);
