import * as THREE from 'three';
import type { Game } from '../game/game';
import type { Room } from '../render/rooms';
import { U } from '../render/materials';
import { LIT, withCourts, type Group } from './courts/data';
import { Hoops } from './courts/hoops';
import { furnish } from './courts/look';
import { Tennis } from './courts/tennis';

/** Beyond this many metres from the paving only the paving is drawn. */
const FAR = 150;

/** Floodlight over a group: a turned box of light around the paving. */
function light(q: Group): Room {
  const c = q.courts[0];
  let a = 1e9, b = -1e9, d = 1e9, e = -1e9;
  for (const o of q.courts) { const k = o.ends; for (const [u, v] of [[k[0], k[2]], [k[1], k[2]], [k[1], k[3]], [k[0], k[3]]]) { const [x, y] = c.local(...o.world(u, v)); a = Math.min(a, x); b = Math.max(b, x); d = Math.min(d, y); e = Math.max(e, y); } }
  const [x, z] = c.world((a + b) / 2, (d + e) / 2), y = c.y(0, 0);
  return { x, z, a: c.a, hx: (b - a) / 2 + 1.4, hz: (e - d) / 2 + 1.4, y0: y - 1, y1: y + 9, color: 0xfff0d6, level: 0, keep: 1 };
}

/** Basketball, tennis and pickleball courts all over the map, and the games on them. */
export function courts(g: Game) {
  const hoops = new Hoops(g), tennis = new Tennis(g);
  withCourts((groups) => {
    for (const q of groups) {
      for (const c of q.courts) { const [a, b, d, e] = c.ends; g.world.clearing([[a - 0.5, d - 0.5], [b + 0.5, d - 0.5], [b + 0.5, e + 0.5], [a - 0.5, e + 0.5]].map(([u, v]) => c.world(u, v))); }
      // Some of the masts were taken for trees by the laser survey.
      for (const [x, z] of q.masts) g.world.clearing([0, 1, 2, 3, 4, 5].map((i) => [x + Math.cos(i * 1.047) * 2.2, z + Math.sin(i * 1.047) * 2.2]), { furniture: false, cars: false });
      g.sites.add({ id: `courts:${q.id}`, x: q.x, z: q.z, r: 'chunk', build() {
        const l = furnish(q), root = new THREE.Group(), ball = hoops.open(q), rally = tennis.open(q), room = q.courts.some((c) => c.flags & LIT) ? light(q) : null;
        root.add(l.near, l.far);
        if (l.nets) root.add(l.nets);
        if (ball) root.add(...ball.meshes);
        if (rally) root.add(...rally.meshes);
        return {
          root, solids: l.solids, floors: l.floors, rooms: room ? [room] : [],
          update: (_dt, dist) => { const near = dist < FAR + q.r; l.near.visible = near; l.far.visible = !near; if (l.nets) l.nets.visible = near; if (room) room.level = 0.62 * U.uNight.value; },
          dispose: () => { ball?.close(); rally?.close(); },
        };
      } });
    }
  });
}
