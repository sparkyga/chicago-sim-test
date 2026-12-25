import * as THREE from 'three';
import type { Game } from '../game/game';
import type { Room } from '../render/rooms';
import { U } from '../render/materials';
import { Corner, meet, needs, setting } from './courts/corner';
import { LIT, withCourts, type Court, type Group } from './courts/data';
import { grounds } from './courts/grounds';
import { hall } from './courts/hall';
import { Hoops } from './courts/hoops';
import { settle } from './courts/hosts';
import { furnish } from './courts/look';
import { placeOf } from './courts/places';
import { LAY, on, PARKS, pin } from './courts/parks';
import { shine } from './courts/shade';
import { Tennis } from './courts/tennis';

/** Beyond this many metres from the paving only the paving is drawn. */
const FAR = 150;

/** Corners of the paving in the world, `o` metres out. */
const corners = (c: Court, o = 0) => { const [a, b, d, e] = c.ends; return [[a - o, d - o], [b + o, d - o], [b + o, e + o], [a - o, e + o]].map(([u, v]) => c.world(u, v)); };
/** The floodlights reach this far past the paving, and fade out over a bit more. */
const SPILL = 6;
/** Floodlights: a turned box of light on every stretch of paving, softer toward the grass around it and the lamps above. */
function lights(q: Group): Room[] {
  const left = q.courts.filter((c) => c.flags & LIT), out: Room[] = [];
  while (left.length) {
    // Courts that lie close to each other share a box.
    const own = [left.pop()!];
    for (let i = 0; i < own.length; i++) for (let k = left.length - 1; k >= 0; k--) {
      const o = own[i], n = left[k], P = corners(o), touch = (p: Court, C: [number, number][]) => C.some(([x, z], e) => [0, 0.25, 0.5, 0.75].some((f) => p.off(x + (C[(e + 1) % 4][0] - x) * f, z + (C[(e + 1) % 4][1] - z) * f) < 8));
      if (touch(n, P) || touch(o, corners(n))) own.push(...left.splice(k, 1));
    }
    const c = own[0], U = own.flatMap((o) => corners(o).map(([x, z]) => c.local(x, z))), lo = [0, 1].map((e) => Math.min(...U.map((p) => p[e]))), hi = [0, 1].map((e) => Math.max(...U.map((p) => p[e]))), [x, z] = c.world((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2), y = c.y(0, 0);
    out.push({ x, z, a: c.a, hx: (hi[0] - lo[0]) / 2 + SPILL, hz: (hi[1] - lo[1]) / 2 + SPILL, y0: y - 3, y1: y + 11, color: 0xfff0d6, level: 0, keep: 1, soft: SPILL + 2 });
  }
  return out;
}

/** Basketball, tennis and pickleball courts all over the map, and the games on them. */
export function courts(g: Game) {
  const hoops = new Hoops(g), tennis = new Tennis(g);
  shine(g.stage.sun);
  hall(g, (q, p) => tennis.open(q, p));
  withCourts((groups) => {
    grounds(g, groups);
    // The regulars wait beside the net, on the side away from the racket.
    settle(g, (h) => { const c = groups.flatMap((q) => q.courts).find((q) => Math.hypot(q.x - h.x, q.z - h.z) < 6); if (!c) return null; const [x, z] = c.world(1.6, -c.side * (c.w - 0.6)); return { x, z, yaw: c.yaw(1) + 0.9 }; });
    tennis.pins(groups);
    const spots = PARKS.map((p) => pin(p, groups[p.id].courts[p.court])), [{ x, z, look }] = spots;
    g.games.add({ id: 'hoops', name: 'Shooting hoops', say: (n) => `${n} in a row`, medals: [4, 8, 14], x, z, look, spots });
    { const s = PARKS.flatMap((p, i) => { if (!p.crates) return []; const c = groups[p.id].courts[p.court]; return [{ ...spots[i], look: c.world(...on(p, ...LAY.board(p, c))) as [number, number] }]; }); g.games.add({ id: 'crates', name: 'Five crates', say: (n) => `${n} of 30`, medals: [10, 16, 22], top: 27, x: s[1].x, z: s[1].z, look: s[1].look, spots: s }); }
    g.games.add({ id: 'goat', name: 'Goat', say: (n) => `${n} of 6 regulars beaten`, medals: [1, 3, 6], x, z, look, spots });
    meet(g, groups);
    // Room for benches, crates and boards, and for the fences.
    for (const p of PARKS) {
      const c = groups[p.id].courts[p.court], room = (u0: number, v0: number, u1: number, v1: number) => g.world.clearing([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => c.world(...on(p, u, v))), { cars: false }), [bu, bv] = LAY.bench(p, c), [au] = LAY.board(p, c);
      room(bu - 1.6, bv - 1, au + 0.9, bv + 1.1);
      for (const { at } of p.fence ?? []) at.slice(1).forEach(([u, v], i) => { const [a, b] = at[i], l = Math.hypot(u - a, v - b), ku = ((v - b) / l) * 0.6, kv = ((u - a) / l) * 0.6; g.world.clearing([[a - ku, b + kv], [u - ku, v + kv], [u + ku, v - kv], [a + ku, b - kv]].map(([m, n]) => c.world(...on(p, m, n))), { cars: false }); });
    }
    g.quests.add({ id: 'heave', name: 'From another area code', what: 'Scored from 40 feet or farther.', xp: 150, secret: true, hint: 'How far can you throw?' }, { id: 'shaken', name: 'Shaken, not missed', what: 'Scored at Clybourn Park while a train went by.', xp: 150, secret: true, hint: 'One rim in this city does not always hold still.' });
    const later = (f: () => void) => { if (hoops.round) hoops.after.push(f); else f(); };
    hoops.onShot.push((s, y) => {
      if (s.made && s.far >= 12) later(() => g.quests.complete('heave')); else if (s.far >= 9) later(() => g.quests.hint('heave'));
      if (y.rumble() > 0.3) later(() => { if (s.made) g.quests.complete('shaken'); else g.quests.hint('shaken'); });
    });
    for (const q of groups) {
      if (!q.courts.length) continue;
      const place = placeOf(q);
      for (const c of q.courts) g.world.clearing(corners(c, 0.5));
      // Some of the masts were taken for trees by the laser survey.
      for (const [x, z] of q.masts) g.world.clearing([0, 1, 2, 3, 4, 5].map((i) => [x + Math.cos(i * 1.047) * 2.2, z + Math.sin(i * 1.047) * 2.2]), { furniture: false, cars: false });
      g.sites.add({ id: `courts:${q.id}`, x: q.x, z: q.z, r: 'chunk', build() {
        const park = PARKS.find((p) => p.id === q.id), stage = park && setting(g, park, q), l = furnish(q, place.floor === 'clay', stage?.draw), root = new THREE.Group(), extra = park && needs(park), ball = hoops.open(q, extra?.balls, () => corner?.rumble ?? 0, extra?.extra), corner: Corner | null = park && stage && ball ? new Corner(hoops, ball.yard, park, stage) : null, rally = tennis.open(q, place), rooms = lights(q), cold = tennis.cold;
        let on = false; // only a few boxes of light fit into the picture, so these are there only in the dark
        const lamps = (dark: boolean) => { if (dark === on) return; on = dark; if (dark) g.rooms.add(...rooms); else g.rooms.remove(...rooms); };
        root.add(l.near, l.far);
        if (l.nets) root.add(l.nets);
        if (ball) root.add(...ball.meshes);
        if (stage) root.add(stage.page);
        if (rally) root.add(...rally.meshes);
        return {
          root, solids: stage ? { prisms: l.solids.prisms, segs: [...l.solids.segs, ...stage.solids.segs], posts: [...l.solids.posts, ...stage.solids.posts] } : l.solids, floors: l.floors,
          update: (dt, dist) => {
            corner?.update(dt, dist < FAR + q.r);
            if (rally && tennis.cold !== cold && !g.act) { g.sites.drop(`courts:${q.id}`); return; } // other clothes for the partner
            const near = dist < FAR + q.r; l.near.visible = near; l.far.visible = !near; if (l.nets) l.nets.visible = near; if (stage) stage.page.visible = dist < q.r + 40; lamps(U.uNight.value > 0.02); for (const r of rooms) r.level = 0.62 * U.uNight.value;
          },
          dispose: () => { lamps(false); ball?.close(); corner?.dispose(); rally?.close(); },
        };
      } });
    }
  });
}
