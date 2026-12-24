import type { HouseReel } from './house';
import type { Happening } from './reel';
import { type Print, review, titleOf } from './takes';

/** Films run a little faster than life. */
export const PACE = 1.12;
const { max, min } = Math;
export type Eye = 'wide' | 'star' | 'law' | 'joiner' | 'hole' | 'lion';
/** A piece of the film: a card, or part of a take, seen from the tripod or from close by. `at` is the second of the film at which it begins. */
export interface Shot { at: number; s: number; card?: string[]; small?: string[]; px?: number; take?: number; from?: number; eye?: Eye; /** Opens from black, or closes to it. */ opens?: boolean; shuts?: boolean }
export interface Cut { title: string; shots: Shot[]; length: number; /** For the pit: second, what, how. */ noises: [number, string, number?][]; /** When there is something to laugh at, and how much. */ jokes: [number, number][] }

const FUN: Record<string, [number, number]> = { hit: [0.35, 0.8], law: [1.5, 1], down: [0.5, 0.7], behind: [0.5, 0.75], pot: [0.4, 1], hole: [0.5, 1], pop: [0.3, 0.4], scare: [0.35, 0.85], yawn: [0.6, 0.6], chin: [0.4, 1] };

/** Cuts a film out of the takes: a little of what leads to it, everything that happened, and the face afterwards. */
export function cut(p: Print): Cut {
  const shots: Shot[] = [], title = titleOf(p.look), seen = p.takes.map(review); let t = 0;
  const card = (s: number, lines: string[], small: string[] = [], px = 42) => { shots.push({ at: t, s, card: lines, small, px }); t += s; };
  const roll = (take: number, from: number, to: number, eye: Eye = 'wide', o: Partial<Shot> = {}) => { if (to - from < 0.05) return; const s = (to - from) / PACE; shots.push({ at: t, s, take, from, eye, ...o }); t += s; };
  card(3.6, [title], [`a comedy in ${['no', 'one', 'two', 'three', 'four'][p.takes.length] ?? 'many'} ${p.takes.length === 1 ? 'reel' : 'reels'}`, 'with nobody you know'], 60);
  p.takes.forEach((take, i) => {
    const { log, reel } = seen[i], when = (w: string, n?: number) => log.find((e) => e[1] === w && (n === undefined || e[2] === n))?.[0], hit = (n: number) => when('hit', n);
    if (take.id === 'plank') {
      const hits = log.filter((e) => e[1] === 'hit').length;
      card(2.4, ['They were told', 'to stand here.']);
      // What is shouted comes on a card, as it should, and always a moment before the plank does.
      roll(i, 1.5, 4.2, 'wide', { opens: true }); card(1.15, ['Lunch!'], [], 58); roll(i, 4.3, hit(0) ? 7.05 : 6.7); card(1.15, ['Not yet!'], [], 58); roll(i, 7.35, hit(1) ? 10.6 : 9.1); if (!hit(1)) roll(i, 9.1, 10.2, 'star');
      card(1.35, ['Good morning,', 'officer.'], [], 46); roll(i, 10.7, hit(2) ? 16.4 : 14.2); card(1.0, ['Lunch!'], [], 58);
      if (hit(3)) { roll(i, 16.6, 21.5); roll(i, 21.5, 22.6, 'law', { shuts: true }); } else { roll(i, 16.6, 20.4); roll(i, 20.4, 22.4, 'star', { shuts: true }); }
      card(2.6, hits === 0 ? ['Some people', 'look both ways.'] : hits === 1 ? ['Some people', 'look one way.'] : ['Some people.']);
    } else if (take.id === 'house') {
      const d = when('down') ?? reel.t - 5, fits = (reel as HouseReel).fits;
      card(2.0, ['Moving day.'], [], 50);
      roll(i, 0.4, 2.3, 'wide', { opens: true }); roll(i, 3.4, 5.1); roll(i, 7.9, 9.3); roll(i, 9.3, 10.2, 'star'); roll(i, 10.2, d + 1.35); roll(i, d + 1.35, d + 2.5, 'joiner');
      if (fits) { roll(i, d + 2.5, d + 3.25, 'star'); roll(i, d + 3.25, d + 7.1, 'wide', { shuts: true }); card(2.6, ['It fit perfectly.'], [], 48); }
      else { roll(i, d + 2.5, d + 5.6); roll(i, d + 5.6, d + 6.7, 'hole'); roll(i, d + 6.7, d + 8.1, 'star', { shuts: true }); card(2.8, ['Rooms to let.', 'Now with two windows.']); }
    } else if (take.id === 'africa') {
      const met = when('met')!, scares = log.filter((e) => e[1] === 'scare').map((e) => e[0]).slice(0, 2);
      card(2.7, ['Africa.'], p.snow ? ['(Byron Street)', 'An unusual winter.'] : ['(Byron Street)'], 54);
      let to = scares.length && scares[0] < 4.4 ? 1.2 : 2.6; roll(i, 0.4, to, 'wide', { opens: true });
      for (const s of scares) { const from = max(to, s - 1.0); roll(i, from, s + 1.75); to = s + 1.75; } if (!scares.length) { const l = when('look')!; roll(i, max(to, l - 0.4), min(l + 1.5, met - 0.8)); to = min(l + 1.5, met - 0.8); }
      roll(i, max(to, met - 0.5), met + 0.6); roll(i, met + 1.7, met + 3.5); roll(i, met + 3.5, met + 5.0, 'lion'); roll(i, met + 6.4, met + 10.5); roll(i, met + 11.6, met + 13.2, 'star', { shuts: true });
      card(2.8, scares.length ? ['It had been fed', 'at four.'] : ['The lion is on loan.', 'Due back by five.']);
    }
  });
  card(4.0, ['The End'], ['made at Byron Street and Western Avenue'], 58);
  // What the pit has to play, and when somebody may laugh.
  const noises: Cut['noises'] = [], jokes: Cut['jokes'] = [];
  for (const s of shots) if (s.take !== undefined) { const a = s.from!, b = a + s.s * PACE; for (const e of seen[s.take].log as Happening[]) if (e[0] >= a && e[0] < b) { const at = s.at + (e[0] - a) / PACE; noises.push([at, e[1], e[2]]); const f = FUN[e[1]]; if (f && !(e[1] === 'down' && !e[2])) jokes.push([at + f[0], f[1]]); else if (f) jokes.push([at + 0.5, 0.95]); } } else if (s.at > 6 && s.s > 1.6 && s.s < 3.5) jokes.push([s.at + 1.2, 0.35]);
  jokes.sort((x, y) => x[0] - y[0]); for (let i = jokes.length - 1; i > 0; i--) if (jokes[i][0] - jokes[i - 1][0] < 1.6) jokes.splice(i, 1);
  return { title, shots, length: t, noises, jokes };
}
