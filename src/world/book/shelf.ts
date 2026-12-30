import { part, type Part } from '../../core/part';
import type { Page } from './index';

/** Every part of the book. If two pages are about one building, the first counts. A new part is one line. */
export const PARTS: Record<string, Part<Page[]>> = {
  southportseen: part(() => import('./southport-seen'), (m) => m.southportSeen),
  // Fronts read off street photos. They stand first: where a page further down was only a guess, they count.
  broadwayPhotos: part(() => import('./broadway-photos'), (m) => m.seen),
  bucktownPhotos: part(() => import('./bucktown-photos'), (m) => m.seen),
  depaulPhotos: part(() => import('./depaul-photos'), (m) => m.seen),
  goldcoastPhotos: part(() => import('./goldcoast-photos'), (m) => m.seen),
  gooseislandPhotos: part(() => import('./gooseisland-photos'), (m) => m.seen),
  lakevieweastPhotos: part(() => import('./lakevieweast-photos'), (m) => m.seen),
  lakeviewwestPhotos: part(() => import('./lakeviewwest-photos'), (m) => m.seen),
  lincolneastPhotos: part(() => import('./lincolneast-photos'), (m) => m.seen),
  lincolnnorthPhotos: part(() => import('./lincolnnorth-photos'), (m) => m.seen),
  lincolnwestPhotos: part(() => import('./lincolnwest-photos'), (m) => m.seen),
  nearnorthPhotos: part(() => import('./nearnorth-photos'), (m) => m.seen),
  northcenterStreets: part(() => import('./northcenter-streets'), (m) => m.northcenterStreets),
  northcenterPhotos: part(() => import('./northcenter-photos'), (m) => m.seen),
  oldtownPhotos: part(() => import('./oldtown-photos'), (m) => m.seen),
  southportPhotos: part(() => import('./southport-photos'), (m) => m.seen),
  ukrainianPhotos: part(() => import('./ukrainian-photos'), (m) => m.seen),
  westtownPhotos: part(() => import('./westtown-photos'), (m) => m.seen),
  wickerparkPhotos: part(() => import('./wickerpark-photos'), (m) => m.seen),
  wrigleyvillePhotos: part(() => import('./wrigleyville-photos'), (m) => m.seen),
  westOpen: part(() => import('./west-open'), (m) => m.westOpen),
  rest: part(() => import('./rest'), (m) => m.rest),
  depaulfronts: part(() => import('./depaul-fronts'), (m) => m.depaulfronts),
  lakeviewwest: part(() => import('./lakeviewwest'), (m) => m.lakeviewwest),
  lakevieweast: part(() => import('./lakevieweast'), (m) => m.lakevieweast),
  lakevieweast2: part(() => import('./lakevieweast-south'), (m) => m.sides),
  broadway: part(() => import('./broadway'), (m) => m.broadway),
  milwaukeephotos: part(() => import('./milwaukee-photos'), (m) => m.milwaukeePhotos),
  ballparkphotos: part(() => import('./ballpark-photos'), (m) => m.ballparkPhotos),
  wrigleyville: part(() => import('./wrigleyville'), (m) => m.wrigleyville),
  southport: part(() => import('./southport'), (m) => m.southport),
  southportflats: part(() => import('./southport-flats'), (m) => m.southportFlats),
  northcenter: part(() => import('./northcenter'), (m) => m.northcenter),
  bucktown: part(() => import('./bucktown'), (m) => m.bucktown),
  wickerpark: part(() => import('./wickerpark'), (m) => m.wickerpark),
  wickerparkhouses: part(() => import('./wickerpark-houses'), (m) => m.wickerparkhouses),
  wickerparkmain: part(() => import('./wickerpark-main'), (m) => m.wickerparkmain),
  ukrainian: part(() => import('./ukrainian'), (m) => m.ukrainian),
  westtown: part(() => import('./westtown'), (m) => m.westtown),
  gooseisland: part(() => import('./gooseisland'), (m) => m.gooseisland),
  depaul: part(() => import('./depaul'), (m) => m.depaul),
  lincolnnorth: part(() => import('./lincolnnorth'), (m) => m.lincolnnorth),
  lincolnwest: part(() => import('./lincolnwest'), (m) => m.lincolnwest),
  lincolneast: part(() => import('./lincolneast'), (m) => m.lincolneast),
  parks: part(() => import('./parks'), (m) => m.parks),
  oldtown: part(() => import('./oldtown'), (m) => m.oldtown),
  oldtownhouses: part(() => import('./oldtown-houses'), (m) => m.oldtownhouses),
  goldcoast: part(() => import('./goldcoast'), (m) => m.goldcoast),
  nearnorth: part(() => import('./nearnorth'), (m) => m.nearnorth),
  towersnorth: part(() => import('./towersnorth'), (m) => m.towersnorth),
  towerssouth: part(() => import('./towerssouth'), (m) => m.towerssouth),
  streetsnorth: part(() => import('./streetsnorth'), (m) => m.streetsnorth),
  streetssouth: part(() => import('./streetssouth'), (m) => m.streetssouth),
  bucktownStreets: part(() => import('./bucktown-streets'), (m) => m.bucktownStreets),
  western: part(() => import('./western'), (m) => m.western),
  racine: part(() => import('./racine'), (m) => m.racine),
  civic: part(() => import('./civic'), (m) => m.civic),
  large: part(() => import('./large'), (m) => m.large),
  largeRest: part(() => import('./large-rest'), (m) => m.largeRest),
  diversey: part(() => import('./diversey'), (m) => m.diversey),
  lincolnnorthSides: part(() => import('./lincolnnorth-sides'), (m) => m.lincolnnorthSides),
  lincolnnorthMain: part(() => import('./lincolnnorth-main'), (m) => m.lincolnnorthMain),
};

/** The squares of 256 m in which each part has pages, as [x, z] of their corners one after the other. The build writes them down (vite.config.ts); without them every part is loaded at once. */
declare const __PAGES__: Record<string, number[]> | undefined;
const AT = typeof __PAGES__ === 'undefined' ? null : __PAGES__;

/** The pages for buildings within `r` metres of a point, to both sides and up and down, or all of them. */
export async function pages(x = 0, z = 0, r = Infinity): Promise<Page[]> {
  const near = Object.entries(PARTS).filter(([n]) => { const a = AT?.[n]; if (!a) return true; for (let i = 0; i < a.length; i += 2) if (a[i] < x + r && a[i] + 256 > x - r && a[i + 1] < z + r && a[i + 1] + 256 > z - r) return true; return false; });
  return (await Promise.all(near.map(([, p]) => p.it ?? p.come().catch((e): Page[] => { if (p.gone) return []; throw e; })))).flat().filter((p) => Math.abs(p.at[0] - x) < r && Math.abs(p.at[1] - z) < r);
}
