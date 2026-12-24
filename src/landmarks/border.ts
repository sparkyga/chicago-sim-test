import { chicagoHour } from '../core/clock';
import type { Game } from '../game/game';
import type { Built } from '../game/sites';
import { People } from '../render/people';
import { C } from '../world/classes';
import * as A from './border/art';
import { lake } from './border/lake';
import { canopy, walk } from './border/fronts';
import { Glow } from './border/glow';
import { Racket, talk, Waves, type Hand } from './border/life';
import { close, OUT, point, survey, type Opening, type Side, type Stretch } from './border/line';
import { Loose } from './border/loose';
import { Zone, type Haul } from './border/parts';
import { fast, open, plan, rail, river, side, trail } from './border/zones';
import { Kit } from './exteriors/kit';
import type { StreetLife } from './street/life';
import type { Net } from './street/net';

/** Repeatable random numbers, so that a place looks the same whenever one comes back. */
const dice = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Words over the fast roads, by the number of the opening. */
const GANTRY = [['KENNEDY EXPY', 'WORK NEXT 14 YEARS'], ['LAKE VIEW LEFT', 'EYES ON ROAD'], ['RAMP TO', 'ANOTHER RAMP'], ['DOWNTOWN 5 MIN', 'OR 50'], ['EXPRESS LANES', 'ARE NOT'], ['MERGE LEFT', 'THEN REGRET IT'], ['KEEP RIGHT', 'OR KEEP CALM']];

/** The edge of the map: Chicago is being repaired there. Road works in every street that leads out, fences between the houses,
 *  buoys on the lake. All of it is placed from the map's own data. */
export function border(g: Game) {
  const W = g.world, { openings, stretches } = survey(W, g.atlas), life = (g as unknown as { street: StreetLife }).street, loose = new Loose(g), glow = new Glow(g.stage.scene), men = new People(90, 130, 30);
  const awake: Hand[] = [], waves = new Waves(g, awake), racket = new Racket(g, openings);
  talk(g, openings);
  room(g, openings, stretches);
  g.stage.scene.add(men.root);
  g.each.push((dt) => {
    loose.update(dt); glow.update(dt, g.player.x, g.player.z);
    const h = chicagoHour(g.stage.conditions.time), day = h > 6.5 && h < 18.5;
    for (const a of awake) a.p.hidden = !day && !a.night;
    waves.update(dt); racket.update(dt);
    if (men.all.length) men.update(g.stage.camera.position);
    men.root.visible = men.all.length > 0;
  });
  life.onNet.push((net) => {
    close(net, openings, (x, z) => W.past(x, z)[0]);
    plan(openings);
    lit(g, openings);
    // Nobody strolls in behind the barricades.
    for (let w = 0; w < net.walks; w++) for (const c of [net.wa[w], net.wb[w]]) if (W.past(net.fx[c], net.fz[c])[0] > 3) net.off[w] = 1;
    stretches.forEach((st, i) => g.sites.add({ id: `edge:${i}`, x: st.x, z: st.z, r: 190, build: () => build(g, st, i, net, loose, glow, men, awake) }));
  });
  lake(g, glow);
  Object.assign(g, { border: { openings, stretches, crew: awake } }); // for tests and the console
}

/** At night the masts really light the works: a pool of lamplight on the ground of the wide streets and of some others. */
function lit(g: Game, openings: Opening[]) { for (const o of openings) if (o.plan && ((o.s1 - o.s0) / 2 >= 7.5 || /office|steel|velvet/.test(o.plan.name))) { const [x, z] = point(o.side, (o.s0 + o.s1) / 2 + o.skew * 13, OUT + 13); g.world.lamp(x, z, 17, 190); } }

