import type { Game } from '../game/game';
import type { Built } from '../game/sites';
import { lowerDeck, dimLow, dimUp, upperDeck } from './wrigley/bowl';
import { chicagoHour } from '../core/clock';
import { clearings } from './wrigley/clear';
import { concourse } from './wrigley/concourse';
import { faceMeshes, nextMessage } from './wrigley/faces';
import { fieldFittings, turf } from './wrigley/field';
import { annex, marquee } from './wrigley/front';
import { prepareGround } from './wrigley/ground';
import { Signs } from './wrigley/kit';
import { bleachers, boards, outfieldWall } from './wrigley/outfield';
import { facade, gallery } from './wrigley/ring';
import { FLOOD_ROOMS, concourseRooms, daylight, floodlights, lightByTowers, lightInside } from './wrigley/light';
import { flags, roofs } from './wrigley/roof';
import { ROOF_GROUPS, announcer, market, plaza, rooftops } from './wrigley/plaza';
import { yards } from './wrigley/yards';
import { seatDetail, seatMesh } from './wrigley/seats';

/** Beyond this distance from the middle of the park nobody looks into the concourse or at the backs of the seats. */
const NEAR = 215;

export function wrigley(g: Game) {
  prepareGround(g.world);
  clearings(g.world);
  const site = (id: string, build: () => Built) => g.sites.add({ id: `wrigley:${id}`, x: -462, z: -3130, r: 'chunk', build: () => { const t = performance.now(), b = build(); times[id] = performance.now() - t; return b; } });
  site('field', () => { return lightByTowers(fieldFittings().built({ extra: [turf()], rooms: FLOOD_ROOMS, update: floodlights })); });
  site('lower', () => { const m = seatMesh(['A', 'B', 'C'], (_, s) => dimLow(s)); return lightByTowers(lowerDeck().built({ extra: [m], update: (_, d) => seatDetail(m, d < NEAR) })); });
  site('upper', () => { const m = seatMesh(['D', 'E'], (_, s) => dimUp(s)); return lightByTowers(upperDeck().built({ extra: [m], update: (_, d) => seatDetail(m, d < NEAR) })); });
  site('ring', () => { const S = new Signs(), F = facade(S), G = gallery(S); return merge(F.built({ extra: S.meshes() }), G.built()); });
  site('front', () => { const S = new Signs(), A = annex(S), { K, extra } = marquee(); let t = 0; return { ...merge(A.built({ extra: S.meshes() }), K.built({ extra })), update: (dt) => { if ((t += dt) > 7) { t = 0; nextMessage(); } } }; });
  site('concourse', () => { const S = new Signs(1536), b = lightInside(concourse(S).built({ extra: S.meshes(), rooms: concourseRooms(), update: (_, d) => { b.root!.visible = d < NEAR; } }), daylight); b.root!.traverse((o) => { o.castShadow = false; }); return b; });
  site('outfield', () => { const S = new Signs(), W = outfieldWall(S), B = bleachers(S); return lightByTowers(merge(W.built({ extra: S.meshes() }), B.built())); });
  site('yards', () => { const S = new Signs(), K = yards(S); return K.built({ extra: S.meshes() }); });
  site('boards', () => { const K = boards(), F = faceMeshes(K); let minute = -1; return lightByTowers(K.built({ extra: F.list, dispose: F.dispose, update: () => { const t = g.stage.conditions.time, m = Math.floor(t.getTime() / 60000); if (m !== minute) { minute = m; F.setClock(chicagoHour(t)); } } })); });
  site('roof', () => { return lightByTowers(roofs().built({ extra: [flags()] })); });
  ROOF_GROUPS.forEach((r, i) => g.sites.add({ id: `wrigley:roofs${i}`, x: r.x, z: r.z, r: 'chunk', build: () => rooftops(g.world, r.list).built() }));
  g.sites.add({ id: 'wrigley:plaza', x: -575, z: -3134, r: 230, build() { const S = new Signs(), K = plaza(g.world, S); return K.built({ extra: S.meshes() }); } });
  g.sites.add({ id: 'wrigley:announcer', x: -371.8, z: -3217.8, r: 170, build: () => announcer(g.world).built() });
  // The market comes and goes with the calendar.
  const december = () => MONTH.format(g.stage.conditions.time) === 'Dec';
  let open = december(), look = 0;
  g.sites.add({ id: 'wrigley:market', x: -575, z: -3123, r: 210, build() { if (!open) return {}; const S = new Signs(), K = market(g.world, S); return K.built({ extra: S.meshes() }); } });
  g.each.push((dt) => { if ((look -= dt) > 0) return; look = 2; const now = december(); if (now !== open) { open = now; g.sites.drop('wrigley:market'); } });
}
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'America/Chicago' });
/** Two results as one site. */
function merge(a: Built, b: Built): Built {
  a.root!.add(...b.root!.children.map((c) => c));
  for (const k of ['prisms', 'segs', 'posts'] as const) (a.solids![k] as unknown[]).push(...b.solids![k]!);
  a.floors!.tri.push(...b.floors!.tri);
  return a;
}
/** Milliseconds each part took to build, for tests. */
export const times: Record<string, number> = {};
