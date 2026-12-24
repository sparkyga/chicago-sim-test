import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, PROP } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { sparks } from '../hunt/keys';
import { best, clock, finish, round, runs, wrap, type Status } from './run';
import { chalkboard, ICONS } from './signs';

/** A loop over South Pond: x, height above the lake, z. Every ring is at least 6 m clear of trees and roofs. */
export const RINGS: [number, number, number][] = [[1482, 13, 312], [1455, 17, 350], [1428, 25, 392], [1470, 38, 428], [1530, 46, 418], [1572, 38, 372], [1566, 26, 322], [1530, 15, 290], [1492, 10, 330], [1440, 11, 322], [1420, 16, 272]];
/** Seconds that count, from the first ring to the last. */
export const RING_LIMIT = 75;
const ID = 'rings', NAME = 'Ring run', RAD = 3.3, BOARD = { x: 1476.6, z: 272.2, a: 2.2 };
const V = RINGS.map((r) => new THREE.Vector3(...r)), AXIS = V.map((v, i) => (V[i + 1] ?? v).clone().sub(V[i - 1] ?? v).normalize());

function hoop(color: number, code: number, w: number, n: number, m: number) { const S = new Shape(); S.tube(Array.from({ length: n + 1 }, (_, i) => [0, Math.sin((i / n) * 6.28319) * (RAD + w), Math.cos((i / n) * 6.28319) * (RAD + w)]), Array(n + 1).fill(w), m, color, code, false); return geometry(S.done()); }

