import type { Game } from '../../game/game';
import { clear, group, quarter, type Kit } from '../exteriors/kit';
import * as Z from './depaul-altgeld';
import * as E from './depaul-belden';
import * as F from './depaul-belden2';
import * as C from './depaul-campus';
import * as H from './depaul-church';
import * as G from './depaul-grounds';
import * as L from './depaul-halls';
import * as O from './depaul-more';
import * as U from './depaul-fullerton';
import * as A from './depaul-halsted';
import * as K from './depaul-kenmore';
import * as I from './depaul-lill';
import { mccormick } from './depaul-rows';
import * as Y from './depaul-seminary';
import * as N from './depaul-site';
import * as T from './depaul-stadium';
import { late } from './depaul-late';
import { stores } from './depaul-stores';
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
  clear(g, -604, -328.7, 6); stores(g); late(g);
  clear(g, -303.5, -244.8, 4.5); mccormick(g);
  clear(g, -232.8, -890.9, 3, gone); group(g, 'apollo', -226, -893, 'chunk', T.apollo);
  for (const [x, z] of RACINE) clear(g, x, z, 2, gone); group(g, 'racine', -680, -516, 'chunk', R.racine);
  T.stadiumGround(g); group(g, 'cacciatore', -205, -445, 'chunk', T.stadium); group(g, 'vincentstatue', -453.4, -517.9, 200, T.vincent);
  // Signs, parks and the church on Sheffield.
  G.groundwork(g); group(g, 'stgeorge', -285.7, -1229, 'chunk', R.george); quarter(g, 'depaulsigns', -500, -450, [['campussigns', -500, -450, 420, G.signs], ['depaulquad', -531, -508, 200, G.quad], ['depaulgate', -533, -572, 'chunk', G.gate]]);
  quarter(g, 'jonquils', -380, -950, [['jonquil', -390, -945, 260, G.jonquil], ['eagles', -326, -984, 'chunk', G.eagles]]);
  quarter(g, 'trebess', -640, -230, [['trebesfence', -650, -215, 260, G.trebesFence], ['trebesplay', -662.5, -276, 220, G.trebesPlay], ['wiggly', -285, -1169.5, 220, G.wiggly]]);
  // Whole blocks. Houses that face each other share a group with their fences: every group is a draw call.
  group(g, 'dp-seminarys', -493, -265, 230, Y.s2214, Y.s2216, Y.s2218, Y.s2224, Y.s2226, Y.s2230, Y.s2215, Y.s2217, Y.s2219, Y.s2221, Y.s2223, Y.s2225, Y.seminaryFence);
  group(g, 'dp-seminaryn', -494, -318, 230, Y.s2232, Y.s2234, Y.s2236, Y.s2238, Y.s2242, Y.s2244, Y.s2246, Y.s2229, Y.s2233, Y.s2235, Y.s2237, Y.s2241, Y.s2243, Y.s2245);
  group(g, 'dp-beldene', 57, -388, 230, E.b803, E.b815, E.b819, E.b823, E.b825); group(g, 'dp-beldenw', -42, -388, 260, E.b835, E.b839, E.b843, E.b845, E.b851, E.b855, E.b857, E.beldenFence);
  group(g, 'dp-belden9', -143, -387, 230, F.b911, F.b913, F.b917); group(g, 'dp-belden951', -269, -384, 230, F.b951, F.b953, F.b955);
  group(g, 'dp-kenmores', -404, -248, 230, K.k2206, K.k2214, K.k2218, K.k2220, K.k2222, K.kenmoreFence); group(g, 'dp-kenmoren', -406, -318, 230, K.k2228, K.k2230, K.k2232, K.k2240, K.k2244, K.k2248);
  // These fronts have stairs of their own: no door, steps and walk by rule behind them.
  for (const [x, z] of [[-405.9, -258], [-407, -266.9], [-403.8, -272.7], [-404.3, -284.9], [-405, -246.4], [-19.7, -386.6], [-24.9, -386.5], [-39.1, -386.4], [-53.6, -385.2], [-9.6, -391.8], [-77.5, -387.4], [-35.2, -386.3], [-70.4, -387.5]]) g.world.clearing([[x - 0.5, z - 0.5], [x + 0.5, z - 0.5], [x + 0.5, z + 0.5], [x - 0.5, z + 0.5]], { trees: false, furniture: false, cars: false, doors: true });
  group(g, 'dp-belden1037', -450, -379, 230, F.b1037, F.b1055, F.b1057); group(g, 'dp-clifton', -580, -318, 240, F.b1121, F.c2225, F.c2237, F.c2239, F.c2241, F.c2245, F.beldenFence2);
  group(g, 'dp-fullertone', -24, -618, 240, U.f828, U.f836, U.f842, U.f844, U.f846, U.f850); group(g, 'dp-fullertonw', -130, -617, 250, U.f854, U.f856, U.f900, U.f912, U.f916, U.f922, U.fullertonFence);
  // Sheffield and Belden: a building site since July 2026. 949 W Belden: an empty lot since 2022.
  N.siteGround(g); group(g, 'dp-site', -323, -431, 260, N.site, N.siteFence); N.lot949(g); group(g, 'dp-lot949', -249, -375, 200, N.store949);
  // Halsted Street from Montana to Wrightwood.
  clear(g, 112, -822.3, 6, { furniture: false, doors: true }); group(g, 'dp-halsted2430', 84, -748, 'chunk', A.h2430);
  group(g, 'dp-halsteds', 108, -780, 250, A.h2441, A.h2447, A.h2453, A.h2455, A.h2459, A.h2463); group(g, 'dp-halstedm', 97, -845, 260, A.h2500, A.h2512, A.h2514, A.h2501, A.h2499, A.h2507, A.h2511, A.h2513);
  group(g, 'dp-halstedn', 95, -905, 250, A.h2520, A.h2534, A.h2540, A.h2521, A.h2529); group(g, 'dp-halstedw', 92, -982, 240, A.h2552, A.h2545, A.h2551, A.h2557);
  // Lill Avenue from Halsted to Sheffield, Altgeld Street from Halsted to the L.
  group(g, 'dp-lille', 15, -907, 230, I.l812, I.l816, I.l818, I.l828, I.l830, I.l815, I.l817, I.l821, I.l831, I.l835); group(g, 'dp-lillm', -48, -906, 230, I.l832, I.l836, I.l842, I.l846, I.l848, I.l852, I.l839, I.l847, I.l849, I.lillFence);
  group(g, 'dp-lillw', -140, -905, 230, I.l856, I.l868, I.l870, I.l872, I.l882, I.l886, I.l888, I.l859, I.l863, I.l869);
  group(g, 'dp-altgelde', 28, -807, 230, Z.a806, Z.a808, Z.a810, Z.a816, Z.a820, Z.a822, Z.a824, Z.a819, Z.a823, Z.a831); group(g, 'dp-altgeldm', -48, -818, 230, Z.a836, Z.a838, Z.a848, Z.altgeldFence);
  group(g, 'dp-lincoln2475', -69, -783, 'chunk', Z.a2475); group(g, 'dp-altgeldw', -188, -788, 230, Z.a911, Z.a921, Z.a923, Z.a933, Z.a935);
}
