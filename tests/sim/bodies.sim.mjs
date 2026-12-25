// A body that meets a thing, in more than one way: over a fence with four kinds of vault, up a wall with either leg first, on and off every vehicle, seats on which nobody freezes, hands that leave the bar and
// are back at once, two strokes in the water. Joints stay joints, nothing twitches, no foot goes through the fence.
import './env.mjs';
import { boot, dice, suite } from './boot.mjs';
import { aboard } from './riding.mjs';
import { Faults } from './faults.mjs';
import { Afloat } from '../../src/anim/afloat';
import { Rest } from '../../src/anim/rest';
import { B, Body } from '../../src/anim/rig';
import { pose } from '../../src/anim/solve';
import { follow } from '../../src/player/climb';
import { climbPose } from '../../src/player/pose';
import { seated } from '../../src/landmarks/shows/kit';
import { Skipper } from '../../src/landmarks/lawn/skipper';
import { Thrower } from '../../src/landmarks/lawn/thrower';
import { AIRMAIL, SLIDE } from '../../src/landmarks/lawn/moves';

const S = suite('bodies'), D = 180 / Math.PI, rnd = dice(7);
const turned = (q, i, x, y, z) => { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], X = 2 * (b * z - c * y), Y = 2 * (c * x - a * z), Z = 2 * (a * y - b * x); return [x + w * X + b * Z - c * Y, y + w * Y + c * X - a * Z, z + w * Z + a * Y - b * X]; };
/** Knees and elbows that bend the wrong way or shut like a knife. */
const bent = (Q) => { for (const s of ['R', 'L']) { const d = turned(Q.q, B[`shin${s}`] * 4, 0, -1, 0), e = turned(Q.q, B[`fore${s}`] * 4, 0, -1, 0), k = Math.atan2(-d[0], -d[1]) * D, l = Math.atan2(e[0], -e[1]) * D; if (k < -2 || k > 165) return `knee ${s} ${k.toFixed(0)}`; if (l < -3 || l > 168) return `elbow ${s} ${l.toFixed(0)}`; } return ''; };