/** Leave out the parked cars, trees and street furniture where fences and road works stand. */
function room(g: Game, openings: Opening[], stretches: Stretch[]) {
  const W = g.world, ring = (S: Side, s0: number, s1: number, d0: number, d1: number, skew = 0) => [point(S, s0 + skew * (d0 - OUT), d0), point(S, s1 + skew * (d0 - OUT), d0), point(S, s1 + skew * (d1 - OUT), d1), point(S, s0 + skew * (d1 - OUT), d1)];
  for (const o of openings) if (o.way === 'street' || o.way === 'alley') W.clearing(ring(o.side, o.s0 - 0.5, o.s1 + 0.5, OUT - 2.5, OUT + 34, o.skew), { trees: false }); else if (o.way === 'trail') W.clearing(ring(o.side, o.s0 - 2, o.s1 + 2, OUT - 2, OUT + 9, o.skew));
  // A street that leaves at a slant bends, too: no parked cars beside its works either.
  for (const o of openings) if (o.way === 'street' && !o.open && Math.abs(o.skew) > 0.4) W.clearing(ring(o.side, o.s0 - 5, o.s1 + 5, OUT, OUT + 28, o.skew), { trees: false, furniture: false });
  for (const s of stretches) { W.clearing(ring(s.side, s.s0, s.s1, OUT - 1.3, OUT + 1.3), { cars: false }); W.clearing(ring(s.side, s.s0, s.s1, OUT - 4.4, OUT + 3.4), { trees: false, furniture: false }); }
}

