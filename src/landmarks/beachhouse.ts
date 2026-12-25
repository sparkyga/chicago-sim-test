import * as THREE from 'three';
import { part } from '../core/part';
import { ANKLE, type Pose } from '../game/avatar';
import type { Game } from '../game/game';
import { geometry } from '../render/models';
import { U } from '../render/materials';
import { Shape } from '../world/build/shape';
import { C } from '../world/classes';
import { Helm, pedestal, wheel } from './beachhouse/helm';
import { decks, front, funnels, litWall } from './beachhouse/hull';
import { builder, CEIL, half, loop, SHIP } from './beachhouse/plan';
import { CHAIRS, LADDER, sand, TOWELS } from './beachhouse/sand';
import type { Spot } from './beachhouse/season';
import { repave } from './ground';
import { Prints, roomy, seated, sit, warm } from './shows/kit';

/** What comes when somebody is near. */
const ROOMS = part(() => import('./beachhouse/rooms'), (m) => m), SEASON = part(() => import('./beachhouse/season'), (m) => m), TOP = part(() => import('./beachhouse/topside'), (m) => m);

const WALLS = litWall();
/** Sitting on the ground with the legs out. */
const ground = (): Pose => ({ hip: [-0.12, 0.155, 0], lean: -0.16, look: 0.1, twist: 0, hands: [[-0.3, 0.06, 0.3], [-0.3, 0.06, -0.3]], feet: [[0.46, ANKLE, 0.13], [0.58, ANKLE - 0.02, -0.11]], toe: [0.35, 0.4], bend: [[-1, 0.2, 0.6], [-1, 0.2, -0.6]] });
const lounging = (h: number): Pose => ({ hip: [-0.1, h + 0.13, 0], lean: -0.62, look: 0.5, twist: 0, hands: [[0.02, h + 0.3, 0.27], [0.02, h + 0.3, -0.27]], feet: [[0.66, h + 0.14, 0.09], [0.7, h + 0.13, -0.08]], toe: [0.5, 0.45], bend: [[-0.7, -0.6, 0.9], [-0.7, -0.6, -0.9]] });

