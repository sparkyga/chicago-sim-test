import { el } from '../../ui/dom';
import { empty, far, medal, MEDALS, part, rows, type Row } from '../../ui/kit';
import type { Trace } from '../../ui/map';
import type { Desk } from '../../ui/pages';
import type { Game } from '../game';
import { layout, stamp, type Course, type Races, type Way } from '../race';
import { facts } from './panel';
import { bends, sketch } from './sketch';

const WAYS: [Way, string][] = [['water', 'On the water'], ['air', 'In the air'], ['ground', 'On wheels'], ['foot', 'On foot']];

/** Races in the journal, in the settings and on both maps. */
export function pages(g: Game, R: Races) {
  const row = (c: Course, desk: Desk): Row => {
    const b = R.best(c.id), m = R.medal(c.id), no = R.locked(c.id), n = R.runs(c.id);
    if (no) return { name: c.name, lead: medal(0), text: `${no}.`, done: true };
    const map = el('canvas', 'racemap'); map.width = 184; map.height = 112; map.setAttribute('aria-hidden', 'true');
    sketch(map.getContext('2d')!, c, 14, 14, 156, 84, '#1f6aa5', '#e4002b');
    const next = b === null ? `${MEDALS[1]} at ${stamp(c.medals[0])}` : m < 3 ? `${MEDALS[m + 1]} at ${stamp(c.medals[m])}, ${(b - c.medals[m]).toFixed(1)} s to go` : m === 3 ? `One more at ${stamp(c.medals[3])}` : 'Nothing left to prove';
    return {
      name: c.name, lead: medal(m), text: c.line, side: b === null ? '' : stamp(b),
      more: el('div', 'racefoot', map, el('div', '', el('span', '', facts(c)), el('small', '', next), el('small', 'dim', `${far(Math.hypot(c.at.x - g.player.x, c.at.z - g.player.z))} away${n > 1 ? `, ${n} runs` : ''}`))),
      acts: [['Go there', () => { const why = g.stuck; desk.close(); if (why) g.hud.say(why); else R.visit(c.id); }]],
    };
  };
  g.pages.add({
    id: 'races', title: 'Races', when: () => R.list.length > 0, now: () => !!R.on || !!R.card,
    count: () => `${R.list.filter((c) => R.best(c.id) !== null).length} of ${R.list.length} finished`,
    build(desk) {
      const have = R.list.map((c) => R.medal(c.id)), seen = have.some((m) => m === 4) ? [4, 3, 2, 1] : [3, 2, 1];
      return el('div', '',
        el('div', 'haul', ...seen.map((m) => el('span', '', medal(m, 30), `${have.filter((h) => h === m).length} ${m === 4 ? MEDALS[4] : MEDALS[m].toLowerCase()}`))),
        have.some(Boolean) || R.list.some((c) => R.runs(c.id)) ? null : empty('Nobody to race but yourself, and later your best run. Each course has a board at its start. What you need to ride is waiting there.'),
        ...WAYS.map(([w, title]) => { const l = R.list.filter((c) => c.kind === w); return l.length ? part(title, rows(...l.map((c) => row(c, desk)))) : null; }));
    },
  });
  g.options.add({ id: 'races', title: 'Races', build: (k) => el('div', '', k.pick('raceAgainst', 'Race against', [['best', 'My best run'], ['gold', 'The next medal'], ['off', 'Nobody']], 'It runs along with you, and you can see through it')) });

  // The course on the maps while it is raced, or while its card is open. The next gate comes first.
  let kept: { c: Course; next: number; t: Trace } | null = null;
  const ghost = { x: 0, z: 0, name: 'Ghost', sub: '', icon: 'dot' as const, color: '' };
  const pins = () => {
    const r = R.on, all = R.pins();
    if (!r?.rival || r.state !== 'run') return all;
    const gold = g.settings.raceAgainst === 'gold';
    ghost.x = r.pale.x; ghost.z = r.pale.z; ghost.color = gold ? '#ff8a00' : '#8a3ffc'; ghost.sub = gold ? 'The next medal' : 'Your best run';
    return [...all, ghost];
  };
  g.marks.push({ id: 'races', title: 'Races', pins, line() {
    const c = R.on?.course ?? R.card?.c, next = R.on ? R.on.next : 0;
    if (!c || (R.on && R.on.state === 'over')) return null;
    if (kept?.c !== c || kept.next !== next) {
      const L = layout(c), loop = (c.laps ?? 1) > 1, n = L.length, p = kept?.c === c ? kept.t.p : bends(c, 8), i = next % n, rest = loop ? [...L.slice(i), ...L.slice(0, i)] : L.slice(i);
      kept = { c, next, t: { p, closed: loop, color: '#1f6aa5', dots: rest.map((l, k) => { const o = l.mark === 'left' || l.mark === 'right' ? 0 : (l.a + l.b) / 2; return [l.x + l.rx * o, l.z + l.rz * o, k ? '#17252f' : '#e4002b'] as const; }) } };
    }
    return kept.t;
  } });
}
