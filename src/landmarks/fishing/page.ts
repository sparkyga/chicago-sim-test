import type { Game } from '../../game/game';
import { button, el } from '../../ui/dom';
import { DARES } from './dares';
import { draw, drawTurtle } from './forms';
import { ALL, GOLDEN, JUNK, RODS, type Kind } from './kinds';
import { best, known, progress } from './log';
import { wants } from './lure';
import { drawRod } from './tackle';

/** The fishing section of the journal: lifetime numbers, every kind with its record, and the rods. */

const DAY = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Chicago' });
const inches = (v: number) => `${v.toFixed(1)} in`, pounds = (v: number) => (v < 0.095 ? `${Math.max(1, Math.round(v * 16))} oz` : `${v.toFixed(v < 1 ? 2 : 1)} lb`), n = (v: number) => v.toLocaleString('en-US');

/** Drawn once, then kept: a picture for a kind that was caught, an outline for one that was not. */
const PICTURES = new Map<string, HTMLCanvasElement>();
function picture(q: Kind, met: boolean) {
  const k = q.id + (met ? '' : '?');
  let c = PICTURES.get(k);
  if (c) return c;
  c = el('canvas');
  c.width = 300; c.height = 150;
  c.setAttribute('aria-hidden', 'true');
  const x = c.getContext('2d')!, dark = met ? undefined : '#9aa4a8';
  if (q.turtle) drawTurtle(x, q.id, 30, 82, 240, dark); else { const s = Math.min(278, 128 / (q.id === 'bluegill' || q.id === 'pumpkin' || q.id === 'golden' ? 0.62 : 0.5)); draw(x, q.id, (300 - s) / 2, 74, s, { dark }); }
  PICTURES.set(k, c);
  return c;
}

function rodPicture(id: string, own: boolean) {
  const k = `rod ${id}${own ? '' : '?'}`;
  let c = PICTURES.get(k);
  if (!c) { c = el('canvas'); c.width = 660; c.height = 106; c.setAttribute('aria-hidden', 'true'); drawRod(c.getContext('2d')!, id, 660, 106, own ? undefined : '#9aa4a8'); PICTURES.set(k, c); }
  return c;
}

/** Casimir's list, once he has talked about it or something on it is done. */
function list(g: Game) {
  const L = g.store.data.fish, n = L.struck.length;
  if (!(g.store.data.counts['met:casimir'] ?? 0) && !Object.keys(L.dares).length) return null;
  return el('div', 'dares', el('h4', '', `Casimir's list${n ? `, ${n} of ${DARES.length} crossed off` : ''}`),
    el('ol', '', ...DARES.map((d) => { const out = L.struck.includes(d.id), done = !!L.dares[d.id]; return el('li', out ? 'out' : done ? 'done' : '', el('b', '', d.say), el('span', '', out ? `${DAY.format(L.dares[d.id])}` : done ? 'Done. Tell him.' : d.how)); })));
}

export function fishingPage(g: Game, again: () => void) {
  const L = g.store.data.fish, k = known(L), top = best(L), tile = (q: Kind) => {
    const r = L.kinds[q.id], secret = q === GOLDEN && !r;
    return el('li', r ? (q === GOLDEN ? 'met golden' : 'met') : '', picture(q, !!r), el('b', '', secret ? 'Something golden' : q.name),
      r ? el('span', '', `${n(r.n)} caught`) : el('span', '', q.hint), r ? el('span', '', `${inches(r.len)}, ${pounds(r.lb)}`) : null, r ? el('small', '', `First on ${DAY.format(r.at)}`) : null, r && wants(q) ? el('small', '', `Lure: ${wants(q)}`) : null);
  };
  const rods = RODS.map((r) => {
    const own = !r.need || !!L.got[r.need], now = L.rod === r.id, p = r.need && !own ? progress(L, r.need) : '';
    const e = el('li', now ? 'now' : own ? '' : 'shut', rodPicture(r.id, own), el('div', '', el('b', '', own || r.id !== 'gold' ? r.name : 'One more rod'), el('span', '', own ? r.line : `${r.how}${p ? `, ${p} so far` : ''}`), own ? el('small', '', `Casts ${Math.round(r.cast * 3.28084)} ft, line holds ${Math.round(r.hold)} lb`) : null));
    if (now) e.append(el('em', '', 'In hand')); else if (own) e.append(button('Use it', () => { L.rod = r.id; g.store.touch(); again(); }, 'plain'));
    return e;
  });
  const junk = JUNK.filter((j) => L.junk[j.id]).map((j) => `${n(L.junk[j.id])} × ${j.name.replace(/^A /, '').toLowerCase()}`).join(', ');
  const stats: [string, string][] = [['Casts', n(L.casts)], ['Fish landed', n(L.landed)], ['Fish lost', n(L.lost)], ['Kinds', `${k} of ${ALL.length}`], ['Longest', top.long ? `${inches(top.long[1])}, ${top.long[0].toLowerCase()}` : 'None yet'], ['Heaviest', top.heavy ? `${pounds(top.heavy[1])}, ${top.heavy[0].toLowerCase()}` : 'None yet'], ['Days fished', n(L.days)]];
  if (junk) stats.push(['Also pulled up', junk]);
  if (L.smelt.best) stats.push(['Smelt, best night', n(L.smelt.best)]);
  return el('section', 'fishlog', el('h3', '', `Fishing, ${k} of ${ALL.length} kinds`),
    L.casts ? null : el('p', '', 'Stand still at the edge of the lake, a harbor, a pond or the river, and fish. Boats work too, once they have stopped.'),
    el('dl', 'stats', ...stats.flatMap(([a, b]) => [el('dt', '', a), el('dd', '', b)])),
    list(g),
    el('h4', '', 'Kinds'), el('ul', 'kinds', ...ALL.map(tile)),
    el('h4', '', 'Rods'), el('ul', 'rods', ...rods));
}
