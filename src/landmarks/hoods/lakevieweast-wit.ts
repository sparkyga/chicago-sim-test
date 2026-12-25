import type { Kit } from '../exteriors/kit';
import { box, write } from '../exteriors/kit';
import { shop } from '../exteriors/townhouses';

/** Fronts on Belmont Avenue whose trade the rules have no word for. That they are there says the city's list of licences, December 2026; how they look is a guess. */
const DARK = 0x24262a;
/** 1229 West Belmont: a small theatre with three stages. Doors in the middle under a flat canopy with the name, the lobby on one side, posters in cases on the other. */
export function wit(k: Kit) {
  const p = k.wall(-838.9, -2191.62, -862, -2191.12), S = p.draw; shop(p, S, { z: [-2.6, 2.6], name: 'THEATER WIT', bg: '#24262a', fg: '#f4ecd8', frame: DARK, top: 4, door: -0.7, seed: 4, goods: 'cafe' }); shop(p, S, { z: [3.2, 10.6], frame: DARK, top: 3.6, door: 9.6, seed: 5, goods: 'cafe' });
  S.box(0.75, 3.05, 0, 1.5, 0.22, 5.6, DARK); S.box(0.75, 2.92, 0, 1.3, 0.05, 5.2, 0xf6e2b0);
  for (const [i, z] of [-4.4, -6.5, -8.6].entries()) { S.box(0.07, 1.85, z, 0.12, 2.1, 1.5, DARK, 0, 'k'); p.board(1.3, 1.9, (c, w, h) => { const [a, b] = [['#b8452f', '#f2dfb4'], ['#274b63', '#e9c46a'], ['#5d7a55', '#f4ecd8']][i]; box(c, 0, 0, w, h, a); c.fillStyle = b; c.beginPath(); if (i === 0) c.arc(w / 2, h * 0.42, w * 0.3, 0, 7); else if (i === 1) { c.moveTo(w * 0.5, h * 0.12); c.lineTo(w * 0.86, h * 0.7); c.lineTo(w * 0.14, h * 0.7); } else c.ellipse(w / 2, h * 0.42, w * 0.18, h * 0.3, 0.5, 0, 7); c.fill(); write(c, ['TONIGHT', 'TWO ACTS', 'STAGE 3'][i], w / 2, h * 0.87, w * 0.8, h * 0.1, b); }, 0.14, 1.85, z, { px: 60 }); }
}
/** Two tattoo shops: 1017 and 2009 West Belmont. */
export const tattoo = (a: [number, number], b: [number, number], cloth?: number) => (k: Kit) => { const p = k.wall(...a, ...b), h = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2; shop(p, p.draw, { z: [-h + 0.25, h - 0.25], name: 'TATTOO', bg: '#1d1f22', fg: '#e8c26a', frame: DARK, cloth, top: 3.9, seed: 7, goods: 'art' }); };
