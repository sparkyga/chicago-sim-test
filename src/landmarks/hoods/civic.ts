import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { repave } from '../ground';
import { clear, clearWall, group } from '../exteriors/kit';
import { cornelia, galilee, hermon, moral, northSide, seminary } from './civic-churches';
import { byron, engine57 } from './civic-fire';
import { ogden } from './civic-ogden';

/** Churches, fire houses and schools that no neighborhood had: drawn whole, but for the last two, which keep their mapped walls. Their pages are in world/book/civic.ts. */
export function civic(g: Game) {
  const whole = (x0: number, x1: number, z0: number, z1: number, o = {}) => g.world.clearing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { buildings: true, doors: true, cars: false, trees: false, furniture: false, ...o });
  const hard = { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED }; repave(g, [[-3124.5, 1726], [-3105.6, 1726], [-3105.4, 1734], [-3103.6, 1736.6], [-3098.6, 1738.6], [-3091, 1739.4], [-3091, 1747.6], [-3124.5, 1747.6]], hard); repave(g, [[-3124.5, 1691.5], [-3106, 1691.5], [-3106, 1701], [-3124.5, 1701]], hard); // the concrete before the doors
  whole(-3119.5, -3094.5, 1698.5, 1728.8); clearWall(g, -3118, 1728, -3104, 1727.7, 8); clearWall(g, -3106, 1699.6, -3118.5, 1700, 8); group(g, 'civ-engine57', -3107, 1716, 'chunk', engine57);
  whole(-1893.5, -1882.9, -3642.4, -3613.8); clearWall(g, -1890.7, -3614.3, -1883.4, -3614.5, 6); group(g, 'civ-byron', -1887, -3627, 'chunk', byron);
  whole(1684, 1788, 2172, 2217.4); g.world.clearing([[1703, 2202], [1742, 2198], [1742, 2220], [1684, 2220], [1684, 2208]], { cars: false }); group(g, 'civ-ogden', 1735, 2197, 'chunk', ogden);
  whole(-1795.4, -1771.8, -2782, -2753.6); clear(g, -1770.6, -2767.3, 3); group(g, 'civ-cornelia', -1783, -2769, 'chunk', cornelia);
  whole(-2390, -2350.8, -1760.2, -1737.6); clear(g, -2348.5, -1746, 3.5); group(g, 'civ-galilee', -2368, -1748, 'chunk', galilee);
  whole(-539.6, -518.2, -922.4, -905.2); clear(g, -523.9, -903.6, 2.5); group(g, 'civ-seminary', -529, -914, 'chunk', seminary);
  whole(1305.2, 1335.2, 609.2, 626.2); clear(g, 1338, 617, 3.5); group(g, 'civ-hermon', 1321, 617, 'chunk', hermon);
  clearWall(g, -79.4, -2431.7, -62.6, -2432, 5); group(g, 'civ-northside', -71, -2430, 170, northSide); group(g, 'civ-moral', -3075, 1001, 160, moral);
}
