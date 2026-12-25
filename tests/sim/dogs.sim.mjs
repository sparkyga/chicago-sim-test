// Dogs on a leash: with their person, never farther than the leash is long, out of walls, on feet that hold still, and with a mind of their own.
import { boot, dice, pause, suite } from './boot.mjs'; // first: it brings the pretend browser
import { Quaternion, Vector3 } from 'three';
import { B } from '../../src/anim/rig';
import { WEAR } from '../../src/render/people';

Math.random = dice(+(process.env.SEED ?? 5));
const t = suite('dogs'), s = await boot({ radius: 420, save: { tutorial: true } }), { game, player: P, world: W, conditions: sky } = s, F = game.animals, all = F.dogs.all;
await pause(300); // the net of streets and sidewalks
const go = async (x, z) => { sky.time = new Date('2026-06-21T13:00:00-05:00'); await s.go(x, z); for (let i = 0; i < 900 && !W.isReady(P.x, P.z, 260); i++) { s.frame(); await pause(2); } F.fresh = true; s.run(0.5); };
const step = (x, z) => { P.x = x; P.z = z; P.y = W.surface(x, z).y; P.vx = P.vy = P.vz = 0; F.last = [x, z]; };
const away = (q, x = P.x, z = P.z) => Math.hypot(q.x - x, q.z - z), walked = () => all.filter((d) => !d.post).sort((a, b) => away(a.c) - away(b.c));
/** Walk to a place, quickly but without a jump. */
const walk = (x, z, each = () => {}) => { const n = Math.ceil(Math.hypot(x - P.x, z - P.z) / 1.5), x0 = P.x, z0 = P.z; for (let i = 1; i <= n; i++) { step(x0 + ((x - x0) * i) / n, z0 + ((z - z0) * i) / n); s.run(1 / 30, each); } };
/** Somebody who walks by gets a dog: who has one is a matter of luck otherwise. */
const lend = (ok = () => true) => { const f = game.street.walkers.all.filter((f) => f.p.mode === 'walk' && !f.way && !(f.p.folk.wear & (WEAR.bag | WEAR.tray)) && away(f.p) < 140 && !all.some((d) => d.who === f) && ok(f)).sort((a, b) => away(a.p) - away(b.p))[0]; if (!f) return null; const d = F.dogs.join(f); all.push(d); return d; };
/** Where the shoes of somebody touch the ground: heel, ball and tip of the right and the left one, in the world. */
const V = new Vector3(), U = new Vector3(), Q = new Quaternion(), UP = new Vector3(0, 1, 0);
const soles = (b, p) => ['R', 'L'].map((e) => [['foot', -0.062, -0.075], ['foot', 0.115, -0.075], ['toe', 0.07, -0.03]].map(([j, x, y]) => { V.set(x, y, 0).applyQuaternion(Q.fromArray(b.w, B[j + e] * 4)).add(U.fromArray(b.p, B[j + e] * 3)).multiplyScalar(p.scale).applyAxisAngle(UP, p.yaw + Math.PI / 2); return [p.x + V.x, p.y + V.y, p.z + V.z]; }));
/** How long a leg is now, as a share of its bones. */
const stretch = (B, l) => { const d = (i, j) => Math.hypot(...[0, 1, 2].map((e) => l.p[i][e] - l.p[j][e])), A = B.at(l.j[1], ...l.p[1]), a = [A.x, A.y, A.z], C = B.at(l.j[4], ...l.p[4]); return Math.hypot(C.x - a[0], C.y - a[1], C.z - a[2]) / (B.size * (d(1, 2) + d(2, 3) + d(3, 4))); };