export function rings(g: Game) {
  const W = g.world, R = runs(g);
  let board: ReturnType<typeof chalkboard> | null = null;
  /** The ring to fly through next. -1 while nothing is on. */
  let next = -1, shown = 0;

  g.sites.add({ id: 'job-rings', x: 1490, z: 330, r: 260, build() {
    const y = W.floor(BOARD.x, BOARD.z, 1e4).y, B = new Builder(BOARD.x, y, BOARD.z);
    board = chalkboard(B, 0, 0, 0, BOARD.a, { title: ['RING RUN'], lines: [`${RINGS.length} rings, one jetpack`, `Under ${round(RING_LIMIT)}`], icon: ICONS.rings }, () => { const b = best(g, ID); return b ? `Best ${clock(b)}` : null; });
    // The rings are only in the air for somebody who is about to fly.
    const air = new THREE.Group(), pale = new THREE.InstancedMesh(hoop(0xeef6fa, M.GLOSS, 0.13, 30, 6), PROP, RINGS.length), gold = new THREE.Mesh(hoop(0xffb414, M.LIT, 0.24, 56, 10), PROP), q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), m = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), none = new THREE.Vector3(0, 0, 0);
    air.position.set(-BOARD.x, -y, -BOARD.z); air.add(pale, gold); pale.frustumCulled = false; gold.castShadow = pale.castShadow = false;
    let drawn = -9, t = 0;
    return B.built({ extra: [board.group, air], update(dt) {
      const P = g.player, pack = g.garage.riding && g.garage.def!.kind === 'pack', d = Math.hypot(P.x - BOARD.x, P.z - BOARD.z), near = d < 130;
      t += dt;
      shown += ((next >= 0 || (pack && near && !R.current) ? 1 : 0) - shown) * Math.min(1, dt * 5);
      air.visible = shown > 0.02;
      if (air.visible) {
        const k = next < 0 ? 0 : next;
        if (k !== drawn) { drawn = k; V.forEach((v, i) => pale.setMatrixAt(i, m.compose(v, q.setFromUnitVectors(X, AXIS[i]), i > k ? one : none))); pale.instanceMatrix.needsUpdate = true; }
        gold.visible = k < V.length;
        if (gold.visible) { gold.position.copy(V[k]); gold.quaternion.setFromUnitVectors(X, AXIS[k]); gold.scale.setScalar((1 + 0.035 * Math.sin(t * 4.5)) * Math.min(1, shown * 1.2)); }
      }
      if (d < 2.8 && Math.abs(P.y - y) < 1.5 && g.garage.walking && !pack && !g.act && !R.current) g.prompts.offer({ label: 'Put on the jetpack', dist: d, act: () => { if (g.garage.summon('jetpack')) { P.yaw = Math.atan2(P.x - V[0].x, P.z - V[0].z); g.hud.say(`${g.hud.touch ? 'Up' : 'Space'} climbs, ${g.hud.touch ? 'Down' : 'C'} sinks. The first ring starts the clock.`, 6); } } });
    }, dispose() { board = null; } });
  } });

  const flying = () => g.garage.riding && g.garage.def!.kind === 'pack';
  const was = new THREE.Vector3(), now = new THREE.Vector3(), hit = new THREE.Vector3();
  /** Did the last step go through ring i? 1 yes, -1 past it on the outside, 0 not yet. */
  const through = (i: number) => {
    const a = was.clone().sub(V[i]).dot(AXIS[i]), b = now.clone().sub(V[i]).dot(AXIS[i]);
    if (a < 0 === b < 0) return 0;
    hit.lerpVectors(was, now, a / (a - b));
    const d = hit.distanceTo(V[i]);
    return d < RAD + 0.25 ? 1 : d < 16 ? -1 : 0;
  };
  const pop = (i: number) => { const v = V[i], u = new THREE.Vector3(0, 1, 0).cross(AXIS[i]).normalize(), w = u.clone().cross(AXIS[i]); for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.28, c = Math.cos(a) * RAD, s = Math.sin(a) * RAD; sparks(g).add(v.x + u.x * c + w.x * s, v.y + u.y * c + w.y * s, v.z + u.z * c + w.z * s, 0.42, 0.55); } audio.tone(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][i] / 12), 0.1, 0.5, 'triangle'); };

  g.each.push(() => {
    const P = g.player;
    was.copy(now); now.set(P.x, P.y + 1, P.z);
    if (!g.settled || !g.input.active || R.current || !flying() || Math.abs(P.x - V[0].x) + Math.abs(P.z - V[0].z) > 60 || was.distanceTo(now) > 8) return;
    if (through(0) === 1) begin();
  });

  function begin() {
    let t = 0, missed = 0, e = true;
    const first = !g.quests.has(ID), n = V.length;
    if (!R.start({ id: ID, name: NAME, music: 'race', over: () => { next = -1; }, tick(dt): Status | null {
      const P = g.player, held = g.input.held('KeyE', 'Leave');
      t += dt; missed -= dt;
      // E is spent on "Land first" by the time this runs, so look at the key itself.
      if (!flying() || (held && !e)) { g.hud.say(`${NAME} stopped`, 2.4); return null; }
      e = held;
      const r = through(next);
      if (r === 1) { pop(next); next++; missed = 0; } else if (r === -1) missed = 3;
      if (next >= n) {
        const ok = t <= RING_LIMIT;
        finish(g, ID, NAME, t, ok, ok ? '' : `Under ${round(RING_LIMIT)} counts.`);
        board?.redraw();
        return null;
      }
      const v = V[next];
      if (Math.hypot(P.x - v.x, P.z - v.z) > 240) { g.hud.say(`${NAME} stopped`, 2.4); return null; }
      const dy = v.y - P.y - 1;
      return { time: t, limit: RING_LIMIT, left: `${next + 1} of ${n}`, p: next / n, turn: wrap(P.yaw - Math.atan2(P.x - v.x, P.z - v.z)), hint: missed > 0 ? 'Missed it. Come around again.' : first && t < 9 && Math.abs(dy) > 3 ? (dy > 0 ? 'The next one is higher' : 'The next one is lower') : undefined, hot: missed > 0 };
    } }, true)) return;
    pop(0);
    next = 1;
  }
}
