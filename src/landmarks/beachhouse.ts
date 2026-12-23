import * as THREE from 'three';
import { ANKLE, type Pose } from '../game/avatar';
import type { Game } from '../game/game';
import { geometry } from '../render/models';
import { U } from '../render/materials';
import { Shape } from '../world/build/shape';
import { Helm, pedestal, wheel } from './beachhouse/helm';
import { decks, funnels, plating } from './beachhouse/hull';
import { builder, CEIL, loop, SHIP } from './beachhouse/plan';
import { rooms } from './beachhouse/rooms';
import { CHAIRS, LADDER, PARK_COURT, park, sand, TOWELS } from './beachhouse/sand';
import { flags, type Spot, summer, winter } from './beachhouse/season';
import { topside } from './beachhouse/topside';
import { GLAZE, Prints, roomy, seated, sit, warm } from './shows/kit';

/** Sitting on the ground with the legs out. */
const ground = (): Pose => ({ hip: [-0.12, 0.155, 0], lean: -0.16, look: 0.1, twist: 0, hands: [[-0.3, 0.06, 0.3], [-0.3, 0.06, -0.3]], feet: [[0.46, ANKLE, 0.13], [0.58, ANKLE - 0.02, -0.11]], toe: [0.35, 0.4], bend: [[-1, 0.2, 0.6], [-1, 0.2, -0.6]] });
const lounging = (h: number): Pose => ({ hip: [-0.1, h + 0.13, 0], lean: -0.62, look: 0.5, twist: 0, hands: [[0.02, h + 0.3, 0.27], [0.02, h + 0.3, -0.27]], feet: [[0.66, h + 0.14, 0.09], [0.7, h + 0.13, -0.08]], toe: [0.5, 0.45], bend: [[-0.7, -0.6, 0.9], [-0.7, -0.6, -0.9]] });

/** North Avenue Beach House: a public building in the shape of a lake steamer, and the beach around it. */
export function beachhouse(g: Game) {
  const B0 = builder(), helm = new Helm(g, B0);
  // Mapped trees that would grow through the hull.
  g.world.clearing(loop().filter((_, i) => i % 3 === 0).map((e) => { const [x, , z] = B0.world(e.x + e.nx * 4.5, 0, e.z + e.nz * 4.5); return [x, z] as [number, number]; }), { trees: true, furniture: false, cars: false });
  let turning: THREE.Object3D | null = null, spots: Spot[] = [];

  // In two parts, so that no single frame has to build all of it.
  g.sites.add({ id: 'beachhouse', x: SHIP.x, z: SHIP.z, r: 'chunk', build() {
    const B = builder(), glass = new Shape(), art = new Prints(1300, 480);
    roomy(B.draw, 42000);
    plating(B, glass, art); decks(B); funnels(B, art);
    return B.built({ extra: [new THREE.Mesh(geometry(glass.done()), GLAZE), art.mesh()] });
  } }, { id: 'beachhouse-top', x: SHIP.x, z: SHIP.z, r: 'chunk', build() {
    const B = builder(), glass = new Shape(), art = new Prints(1100, 340);
    roomy(B.draw, 30000);
    topside(B, glass, art); pedestal(B);
    const w = (turning = wheel()), [x, , z] = B.world(-7.6, 0, 0);
    const bar = { x, z, a: SHIP.a, hx: 12.3, hz: 4.62, y0: SHIP.y + 3.5, y1: SHIP.y + 7.9, color: 0xffe2ae, level: 0.3, keep: 0.62 };
    return B.built({ extra: [new THREE.Mesh(geometry(glass.done()), GLAZE), art.mesh(), w], rooms: [bar], update: (dt) => { helm.update(dt, w); bar.level = 0.12 + 0.4 * U.uNight.value; }, dispose: () => { turning = null; } });
  } });

  // Ground floor, with or without its stock.
  let open = false;
  g.sites.add({ id: 'beachhouse-rooms', x: SHIP.x, z: SHIP.z, r: 150, build() {
    const B = builder(), art = new Prints(1200, 960);
    roomy(B.draw, 22000);
    open = warm(g);
    rooms(B, art, open);
    const at = (x: number, z: number) => { const [X, , Z] = B.world(x, 0, z); return { x: X, z: Z, a: SHIP.a }; }, y = { y0: SHIP.y - 0.02, y1: SHIP.y + CEIL + 0.1 };
    return B.built({ extra: [art.mesh()], rooms: [{ ...at(3.1, 0), hx: 9.05, hz: 12.55, ...y, color: 0xfff6ea, level: 0.58, keep: 0.44 }, { ...at(16.95, 0), hx: 4.72, hz: 11.5, ...y, color: 0xfff6ea, level: 0.8, keep: 0.14 }, { ...at(-14.4, 4.9), hx: 5.98, hz: 8.3, ...y, color: 0xfff6ea, level: 0.58, keep: 0.44 }], update: () => { if (warm(g) !== open) g.sites.drop('beachhouse-rooms'); } });
  } });
  let dressed = false;
  g.sites.add({ id: 'beachhouse-deck', x: SHIP.x, z: SHIP.z, r: 420, build() {
    const B = builder(), art = new Prints(256, 128);
    roomy(B.draw, 24000);
    dressed = warm(g);
    if (dressed) spots = summer(B); else { spots = []; winter(B, art); }
    const f = flags(dressed, SHIP.a);
    return B.built({ extra: dressed ? [f] : [f, art.mesh()], update: () => { if (warm(g) !== dressed) g.sites.drop('beachhouse-deck'); }, dispose: () => { spots = []; } });
  } });

  // The sand: only from June to September.
  g.sites.add({ id: 'beach-sand', x: 2180, z: 690, r: 330, build: () => (warm(g) ? watch(sand(g), 'beach-sand', true) : { update: () => { if (warm(g)) g.sites.drop('beach-sand'); } }) });
  g.sites.add({ id: 'park-court', x: PARK_COURT[0], z: PARK_COURT[1], r: 170, build: () => (warm(g) ? watch(park(g), 'park-court', true) : { update: () => { if (warm(g)) g.sites.drop('park-court'); } }) });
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
    for (const [x, z, a] of CHAIRS) { const k = Math.hypot(x - P.x, z - P.z); if (k < 2.0) g.prompts.offer({ label: 'Climb the lifeguard chair', dist: k, act: () => sit(g, { x: x + 0.1 * Math.cos(a), y: g.world.surface(x, z).y + LADDER + 0.02, z: z - 0.1 * Math.sin(a), yaw: a - Math.PI / 2, h: 0.46, title: 'Lifeguard chair', leave: 'Climb down' }) }); }
  });
}