// ------------------------------------------------------------------ on a walk --
// The player walks along at eight meters and watches one of them.
const read = new Map(); let reads = 0, lone = 0, pull = 0;
const bad = {}, note = (k, w) => { (bad[k] ??= []).push(w); }, told = () => Object.entries(bad).map(([k, l]) => `\n     ${k} ${l.length}x, ${l[0]}`).join(''), minds = new Set(); let looks = 0, most = 0, folk = 0, held = 0, shoe = 0, pairs = 0, where = '', over = -9, close = 9, slide = 0, short = 0, turn = 0, long = 0, hangs = 0, paws = 0;
for (const [x, z] of [[-307, -2215], [1480, 480], [-1430, 1816], [-307, -2215], [860, -3210], [1480, 480]]) {
  if (paws > 4000 && read.size > 2 && ['heel', 'ahead', 'sniff'].every((m) => minds.has(m))) break;
  await go(x, z); const last = new Map(); let f = 0, it = null;
  s.run(28, () => {
    if (f++ % 60 === 30) { if (walked().filter((d) => away(d.c) < 90).length < 4) lend(); if (!walked().some((d) => d.who.mate)) lend((f) => f.mate); }
    if (!all.includes(it)) it = walked()[0] ?? null;
    if (it) { const a = Math.atan2(P.z - it.c.z, P.x - it.c.x), r = away(it.c); if (r > 8) step(P.x - Math.cos(a) * Math.min(r - 8, 0.2), P.z - Math.sin(a) * Math.min(r - 8, 0.2)); s.face(it.c.x, it.c.z); }
    most = Math.max(most, all.length);
    for (const d of all) {
      d.nose = Math.min(d.nose, 4); // more curious than they are, or there would be too little to look at
      if (d.mind === 'read' && d.reads > 0.5) { const k = d.at, e = read.get(k) ?? 0; read.set(k, e + 1 / 60); pull = Math.max(pull, d.reads); reads++; if (Math.hypot(d.who.vx, d.who.vz) > 0.1) lone++; }
      const c = d.c, p = d.who.p, D = away(c, p.x, p.z), S = c.body.S, o = last.get(d), at = `${d.kind} at ${c.x.toFixed(1)}, ${c.z.toFixed(1)}, ${d.mind}`; looks++; minds.add(d.mind);
      if (![c.x, c.y, c.z, c.yaw, ...S.x].every(Number.isFinite)) { note('nowhere', at); continue; }
      if (D - d.long > over) { over = D - d.long; where = at; } close = Math.min(close, D);       // On a step its height follows within a few frames. Whatever lasts a tenth of a second is wrong.
      const y = W.surface(c.x, c.z), odd = W.collision.blocked(c.x, c.z, c.y + 0.1, c.y + 0.3) ? 'in a wall' : y.water ? 'on the water' : Math.abs(F.land.ground(c.x, c.z, c.y + 0.1) - c.y) > 0.15 ? 'above or below the ground' : null, times = odd ? (o?.times ?? 0) + 1 : 0; if (times === 6) note(odd, at);
      const near = away(c) < 11 && F.view.shows(c.x, c.y, c.z, 0.3) ? (o?.near ?? 0) + 1 : 0; // close enough to see its paws; farther off bones are worked out less often
      if (o && o.n > 30) { // the first moments are spent finding its feet
        turn = Math.max(turn, Math.abs(Math.atan2(Math.sin(c.yaw - o.yaw), Math.cos(c.yaw - o.yaw))) * 60); if (away(c, o.x, o.z) * 60 > 6) note('jumps', at);
        for (let i = 0; i < 4; i++) if (S.down[i] && o.down[i]) slide = Math.max(slide, Math.hypot(S.x[i] - o.fx[i], S.z[i] - o.fz[i]));
        if (near > 30) { paws++; for (const l of c.body.k.legs) long = Math.max(long, stretch(c.body.P, l)); short = Math.max(short, c.body.strain); if (c.body.strain > 0.05 * c.body.tall) hangs++; }
      }
      // Its person walks like everybody else, on feet that stay where they are, and has the leash in a closed hand.
      const A = d.post ? null : game.street.walkers.people.acts.get(p), steps = A?.walks && A.mover, T = steps && F.view.shows(p.x, p.y + 0.9, p.z, 1) /* behind the camera people move only every third frame, see `behind` in render/people.ts */ ? { sole: soles(A.body, p), nail: A.mover.feet.map((F) => (F.down ? F.X + 7 * F.Z : null)), went: [[0, 0], [0, 0]] } : null;
      let floats = 0; if (A && (o?.seen ?? 0) > 60) {
        folk++; floats = Math.hypot(d.who.vx, d.who.vz) > 0.5 && !steps ? (o?.floats ?? 0) + 1 : 0; if (floats === 6) note('its person floats along', at); // somebody who stands is looked at every fourth frame only, so the first step may come a little late
        F.dogs.palm(p, d.hand, V); if (A.pull > 0.95 && A.grips[d.hand] > 0.8 && V.y - p.y > 0.7 * p.scale && V.y - p.y < 1.15 * p.scale) held++;
        if (T && o.T) for (const i of [0, 1]) if (T.nail[i] !== null && T.nail[i] === o.T.nail[i]) { const q = o.T.sole[i], k = q.reduce((a, e, n) => (e[1] < q[a][1] ? n : a), 0), w = (T.went[i] = [o.T.went[i][0] + T.sole[i][k][0] - q[k][0], o.T.went[i][1] + T.sole[i][k][2] - q[k][2]]); shoe = Math.max(shoe, Math.hypot(...w)); } // whichever point is the lowest carries the weight
      }
      // Two who walk together have it on their free side, and nobody takes it into a shop or onto a bus.
      if (d.who.way) note('its person is on an errand', at); const by = d.who.mate ? away(c, d.who.mate.x, d.who.mate.z) : 9; if (by < 9) pairs++; const tread = by < 0.3 ? (o?.tread ?? 0) + 1 : 0; if (tread === 6) note('walks into the companion', at);
      last.set(d, { tread, floats, seen: A ? (o?.seen ?? 0) + 1 : 0, T, times, near, n: (o?.n ?? 0) + 1, x: c.x, z: c.z, yaw: c.yaw, down: [...S.down], fx: [...S.x], fz: [...S.z] });
    }
  });
}
t.ok(read.size >= 3 && lone <= 0.12 * reads && pull < 8.5, `dogs stop where dogs stop: ${read.size} times at a tree, a hydrant or a lamp, ${(reads / 60 / Math.max(1, read.size)).toFixed(1)} s each, ${pull.toFixed(1)} s at most, and their person waits (${lone} of ${reads} pictures they walk on)`);
t.ok(looks > 3000 && pairs > 300 && !Object.keys(bad).length && ['heel', 'ahead', 'sniff'].every((m) => minds.has(m)), `${looks} looks at up to ${most} dogs at a time, ${pairs} with a pair of people: they heel, pull and sniff (${[...minds].join(', ')}), and none is in a wall, on the water or in the air${told()}`);
t.ok(folk > 500 && held > 0.97 * folk && shoe < 0.03, `whoever walks a dog walks like everybody else and holds the leash (${((100 * held) / folk).toFixed(1)} % of ${folk} looks; a shoe slides ${(shoe * 100).toFixed(1)} cm in one step at most)`);
// It may pull out the arm of its person by a hand's breadth when it has to go round something.
t.ok(over < 0.15 && close > 0.2, `no leash is longer than it is (over by ${(Math.max(0, over) * 100).toFixed(1)} cm${over > 0.02 ? `, ${where}` : ''}), nobody walks through their dog (${close.toFixed(2)} m)`);
t.ok(slide < 0.005 && turn < 6, `feet that carry weight hold still (${(slide * 100).toFixed(2)} cm), nobody turns faster than ${turn.toFixed(1)} rad/s`);
t.ok(paws > 1000 && long < 1.08 && hangs < 0.03 * paws, `seen from close by, no leg is longer than ${(long * 100).toFixed(0)} % of itself; below a curb a paw hangs in the air in ${((100 * hangs) / paws).toFixed(2)} % of ${paws} looks (${(short * 100).toFixed(1)} cm at most)`);