/** North Avenue Beach House: a public building in the shape of a lake steamer, and the beach around it. */
export function beachhouse(g: Game) {
  const B0 = builder(), helm = new Helm(g, B0);
  // Mapped trees that would grow through the hull.
  g.world.clearing(loop().filter((_, i) => i % 3 === 0).map((e) => { const [x, , z] = B0.world(e.x + e.nx * 4.5, 0, e.z + e.nz * 4.5); return [x, z] as [number, number]; }), { trees: true, furniture: false, cars: false });
  // The map has lawn right up to the walls. There it is sand toward the lake and pavement toward the park.
  const round = (s: number, w: (x: number) => number, x0: number, x1: number) => { const X = Array.from({ length: 25 }, (_, i) => x0 + ((x1 - x0) * i) / 24); return [...X.map((x) => [x, 0]), ...X.reverse().map((x) => [x, s * w(x)])].map(([x, z]) => { const [a, , b] = B0.world(x, 0, z); return [a, b] as [number, number]; }); };
  repave(g, round(1, (x) => half(x) + 13.5 + Math.sin(x * 0.11) * 1.2, -78, 60), { [C.GRASS]: C.SAND, [C.PLAZA]: C.SAND }); repave(g, round(-1, (x) => 2 + (half(x) + 6.5) * Math.sqrt(Math.max(0, 1 - (x / 57.5) ** 4)), -57, 57), { [C.GRASS]: C.PLAZA }); repave(g, round(-1, (x) => 13 + Math.sin(x * 0.17) * 2, -78, -44), { [C.GRASS]: C.SAND });
  let turning: THREE.Object3D | null = null, spots: Spot[] = [];

  // In two parts, so that no single frame has to build all of it.
  // The walk around the house is lit from under the deck, and the bar from above.
  { const c = Math.cos(SHIP.a), q = Math.sin(SHIP.a), at = (x: number, z: number): [number, number] => [SHIP.x + x * c + z * q, SHIP.z - x * q + z * c]; g.world.lamps([-42, -30, -18, -6, 6, 18, 30, 40].flatMap((x) => [at(x, -9), at(x, 9)]), 0.42); }
  g.sites.add({ id: 'beachhouse', x: SHIP.x, z: SHIP.z, r: 'chunk', files: [SEASON], build() {
    const B = builder(), lit = new Shape(), art = new Prints(512, 300);
    roomy(B.draw, 60000); roomy(lit, 24000);
    front(B, lit, art, (x, z) => { const [X, , Z] = B.world(x, 0, z); return g.world.surface(X, Z).y - SHIP.y; }); decks(B); funnels(B);
    const walls = new THREE.Mesh(geometry(lit.done()), WALLS);
    walls.castShadow = walls.receiveShadow = true;
    return B.built({ extra: [walls, art.mesh()] });
  } }, { id: 'beachhouse-top', x: SHIP.x, z: SHIP.z, r: 'chunk', files: [TOP], build() {
    const B = builder(), art = new Prints(1100, 340);
    roomy(B.draw, 30000);
    TOP.it!.topside(B, art); pedestal(B);
    const w = (turning = wheel()), [x, , z] = B.world(-7.6, 0, 0);
    const bar = { x, z, a: SHIP.a, hx: 12.3, hz: 4.62, y0: SHIP.y + 3.5, y1: SHIP.y + 7.9, color: 0xffe2ae, level: 0.3, keep: 0.62 };
    return B.built({ extra: [art.mesh(), w], rooms: [bar], update: (dt) => { helm.update(dt, w); bar.level = 0.12 + 0.4 * U.uNight.value; }, dispose: () => { turning = null; } });
  } });

  // Ground floor, with or without its stock.
  let open = false;
  g.sites.add({ id: 'beachhouse-rooms', x: SHIP.x, z: SHIP.z, r: 150, files: [ROOMS], build() {
    const B = builder(), art = new Prints(1200, 960);
    roomy(B.draw, 22000);
    open = warm(g);
    ROOMS.it!.rooms(B, art, open);
    const at = (x: number, z: number) => { const [X, , Z] = B.world(x, 0, z); return { x: X, z: Z, a: SHIP.a }; }, y = { y0: SHIP.y - 0.02, y1: SHIP.y + CEIL + 0.1 };
    return B.built({ extra: [art.mesh()], rooms: [{ ...at(3.1, 0), hx: 9.05, hz: 10.55, ...y, color: 0xfff6ea, level: 0.58, keep: 0.44 }, { ...at(16.95, 0), hx: 4.72, hz: 9.75, ...y, color: 0xfff6ea, level: 0.8, keep: 0.14 }, { ...at(-14.4, 3.8), hx: 5.98, hz: 7.2, ...y, color: 0xfff6ea, level: 0.58, keep: 0.44 }], update: () => { if (warm(g) !== open) g.sites.drop('beachhouse-rooms'); } });
  } });
  let dressed = false;
  g.sites.add({ id: 'beachhouse-deck', x: SHIP.x, z: SHIP.z, r: 420, files: [SEASON], build() {
    const B = builder(), art = new Prints(256, 128);
    roomy(B.draw, 24000);
    dressed = warm(g);
    if (dressed) spots = SEASON.it!.summer(B); else { spots = []; SEASON.it!.winter(B, art); }
    const f = SEASON.it!.flags(SHIP.a);
    return B.built({ extra: dressed ? [f] : [f, art.mesh()], update: () => { if (warm(g) !== dressed) g.sites.drop('beachhouse-deck'); }, dispose: () => { spots = []; } });
  } });

  // The sand: only from June to September.
  g.sites.add({ id: 'beach-sand', x: 2180, z: 690, r: 330, build: () => (warm(g) ? watch(sand(g), 'beach-sand', true) : { update: () => { if (warm(g)) g.sites.drop('beach-sand'); } }) });
  function watch<T extends { update?: (dt: number, d: number) => void }>(b: T, id: string, was: boolean): T { const u = b.update; b.update = (dt, d) => { u?.(dt, d); if (warm(g) !== was) g.sites.drop(id); }; return b; }

  g.each.push(() => {
    const P = g.player, d = Math.hypot(P.x - SHIP.x, P.z - SHIP.z);
    if (d > 160 || g.act || !g.garage.walking) return;
    if (turning) helm.offer();
    const [lx, ly, lz] = B0.local(P.x, P.y, P.z);
    let best: Spot | null = null, bd = 1.25;
    if (Math.abs(lx) < 52 && Math.abs(lz) < 15) for (const s of spots) { const k = Math.hypot(s.x - lx, s.z - lz); if (k < bd && Math.abs(s.y - ly) < 0.9) { bd = k; best = s; } }
    if (best) {
      const s = best, [x, , z] = B0.world(s.x, 0, s.z), y = SHIP.y + s.y;
      g.prompts.offer({ label: s.kind === 'lounger' ? 'Lie back' : 'Sit down', dist: bd + 0.3, act: () => sit(g, { x, y, z, yaw: B0.yaw(s.dx, s.dz), h: s.h, title: 'Upper deck', pose: s.kind === 'lounger' ? () => lounging(s.h) : s.kind === 'stool' ? () => ({ ...seated(s.h, 0, 0.22), feet: [[0.2, 0.36, 0.1], [0.2, 0.36, -0.1]] }) : undefined }) });
    }
    if (!g.sites.live.has('beach-sand') || !warm(g)) return;
    for (const [x, z, a] of TOWELS) { const k = Math.hypot(x - P.x, z - P.z); if (k < 1.5) g.prompts.offer({ label: 'Sit on the towel', dist: k + 0.3, act: () => sit(g, { x: x - 0.1 * Math.cos(a), y: g.world.surface(x, z).y + 0.03, z: z + 0.1 * Math.sin(a), yaw: a - Math.PI / 2, h: 0.1, title: 'North Avenue Beach', leave: 'Get up', pose: ground }) }); }
    for (const [x, z, a] of CHAIRS) { const k = Math.hypot(x - P.x, z - P.z); if (k < 2.0) g.prompts.offer({ label: 'Climb the lifeguard chair', dist: k, act: () => sit(g, { room: 'tight', x: x + 0.1 * Math.cos(a), y: g.world.surface(x, z).y + LADDER + 0.02, z: z - 0.1 * Math.sin(a), yaw: a - Math.PI / 2, h: 0.46, title: 'Lifeguard chair', leave: 'Climb down' }) }); }
  });
}
