import type { Game } from '../game/game';
import type { Built } from '../game/sites';
import { lowerDeck, dimLow, dimUp, upperDeck } from './wrigley/bowl';
import { concourse } from './wrigley/concourse';
import { fieldFittings, turf } from './wrigley/field';
import { prepareGround } from './wrigley/ground';
import { Signs } from './wrigley/kit';
import { facade, gallery } from './wrigley/ring';
import { daylight, lightInside, rooms } from './wrigley/light';
import { flags, roofs } from './wrigley/roof';
import { seatMesh } from './wrigley/seats';

export function wrigley(g: Game) {
  prepareGround(g.world);
  const site = (id: string, build: () => Built) => g.sites.add({ id: `wrigley:${id}`, x: -462, z: -3130, r: 'chunk', build: () => { const t = performance.now(), b = build(); times[id] = performance.now() - t; return b; } });
  site('field', () => { return fieldFittings().built({ extra: [turf()] }); });
  site('lower', () => { return lowerDeck().built({ extra: [seatMesh(['A', 'B', 'C'], (_, s) => dimLow(s))] }); });
  site('upper', () => { return upperDeck().built({ extra: [seatMesh(['D', 'E'], (_, s) => dimUp(s))] }); });
  site('ring', () => { const S = new Signs(), F = facade(S), G = gallery(S); return merge(F.built({ extra: S.meshes() }), G.built()); });
  site('concourse', () => { const S = new Signs(), b = concourse(S).built({ extra: S.meshes(), rooms: rooms() }); lightInside(b.root!, daylight); return b; });
  site('roof', () => { return roofs().built({ extra: [flags()] }); });
}
/** Two results as one site. */
function merge(a: Built, b: Built): Built {
  a.root!.add(...b.root!.children.map((c) => c));
  for (const k of ['prisms', 'segs', 'posts'] as const) (a.solids![k] as unknown[]).push(...b.solids![k]!);
  a.floors!.tri.push(...b.floors!.tri);
  return a;
}
/** Milliseconds each part took to build, for tests. */
export const times: Record<string, number> = {};
