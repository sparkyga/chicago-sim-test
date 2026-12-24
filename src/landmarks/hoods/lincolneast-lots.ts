import type { Game } from '../../game/game';
import { clear, quarter, type Kit } from '../exteriors/kit';
import { bench, bikeRack, ironFence, parkSign, playground } from './parts';

/** The small parks and playlots between Halsted Street and the big park: ready-made pieces on ground that the map has as bare rubber or lawn. */
const kemper = (k: Kit) => { // the playlot of Lincoln School, along Kemper Place
  playground(k.at(382.4, -496.8, 0), { size: 3, seed: 3, ground: false, w: 31, d: 11 });
  ironFence(k, [[365.2, -491.4], [365.2, -503], [399.8, -503], [399.8, -491.4]], { h: 1.2, gates: [[372, -503], [394, -503], [399.8, -497]] }); bikeRack(k.at(404, -498.5, 0), { n: 4 });
};
const common = (k: Kit) => { playground(k.at(284.6, -496.8, Math.PI / 2), { size: 1, seed: 6, w: 15, d: 10 }); parkSign(k.at(291.6, -486.6, 0), { name: 'Lincoln Common', lines: ['PLAYGROUND'] }); for (const z of [-502, -492.5]) bench(k.at(292.2, z, Math.PI)); };
const p535 = (k: Kit) => { playground(k.at(100, 440.4, 0), { size: 2, seed: 4, ground: false, w: 25, d: 8.6 }); parkSign(k.at(120.3, 444.3, 0), { name: 'Park No. 535' }); for (const x of [88, 92]) bench(k.at(x, 444.6, Math.PI / 2)); ironFence(k, [[118.8, 435.6], [118.8, 445.7]], { h: 1.1, gates: [[118.8, 441]] }); };
const central = (k: Kit) => { k.cast = 0; parkSign(k.at(660.5, -29.5, -Math.PI / 2.6), { name: 'Lincoln Central Park' }); };
const midnorth = (k: Kit) => { k.cast = 0; parkSign(k.at(912.5, -393.5, 0.5), { name: 'Mid-North Park' }); };

export function lots(g: Game) {
  for (const [x, z, r] of [[382.4, -496.8, 6], [372, -497, 6], [393, -497, 6], [284.6, -496.8, 7], [100, 441, 5.5], [91, 441, 5.5], [109, 441, 5.5], [120.3, 444.3, 1.5], [660.5, -29.5, 2], [912.5, -393.5, 2]] as const) clear(g, x, z, r);
  quarter(g, 'eastlots', 330, -497, [['kemperlot', 383, -497, 170, kemper], ['commonlot', 285, -497, 170, common]]);
  quarter(g, 'eastsigns', 780, -220, [['centralpark', 660, -30, 130, central], ['midnorthpark', 912, -393, 130, midnorth]]); quarter(g, 'park535', 101, 441, [['park535lot', 101, 441, 150, p535]]);
}
