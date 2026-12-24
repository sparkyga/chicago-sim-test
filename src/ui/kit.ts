import { button, el } from './dom';

/** Parts that pages of the journal are made of, so that all of them look alike. */

export interface Row {
  name: string;
  text?: string;
  /** Small and bold below the text: "3 of 10". With numbers like these it also gets a bar. */
  note?: string;
  /** At the right: XP, a distance, a time. */
  side?: string;
  /** Finished: grey, with what is at the right in green. */
  done?: boolean;
  /** At the left: a medal or a small picture. */
  lead?: Node | null;
  /** Buttons at the right end. */
  acts?: [string, () => void][];
  /** Anything else below the text. */
  more?: Node | null;
}

/** "3 of 10" or "Step 2 of 4" as a share of one, or null. The text has to begin with it: "Bronze at 50 of 100" is a goal and not how far one is. */
export const share = (t: string) => { const m = /^(?:Step )?(\d[\d,]*) of (\d[\d,]*)/.exec(t); return m ? Math.min(1, +m[1].replace(/,/g, '') / Math.max(1, +m[2].replace(/,/g, ''))) : null; };
/** A thin bar, 0 to 1. */
export function meter(p: number) { const i = el('i', 'gauge'); i.style.setProperty('--p', String(Math.max(0, Math.min(1, p)))); return i; }

export function row(r: Row) {
  const p = r.note && !r.done ? share(r.note) : null, e = el('li', r.done ? 'done' : '');
  if (r.lead) e.append(el('span', 'lead', r.lead));
  e.append(el('div', '', el('b', '', r.name), r.text ? el('span', '', r.text) : null, r.note ? el('small', '', r.note, p !== null ? meter(p) : null) : null, r.more));
  if (r.side) e.append(el('em', '', r.side));
  for (const [label, act] of r.acts ?? []) { const b = button(label, act, 'plain'); b.setAttribute('aria-label', `${label}: ${r.name}`); e.append(b); }
  return e;
}
export const rows = (...r: Row[]) => el('ul', 'quests', ...r.map(row));

/** A part of a page with a heading of its own. */
export const part = (title: string, ...kids: (Node | string | null | undefined | false)[]) => el('section', 'part', el('h4', '', title), ...kids);
/** What a page says while there is nothing on it. */
export const empty = (...t: (Node | string)[]) => el('p', 'empty', ...t);
/** Names and values in two columns. */
export const stats = (...p: [string, string][]) => el('dl', 'stats', ...p.flatMap(([n, v]) => [el('dt', '', n), el('dd', '', v)]));

const NS = 'http://www.w3.org/2000/svg';
const METAL = [['#c98a5b', '#a9693c', '#fbe3cf'], ['#c3ccd2', '#929fa8', '#ffffff'], ['#efbe3a', '#c79210', '#fff6d6'], ['#22303a', '#0d161c', '#b3ddf2']];
export const MEDALS = ['No medal yet', 'Bronze', 'Silver', 'Gold', 'Skyline'];
/** 0 an empty place, 1 bronze, 2 silver, 3 gold, 4 the dark one for very few. With the star of the city flag. */
export function medal(n: number, size = 34) {
  const s = document.createElementNS(NS, 'svg'), c = METAL[n - 1], star = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 3.3 : 6.4; return `${(15 + Math.cos(a) * r).toFixed(2)} ${(24 + Math.sin(a) * r).toFixed(2)}`; }).join(' ');
  const put = (tag: string, a: Record<string, string | number>) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, String(a[k])); s.append(e); };
  s.setAttribute('viewBox', '0 0 30 36'); s.setAttribute('width', String((size * 30) / 36)); s.setAttribute('height', String(size)); s.setAttribute('class', 'medal'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', MEDALS[n] ?? '');
  if (c) {
    put('path', { d: 'M5.5 0h7.6l3.4 13h-7z', fill: '#b3ddf2' }); put('path', { d: 'M24.5 0h-7.6l-3.4 13h7z', fill: '#8ec9e6' });
    put('circle', { cx: 15, cy: 24, r: 11, fill: c[1] }); put('circle', { cx: 15, cy: 24, r: 9.3, fill: c[0] }); put('polygon', { points: star, fill: c[2] });
  } else put('circle', { cx: 15, cy: 24, r: 10, fill: 'none', stroke: '#17252f59', 'stroke-width': 1.6, 'stroke-dasharray': '3.2 3.1' });
  return s;
}

const MILE = 1609.34, FT = 3.28084;
/** "450 ft", "1.2 mi" */
export const far = (m: number) => (m < 160 ? `${Math.round((m * FT) / 10) * 10} ft` : `${(m / MILE).toFixed(1)} mi`);
