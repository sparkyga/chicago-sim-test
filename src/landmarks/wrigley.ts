import type { Game } from '../game/game';
import type { Built } from '../game/sites';
import { chicagoHour } from '../core/clock';
import { part } from '../core/part';
import { U } from '../render/materials';
import { clearings } from './wrigley/clear';
import { distant, unbox } from './wrigley/far';
import { prepareGround } from './wrigley/ground';
import { Kit, Signs } from './wrigley/kit';
import { FLOOD_ROOMS, concourseRooms, daylight, floodlights, lampsBehind, lightByTowers, lightInside } from './wrigley/light';
import { ballgame } from './wrigley/game';
import { sight } from './wrigley/sight';

const PARK = part(() => import('./wrigley/drawn'), (m) => m);
/** Beyond this distance from the middle of the park nobody looks into the concourse or at the backs of the seats. */
const NEAR = 215;

export function wrigley(g: Game) {
  prepareGround(g.world);
  clearings(g.world);
  // Where the player is decides what is drawn; see sight.ts.
  let here = sight(0, 0, 0), front: { S: Signs; K: Kit } | null = null;
  g.each.push(() => { const P = g.player, near = Math.hypot(P.x + 462, P.z + 3130) < 400; if (near) here = sight(P.x, P.y, P.z); lampsBehind(g.rooms, near && here.gallery, P.x, P.y, P.z); });
  const outside = (b: Built): Built => { const was = b.update; return { ...b, update: (dt, d) => { b.root!.visible = !here.low; was?.(dt, d); } }; };
  const site = (id: string, build: () => Built) => g.sites.add({ id: `wrigley:${id}`, x: -462, z: -3130, r: 'chunk', files: [PARK], build: () => { const t = performance.now(), b = build(); times[id] = performance.now() - t; return b; } });
  // From far away a plain model takes the place of the grey box in the distant layer. It stays until the whole outside stands.
  const far = lightByTowers(distant().built()).root!, OUTSIDE = ['turf', 'front', 'foul', 'lower', 'upper', 'seats', 'upper seats', 'ring', 'street', 'annex', 'marquee', 'wall', 'bleachers', 'yards', 'boards', 'roof'].map((id) => `wrigley:${id}`);
  far.name = 'wrigley-far'; far.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  far.userData.gone = 0; unbox(g.world, (n) => { far.userData.gone += n; }); g.world.root.add(far);
  g.each.push(() => { far.visible = Math.hypot(g.player.x + 462, g.player.z + 3130) > 260 && !OUTSIDE.every((id) => g.sites.live.has(id)); if (far.visible) floodlights(); });
  // Many small sites, because one is built per frame and none should hold up the picture.
  site('field', () => lightByTowers(PARK.it!.fieldFittings().built({ rooms: FLOOD_ROOMS, update: floodlights })));
  site('turf', () => new Kit().built({ extra: [PARK.it!.turf()] }));
  site('front', () => lightByTowers(PARK.it!.frontDeck().built()));
  site('foul', () => lightByTowers(PARK.it!.foulGround().built()));
  site('lower', () => lightByTowers(PARK.it!.lowerDeck().built()));
  site('upper', () => lightByTowers(PARK.it!.upperDeck().built()));
  for (const [id, tiers, dim] of [['seats', ['A', 'B', 'C'], 'dimLow'], ['upper seats', ['D', 'E'], 'dimUp']] as const) site(id, () => { const m = PARK.it!.seatMesh([...tiers], (_, s) => PARK.it![dim](s)); return new Kit().built({ extra: [m], update: (_, d) => PARK.it!.seatDetail(m, d < NEAR) }); });
  // The street front and the open gallery over it are two sites, because the front is hidden from inside the park.
  site('ring', () => { const S = new Signs(), F = PARK.it!.facade(S); front = { S, K: F.street }; return lightByTowers(F.upper.built()); });
  site('street', () => { const { S, K } = front ?? (() => { const T = new Signs(), F = PARK.it!.facade(T); return { S: T, K: F.street }; })(); front = null; return outside(K.built({ extra: S.meshes() })); });
  site('gallery', () => { const S = new Signs(), K = PARK.it!.gallery(S); return lightByTowers(K.built({ extra: S.meshes() }), 'gallery'); });
  site('annex', () => { const S = new Signs(); return PARK.it!.annex(S).built({ extra: S.meshes() }); });
  site('marquee', () => { const { K, extra, night } = PARK.it!.marquee(); let t = 0; return K.built({ extra, update: (dt) => { night(U.uNight.value > 0.35); if ((t += dt) > 7) { t = 0; PARK.it!.nextMessage(); } } }); });
  // The concourse is drawn only where one can look into it; elsewhere dark panels close its openings. Its lamps light people only
  // while it is drawn, because the shader has room for three boxes and the floodlights need them.
  const lamps = concourseRooms(), open_ = (d: number) => d < NEAR && (!here.bowl || here.mouth), noShadow = (b: Built) => { b.root!.traverse((o) => { o.castShadow = false; }); return b; };
  let lit = false;
  const light = (on: boolean) => { if (on !== lit) { lit = on; if (on) g.rooms.add(...lamps); else g.rooms.remove(...lamps); } };
  site('concourse', () => { const S = new Signs(), b = noShadow(lightInside(PARK.it!.concourse(S).built({ extra: S.meshes() }), daylight)); return { ...b, dispose: () => light(false), update: (_, d) => { b.root!.visible = open_(d); light(open_(d)); } }; });
  site('concessions', () => { const S = new Signs(1536), b = noShadow(lightInside(PARK.it!.concessions(S).built({ extra: S.meshes() }), daylight)); return { ...b, update: (_, d) => { b.root!.visible = open_(d); } }; });
  site('plugs', () => { const b = noShadow(lightInside(PARK.it!.plugs().built(), daylight)); return { ...b, update: (_, d) => { b.root!.visible = !open_(d); } }; });
  site('wall', () => { const S = new Signs(), K = PARK.it!.outfieldWall(S); return lightByTowers(K.built({ extra: S.meshes() })); });
  site('bleachers', () => { const S = new Signs(), K = PARK.it!.bleachers(S); return lightByTowers(K.built({ extra: S.meshes() })); });
  site('yards', () => { const S = new Signs(), K = PARK.it!.yards(S); return lightByTowers(K.built({ extra: S.meshes() })); });
  site('boards', () => { const S = new Signs(), K = PARK.it!.boards(S), F = PARK.it!.faceMeshes(K), flag = PARK.it!.pennant(PARK.it!.SHELL.map(([x, z]): [number, number] => [x - K.x, z - K.z])); let minute = -1; return lightByTowers(K.built({ extra: [...F.list, flag, ...S.meshes()], dispose: F.dispose, update: () => { const t = g.stage.conditions.time, m = Math.floor(t.getTime() / 60000); if (m !== minute) { minute = m; F.setClock(chicagoHour(t)); } } })); });
  site('roof', () => { return lightByTowers(PARK.it!.roofs().built({ extra: [PARK.it!.flags()] })); });
  g.sites.add({ id: 'wrigley:plaza', x: -575, z: -3134, r: 230, files: [PARK], build() { const S = new Signs(), K = PARK.it!.plaza(g.world, S); return outside(K.built({ extra: S.meshes() })); } });
  g.sites.add({ id: 'wrigley:announcer', x: -371.8, z: -3217.8, r: 170, files: [PARK], build: () => outside(PARK.it!.announcer(g.world).built()) });
  // The market comes and goes with the calendar.
  const december = () => MONTH.format(g.stage.conditions.time) === 'Dec';
  let open = december(), look = 0;
  g.sites.add({ id: 'wrigley:market', x: -575, z: -3123, r: 210, files: [PARK], build() { if (!open) return {}; const S = new Signs(), K = PARK.it!.market(g.world, S); return outside(K.built({ extra: S.meshes() })); } });
  g.each.push((dt) => { if ((look -= dt) > 0) return; look = 2; const now = december(); if (now !== open) { open = now; g.sites.drop('wrigley:market'); } });
  ballgame(g);
}
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'America/Chicago' });
/** Milliseconds each part took to build, for tests. */
export const times: Record<string, number> = {};