// ---- over and up ----
{
  const hard = [], joints = [], through = [], odd = [], air = [], Q = new Body(), M = new Body();
  /** A climb north over an edge `rise` high, as player.ts makes it. */
  const make = (kind, rise, style, side) => { const far = kind === 'vault' ? 1.45 : kind === 'over' ? 0.85 : 0.58, a = kind === 'vault' ? 0.7 : 0.38, k = (r) => [r * 0.23, rise + 0.02, -a - 0.05]; return { kind, style, side, t: 0, time: 0.5, from: [0, 0, 0], to: [0, kind === 'vault' || kind === 'over' ? 0 : rise, -far], edge: [0, rise, -a], dir: [0, -1], rise, hands: [k(1), k(-1)], feet: [[0, 0, 0], [0, 0, 0]], hold: [0, 0, 0, 0], speed: 2 }; };
  const all = []; for (const rise of [0.6, 0.8, 1, 1.2]) { for (const y of [0, 1, 2, 3]) all.push(['vault', rise, y]); all.push(['step', rise, 0]); } for (const rise of [1.4, 1.9, 2.4]) all.push(['over', rise, 0], ['pull', rise, 0], ['pull', rise, 1], ['water', rise, 0], ['water', rise, 1]);
  for (const [kind, rise, style] of all) {
    const R = make(kind, rise, style, 1), L = make(kind, rise, style, -1), name = `${kind}${style} ${rise}`;
    for (let i = 0; i <= 40; i++) {
      R.t = L.t = i / 40; const p = follow(R); follow(L); pose(Q, climbPose(R, ...p)); pose(M, climbPose(L, ...p));
      const f = bent(Q) || bent(M); if (f && !joints.some((q) => q.startsWith(name))) joints.push(`${name} ${f} at ${R.t.toFixed(2)}`);
      for (const bone of ['foot', 'hand', 'shin', 'fore']) { const r = B[`${bone}R`] * 3, l = B[`${bone}L`] * 3, d = Math.hypot(Q.p[r] - M.p[l], Q.p[r + 1] - M.p[l + 1], Q.p[r + 2] + M.p[l + 2]); if (d > 0.012 && !odd.some((q) => q.startsWith(name))) odd.push(`${name} ${bone} ${(d * 100).toFixed(1)} cm`); }
      // An ankle right over a thin fence is above its top.
      if (kind === 'vault' && style > 0) for (const s of ['R', 'L']) { const b = B[`foot${s}`] * 3, ahead = Q.p[b] - p[2] * 1, y = Q.p[b + 1] + p[1]; if (Math.abs(ahead + R.edge[2]) < 0.03 && y < rise - 0.02 && !through.some((q) => q.startsWith(name))) through.push(`${name} ${s} ${((rise - y) * 100).toFixed(0)} cm under the top at ${R.t.toFixed(2)}`); }
    }
    if (kind === 'vault' && Q.p[B.hips * 3 + 1] > 0.83) hard.push(`${name} hips ${Q.p[B.hips * 3 + 1].toFixed(2)} m`);
    if (kind !== 'water') for (const s of ['R', 'L']) { const y = Q.p[B[`foot${s}`] * 3 + 1]; if (y > 0.17) air.push(`${name} ${s} ${(y * 100).toFixed(0)} cm`); }
  }
  S.ok(!joints.length, `${all.length} ways over and up something, with either side first: knees and elbows bend as they do${joints.length ? `: ${joints.join('; ')}` : ''}`);
  S.ok(!odd.length, `left first is the mirror image of right first${odd.length ? `: ${odd.join('; ')}` : ''}`);
  S.ok(!through.length, `no foot goes through the fence${through.length ? `: ${through.join('; ')}` : ''}`);
  S.ok(!hard.length, `whoever comes down from a fence lands on soft knees${hard.length ? `: ${hard.join('; ')}` : ''}`);
  S.ok(!air.length, `at the end both feet are down${air.length ? `: ${air.join('; ')}` : ''}`);
}

// ---- in the water ----
{
  const f = new Faults(), Q = new Body(), A = new Afloat(); let apart = 0, crawl = 0, n = 0, m = 0;
  for (let i = 0; i < 900; i++) { const v = i < 120 ? 0 : i < 480 ? 2.6 : i < 780 ? 4.6 : 0; A.swim(Q, 1 / 60, v, 0); f.look(Q, null); f.t += 1 / 60; const y = Math.abs(Q.p[B.handR * 3] - Q.p[B.handL * 3]); if (i > 240 && i < 480) { apart = Math.max(apart, y); n++; } if (i > 560 && i < 780) { crawl = Math.max(crawl, y); m++; } }
  const bad = [...f.seen].filter(([k, e]) => k !== 'pop' || e.much > 60).map(([k, e]) => `${k} ${e.much.toFixed(0)} ${e.more} at ${e.t.toFixed(2)}`);
  S.ok(!bad.length, `treading water, breaststroke, crawl and back again flow into each other${bad.length ? `: ${bad.join('; ')}` : ''}`);
  S.ok(n && m && apart < 0.12 && crawl > 0.5, `an easy swim has both arms together (${(apart * 100).toFixed(0)} cm apart), a hurry one after the other (${(crawl * 100).toFixed(0)} cm)`);
}

