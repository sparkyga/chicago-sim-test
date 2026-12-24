import { audio } from '../../core/audio';
import { key } from '../../core/input';
import type { Mark } from '../../ui/map';
import type { City } from './stage';
import { OWN } from './list';

interface Tools {
  put(id: string, x: number, z: number, lines: () => readonly string[], far: () => number): void;
  found(): number;
  /** Is this one of the nine? */
  taken(x: number, z: number): boolean;
  read(lines: readonly string[]): void;
}
const KEY = key('KeyF', 'F', 'Put up a plate'), SHEETS = [[0, 1, 2], [3, 4, 5], [6, 7]];
/** What an answer looks like: capitals are for brass. */
const say = (l: readonly string[]) => { const t = l.join('. ').toLowerCase(); return `${t[0].toUpperCase()}${t.slice(1).replace(/\. (.)/g, (_, c: string) => `. ${c.toUpperCase()}`)}.`; };

/** A bench of one's own: after all nine, any other bench of the city takes one plate, once, and keeps it. */
export function own(g: City, T: Tools) {
  const c = () => g.store.data.counts, n = () => c()['plate:n'] ?? 0, lines = () => (n() ? OWN[n() - 1] ?? null : null);
  let site = false, seat: { x: number; z: number; yaw: number } | null = null, asks = false;
  const hang = () => { if (site || !n()) return; site = true; T.put('own', c()['plate:x'], c()['plate:z'], () => lines() ?? [], () => (lines() ? 30 : 0)); };
  hang();
  const pins: Mark[] = [];
  g.marks.push({ id: 'plate', title: 'Your bench', pins: () => { const l = lines(); if (!l) pins.length = 0; else if (!pins.length) pins.push({ x: c()['plate:x'], z: c()['plate:z'], name: 'Your bench', sub: say(l), icon: 'dot', color: '#c08a2e' }); return pins; } });
  const choose = async () => {
    asks = true;
    try {
      for (let i = 0; ; i = (i + 1) % SHEETS.length) {
        const at = seat, l = SHEETS[i], a = await g.ask('A brass plate and four screws', 'What does it say?', [...l.map((k) => say(OWN[k])), 'Something else'], 'Not on this one');
        if (a === null || !at || at !== seat || n()) return;
        if (a >= l.length) continue;
        Object.assign(c(), { 'plate:n': l[a] + 1, 'plate:x': Math.round(at.x * 100) / 100, 'plate:z': Math.round(at.z * 100) / 100 }); g.store.touch(); hang();
        for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) audio.hiss(2100 + j * 160, 5, 0.09, 0.10, k * 0.5 + j * 0.13, 0.03);
        T.read(OWN[l[a]]); g.pages.refresh('benches'); return;
      }
    } finally { asks = false; }
  };
  return {
    lines,
    /** Somebody has sat down on a bench that is not one of the nine. Gives the text if it is theirs. */
    sat(q: { x: number; z: number; yaw: number }) { seat = q; return lines() && Math.hypot(q.x - c()['plate:x'], q.z - c()['plate:z']) < 0.7 ? lines() : null; },
    step(_dt: number) {
      const k = g.act?.keys; if (!k || !seat) return;
      const may = !n() && T.found() >= 9 && !asks && !T.taken(seat.x, seat.z), i = k.indexOf(KEY);
      if (may && i < 0) k.unshift(KEY); else if (!may && i >= 0) k.splice(i, 1);
      if (may && g.input.hit('KeyF')) { g.input.eat('KeyF'); void choose(); }
    },
  };
}
