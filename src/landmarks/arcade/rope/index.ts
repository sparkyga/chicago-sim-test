import { tee } from '../../../anim/wardrobe';
import { DISPLAY } from '../../../game/art';
import type { Game } from '../../../game/game';
import { chalk } from './chalk';
import { Rope } from './rope';
import { PAD } from './scene';

/** For the suites. */
export const ropes: { it: Rope | null } = { it: null };
export function rope(g: Game) {
  const R = (ropes.it = new Rope(g)), at = { x: 404, z: 1583, look: [PAD.x, PAD.z] as [number, number] };
  const s = 6.5, ring: [number, number][] = [[PAD.x - 2.6, PAD.z - s], [PAD.x + 2.25, PAD.z - s], [PAD.x + 2.25, PAD.z + s], [PAD.x - 2.6, PAD.z + s]]; // up to the edge of the court
  g.world.clearing(ring, { trees: true, furniture: true, cars: false, swept: true });
  g.quests.add({ id: 'rope', name: 'How far north can you jump?', xp: 100, ...at, what: 'Two ropes are turning in Stanton Park, and nobody is in them.' });
  g.games.add({ id: 'rope', name: 'How far north can you jump?', say: (n) => `${n} North`, ...at, medals: [1600, 2800, 4000] });
  const best = () => g.games.best('rope') ?? 0;
  g.news.add({ id: 'rope', ad: 'THIRD for double Dutch. Must know the street numbers.', head: (d) => `JUMPER REACHES ${d.best.rope ?? 1650} NORTH WITHOUT LEAVING PARK.` });
  const again = tee({ id: 'north', name: 'Your address', color: 0x1f6b45, need: { best: 'rope', at: 4000, text: 'Jump to Irving Park' } }, (c, w, h) => { c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${h * 0.32}px ${DISPLAY}`; c.fillText(String(best() || 4000), w / 2, h * 0.42, w * 0.86); c.font = `700 ${h * 0.12}px ${DISPLAY}`; c.fillText('NORTH', w / 2, h * 0.66); });
  let shown = best(); g.each.push(() => { if (best() !== shown) { shown = best(); again(); } });
  g.sites.add({ id: 'rope', x: PAD.x, z: PAD.z, r: 110, build: () => R.build() });
  chalk(g);
}