// ---- on a seat ----
{
  const bad = [], ways = new Set(), bits = new Set(); let longest = 0, moved = 0;
  for (let k = 0; k < 6; k++) {
    const R = new Rest(), Q = new Body(), f = new Faults(), h = 0.36 + 0.045 * k, base = seated(h, 0.05, 0.42); let same = 0, way = -9;
    for (let i = 0; i < 60 * 90 || (k === 5 && ways.size < 6 && i < 60 * 1200); i++) { // the last one stays until every way has been seen
      const p = R.pose(1 / 60, base, k % 2 ? 'free' : 'tight'); pose(Q, p); f.look(Q, null); f.t += 1 / 60; const e = bent(Q); if (e && !bad.includes(e)) bad.push(e);
      if (R.way !== way) { way = R.way; ways.add(way); longest = Math.max(longest, same); same = 0; } same += 1 / 60; if (R.bit) bits.add(R.bit);
      const x = p.hands[0][0]; moved = Math.max(moved, Math.abs(x - base.hands[0][0]));
    }
    for (const [n, e] of f.seen) if (n !== 'arm in a thigh' && n !== 'frozen' /* the breath comes from the avatar */ && (n !== 'pop' || e.much > 50) && !(n.endsWith('in the trunk') && e.much < 7)) bad.push(`${n} ${e.much.toFixed(0)} ${e.more}`);
  }
  S.ok(!bad.length, `nine minutes on seats of all heights without a twitch${bad.length ? `: ${[...new Set(bad)].join('; ')}` : ''}`);
  S.ok(ways.size === 6 && bits.size >= 3 && longest < 40, `they sit in ${ways.size} ways, never longer than ${longest.toFixed(0)} s in one, and do ${bits.size} small things in between`);
  const R = new Rest(), Q = new Body(), base = seated(0.45); let most = 0; for (let i = 0; i < 3600; i++) { pose(Q, R.pose(1 / 60, base, 'free', { face: 0, look: 0 }, true)); most = Math.max(most, Math.abs(Q.p[B.neck * 3]), 0); } const lean = most;
  for (let i = 0; i < 3600; i++) pose(Q, R.pose(1 / 60, base, 'still', null));
  S.ok(lean < 0.09 && Math.abs(Q.p[B.handR * 3] - base.hands[0][0]) < 0.04, `through one’s own eyes the head stays where it is (${(lean * 100).toFixed(1)} cm), and hands that belong somewhere stay there`);
}

// ---- after a throw ----
{
  const long = { stone: 0, bag: 0 }, ends = { stone: new Set(), bag: new Set() }, stuck = [];
  for (let k = 0; k < 60; k++) {
    const M = new Skipper(), wait = 0.4 + (k % 12) * 0.5; M.mode = 'ready'; for (let i = 0; i < 30; i++) M.back(i / 60, 1 / 60); M.go(); let t = 0, lunge = 0, told = false;
    for (; t < 14 && M.mode !== 'pick'; t += 1 / 60) { M.update(1 / 60); if (M.mode === 'out') lunge += 1 / 60; if (M.mode === 'mood') ends.stone.add(M.play.motion); if (!told && t > wait) { M.rest([1, -1, 0][k % 3], k % 3 === 2); told = true; } }
    long.stone = Math.max(long.stone, lunge); if (t >= 14) stuck.push(`stone after ${wait} s in ${M.mode}`);
    const T = new Thrower({ slide: SLIDE, air: AIRMAIL }); T.reset(); for (let i = 0; i < 40; i++) { T.back(i / 60, 1 / 60); T.update(1 / 60); } T.go(); let up = 0; told = false;
    for (t = 0; t < 14 && (T.mode !== 'ready' || t < 0.1); t += 1 / 60) { T.update(1 / 60); if (T.mode === 'out' && (T.play.motion === SLIDE || T.play.motion === AIRMAIL)) up += 1 / 60; if (T.mode === 'mood') ends.bag.add(T.play.motion); if (!told && t > wait) { T.rest([1, -1, -1][k % 3], k % 3 === 2); told = true; } }
    long.bag = Math.max(long.bag, up); if (t >= 14) stuck.push(`bag after ${wait} s in ${T.mode}`);
  }
  S.ok(long.stone < 1.1 && long.bag < 0.6 && !stuck.length, `nobody stays in the finish of a throw until it is decided: ${long.stone.toFixed(2)} s with a stone, ${long.bag.toFixed(2)} s with a bag${stuck.length ? `; stuck: ${stuck.join(', ')}` : ''}`);
  S.ok(ends.stone.size >= 6 && ends.bag.size >= 5, `and it is taken in ${ends.stone.size} and ${ends.bag.size} ways`);
}

