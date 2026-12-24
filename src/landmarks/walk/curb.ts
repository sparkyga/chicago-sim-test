/** Four people at the curb of Addison Street. They are visiting. They wait for a man in a lamp, and he is not there. */
import type { Game } from '../../game/game';
import { dark } from '../../game/news';
import type { Folk, Person } from '../../render/people';
import type { Tale } from './tale';

const WHO: { x: number; z: number; folk: Folk; scale: number }[] = [
  { x: -1157.2, z: -2998.6, scale: 1.04, folk: { skin: 0xf0c8a8, hair: 0xd9c08a, top: 0x5b7f95, low: 0x3a3f46, accent: 0x5b7f95, wear: 0 } }, { x: -1156.3, z: -2998.5, scale: 0.97, folk: { skin: 0xecc3a0, hair: 0xb9a884, top: 0xc9b36a, low: 0x4a4f57, accent: 0xc9b36a, wear: 0 } },
  { x: -1158.1, z: -2998.2, scale: 0.95, folk: { skin: 0xf0c8a8, hair: 0xcaa562, top: 0x8f5a52, low: 0x2f3a4a, accent: 0x8f5a52, wear: 0 } }, { x: -1155.5, z: -2998.1, scale: 1.0, folk: { skin: 0xe9bd98, hair: 0x9a9890, top: 0x6f7d66, low: 0x3c3a36, accent: 0x6f7d66, wear: 0 } },
];
/** Over the street, in single file at first: where they go, and at what pace. */
const OVER = -3016.8, PACE = 1.25, KEY = 'walk:four';

export function curb(g: Game, T: Tale) {
  let on = false, clock = 0, walk = 0, going = false; const extra: (Person | null)[] = [null, null], n = g.store.data.counts;
  const gone = () => !!n[KEY], here = () => on, put = (q: Person, i: number, dt: number) => { const w = WHO[i], go = going ? Math.max(0, walk - i * 0.35) * PACE : 0, z = Math.max(w.z - go, OVER - i * 0.9); q.x = w.x; q.z = z; q.y = g.world.surface(w.x, z).y; q.yaw = 0.05 * (i - 1.5); q.scale = w.scale; void dt; };
  const speak = (i: number, id: string, name: string, lines: string[], after: string[]) => g.locals.add({ id, name, job: 'visiting', x: WHO[i].x, z: WHO[i].z, yaw: 0, folk: WHO[i].folk, scale: WHO[i].scale, when: here, lines: lines.map((l, k) => () => (T.done ? after[k % after.length] : l)), led: (q, dt) => { put(q, i, dt); const l = g.locals.list.find((e) => e.id === id)!; l.x = q.x; l.z = q.z; } });
  speak(0, 'walk-linnea', 'Linnea', ['It does not say walk.', 'There was a man in it. He climbed out.', 'He went north. On the wall. On foot, of course.'], ['It says walk.', 'There are two of them now. That is allowed.']);
  speak(1, 'walk-arvid', 'Arvid', ['It does not say do not.', 'We are visiting. We can wait.', 'There is no car. That is not the question.'], ['Now it says so.', 'We were here for three hours. It was a nice corner.']);
  return {
    frame(dt: number) {
      const P = g.player, d = Math.hypot(P.x + 1157, P.z + 2999);
      if ((clock -= dt) <= 0) { clock = 0.4; const was = on; on = d < 90 && !gone() && g.world.isReady(-1157, -2999, 4) && (going || (dark(g) && (d > 25 || was || clock < 0))); if (!on) { going = false; walk = 0; } for (const i of [2, 3]) { const e = i - 2; if (on && !extra[e]) extra[e] = g.locals.extra({ x: WHO[i].x, y: g.world.surface(WHO[i].x, WHO[i].z).y, z: WHO[i].z, yaw: 0, mode: 'stand', folk: WHO[i].folk, scale: WHO[i].scale, phase: 0.3 * i }); else if (!on && extra[e]) { g.locals.dismiss(extra[e]!); extra[e] = null; } } }
      if (!on || dt <= 0) return;
      for (const e of [0, 1]) if (extra[e]) put(extra[e]!, e + 2, dt);
      // Back at Addison Street the light says walk.
      if (T.done && !going && d < 32) going = true;
      if (going) { walk += dt; if (walk > 40 && d > 45) { n[KEY] = 1; g.store.touch(); } }
    },
  };
}
