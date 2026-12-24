import type { Game } from '../game/game';
import type { Pastime } from '../game/games';
import { PLACES } from '../game/places';
import { QUESTS, type Quest } from '../game/quests';
import { spotted, WILDLIFE } from '../landmarks/animals/kinds';
import { ALL as FISH } from '../landmarks/fishing/kinds';
import { fishingPage } from '../landmarks/fishing/page';
import { clue } from '../landmarks/hunt/keys';
import { clockText } from '../core/clock';
import { button, el } from './dom';
import { empty, far, medal, MEDALS, meter, part, row, rows, share, stats, type Row } from './kit';
import type { Desk } from './pages';

const XP = (n: number) => `${n.toLocaleString('en-US')} XP`;
const DAY = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Chicago' });
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const chip = (label: string, on: boolean, title: string, act: (() => void) | null) => { const b = button(label, act ?? (() => {}), on ? 'chip on' : 'chip'); b.disabled = !act; b.title = title; return b; };

/** The sections of the journal that belong to the game itself. Everything else comes from the modules, through `g.pages`. */
export function journal(g: Game) {
  const P = g.pages, d = () => g.store.data, away = (x: number, z: number) => Math.hypot(x - g.player.x, z - g.player.z);

  // ------------------------------------------------------------- overview --
  P.add({ id: 'overview', title: 'Overview', build(desk) {
    const s = d(), next = g.progress.next, keys = s.door ? 'The small door at Wrigley Field is open.' : s.keys.length ? `${s.keys.length} of 3 old keys found. ${clue(s.keys)}` : '';
    const score = [el('h2', '', XP(s.xp)), el('p', '', next ? `${next.def.name} unlocks at ${next.def.xp.toLocaleString('en-US')}.` : 'Every vehicle that takes XP is unlocked.'), next ? meter((s.xp - next.from) / (next.def.xp - next.from)) : null, keys ? el('p', 'hunt', keys) : null];
    const tiles = P.list.filter((q) => q.id !== 'overview' && q.count).map((q) => { const n = q.count!(), p = share(n), b = button('', () => P.open(q.id), 'tile'); b.append(el('b', '', q.title), el('span', '', n || 'Nothing yet'), ...(p !== null ? [meter(p)] : [])); return b; });
    // What to do now: whatever has begun, then the nearest things that have not.
    const open = QUESTS.filter((q) => !q.secret && !g.quests.has(q.id)), busy = begun(open).slice(0, 3), near = open.filter((q) => q.x !== undefined && !busy.includes(q)).sort((a, b) => away(a.x!, a.z!) - away(b.x!, b.z!)).slice(0, 5 - busy.length);
    const total = (k: string) => far(s.far[k] ?? 0);
    return el('div', 'over', ...score, el('div', 'tiles', ...tiles),
      busy.length ? part('Under way', rows(...busy.map((q) => quest(q, desk)))) : null,
      near.length ? part('Close by', rows(...near.map((q) => quest(q, desk)))) : null,
      part('Distance', stats(['On foot', total('foot')], ['On wheels', total('wheels')], ['On water', total('water')], ['In the air', total('air')], ['On the L', total('rail')])));
  } });

  // --------------------------------------------------------------- quests --
  /** What the player has begun: errands with steps first, then what is closest to done. */
  const begun = (l: Quest[]) => { const near = (q: Quest) => (g.quests.at(q.id) ? 2 : share(g.quests.count(q.id)) ?? 0); return l.filter((q) => g.quests.begun(q)).sort((a, b) => near(b) - near(a)); };
  const quest = (q: Quest, desk: Desk): Row => {
    const done = g.quests.has(q.id), at = d().quests[q.id], stage = !done && q.steps ? g.quests.at(q.id) : 0, n = done ? '' : g.quests.count(q.id);
    return {
      name: q.name, text: g.quests.text(q), done, note: n || (!stage || q.steps!.length < 2 ? '' : stage < q.steps!.length ? `Step ${stage} of ${q.steps!.length}` : 'Last step'), // a full bar would look like done
      side: done ? (at > 1e12 ? `Done ${DAY.format(at)}` : 'Done') : [q.x !== undefined ? far(away(q.x, q.z!)) : '', XP(q.xp)].filter(Boolean).join(', '),
      acts: q.x !== undefined && !done ? [['Show', () => desk.show(q.x!, q.z!, q.name)]] : [],
    };
  };
  const told = () => QUESTS.filter((q) => !q.secret || g.quests.has(q.id));
  P.add({ id: 'quests', title: 'Quests', count: () => `${QUESTS.filter((q) => !q.secret && g.quests.has(q.id)).length} of ${QUESTS.filter((q) => !q.secret).length}`, build(desk) {
    const all = told(), done = all.filter((q) => g.quests.has(q.id)).sort((a, b) => (d().quests[b.id] ?? 0) - (d().quests[a.id] ?? 0)), open = all.filter((q) => !g.quests.has(q.id)), busy = begun(open);
    const by = (q: Quest) => (q.x === undefined ? 1e9 : away(q.x, q.z!)), rest = open.filter((q) => !busy.includes(q)).sort((a, b) => by(a) - by(b)), secret = QUESTS.filter((q) => q.secret), dark = secret.filter((q) => !g.quests.has(q.id));
    return el('div', '',
      busy.length ? part('Under way', rows(...busy.map((q) => quest(q, desk)))) : null,
      rest.length ? part(busy.length ? 'Not started, nearest first' : 'Open, nearest first', rows(...rest.map((q) => quest(q, desk)))) : null,
      !open.length ? empty('Every quest on the list is done. The ones that are not on the list may be another matter.') : null,
      // Nobody is told how to find these. Whoever has come close to one gets a hint.
      dark.length ? part(`Secret, ${secret.length - dark.length} of ${secret.length} found`, el('ul', 'secrets', ...dark.sort((a, b) => Number(!!g.quests.clue(b)) - Number(!!g.quests.clue(a))).map((q) => { const h = g.quests.clue(q), n = h && g.quests.count(q.id); return el('li', h ? 'warm' : '', el('b', '', '???'), h ? el('span', '', n ? `${h} ${n}.` : h) : null); }))) : null,
      done.length ? part(`Done, ${done.length}`, rows(...done.map((q) => quest(q, desk)))) : null);
  } });

  // --------------------------------------------------------------- games --
  /** Where it can be played, the nearest one first. */
  const spots = (q: Pastime) => (q.spots?.length ? q.spots : q.x !== undefined ? [{ name: '', x: q.x, z: q.z! }] : []).map((s) => ({ ...s, m: away(s.x, s.z) })).sort((a, b) => a.m - b.m);
  const game = (q: Pastime, desk: Desk, any: boolean): Row => {
    const n = g.games.rounds(q.id), b = g.games.best(q.id), m = g.games.medal(q.id), at = spots(q), next = q.medals && m < 3 ? `${MEDALS[m + 1]} at ${q.say(q.medals[m])}` : '';
    const more = at.length > 1 ? el('div', 'spots', ...at.slice(0, 9).map((s) => { const c = button('', () => desk.show(s.x, s.z, `${q.name}, ${s.name}`), 'chip'); c.append(s.name, el('small', '', far(s.m))); return c; })) : null;
    return { name: q.name, lead: q.medals ? medal(m) : any ? el('i') : null, text: cap([b !== undefined ? `best: ${q.say(b)}` : q.also?.() ? '' : n ? 'no best yet' : 'not played yet', q.also?.()].filter(Boolean).join(', ')), note: [next, n ? `${n} ${n === 1 ? 'round' : 'rounds'}` : ''].filter(Boolean).join('. '), side: at.length === 1 ? far(at[0].m) : '', acts: at.length === 1 ? [['Show', () => desk.show(at[0].x, at[0].z, q.name)]] : [], more };
  };
  P.add({ id: 'games', title: 'Games', count: () => `${g.games.list.filter((q) => g.games.rounds(q.id) || g.games.best(q.id) !== undefined).length} of ${g.games.list.length} played`, when: () => g.games.list.length > 0, now: () => { const a = g.act; return !!a && g.games.list.some((q) => q.id === a.game || (!!a.title && q.name.startsWith(a.title))); }, build(desk) {
    const l = [...g.games.list].sort((a, b) => a.name.localeCompare(b.name)), won = l.map((q) => g.games.medal(q.id)), any = l.some((q) => q.medals);
    return el('div', '',
      any ? el('div', 'haul', ...(won.includes(4) ? [4, 3, 2, 1] : [3, 2, 1]).map((m) => el('span', '', medal(m, 30), `${won.filter((w) => w === m).length} ${MEDALS[m].toLowerCase()}`))) : null,
      l.some((q) => g.games.rounds(q.id)) ? null : empty('Nothing played yet. Each of these keeps your best result, wherever in the city you make it.'),
      rows(...l.map((q) => game(q, desk, any))));
  } });

  // ---------------------------------------------------------------- finds --
  P.add({ id: 'finds', title: 'Finds', when: () => P.parts('finds').length > 0, build: () => el('div') });

  // --------------------------------------------------------------- places --
  let which: 'all' | 'new' | 'near' = 'all';
  P.add({ id: 'places', title: 'Places', count: () => `${PLACES.filter((p) => d().places.includes(p.id)).length} of ${PLACES.length}`, build(desk) {
    const s = d(), seen = (id: string) => s.places.includes(id), by = new Map<string, HTMLElement[]>(), list = PLACES.filter((p) => which !== 'new' || !seen(p.id)).map((p) => ({ p, m: away(p.x, p.z) }));
    if (which === 'near') list.sort((a, b) => a.m - b.m);
    for (const { p, m } of list) {
      const h = which === 'near' ? '' : g.atlas.hoodAt(p.x, p.z)?.name ?? 'The lakefront', b = button('', () => desk.show(p.x, p.z, p.n, p.id), seen(p.id) ? 'seen' : '');
      b.append(el('i', 'sw star' + (seen(p.id) ? ' on' : '')), el('span', '', p.n), el('small', '', far(m)));
      by.set(h, [...(by.get(h) ?? []), b]);
    }
    const seg = el('div', 'seg', ...([['all', 'By neighborhood'], ['new', 'Not visited yet'], ['near', 'Nearest first']] as const).map(([v, t]) => { const b = button(t, () => { which = v; desk.again(); }, which === v ? 'on' : ''); b.setAttribute('aria-pressed', String(which === v)); return b; }));
    return el('div', '', seg, list.length ? el('div', 'places', ...[...by.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([h, l]) => el('div', '', h ? el('h4', '', h) : null, ...l))) : empty('You have been to every one of them.'));
  } });
  P.add({ id: 'hoods', title: 'Neighborhoods', into: 'places', order: 0, count: () => `${g.atlas.hoods.filter((h) => d().hoods.includes(h.name)).length} of ${g.atlas.hoods.length}`, build: (desk) =>
    el('div', 'chips', ...[...g.atlas.hoods].sort((a, b) => a.name.localeCompare(b.name)).map((h) => { const v = d().hoods.includes(h.name); return chip(h.name, v, v ? 'Visited' : 'Not visited yet', () => desk.show(h.x, h.z, h.name)); })) });

  // ------------------------------------------------- animals, people, fish --
  P.add({ id: 'wildlife', title: 'Wildlife', count: () => `${spotted(d().counts)} of ${WILDLIFE.length}`, build: () => {
    const n = spotted(d().counts);
    return el('div', '', el('h3', '', `Wildlife, ${n} of ${WILDLIFE.length}`), el('div', 'chips', ...WILDLIFE.map((k) => { const v = !!d().counts[`seen:${k.id}`]; return chip(v ? cap(k.name) : k.hint, v, v ? 'Spotted' : 'Not spotted yet', null); })), n < WILDLIFE.length ? empty('Look at one from close by and it counts. The rest are hints on where to look.') : null);
  } });
  P.add({ id: 'locals', title: 'Locals', when: () => g.locals.list.length > 0, count: () => `${g.locals.met} of ${g.locals.list.length} met`, build(desk) {
    const L = g.locals, met = L.list.filter((l) => L.heard(l)), rest = L.list.filter((l) => !L.heard(l)), hood = (x: number, z: number) => g.atlas.hoodAt(x, z)?.name, where = new Map<string, number>();
    for (const l of rest) { const h = hood(l.x, l.z) ?? 'The lakefront'; where.set(h, (where.get(h) ?? 0) + 1); }
    return el('div', '',
      met.length ? el('ul', 'quests', ...met.map((l) => row({ name: `${l.name}, ${l.job}`, text: hood(l.x, l.z) ?? 'On the lakefront', side: far(away(l.x, l.z)), acts: [['Show', () => desk.show(l.x, l.z, l.name)]] }))) : empty('Nobody yet. People who will talk have a small speech mark over their heads.'),
      rest.length ? part('Not met yet', el('div', 'chips', ...[...where].sort((a, b) => a[0].localeCompare(b[0])).map(([h, n]) => chip(`${n} in ${h.replace(/^The /, 'the ')}`.replace('in the lakefront', 'on the lakefront'), false, 'Not met yet', null)))) : null);
  } });
  P.add({ id: 'fishing', title: 'Fishing', now: () => g.act?.title === 'Fishing', count: () => `${Object.keys(d().fish.kinds).length} of ${FISH.length} kinds`, build: (desk) => fishingPage(g, desk.again) });

  // ------------------------------------------------------------- messages --
  P.add({ id: 'messages', title: 'Messages', build() {
    let last = '';
    return g.hud.told.length ? el('ul', 'told', ...[...g.hud.told].reverse().map((m) => { const t = clockText(new Date(m.at)), same = t === last; last = t; return el('li', '', el('time', '', same ? '' : t), el('p', '', m.who ? el('b', '', m.who) : null, m.text)); }))
      : empty('Nothing yet. What people say and what shows up on the screen is kept here until you close the game.');
  } });
}