// -------------------------------------------------- somebody stops, somebody comes --
{
  // Somebody with room around them, who stands still when told to: people on a crossing do not.
  await go(-307, -2215); let d = null; const tried = new Set(), still = (w) => { w.pace = 0; w.p.speed = 0; };
  for (let i = 0; i < 25 && !d; i++) {
    let c = null; s.run(4, () => !!(c = lend((f) => !tried.has(f) && F.land.free(f.p.x, f.p.z, 0.9)))); if (!c) { tried.clear(); continue; }
    tried.add(c.who); s.run(2, () => still(c.who)); const room = Math.hypot(c.who.vx, c.who.vz) < 0.1 && F.land.free(c.who.p.x, c.who.p.z, 0.9); // asked from afar: next to the player people are solid themselves
    if (room) walk(c.who.p.x + 9, c.who.p.z + 3, () => still(c.who)); if (room && all.includes(c)) d = c; else if (all.includes(c)) all.splice(all.indexOf(c), 1);
  }
  const w = d?.who, moods = new Set(), said = new Set(), stay = () => { still(w); moods.add(d.c.mood); said.add(d.mind); };
  if (d) s.run(16, stay);
  t.ok(d && all.includes(d) && said.has('wait') && moods.has('sit') && away(d.c, w.p.x, w.p.z) < 1.2, `its person stops: ${d?.kind} waits and sits down beside them (${[...moods].join(', ')})`);
  if (d) { walk(w.p.x + 2, w.p.z + 0.5, stay); said.clear(); let wag = 0; s.run(14, () => { stay(); wag = Math.max(wag, d.c.body.wag); }); t.ok(said.has('greet') && wag > 0.1, `the player stands there: it comes and wags its tail (${[...said].join(', ')})`); }
  if (d) { said.clear(); for (let i = 0; i < 60; i++) { step(w.p.x - 9 + i * 0.3, w.p.z + 1.6); P.vx = 9; s.run(1 / 30, stay); } t.ok(said.has('shy') || d.mind === 'shy', `somebody rushes past: it hides behind its person (${[...said].join(', ')})`); }
}

// ------------------------------------------------------------- one that has a place --
{
  await go(792, -2809); const it = () => all.find((q) => q.post), far = () => { const d = it(); return d ? away(d.c, d.who.p.x, d.who.p.z) : 9; }; let worst = 0; s.run(20, () => !!it()); s.run(8, () => { worst = Math.max(worst, far()); });
  const there = !!it(); game.settings.life = 0; s.run(3); const still = !!it() && all.every((q) => q.post); game.settings.life = 1;
  await go(-307, -2215); s.run(1.5);
  t.ok(there && worst < 2.2 && still && !it(), `the neighbour's dog stays beside its person (${worst.toFixed(2)} m), with no street life as well, and only there`);
}
t.done();