function build(g: Game, st: Stretch, i: number, net: Net, loose: Loose, glow: Glow, men: People, awake: Hand[]): Built {
  const W = g.world, S = st.side, k = new Kit(g, st.x, st.z), rnd = dice(977 + i * 7919), h: Haul = { bits: [], lamps: [], crew: [], rnd }, id = `edge:${i}`;
  // +x of a zone points into the city, and its +z is this way along the side:
  const a = Math.atan2(S.nz, -S.nx), dir = Math.sign(S.ux * S.nz - S.uz * S.nx) || 1;
  /** A ramp between concrete walls is only as wide as they leave it. */
  const between = (o: Opening): [number, number] => {
    const walled = (s: number) => { const [x, z] = point(S, s), y = W.surface(x, z).y; if (W.classAt(x, z) !== C.HIGHWAY) return false; const q = W.collision.resolve(x, z, y, y + 1.7, 0.15, 0.3); return !!(q.hx || q.hz); };
    let a = o.s0, b = o.s1;
    for (let e = 0.1; e < 2; e += 0.2) { if (walled(o.s0 + e)) a = o.s0 + e + 0.2; if (walled(o.s1 - e)) b = o.s1 - e - 0.2; }
    return [a, b];
  };
  const zone = (s: number, skew = 0, up = false) => { const [x, z] = point(S, s); return new Zone(k, k.at(x, z, a), h, skew * dir, up); };

  for (const o of st.list) {
    if (o.steep && !o.open) continue;
    const up = o.way === 'fast' || o.way === 'rail', [s0, s1] = o.idle ? between(o) : [o.s0, o.s1], Z = zone((s0 + s1) / 2, o.skew, up), half = (s1 - s0) / 2;
    // The way past is on alternate sides, but not where a bank begins at the edge of the street: a car would squeeze over its foot.
    const lift = (e: number) => { const [x, z] = point(S, (s0 + s1) / 2 + dir * e * (half - 0.4)), [u, w] = point(S, (s0 + s1) / 2); return W.surface(x, z).y - W.surface(u, w).y; };
    let m = o.i % 2 ? 1 : -1;
    if (o.way === 'street' && !o.open && lift(m) > 0.6 && lift(-m) < 0.4) m = -m;
    if (o.way === 'street') { if (o.open) open(Z, o, half, m, lanes(net, o, a, dir)); else side(Z, o, half, m); } else if (o.way === 'alley') side(Z, o, half, m);
    else if (o.way === 'fast') { if (half > 6) fast(Z, o, half, m, lanes(net, o, a, dir), GANTRY[o.i % GANTRY.length]); } else if (o.way === 'rail') rail(Z, o, half, !aloft(g, o)); else if (o.way === 'river') river(Z, o, half, m); else trail(Z, o, half, m);
  }

  // Everything between the houses that is not one of these: a fence, chosen by what it closes off.
  const step = 0.5, n = Math.floor((st.s1 - st.s0) / step), wall = (s: number) => { const [x, z] = point(S, s); k.look(x, z); if (W.classAt(x, z) === C.BUILDING) return true; const y = W.surface(x, z).y; return W.collision.blocked(x, z, y + 0.5, y + 1.3); };
  const busy = (s: number) => st.list.some((o) => (!o.steep || o.open) && s > o.s0 && s < o.s1), free: boolean[] = [], bank = (s: number) => st.list.some((o) => o.steep && !o.open && s > o.s0 - 6 && s < o.s1 + 6);
  for (let q = 0; q <= n; q++) { const s = st.s0 + q * step; free.push(!busy(s) && !wall(s)); }
  let last = '', mural = i * 3, words = i * 2;
  /** Paint for the sheets of a hoarding, dealt out so that neighbours have none in common. */
  const paint = (l: number) => Array.from({ length: Math.max(1, Math.round(l / 4.88)) }, (_, k) => { const t = 'mpwmpmpwp'[(k + i) % 9]; return t === 'm' ? A.MURALS[mural++ % A.MURALS.length] : t === 'w' ? A.WORDS[words++ % A.WORDS.length] : A.PLAIN; });
  for (let q = 0; q <= n;) {
    if (!free[q]) { q++; continue; }
    let e = q;
    while (e < n && free[e + 1]) e++;
    const s0 = st.s0 + q * step - (q ? 0.3 : 0), s1 = st.s0 + e * step + (e < n ? 0.3 : 0), l = s1 - s0;
    q = e + 1;
    if (l < 0.9) continue;
    const mid = (s0 + s1) / 2, seen = new Map<number, number>();
    for (let s = s0; s < s1; s += 1) { const c = W.classAt(...point(S, s)); seen.set(c, (seen.get(c) ?? 0) + 1); }
    if ([...seen].some(([c, v]) => (c === C.LAKE || c === C.RIVER) && v > 2)) continue;
    const cls = [...seen].sort((p, r) => r[1] - p[1])[0][0], [mx, mz] = point(S, mid);
    if (W.surface(mx, mz).water) continue;
    const Z = zone(mid), z0 = -l / 2, z1 = l / 2, next = st.list.find((o) => (o.way === 'street' || o.way === 'alley') && (Math.abs(o.s0 - s1) < 1.2 || Math.abs(o.s1 - s0) < 1.2)), r = rnd();
    const yard = cls === C.LAWN || cls === C.FLOWERS || cls === C.PAVED || cls === C.SIDEWALK, green = cls === C.GRASS || cls === C.MEADOW || cls === C.WOODS || cls === C.PITCH || (cls === C.LAWN && l > 34);
    const graves = mz < -3780 && mx > -1000 && mx < -640;
    let kind: Parameters<Zone['fence']>[0];
    if (graves) kind = 'brick'; else if (green) kind = r < 0.55 ? 'iron' : 'chain'; else if (cls === C.DIRT) kind = 'hoard'; else if (yard && l < 16) kind = next ? (r < 0.6 ? 'chain' : 'screen') : l < 2.2 ? 'iron' : r < 0.36 ? 'iron' : r < 0.72 ? 'wood' : r < 0.88 ? 'hedge' : 'chain'; else kind = r < 0.42 && l > 9 ? 'hoard' : r < 0.7 ? 'chain' : 'screen';
    if (bank(mid)) kind = 'chain';
    if (kind === last && kind === 'wood') kind = 'iron';
    last = kind;
    Z.fence(kind, z0, z1, { art: kind === 'hoard' ? paint(l) : undefined, color: kind === 'screen' ? [0x2f5b43, 0x31496b, 0x33373b][i % 3] : kind === 'wood' ? [0xa47d55, 0x8f7a63, 0xb59a78][Math.floor(r * 30) % 3] : undefined });
    // Where a sidewalk leads into the works, somebody says so. An alley has none.
    let w0 = Infinity, w1 = -Infinity;
    if (next?.way === 'street' && l > 1.2) for (let u = s0; u < s1; u += 0.4) if (W.classAt(...point(S, u)) === C.SIDEWALK && Math.min(Math.abs(u - next.s0), Math.abs(u - next.s1)) < 9) { w0 = Math.min(w0, u); w1 = Math.max(w1, u); }
    const wide = Math.min(2.6, w1 - w0);
    if (wide > 0.8) {
      const at = Math.abs(next!.s1 - s0) < 1.2 ? 1 : 0, z = dir * ((w0 + w1) / 2 - mid), v = next!.i * 2 + at;
      walk(Z, A.WALKS[(v * 5 + (next!.i > 45 ? 1 : 0)) % A.WALKS.length], z, wide, next!.i + at * 2, kind === 'hoard');
      // A covered walkway along the house, where there is one and nothing stands on the pavement.
      const X = [-0.8, -3.2, -5.6, -8, -10.4], clear = (x: number, e: number) => { const [px, , pz] = Z.p.world(x, 0, Z.z(x, z + e)); return W.classAt(px, pz) !== C.BUILDING && !W.collision.blocked(px, pz, W.surface(px, pz).y + 0.4, W.surface(px, pz).y + 2.8); };
      if (v % 7 === 3 && wide > 1.4 && !next!.open && X.every((x) => [-wide / 2, 0, wide / 2].every((e) => clear(x, e)))) canopy(Z, X[0], X[4], z, wide, [0x23503c, 0x31496b, 0x8c3b2e][v % 3], A.banner(['SIDEWALK SHED, 12TH SEASON', 'WATCH YOUR HEAD, AND OURS', 'TEMPORARY SINCE 2009'][v % 3], ['#23503c', '#31496b', '#8c3b2e'][v % 3], '#f1ead8'));
    } else if ((kind === 'chain' || kind === 'screen') && l > 7) { const z = (rnd() - 0.5) * (l - 3), y = Z.under(0, z), T = A.TAGS[Math.floor(rnd() * A.TAGS.length)]; Z.p.frame(); k.S.box(0.04, y + 1.3, z, 0.02, 0.64, 1.1, 0x9aa0a3); Z.p.board(1.06, 0.6, T, 0.06, y + 1.3, z); }
  }

  let t = 0;
  // Built before its ground was there: once more when it is.
  if (k.early.size) k.each.push((dt) => { if ((t += dt) < 0.5) return; t = 0; const here = [...k.early.values()].filter(([x, z]) => W.chunkAt(x, z)).length; if (here === k.early.size || (here && !W.pending)) g.sites.drop(id); });
  const crew = h.crew.map((c) => { const { night = false, ...p } = c, q = men.add(p); awake.push({ p: q, night }); return q; });
  loose.add(id, h.bits); glow.add(id, h.lamps);
  const b = k.built();
  return { ...b, dispose: () => { loose.remove(id); glow.remove(id); for (const p of crew) { men.remove(p); const j = awake.findIndex((w) => w.p === p); if (j >= 0) awake.splice(j, 1); } } };
}

