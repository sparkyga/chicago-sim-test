// The view from behind: how often a trunk hides the player, and that it does not jump about while one walks past trees.
import { boot, pause, suite } from './boot.mjs';
import { PerspectiveCamera } from 'three';
import { Rig } from '../../src/player/camera';
import { C } from '../../src/world/classes';

const t = suite('lens'), s = await boot({ radius: 420, settings: { life: 0 } }), W = s.world; let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** Does a trunk stand on the line from the lens to the player's chest? */
const hides = (cam, x, z, y) => W.collision.columns((x + cam.x) / 2, (z + cam.z) / 2, 3).some((c) => { const vx = cam.x - x, vz = cam.z - z, l = vx * vx + vz * vz, k = ((c.x - x) * vx + (c.z - z) * vz) / l; return c.r >= 0.14 && c.y1 > y + 0.6 && k > 0.12 && k < 0.99 && Math.hypot(c.x - x - vx * k, c.z - z - vz * k) < c.r; });
/** As it would be without looking for trunks. */
class Plain extends Rig { stem() { return false; } }
const make = (Kind) => ({ Kind, hid: 0, inside: 0, jump: 0, short: 0 }), was = make(Plain), now = make(Rig); let n = 0, walks = 0, steps = 0;
for (const [X, Z] of [[-740, -2250], [-1500, -2600], [-2200, -3300], [200, -1700]]) {
  await s.put(X, Z); for (let i = 0; i < 4000 && !W.isReady(X, Z, 170); i++) { W.update(X, Z); await pause(); }
  for (let i = 0, k = 0; i < 8000 && k < 300; i++) {
    const x = X + (rnd() - 0.5) * 300, z = Z + (rnd() - 0.5) * 300, yaw = rnd() * 6.283, g = W.surface(x, z), y = g.y + 1.55; if (g.cls !== C.SIDEWALK || !new Rig(new PerspectiveCamera(), W).clear(x, g.y + 1, z)) continue; k++; n++;
    // Every eighth goes on for ten seconds, straight ahead over open ground: the way back to the lens must not change in a jerk.
    const go = k % 8 === 0 && Array.from({ length: 30 }, (_, q) => q * 0.5).every((f) => { const a = x - Math.sin(yaw) * f, b = z - Math.cos(yaw) * f; return !W.collision.tight(a, b, W.surface(a, b).y + 0.8, W.surface(a, b).y + 1.8, 1.2); }); if (go) walks++;
    for (const o of [was, now]) {
      const cam = new PerspectiveCamera(), rig = new o.Kind(cam, W), p = cam.position; for (let q = 0; q < 3; q++) rig.third(1 / 60, x, y, z, yaw, 0, 3.4, 0.32);
      if (hides(p, x, z, y)) o.hid++; if (W.collision.columns(p.x, p.z, 1).some((c) => c.r >= 0.14 && c.y1 > y && Math.hypot(c.x - p.x, c.z - p.z) < c.r + 0.1)) o.inside++;
      if (!go) continue; rig.cut(); let ox = 0, oz = 0; for (let q = 0; q < 300; q++) { const f = q / 20, a = x - Math.sin(yaw) * f, b = z - Math.cos(yaw) * f; rig.third(1 / 30, a, W.surface(a, b).y + 1.55, b, yaw, 0, 3.4, 0.32); if (o === now) steps++; if (rig.dist < 2.4) o.short++; if (q && Math.hypot(p.x - a - ox, p.z - b - oz) > 0.6) o.jump++; ox = p.x - a; oz = p.z - b; }
    }
  }
}
t.ok(n > 800 && was.hid > 9 && now.hid <= was.hid * 0.35, `a trunk hides the player in ${now.hid} of ${n} views from sidewalks; it would be ${was.hid} if the view did not mind trunks`);
t.ok(now.inside <= was.inside, `the lens is in a trunk or right at one in ${now.inside} (${was.inside})`);
t.ok(walks > 20 && now.jump <= was.jump, `on ${walks} straight walks over open ground the view jumps by more than 0.6 m ${now.jump} times (${was.jump})`);
t.ok(now.short < was.short + steps * 0.04, `and it is closer than 2.4 m for ${((100 * now.short) / steps).toFixed(1)} % of the time (${((100 * was.short) / steps).toFixed(1)})`);
t.done();
