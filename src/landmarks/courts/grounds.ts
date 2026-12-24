import * as THREE from 'three';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { WEAR } from '../../render/people';
import { inRing } from '../../world/collision';
import type { Chunk } from '../../world/world';
import { sit } from '../shows/kit';
import type { Court, Group } from './data';
import { cold, type Seat } from './grounds/kit';
import { diversey, throop, waveland } from './grounds/park';
import { BALLPARK, CLARK, type Yard } from './grounds/plan';
import { ballpark, clark } from './grounds/roofs';

/** Corners of a roof in the world. */
const ring = (y: Yard): [number, number][] => { const c = Math.cos(y.a), s = Math.sin(y.a); return y.roof!.map(([u, v]) => [y.x + u * c + v * s, y.z - u * s + v * c]); };

/** The map builder puts boxes on flat roofs by rule, here in the middle of the courts. They go: what stands there is drawn by hand. */
function sweep(c: Chunk, r: Float32Array, box: number[], top: number) {
  if (!c.props || c.x0 > box[1] || c.x0 + 256 < box[0] || c.z0 > box[3] || c.z0 + 256 < box[2]) return;
  const g = c.props.geometry, P = g.getAttribute('position').array, I = g.index!.array, keep: number[] = [], on = (i: number) => P[i * 3 + 1] > top - 0.05 && inRing(r, P[i * 3] + c.x0, P[i * 3 + 2] + c.z0);
  for (let t = 0; t < I.length; t += 3) if (!(on(I[t]) && on(I[t + 1]) && on(I[t + 2]))) keep.push(I[t], I[t + 1], I[t + 2]);
  if (keep.length < I.length) g.setIndex(new THREE.BufferAttribute(I instanceof Uint32Array ? new Uint32Array(keep) : new Uint16Array(keep), 1));
}

/** What stands around the courts: fences, gates, benches and brooms, and the ways up to the two roofs. */
export function grounds(g: Game, groups: Group[]) {
  const W = g.world, find = (x: number, z: number) => groups.find((q) => Math.hypot(q.x - x, q.z - z) < 20), nearest = (q: Group, y: Yard): Court => q.courts.reduce((a, b) => (Math.hypot(a.x - y.x, a.z - y.z) < Math.hypot(b.x - y.x, b.z - y.z) ? a : b));
  /** Where one can sit down, by the place that is there now. */
  const seats = new Map<string, Seat[]>();
  /** Built again when the balls change their colour, and once more when part of the ground was not there yet. */
  const site = (id: string, q: Group, r: number | 'chunk', build: () => Built & { seats: Seat[] }) => g.sites.add({ id: `grounds:${id}`, x: q.x, z: q.z, r, build() {
    const was = cold(), sure = W.isReady(q.x, q.z, 60), b = build(), { update, dispose } = b;
    // Two of them are roofs. There the railing holds, whoever pushes against it with Space: a game is no place to swing over it by accident.
    if (id === 'clark' || id === 'ballpark') for (const q of b.solids?.segs ?? []) q.shut = true;
    let t = 0;
    seats.set(id, b.seats);
    b.update = (dt, d) => { update?.(dt, d); if ((t += dt) < 1) return; t = 0; if ((cold() !== was && !g.act) || (!sure && W.isReady(q.x, q.z, 60))) g.sites.drop(`grounds:${id}`); };
    b.dispose = () => { seats.delete(id); dispose?.(); };
    return b;
  } });
  g.each.push(() => {
    if (!seats.size || g.act || !g.garage.walking || !g.question.root.hidden) return;
    const P = g.player;
    let s: Seat | null = null, far = 1.15;
    for (const l of seats.values()) for (const q of l) { const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < far && Math.abs(q.y - P.y) < 1.3) { far = d; s = q; } }
    if (s) { const q = s; g.prompts.offer({ label: q.label ?? 'Sit down', dist: far + 0.5, act: () => { sit(g, q); q.then?.(); } }); }
  });

  const way = find(600.3, -3361.8), div = find(1410.7, -1563.1), roof = find(1558.2, 1092.5), park = find(-694.8, -3136.7), t12 = find(-824.9, 1252.1), t13 = find(-941, 759);
  if (way) site('waveland', way, 175, () => waveland(g, way));
  if (div) site('diversey', div, 185, () => diversey(g, div));
  if (t12) site('throop', t12, 130, () => throop(g, t12, [{ x: -807.4, z: 1280.2, a: -0.2535, rack: true, jug: true }, { x: -805.2, z: 1247.4, a: 3.17 }, { x: -853, z: 1265.2, a: 3.16, rack: true }]));
  if (t13) site('throop-south', t13, 130, () => throop(g, t13, [{ x: -918.6, z: 757.6, a: -1.06, rack: true, jug: true }, { x: -960.8, z: 754.6, a: 2.08 }]));

  for (const [q, y, build] of [[roof, CLARK, clark], [park, BALLPARK, ballpark]] as const) {
    if (!q) continue;
    const c = nearest(q, y), R = ring(y), flat = new Float32Array(R.flat()), X = R.map((p) => p[0]), Z = R.map((p) => p[1]), box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)], top = c.y(0, 0) - 0.04;
    site(y === CLARK ? 'clark' : 'ballpark', q, 'chunk', () => build(g, c));
    W.clearing(R, { furniture: false, cars: false });
    W.onChunk.push((k, on) => { if (on) sweep(k, flat, box, top); });
  }
  // Trees whose crowns would grow through a stair, over a railing or into the picture of a game.
  for (const [x, z] of [[1560.5, 1126.5], [1571.5, 1126.5], [1547.5, 1127.5], [-683.5, -3128.5], [-696.5, -3128.5], [-704.5, -3141.5]]) W.clearing([[x - 1, z - 1], [x + 1, z - 1], [x + 1, z + 1], [x - 1, z + 1]], { furniture: false, cars: false });

  // Etta waits beside the net, on the side away from the racket, like the other regulars. See `settle` in hosts.ts.
  if (!roof) return;
  const c = nearest(roof, CLARK), [x, z] = c.world(1.6, -c.side * (c.w - 0.6));
  g.locals.add({
    id: 'etta', name: 'Etta', job: 'window cleaner', x, z, y: c.y(0, 0), yaw: c.yaw(1) + 0.9, hours: [8, 21], scale: 0.99,
    folk: { skin: 0x9a6038, hair: 0x2c1f18, top: 0x5f7f92, low: 0x3b4450, accent: 0xb5652f, wear: WEAR.cap },
    lines: [
      'All day I look in through other people\'s windows. Up here there are none, so I play.',
      (q) => { const [a, b] = q.stage.conditions.wind, v = Math.hypot(a, b); return v < 1.5 ? 'No wind today. Suspicious.' : v < 5 ? 'The flag is honest. The weather report is an opinion.' : a > 0 ? 'Aim for Wells Street. It comes down on Clark.' : 'Aim for the lake. It comes down on Dearborn.'; },
      (q) => (q.stage.conditions.snowCover > 0.25 ? 'Nobody wants clean windows in the snow. So I have time, and you have wet shoes.' : 'That jacket has hung there since May. It sees more of the game than I do.'),
      'I drop the squeegee about once a year. People look up for a week after that.',
    ],
  });
}