/** Do the rails run on a structure over the street? */
const aloft = (g: Game, o: Opening) => { const W = g.world; return W.floor(o.x, o.z, 1e4).y - W.surface(o.x, o.z).y > 2; };

/** Tells whether a spot of a zone is more than `r` metres from the middle of every lane. */
function lanes(net: Net, o: Opening, a: number, dir: number) {
  const near: number[] = [], L: number[] = [], S = o.side, c = Math.cos(a), s = Math.sin(a);
  net.near(o.x + S.nx * 18, o.z + S.nz * 18, 70, near);
  for (const l of near) for (const w of [l * 2, l * 2 + 1]) { const t0 = net.first(w); for (let t = t0; t0 >= 0 && t < t0 + net.count(w); t++) { const P = net.path(t); for (let i = 1; i < P.n; i++) if (Math.min(Math.abs(P.x[i] - o.x), Math.abs(P.x[i - 1] - o.x)) < 90 || Math.hypot(P.x[i] - P.x[i - 1], P.z[i] - P.z[i - 1]) > 60) L.push(P.x[i - 1], P.z[i - 1], P.x[i], P.z[i]); } }
  return (x: number, z: number, r: number) => {
    const w = z - x * o.skew * dir, X = o.x + x * c + w * s, Y = o.z - x * s + w * c;
    for (let i = 0; i < L.length; i += 4) { const ex = L[i + 2] - L[i], ez = L[i + 3] - L[i + 1], f = Math.max(0, Math.min(1, ((X - L[i]) * ex + (Y - L[i + 1]) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(X - L[i] - ex * f, Y - L[i + 1] - ez * f) < r) return false; }
    return true;
  };
}
