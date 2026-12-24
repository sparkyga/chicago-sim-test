import type { Game } from '../../game/game';
import { clear, group, quarter, type Kit } from '../exteriors/kit';
import * as C from './depaul-campus';
import * as H from './depaul-church';
import * as G from './depaul-grounds';
import * as L from './depaul-halls';
import * as O from './depaul-more';
import { mccormick } from './depaul-rows';
import * as T from './depaul-stadium';
import * as R from './depaul-street';

/** Houses that are drawn whole: id, the average of the corners of the mapped house, by which `clear` finds it, and what draws it. Their pages in the book colour them in the distance. */
const WHOLE: [string, number, number, (k: Kit) => void][] = [
  ['stvincent', -323.6, -246.3, H.church], ['byrne', -356.6, -253.4, H.hall], ['schmitt', -454.9, -450.8, C.sac], ['richardson', -444.4, -535.5, C.library], ['jarvis', 73.7, -439.3, C.opera],
  ['arts', -374.9, -433.5, L.arts], ['mcgowans', -547, -425, L.mcgowanSouth], ['mcgowann', -529.9, -469.5, L.mcgowanNorth], ['centennial', -272.9, -572.2, L.centennial], ['w990', -262, -625.5, L.loft], ['seton', -270.7, -678, L.seton],
  ['artmuseum', -204.9, -572.7, L.museum], ['mccabe', -132.8, -434.6, L.mccabe], ['w1150', -666.7, -615.3, L.branch], ['sanctuary', -332.3, -549.4, O.sanctuary], ['raymeyer', -263.8, -295.6, O.gym], ['sullivan', -261.5, -442.2, O.sullivan],
  ['sampson', -352.1, -1141.3, R.sampson], ['sampsonnorth', -346.5, -1304.9, R.sampsonNorth], ['sheffieldfamily', -344.1, -1222.7, R.family], ['lincolnpoint', 43.4, -628.8, R.point], ['porter', 73.9, -670.6, R.porter], ['holycovenant', -200.7, -1378.9, R.covenant], ['elevate', -197.4, -843.4, R.elevate], ['munroe', -622.2, -431.3, O.munroe], ['corcoran', -164.8, -536.6, O.corcoran], ['townhomes', -367.3, -560.5, O.townhomes], ['garage', -268.4, -516.2, O.garage], ['cliftondeck', -628, -509, O.clifton], ['musicschool', 49.2, -566.8, O.strips], ['vincentians', -363.5, -291.8, O.residence],
];

/** The four houses of the university on Racine, by the average of their corners. */
const RACINE = [[-673.7, -538.2], [-678, -530.8], [-673.4, -515.8], [-677.1, -496.2]];
/** Sheffield and DePaul: what is added by hand to schools, churches, parks and houses, see world/book/depaul.ts for the walls themselves. */
export function depaul(g: Game) {
  const gone = { trees: false, furniture: false, buildings: true, doors: true };
  for (const [id, x, z, f] of WHOLE) { clear(g, x, z, 4, gone); group(g, id, x, z, 'chunk', f); }
  for (const [x, z] of [[-418.7, -460.8], [-417.2, -419.2]]) clear(g, x, z, 4, gone); group(g, 'levan', -417, -445, 'chunk', C.levan);
  group(g, 'holtschneider', 70, -500, 'chunk', O.music); group(g, 'welcome', -376, -628, 300, O.welcome); clear(g, -372, -628.5, 6); group(g, 'unihall', -587, -535.5, 260, O.university); group(g, 'ozanam', -615, -575, 'chunk', O.ozanam); group(g, 'mayerschool', -609, -330, 260, O.mayer); g.world.noPorch(-573, -500);
  clear(g, -604, -328.7, 6);
  clear(g, -303.5, -244.8, 4.5); mccormick(g);
  clear(g, -232.8, -890.9, 3, gone); group(g, 'apollo', -226, -893, 'chunk', T.apollo);
  for (const [x, z] of RACINE) clear(g, x, z, 2, gone); group(g, 'racine', -680, -516, 'chunk', R.racine);
  T.stadiumGround(g); group(g, 'cacciatore', -205, -445, 'chunk', T.stadium); group(g, 'vincentstatue', -453.4, -517.9, 200, T.vincent);
  // Signs, parks and the church on Sheffield.
  G.groundwork(g); group(g, 'stgeorge', -285.7, -1229, 'chunk', R.george); quarter(g, 'depaulsigns', -500, -450, [['campussigns', -500, -450, 420, G.signs], ['depaulquad', -531, -508, 200, G.quad], ['depaulgate', -533, -572, 'chunk', G.gate]]);
  quarter(g, 'jonquils', -380, -950, [['jonquil', -390, -945, 260, G.jonquil], ['eagles', -326, -984, 'chunk', G.eagles]]);
  quarter(g, 'trebess', -640, -230, [['trebes', -607.6, -203.5, 240, G.trebes], ['trebesfence', -650, -215, 260, G.trebesFence], ['trebesplay', -662.5, -276, 220, G.trebesPlay], ['wiggly', -285, -1169.5, 220, G.wiggly]]);
}