// ---- on something with wheels ----
{
  const s = await boot({ save: { xp: 1e6, door: true } }), G = s.garage, R = s.game.aboard, H = R.habit, bad = [], late = [], ways = {}, keys = (...on) => { for (const k of ['KeyW', 'KeyA', 'KeyE']) s.input.set(k, on.includes(k)); };
  for (const id of ['bike', 'scooter', 'moped', 'goat']) {
    await aboard(s, id); keys(); const Q = s.game.avatar.body, seen = new Set(), f = new Faults(); let i = 0;
    for (; i < 150 * 60 && seen.size < 4; i++) { s.frame(1 / 60); if (H.what) seen.add(H.what); f.look(Q, null); f.t += 1 / 60; const e = bent(Q); if (e && !bad.includes(`${id} ${e}`)) bad.push(`${id} ${e}`); }
    for (const [n, e] of f.seen) if (n === 'pop' && e.much > 30) bad.push(`${id} pop ${e.much.toFixed(0)} ${e.more}`);
    if (seen.size < 4) bad.push(`${id} only ${[...seen].join(' ')}`);
    // A hand is away, and there is something to do: how long until it holds the bar again?
    H.stop(); H.wait = 0; s.run(0.1); H.begin('shake', 1); for (let k = 0; k < 90 && H.k < 1; k++) s.frame(1 / 60); keys('KeyW', 'KeyA'); let t = 0; for (; H.what && t < 1; t += 1 / 60) s.frame(1 / 60); keys(); if (t > 0.25) late.push(`${id} ${t.toFixed(2)} s`);
    // Another way to get on and off now and then.
    const c = G.current.model.craft; ways[id] = new Set(); for (let k = 0; k < 14 && ways[id].size < 1 + (c.also?.length ?? 0); k++) { keys('KeyE'); s.frame(1 / 60); keys(); s.run(1.6); if (!G.riding) { keys('KeyE'); s.frame(1 / 60); keys(); s.run(0.1); } ways[id].add(R.plan); s.run(1.2); }
  }
  S.ok(!bad.length, `waiting on a vehicle: they look around, shake out a hand, tap their fingers, and nothing twitches${bad.length ? `: ${bad.join('; ')}` : ''}`);
  S.ok(!late.length, `the hand is back on the bar within a quarter of a second${late.length ? `: ${late.join('; ')}` : ''}`);
  { // down with the jetpack: the faster, the deeper
    const low = []; for (const up of [1.2, 13]) { await aboard(s, 'jetpack'); const v = G.current; v.y = s.world.floor(v.x, v.z, v.y + 0.3).y + up; v.vy = 0; v.grounded = false; s.input.set('KeyC', true); for (let i = 0; i < 300 && !v.grounded; i++) s.frame(1 / 60); let h = 9; for (let i = 0; i < 40; i++) { s.frame(1 / 60); h = Math.min(h, s.game.avatar.body.hips[1]); } s.input.set('KeyC', false); low.push(h); }
    S.ok(low[1] < 0.72 && low[0] > low[1] + 0.08, `with the jetpack the knees give as one comes down: hips at ${low.map((h) => (h * 100).toFixed(0)).join(' and ')} cm, slowly and fast`);
  }
  const one = Object.entries(ways).filter(([, w]) => w.size < 2).map(([id]) => id); S.ok(!one.length, `there are two ways onto each${one.length ? `, but not ${one.join(', ')}` : ''}`);
}
void rnd;
S.done();
