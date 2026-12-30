import type { Atlas, Hit, Station } from '../game/atlas';
import { far, TINTS, wait, type Saved } from '../game/finder';
import { gridAt, numbers, point } from '../game/grid';
import { PLACES, type Place } from '../game/places';
import type { Quest } from '../game/quests';
import { span, type Line } from '../game/route';
import { C } from '../world/classes';
import { button, copy, el, glyph, noClick, show, text } from './dom';
import { arrow, BLUE, BODY, cars, DISPLAY, halo, INK, mark, PAPER, parts, pin, quest, RED, reveal, route, shown, star, trace, trains, type MapBase, type MapModel, type Mark, type Pin } from './map';

/** Something on the map one can point at. `dx` and `dy` are pixels from its spot to the middle of its sign. */
interface Spot { x: number; z: number; dx?: number; dy?: number; r: number; name: string; place?: Place; quest?: Quest; mark?: Mark; station?: Station; saved?: Saved }
/** What the card is about. */
type Sel = Pin & { quest?: Quest; mark?: Mark; station?: Station; /** Something to say about a pin that is not where one pointed. */ note?: string };

const BLOCK = 201.17, LAYERS = 'M12 4 3 9l9 5 9-5-9-5zM3.5 13.5 12 18.3l8.5-4.8', RULER = 'M3.8 15.6 15.6 3.8l4.6 4.6L8.4 20.2zM7.1 12.3l2 2M10 9.4l2.8 2.8M12.9 6.5l2 2', MINE = 'M6.5 4h11v16L12 15.8 6.5 20z';
const same = (a: { x: number; z: number } | null, b: { x: number; z: number } | null, r = 2) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < r;
/** Small signs in lists, the same as on the map. */
const SIGN: Record<string, string> = { way: 'sw pinned', pin: 'sw pinned', ride: 'sw ride', train: 'sw l', last: 'sw last' };
const PART: Record<string, string> = { places: 'sw star on', quests: 'sw q', pins: 'sw pinned', trains: 'sw l', route: 'sw road', grid: 'sw lattice' };

/** Full map: pan, zoom, search, pins, distances, teleport. */
export class MapView {
  readonly el = el('div', 'pane mapview');
  /** Three sheets: the ground with its lines, the trains, which move, and above them all names and signs. */
  private cv = document.createElement('canvas'); private c = this.cv.getContext('2d')!;
  private mid = document.createElement('canvas'); private mc = this.mid.getContext('2d')!;
  private top = document.createElement('canvas'); private tc = this.top.getContext('2d')!;
  private cx = 0; private cz = 0; private s = 0.2;
  private W = 0; private H = 0;
  private sel: Sel | null = null;
  /** The way to what is selected: null while it is not known, false if there is none. */
  private way: Line | false | null = null;
  /** Points of the ruler while it is out. */
  private ruler: [number, number][] | null = null;
  private hover: Spot | null = null;
  private spots: Spot[] = [];

  private card = el('div', 'spot'); private title = el('h3'); private name = el('input', 'pinname'); private sub = el('p', 'sub'); private blurb = el('p'); private due = el('ul', 'due');
  private dir = el('b'); private time = el('span'); private addr = el('span', 'addr'); private tints = el('div', 'tints');
  private goBtn: HTMLButtonElement; private wayBtn: HTMLButtonElement; private ownBtn: HTMLButtonElement; private keepBtn: HTMLButtonElement; private copyBtn: HTMLButtonElement;
  private rule = el('div', 'spot rule'); private ruleT = el('h3'); private ruleS = el('p'); private ruleBtn: HTMLButtonElement;
  private panel = el('div', 'shows'); private panelBtn: HTMLButtonElement;
  private find = el('input'); private mineBtn: HTMLButtonElement; private list = el('ul', 'hits'); private hits: Hit[] = []; private hi = -1;
  private here = el('output', 'here');
  private order: number[];
  private dirty = false; private fitted = false; private beat = 0; private beats = 0;

  constructor(private base: MapBase, private atlas: Atlas, private m: MapModel) {
    this.cv.tabIndex = 0;
    this.cv.setAttribute('aria-label', 'Map. Arrow keys move it, plus and minus zoom, Enter drops a pin in the middle.');
    for (const e of [this.mid, this.top]) { e.setAttribute('aria-hidden', 'true'); e.className = 'above'; }

    // The card of a spot.
    this.goBtn = button('Teleport here', () => this.sel && this.m.go(this.sel), 'go small');
    this.wayBtn = button('Set waypoint', () => this.mark(), 'plain');
    this.ownBtn = button('', () => { const a = this.sel?.mark?.act; if (a) { this.m.close(); a[1](); } }, 'plain');
    this.keepBtn = button('Save this pin', () => this.keep(), 'quiet');
    this.copyBtn = button('Copy this spot', () => { const s = this.sel; if (s) void copy(this.copyBtn, this.m.finder.link(s.x, s.z)); }, 'quiet');
    this.name.maxLength = 40; this.name.spellcheck = false; this.name.autocomplete = 'off'; this.name.setAttribute('aria-label', 'Name of this pin');
    this.name.oninput = () => { const p = this.saved; if (p) { this.m.finder.change(p.id, { label: this.name.value }); this.paint(); } };
    this.name.onkeydown = (e) => { if (e.key === 'Enter' || e.key === 'Escape') { this.name.blur(); this.cv.focus(); e.stopPropagation(); e.preventDefault(); } };
    this.name.onblur = () => this.refresh();
    this.tints.append(...TINTS.map((t, i) => { const b = button('', () => { const p = this.saved; if (p) { this.m.finder.change(p.id, { color: t }); this.refresh(); this.paint(); } }); b.style.setProperty('--c', t); b.setAttribute('aria-label', ['Red', 'Blue', 'Green', 'Orange', 'Purple'][i]); return b; }));
    this.card.append(this.title, this.name, this.sub, this.blurb, this.due, el('p', 'tell', this.dir, this.time), this.addr, this.tints, el('div', 'row', this.goBtn, this.wayBtn, this.ownBtn), el('div', 'row more', this.keepBtn, this.copyBtn), cross(() => this.pick(null)));

    // The ruler has the same corner.
    this.rule.append(this.ruleT, this.ruleS, el('div', 'row', button('Undo', () => { this.ruler?.pop(); this.gauge(); this.paint(); }, 'plain'), button('Start over', () => { if (this.ruler) this.ruler = []; this.gauge(); this.paint(); }, 'plain')), cross(() => this.measure(false)));

    // Search, and the list of what one may want to go back to.
    this.find.type = 'search'; this.find.placeholder = 'Search a place or an address'; this.find.spellcheck = false; this.find.autocomplete = 'off';
    this.find.setAttribute('aria-label', 'Search the map. Places, corners, addresses, or numbers such as 2400 N 800 W.');
    this.mineBtn = icon(MINE, 'Saved pins, last places, nearest station', () => { if (this.list.hidden || this.find.value.trim()) { this.find.value = ''; this.hits = []; this.hi = -1; this.showhits(); this.list.querySelector('button')?.focus({ preventScroll: true }); } else this.hidehits(); }, 'mine');

    // At the right: closer, farther, back to me, the ruler, and what the maps show.
    const Z = (t: string, name: string, act: () => void) => { const b = button(t, act, 'plain'); b.setAttribute('aria-label', name); b.title = name; return b; };
    this.ruleBtn = icon(RULER, 'Measure a distance', () => this.measure(), 'plain');
    this.panelBtn = icon(LAYERS, 'What the maps show', () => { this.panel.hidden = !this.panel.hidden; this.layers(); }, 'plain');
    const zoom = el('div', 'zoom', Z('+', 'Zoom in', () => this.zoom(1.6)), Z('−', 'Zoom out', () => this.zoom(1 / 1.6)), Z('Me', 'Center on me', () => this.center()), this.ruleBtn, this.panelBtn);
    this.legend = el('div', 'legend', swatch('star on'), 'Visited', swatch('star'), 'Not yet', swatch('q'), 'Quest', swatch('flagged'), 'Race', swatch('l'), 'L station');
    const osm = el('a', 'osm', '© OpenStreetMap contributors');
    osm.href = 'https://www.openstreetmap.org/copyright'; osm.target = '_blank'; osm.rel = 'noopener noreferrer';
    this.el.append(this.cv, this.mid, this.top, zoom, this.card, this.rule, this.legend, this.here, osm, this.panel, el('div', 'find', this.find, this.mineBtn, this.list));
    for (const e of [this.card, this.rule, this.list, this.panel, this.here]) e.hidden = true;
    this.order = atlas.lines.map((_, i) => i).sort((a, b) => atlas.length[atlas.lines[b][0]] - atlas.length[atlas.lines[a][0]]);
    this.events();
    this.m.finder.onRoute = () => { if (!this.el.hidden && this.el.isConnected) { this.refresh(); this.paint(); } };
    new ResizeObserver(() => this.paint()).observe(this.el);
  }
  private legend: HTMLElement;

  private get k() { return Math.min(2, devicePixelRatio || 1); }

  opened() {
    if (!this.fitted) { this.fitted = true; this.s = 0.3; }
    const p = this.m.at();
    this.W = this.el.clientWidth; this.H = this.el.clientHeight; // or a finger that is quicker than the first picture points somewhere else
    this.sel = null; this.way = null; this.ruler = null; this.cx = p.x; this.cz = p.z; // where am I?
    this.panel.hidden = true; this.hidehits(); this.find.value = '';
    this.gauge(); this.refresh();
    this.paint();
  }
  /** While the map is open: trains roll, and the times in the card run on. */
  tick(dt: number) {
    if ((this.beat -= dt) > 0) return;
    this.beat = 0.1;
    this.roll();
    if (++this.beats % 10) return;
    if (this.sel?.station) this.times(this.sel.station);
  }

  // ------------------------------------------------------------- the card --
  /** Look at a point and select it. */
  select(p: Pin, scale = 0.7) { this.measure(false); this.cx = p.x; this.cz = p.z; this.s = Math.max(this.s, scale); this.fitted = true; this.pick(p, true); }
  center() { const p = this.m.at(); this.cx = p.x; this.cz = p.z; this.s = Math.max(this.s, 0.5); this.paint(); }
  private pick(p: Sel | null, middle = false) {
    this.sel = p && { ...this.known(p), ...p };
    this.way = null;
    const s = this.sel;
    if (s && !same(s, this.m.waypoint())) this.m.finder.probe(s, (l) => { if (this.sel !== s) return; this.way = l ?? false; this.refresh(); this.paint(); });
    if (this.name === document.activeElement) this.name.blur();
    this.refresh();
    this.uncover(middle);
    this.paint();
  }
  /** What stands at this very spot, so that its card says the same whichever way one got there. */
  private known(p: Pin): Partial<Sel> {
    const at = (q: { x?: number; z?: number }) => q.x === p.x && q.z === p.z, m = this.m.marks().flatMap((l) => l.pins?.() ?? []).find((q) => at(q) && q.name === p.label), q = this.m.quests().find((e) => at(e) && e.name === p.label), st = this.atlas.stations.find(at), place = p.place ?? PLACES.find((e) => at(e) && e.n === p.label)?.id;
    return { ...(m ? { mark: m } : q ? { quest: q } : st ? { station: st } : {}), ...(place ? { place } : {}) };
  }
  /** The saved pin the card is about. */
  private get saved() { return this.sel && this.m.finder.savedAt(this.sel.x, this.sel.z); }
  private mark() { const s = this.sel; if (!s) return; this.m.mark(same(this.m.waypoint(), s) ? null : { ...s, label: this.saved?.label ?? s.label }); this.refresh(); this.paint(); }
  private keep() {
    const s = this.sel, F = this.m.finder, p = this.saved;
    if (!s) return;
    if (p) F.forget(p.id); else if (F.save(s)) { if (!s.place && !s.quest && !s.mark && !s.station) { this.refresh(); this.name.focus(); this.name.select(); } } else text(this.keepBtn, 'No room for more pins');
    if (p || this.saved) this.refresh();
    this.uncover();
    this.paint();
  }

  private refresh() {
    const s = this.sel, F = this.m.finder;
    show(this.card, !!s);
    show(this.here, !s && !this.ruler && !!this.here.textContent);
    if (!s) return;
    const p = s.place ? PLACES.find((q) => q.id === s.place) : undefined, pinned = this.saved, w = this.m.waypoint(), no = this.m.stuck(), hood = this.atlas.hoodAt(s.x, s.z)?.name, at = this.atlas.describe(s.x, s.z), more = s.quest ? s.quest.what : s.mark ? s.mark.what : p?.b ?? s.note;
    show(this.title, !pinned); show(this.name, !!pinned); show(this.tints, !!pinned);
    text(this.title, s.label);
    if (pinned) { if (this.name !== document.activeElement) this.name.value = pinned.label; this.name.classList.toggle('longname', pinned.label.length > 21); [...this.tints.children].forEach((b, i) => b.setAttribute('aria-pressed', String(TINTS[i] === pinned.color))); }
    text(this.sub, s.quest ? `Quest, ${s.quest.xp} XP` : s.mark?.sub ? s.mark.sub : s.station ? [...s.station.lines, hood].filter(Boolean).join(', ') : p ? [this.m.visited(p.id) ? 'Visited' : 'Not visited yet', hood].filter(Boolean).join(', ') : at === s.label ? '' : at);
    show(this.sub, !!this.sub.textContent);
    text(this.blurb, more ?? ''); show(this.blurb, !!more);
    show(this.due, !!s.station); if (s.station) this.times(s.station);
    const mine = same(w, s) && F.course ? F.course.left : 0, [dir, time] = F.tell(s.x, s.z, mine || (this.way ? span(this.way) : 0));
    text(this.dir, dir); text(this.time, this.way === false && !mine && time ? 'No way there from here' : time);
    text(this.addr, gridAt(s.x, s.z).text);
    // For a race the race comes first, the way there after it.
    const own = !!s.mark?.act, lead = own ? this.ownBtn : this.goBtn; if (lead.parentElement!.firstElementChild !== lead) lead.parentElement!.prepend(lead); this.ownBtn.className = own ? 'go small' : 'plain'; this.goBtn.className = own ? 'plain' : 'go small';
    show(this.ownBtn, own); text(this.ownBtn, s.mark?.act?.[0] ?? '');
    this.goBtn.disabled = !!no;
    text(this.goBtn, no ?? 'Teleport here');
    text(this.wayBtn, same(w, s) ? 'Clear waypoint' : 'Set waypoint');
    text(this.keepBtn, pinned ? 'Remove this pin' : 'Save this pin');
  }
  /** The next trains at a station. */
  private times(st: Station) {
    const l = this.m.finder.due(st).slice(0, 4);
    if (this.due.children.length !== l.length) this.due.replaceChildren(...l.map(() => el('li', '', swatch('l'), el('span'), el('b'))));
    l.forEach((d, i) => { const [sw, to, t] = this.due.children[i].children as unknown as HTMLElement[]; sw.style.background = d.color; text(to, `To ${d.to}`); text(t, wait(d.wait)); });
  }

  /** The part of the map that nothing covers, in pixels: beside the card or above it, whichever is larger. */
  private free(): [number, number, number, number] {
    const a = this.el.getBoundingClientRect(), b = (this.ruler ? this.rule : this.card).getBoundingClientRect(), l = this.legend.getBoundingClientRect(), z = this.el.querySelector('.zoom')!.getBoundingClientRect().left - a.left - 14, f = this.find.getBoundingClientRect().bottom - a.top;
    if (!b.width) return [20, 20, z, a.height - 20];
    const beside: [number, number, number, number] = [b.right - a.left + 22, 52, z, a.height - (l.width ? 48 : 24)], above: [number, number, number, number] = [24, f + 46, z, b.top - a.top - 14], area = ([x0, y0, x1, y1]: number[]) => Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
    return area(beside) >= area(above) ? beside : above;
  }
  /** Where a card or the search lies over the pin, the map moves so that one sees it. `middle` puts it into the middle of what is free. */
  private uncover(middle = false) {
    const s = this.sel, W = this.el.clientWidth, H = this.el.clientHeight;
    if (!s || !W) return;
    const x = (s.x - this.cx) * this.s + W / 2, y = (s.z - this.cz) * this.s + H / 2, [x0, y0, x1, y1] = this.free(), in_ = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)));
    const u = middle && (x < x0 || x > x1 || y < y0 || y > y1) ? (x0 + x1) / 2 : in_(x, x0, x1), v = middle && (x < x0 || x > x1 || y < y0 || y > y1) ? (y0 + y1) / 2 : in_(y, y0, y1);
    // Only when it is hidden: a pin that can be seen stays where the finger is.
    const a = this.el.getBoundingClientRect(), hidden = middle || this.covers().some((r) => x > r.left - a.left - 14 && x < r.right - a.left + 14 && y > r.top - a.top - 6 && y < r.bottom - a.top + 34);
    if (hidden) { this.cx += (x - u) / this.s; this.cz += (y - v) / this.s; }
  }
  /** What lies on the map right now. */
  private covers() { return [...this.el.querySelectorAll<HTMLElement>('.find input, .zoom, .spot, .shows, .legend, .osm')].filter((e) => !e.hidden).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0); }

  // ------------------------------------------------------ ruler and layers --
  private measure(on = !this.ruler) {
    if (on === !!this.ruler) return;
    this.ruler = on ? [] : null;
    if (on) { this.sel = null; this.way = null; this.panel.hidden = true; this.hidehits(); }
    this.gauge(); this.refresh(); this.paint();
  }
  private gauge() {
    const R = this.ruler;
    show(this.rule, !!R); this.ruleBtn.classList.toggle('on', !!R); this.ruleBtn.setAttribute('aria-pressed', String(!!R));
    if (!R) return;
    const m = span(R), n = m / BLOCK, W = this.rule.querySelector<HTMLElement>('.row')!;
    text(this.ruleT, R.length < 2 ? 'Ruler' : far(m));
    text(this.ruleS, !R.length ? 'Pick a point to measure from.' : R.length < 2 ? 'Now a second one.' : `${n < 9.95 ? Math.round(n * 10) / 10 : Math.round(n)} ${Math.round(n * 10) === 10 ? 'block' : 'blocks'} in a straight line. ${this.m.finder.times(m)}`.replace('in a straight line', R.length > 2 ? `over ${R.length - 1} legs` : 'in a straight line'));
    show(W, R.length > 0);
  }
  /** The switches for what both maps show. */
  private layers() {
    const on = !this.panel.hidden;
    this.panelBtn.classList.toggle('on', on); this.panelBtn.setAttribute('aria-expanded', String(on));
    if (!on) return;
    this.hidehits();
    const S = this.m.settings, had = [...this.panel.querySelectorAll('button')].indexOf(document.activeElement as HTMLButtonElement);
    this.panel.replaceChildren(el('h4', '', 'On both maps'), ...parts(this.m).map(([id, name]) => {
      const v = shown(S, id), b = button('', () => { reveal(S, id, !v); this.m.keep(); this.layers(); this.paint(); }, v ? 'on' : '');
      b.append(swatch((PART[id] ?? 'sw flagged').slice(3)), el('span', '', name), el('small', '', v ? 'On' : 'Off')); b.setAttribute('aria-pressed', String(v));
      return b;
    }));
    if (had >= 0) this.panel.querySelectorAll('button')[had]?.focus();
  }

  // ----------------------------------------------------------- moving about --
  private world(px: number, py: number): [number, number] { return [(px - this.W / 2) / this.s + this.cx, (py - this.H / 2) / this.s + this.cz]; }
  /** Scale at which all of it fits. */
  private min() { const [x0, x1, z0, z1] = this.base.world.span; return Math.min(this.W / (x1 - x0), this.H / (z1 - z0)) * 0.92; }
  /** Move and zoom with a controller: sticks from -1 to 1, `z` how much closer. */
  steer(x: number, y: number, z: number, dt: number) {
    if (!x && !y && !z) return;
    this.cx += (x * 620 * dt) / this.s; this.cz += (y * 620 * dt) / this.s;
    this.point(this.W / 2, this.H / 2);
    if (z) this.zoom(Math.exp(z * 1.7)); else this.paint();
  }
  private zoom(f: number, px = this.W / 2, py = this.H / 2) {
    const [x, z] = this.world(px, py), s = Math.min(3, Math.max(this.min(), this.s * f));
    this.cx = x - (px - this.W / 2) / s; this.cz = z - (py - this.H / 2) / s; this.s = s;
    this.paint();
  }
  /** The address under the mouse, or in the middle with a controller. */
  private point(px: number, py: number) { text(this.here, gridAt(...this.world(px, py)).text); show(this.here, !this.sel && !this.ruler); }

  /** The nearest thing at a point. `reach` is how far off a finger may be. */
  private pickAt(px: number, py: number, reach = 0): Spot | null {
    let best: Spot | null = null, bd = Infinity;
    // One may point at the sign or at the spot it stands on.
    for (const q of this.spots) { const x = (q.x - this.cx) * this.s + this.W / 2 - px, y = (q.z - this.cz) * this.s + this.H / 2 - py, a = Math.hypot(x + (q.dx ?? 0), y + (q.dy ?? 0)), b = Math.hypot(x, y); if (Math.min(a, b) < Math.max(q.r, reach) && a + b < bd) { bd = a + b; best = q; } }
    return best;
  }
  private drop(px: number, py: number, reach = 0) {
    const q = this.pickAt(px, py, reach);
    if (this.ruler) { this.ruler.push(q ? [q.x, q.z] : this.world(px, py)); this.gauge(); this.paint(); return; }
    if (q) { this.pick({ x: q.x, z: q.z, label: q.saved?.label ?? q.quest?.name ?? q.name, place: q.place?.id ?? q.saved?.place, quest: q.quest, mark: q.mark, station: q.station }); return; }
    // A pin beyond the edge falls on the nearest spot on this side, and the card says so.
    const W = this.base.world, [u, w] = this.world(px, py), [x, z] = W.clampToPlay(u, w), wet = W.classAt(x, z) === C.LAKE;
    const note = Math.hypot(u - x, w - z) < 15 ? undefined : wet ? 'That is past the buoys, where the map ends. This is as far as it goes.' : 'That is past the road work, where the map ends. This is the nearest spot on this side.';
    this.pick({ x, z, label: this.atlas.describe(x, z).split(',')[0] || (wet ? 'Lake Michigan' : 'Dropped pin'), note });
  }

  private events() {
    const cv = this.cv, down = new Map<number, [number, number]>();
    let from = [0, 0], drag = false, gap = 0, tapped = 0, last = [0, 0];
    noClick(cv); // or the card that opens under the finger would be pressed too
    cv.addEventListener('pointerdown', (e) => { if (e.button) return; cv.setPointerCapture(e.pointerId); down.set(e.pointerId, [e.offsetX, e.offsetY]); if (down.size === 1) { from = [e.offsetX, e.offsetY]; drag = false; } else drag = true; gap = 0; this.hidehits(); if (!this.panel.hidden) { this.panel.hidden = true; this.layers(); } this.find.blur(); this.name.blur(); });
    cv.addEventListener('pointermove', (e) => {
      if (!e.buttons) down.delete(e.pointerId); // let go outside, or behind the browser's own menu
      const d = down.get(e.pointerId);
      if (!d) { if (e.pointerType !== 'touch') this.point(e.offsetX, e.offsetY); const h = this.pickAt(e.offsetX, e.offsetY); if (h !== this.hover) { this.hover = h; cv.style.cursor = this.ruler ? 'crosshair' : h ? 'pointer' : ''; this.paint(); } return; }
      const o = [...down.entries()].find(([k]) => k !== e.pointerId);
      // A thumb is never quite still: measure from where it came down.
      if (Math.hypot(e.offsetX - from[0], e.offsetY - from[1]) > (e.pointerType === 'touch' ? 11 : 5)) drag = true;
      if (o) { const g = Math.hypot(e.offsetX - o[1][0], e.offsetY - o[1][1]); if (gap) this.zoom(g / gap, (e.offsetX + o[1][0]) / 2, (e.offsetY + o[1][1]) / 2); gap = g; } else if (drag) { this.cx -= (e.offsetX - d[0]) / this.s; this.cz -= (e.offsetY - d[1]) / this.s; this.paint(); }
      down.set(e.pointerId, [e.offsetX, e.offsetY]);
    });
    const up = (e: PointerEvent) => { const was = down.delete(e.pointerId); if (!was || e.type !== 'pointerup' || drag || down.size) return;
      // A double tap or click zooms in, as in other maps.
      const twice = e.timeStamp - tapped < 300 && Math.hypot(e.offsetX - last[0], e.offsetY - last[1]) < 30;
      tapped = twice ? 0 : e.timeStamp; last = [e.offsetX, e.offsetY];
      if (twice) { this.ruler?.pop(); this.gauge(); this.zoom(2, e.offsetX, e.offsetY); } else this.drop(e.offsetX, e.offsetY, e.pointerType === 'touch' ? 22 : 0); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => { show(this.here, false); });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * 0.006), e.offsetX, e.offsetY); }, { passive: false });
    cv.addEventListener('keydown', (e) => {
      const st = 70 / this.s, K: Record<string, () => void> = { ArrowLeft: () => { this.cx -= st; }, ArrowRight: () => { this.cx += st; }, ArrowUp: () => { this.cz -= st; }, ArrowDown: () => { this.cz += st; }, '+': () => this.zoom(1.4), '=': () => this.zoom(1.4), '-': () => this.zoom(1 / 1.4), Enter: () => this.drop(this.W / 2, this.H / 2), Backspace: () => { this.ruler?.pop(); this.gauge(); } };
      if (K[e.key]) { K[e.key](); e.preventDefault(); this.paint(); }
    });
    this.find.addEventListener('input', () => { this.hits = this.m.finder.search(this.find.value); this.hi = this.hits.length ? 0 : -1; this.showhits(); });
    this.find.addEventListener('focus', () => { if (this.list.hidden) { this.hi = this.find.value ? this.hi : -1; this.showhits(); } });
    this.find.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = this.rows.length; if (n) { this.hi = this.hi < 0 ? (e.key === 'ArrowDown' ? 0 : n - 1) : (this.hi + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; this.showhits(); } } else if (e.key === 'Enter' && this.rows[this.hi]) { e.preventDefault(); this.take(this.rows[this.hi]); } // or the same key press would also hit the teleport button
    });
    // Escape closes what is open on the map before it closes the map.
    this.el.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!this.list.hidden) this.hidehits(); else if (!this.panel.hidden) { this.panel.hidden = true; this.layers(); } else if (this.ruler) this.measure(false); else return; e.stopPropagation(); e.preventDefault(); });
  }

  // ---------------------------------------------------------------- search --
  private hidehits() { this.list.hidden = true; this.mineBtn.classList.remove('on'); }
  /** The rows of the list as they stand. */
  private rows: Hit[] = [];
  private showhits() {
    const typed = !!this.find.value.trim(), groups = typed ? [{ title: '', hits: this.hits }] : this.m.finder.quick();
    this.rows = groups.flatMap((g) => g.hits);
    this.list.hidden = !typed && !this.rows.length;
    this.mineBtn.classList.toggle('on', !typed && !this.list.hidden);
    if (!this.panel.hidden) { this.panel.hidden = true; this.layers(); }
    let n = 0;
    this.list.replaceChildren(...groups.flatMap((g) => [
      ...(g.title ? [el('li', 'head', el('span', '', g.title), g.title === 'Last places' ? button('Clear', () => { this.m.finder.forgetLast(); this.showhits(); }, 'quiet') : null)] : []),
      ...g.hits.map((h) => { const i = n++, b = button('', () => this.take(h), i === this.hi ? 'on' : ''); if (h.kind) { const s = swatch(SIGN[h.kind].slice(3)); if (h.color) s.style.setProperty('--c', h.color); b.append(s); } b.append(el('b', '', h.label), el('span', '', h.sub)); return el('li', '', b); }),
    ]), ...(this.rows.length ? [] : [el('li', 'none', this.outside(this.find.value))]));
    this.list.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  }
  /** Why a search found nothing. */
  private outside(t: string) { const h = this.atlas.search(t, PLACES, () => true)[0]; return h ? `${h.label} is past the road work, where the map ends` : 'Nothing by that name on the map'; }
  private take(h: Hit) { this.hidehits(); this.find.value = h.kind ? '' : h.label; this.select({ x: h.x, z: h.z, label: h.label, place: h.id }, 0.9); (this.sel?.mark?.act ? this.ownBtn : this.goBtn).focus({ preventScroll: true }); }

  // --------------------------------------------------------------- drawing --
  /** Redraw at the next frame. */
  paint() { if (this.dirty) return; this.dirty = true; requestAnimationFrame(() => { this.dirty = false; this.draw(); }); }

  private draw() {
    const k = this.k, W = (this.W = this.el.clientWidth), H = (this.H = this.el.clientHeight), S = this.m.settings, on = (id: string) => shown(S, id);
    if (!W || !H) return;
    for (const e of [this.cv, this.mid, this.top]) if (e.width !== Math.round(W * k) || e.height !== Math.round(H * k)) { e.width = Math.round(W * k); e.height = Math.round(H * k); this.s = Math.max(this.s, this.min()); }
    const [x0, x1, z0, z1] = this.base.world.span;
    this.cx = Math.max(x0 - 300, Math.min(x1 + 300, this.cx)); this.cz = Math.max(z0 - 300, Math.min(z1 + 300, this.cz));
    const s = this.s, X = (x: number) => (x - this.cx) * s + W / 2, Z = (z: number) => (z - this.cz) * s + H / 2;
    let c = this.c;
    c.setTransform(1, 0, 0, 1, 0, 0);
    void this.base.world.beyond.fine();
    this.base.draw(c, W * k, H * k, this.cx, this.cz, s * k, k);
    c.setTransform(k, 0, 0, k, 0, 0);
    const ring = (r: ArrayLike<number>) => { for (let i = 0; i < r.length; i += 2) if (i) c.lineTo(X(r[i]), Z(r[i + 1])); else c.moveTo(X(r[0]), Z(r[1])); c.closePath(); };

    // Neighborhoods: unvisited ones are washed out.
    for (const h of this.atlas.hoods) { if (this.m.hoodVisited(h.name)) continue; c.beginPath(); h.rings.forEach(ring); c.fillStyle = '#f7f5eea6'; c.fill(); }
    c.setLineDash([6, 5]); c.lineWidth = 1.2; c.strokeStyle = '#17252f55';
    for (const h of this.atlas.hoods) { c.beginPath(); h.rings.forEach(ring); c.stroke(); }
    c.setLineDash([]);
    if (on('trains')) trains(c, this.atlas, X, Z, Math.max(1.6, Math.min(4, s * 5)));

    const taken: [number, number, number, number][] = [], free = (x: number, y: number, w: number, h: number) => { if (taken.some((t) => x < t[2] && x + w > t[0] && y < t[3] && y + h > t[1])) return false; taken.push([x, y, x + w, y + h]); return true; };
    this.spots = [];
    const small = s < 0.24, R = small ? 6 : 8.5, inside = (x: number, y: number, m = 20) => x > -m && y > -m && x < W + m && y < H + m;
    if (on('places')) for (const p of PLACES) { const x = X(p.x), y = Z(p.z); if (inside(x, y)) { this.spots.push({ x: p.x, z: p.z, r: 13, name: p.n, place: p }); taken.push([x - R, y - R, x + R, y + R]); } }
    const pins = on('pins') ? this.m.finder.saved() : [];
    for (const p of pins) { const x = X(p.x), y = Z(p.z); if (inside(x, y)) taken.push([x - 8, y - 23, x + 8, y]); }
    const flags = this.m.marks().flatMap((l) => (on(l.id) ? l.pins?.() ?? [] : [])), quests = on('quests') ? this.m.quests().filter((q) => q.x !== undefined) : [];
    for (const q of quests) taken.push([X(q.x!) - 10, Z(q.z!) - 23, X(q.x!) + 10, Z(q.z!) - 3]);
    for (const q of flags) taken.push([X(q.x) - 4, Z(q.z) - 16, X(q.x) + 16, Z(q.z) + 6]);
    const labels = on('grid') ? this.lattice(c, X, Z, W, H, taken) : [];
    // The way there, and what modules draw along the ground.
    for (const l of this.m.marks()) if (on(l.id)) { const t = l.line?.(); if (t) trace(c, t, X, Z, 3); }
    const v = this.m.vehicle(), at = this.m.at(), w = this.m.waypoint(), sel = this.sel, way = Math.max(3.5, Math.min(6, 2.6 + s * 3));
    if (w && on('route')) {
      if (this.m.finder.line()) route(c, this.m, X, Z, way);
      else { c.setLineDash([3, 6]); c.lineCap = 'round'; c.beginPath(); c.moveTo(X(at.x), Z(at.z)); c.lineTo(X(w.x), Z(w.z)); c.strokeStyle = RED; c.lineWidth = 2.5; c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; }
    }
    if (sel && this.way) { c.beginPath(); for (const [x, z] of this.way) c.lineTo(X(x), Z(z)); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#ffffffd0'; c.lineWidth = way * 1.6; c.stroke(); c.setLineDash([0.1, way * 1.9]); c.strokeStyle = BLUE; c.lineWidth = way; c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; }

    c = this.tc;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
    c.font = `700 11.5px ${BODY}`; c.textBaseline = 'middle';
    for (const [t, x, y] of labels) halo(c, t, x, y + 1, 'center', '#0a5a92', 4);
    // Neighborhood names.
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (s < 1.1) for (const h of this.atlas.hoods) {
      const f = Math.round(Math.max(14, Math.min(30, 10 + s * 45))), x = X(h.x), y = Z(h.z);
      c.font = `750 ${f}px ${DISPLAY}`;
      const w = c.measureText(h.name).width, d = [0, -f, f, -2 * f, 2 * f].find((d) => free(x - w / 2, y + d - f / 2, w, f)); // a little higher or lower if something stands there
      if (d === undefined && s < 0.18) continue;
      const v = y + (d ?? 0);
      c.lineWidth = 4; c.strokeStyle = '#f7f5eee0'; c.lineJoin = 'round'; c.strokeText(h.name, x, v);
      c.fillStyle = this.m.hoodVisited(h.name) ? INK : '#17252f99'; c.fillText(h.name, x, v);
    }
    this.streets(c, X, Z, W, H, free);
    // Stations.
    c.font = `600 12px ${BODY}`;
    if (on('trains')) for (const q of this.atlas.stations) {
      const x = X(q.x), y = Z(q.z);
      if (!inside(x, y, 40)) continue;
      c.fillStyle = q.color; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.rect(x - 4.5, y - 4.5, 9, 9); c.stroke(); c.fill();
      this.spots.push({ x: q.x, z: q.z, r: 11, name: `${q.n} station`, station: q });
      if (s > 0.42) { const tw = c.measureText(q.n).width; if (free(x + 8, y - 8, tw, 16)) halo(c, q.n, x + 8, y + 1, 'left'); }
    }
    // Places.
    if (on('places')) for (const p of PLACES) {
      const x = X(p.x), y = Z(p.z), seen = this.m.visited(p.id);
      if (x < -120 || y < -20 || x > W + 20 || y > H + 20) continue;
      star(c, x, y, R, seen ? RED : PAPER, seen ? PAPER : INK, small ? 2 : 2.6);
      if (s > 0.55 || (p.big && s > 0.25)) { c.font = `${p.big ? 700 : 600} 13px ${BODY}`; const tw = c.measureText(p.n).width; if (free(x + R + 3, y - 8, tw, 16)) halo(c, p.n, x + R + 4, y + 1, 'left'); }
    }
    // Quests, and what modules bring. Where both stand on one spot they move apart.
    const close = (a: { x?: number; z?: number }, b: { x?: number; z?: number }) => Math.hypot(a.x! - b.x!, a.z! - b.z!) * s < 14;
    for (const q of quests) { const dx = flags.some((f) => close(f, q)) ? -11 : 0, x = X(q.x!), y = Z(q.z!); if (!inside(x, y, 30)) continue; quest(c, x + dx, y - 13, 9); this.spots.push({ x: q.x!, z: q.z!, dx, dy: -13, r: 12, name: `Quest: ${q.name}`, quest: q }); }
    for (const q of flags) { const dx = quests.some((f) => close(f, q)) ? 5 : 0, x = X(q.x), y = Z(q.z); if (!inside(x, y, 30)) continue; mark(c, q, x + dx, y, 10); this.spots.push({ x: q.x, z: q.z, dx: dx + (q.icon === 'flag' ? 6 : 0), dy: q.icon === 'flag' ? -8 : 0, r: 13, name: q.name, mark: q }); }
    // Saved pins with their names.
    for (const p of pins) {
      const x = X(p.x), y = Z(p.z);
      if (!inside(x, y, 30)) continue;
      pin(c, x, y, 7, p.color); this.spots.push({ x: p.x, z: p.z, dy: -13, r: 13, name: p.label, saved: p });
      if (s > 0.2) { c.font = `700 13px ${BODY}`; const tw = c.measureText(p.label).width; if (free(x + 10, y - 21, tw, 16)) halo(c, p.label, x + 11, y - 13, 'left', p.color); }
    }
    if (v) { c.beginPath(); c.arc(X(v.x), Z(v.z), 6, 0, 7); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = INK; c.fill(); this.spots.push({ x: v.x, z: v.z, r: 11, name: `Your ${v.name.toLowerCase()}` }); }
    arrow(c, X(at.x), Z(at.z), at.yaw, 11);
    if (w) this.spots.push({ x: w.x, z: w.z, dy: -12, r: 14, name: w.label, place: w.place ? PLACES.find((q) => q.id === w.place) : undefined });
    if (w && !same(w, sel)) pin(c, X(w.x), Z(w.z), 7);
    if (sel) pin(c, X(sel.x), Z(sel.z), 10, this.saved?.color);
    if (this.ruler) this.tape(c, X, Z, this.ruler);
    const h = this.hover;
    if (h && !this.ruler && this.spots.some((q) => q.name === h.name)) {
      c.font = `700 14px ${BODY}`;
      const tw = c.measureText(h.name).width + 18, hx = X(h.x) + (h.dx ?? 0), hy = Z(h.z) + (h.dy ?? 0), x = Math.max(6, Math.min(W - tw - 6, hx - tw / 2)), y = hy < 60 ? hy + 18 : hy - 44;
      c.fillStyle = INK; c.beginPath(); c.roundRect(x, y, tw, 26, 4); c.fill();
      c.fillStyle = PAPER; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(h.name, x + 9, y + 14.5);
    }
    this.roll();
  }

  /** The trains, on a sheet of their own. */
  private roll() {
    const c = this.mc, k = this.k, s = this.s;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
    if (s < 0.1 || !shown(this.m.settings, 'trains')) return;
    cars(c, this.m.finder.trains(), (x) => (x - this.cx) * s + this.W / 2, (z) => (z - this.cz) * s + this.H / 2, Math.max(3.4, Math.min(8, s * 9)));
  }

  /** The address grid: the closer one looks, the more lines there are and the stronger they get. Gives the numbers at the edge, where nothing covers them. */
  private lattice(c: CanvasRenderingContext2D, X: (x: number) => number, Z: (z: number) => number, W: number, H: number, taken: [number, number, number, number][]): [string, number, number][] {
    const labels: [string, number, number][] = [], s = this.s, step = s > 0.28 ? 100 : s > 0.1 ? 400 : 800, q = [[0, 0], [W, 0], [0, H], [W, H]].map(([a, b]) => numbers(...this.world(a, b))), w0 = Math.min(...q.map((e) => e.w)), w1 = Math.max(...q.map((e) => e.w)), n0 = Math.min(...q.map((e) => e.n)), n1 = Math.max(...q.map((e) => e.n));
    const a = this.el.getBoundingClientRect(), over = this.covers().map((r) => [r.left - a.left - 5, r.top - a.top - 5, r.right - a.left + 5, r.bottom - a.top + 5]), clear = (x: number, y: number, w: number, h: number) => !over.some((r) => x < r[2] && x + w > r[0] && y < r[3] && y + h > r[1]) && !taken.some((r) => x < r[2] && x + w > r[0] && y < r[3] && y + h > r[1]);
    c.font = `700 11.5px ${BODY}`; c.strokeStyle = BLUE;
    const gap = (step / 100) * BLOCK * s;
    for (const west of [true, false]) for (let v = Math.ceil((west ? w0 : n0) / step) * step; v <= (west ? w1 : n1); v += step) {
      const p = west ? point(v, n1) : point(w1, v), e = west ? point(v, n0) : point(w0, v), ax = X(p[0]), ay = Z(p[1]), bx = X(e[0]), by = Z(e[1]), main = v % 800 === 0;
      c.globalAlpha = Math.min(0.5, 0.16 + s * 0.2) * (main ? 1 : 0.72); c.lineWidth = main ? 1.7 : 1;
      c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
      if (west && gap < 54 && v % (2 * step)) continue;
      const t = v ? `${Math.abs(v)} ${west ? (v < 0 ? 'E' : 'W') : v < 0 ? 'S' : 'N'}` : '0', tw = c.measureText(t).width;
      if (west) { for (let y = 13; y < 92; y += 9) { const x = ax + ((bx - ax) * (y - ay)) / (by - ay || 1); if (x < tw / 2 + 3 || x > W - tw / 2 - 3) break; if (clear(x - tw / 2, y - 7, tw, 14)) { labels.push([t, x, y]); taken.push([x - tw / 2 - 4, y - 8, x + tw / 2 + 4, y + 8]); break; } } }
      else for (let x = W - tw / 2 - 7; x > W - 150; x -= 9) { const y = ay + ((by - ay) * (x - ax)) / (bx - ax || 1); if (y < 28 || y > H - 9) break; if (clear(x - tw / 2, y - 7, tw, 14)) { labels.push([t, x, y]); taken.push([x - tw / 2 - 4, y - 8, x + tw / 2 + 4, y + 8]); break; } }
    }
    c.globalAlpha = 1;
    return labels;
  }

  /** The ruler: a line from point to point with the distance so far. */
  private tape(c: CanvasRenderingContext2D, X: (x: number) => number, Z: (z: number) => number, l: [number, number][]) {
    c.lineJoin = c.lineCap = 'round';
    c.beginPath(); for (const [x, z] of l) c.lineTo(X(x), Z(z)); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();
    c.lineCap = 'butt'; c.font = `700 13px ${BODY}`; c.textBaseline = 'middle';
    let m = 0;
    l.forEach(([x, z], i) => { if (i) m += Math.hypot(x - l[i - 1][0], z - l[i - 1][1]); c.beginPath(); c.arc(X(x), Z(z), 5, 0, 7); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2.6; c.fill(); c.stroke(); if (i) halo(c, far(m), X(x) + 10, Z(z) - 11, 'left', INK, 4); });
  }

  private streets(c: CanvasRenderingContext2D, X: (x: number) => number, Z: (z: number) => number, W: number, H: number, free: (x: number, y: number, w: number, h: number) => boolean) {
    const s = this.s, need = s < 0.2 ? 5200 : s < 0.32 ? 2600 : s < 0.6 ? 1100 : s < 1 ? 450 : 0, big = s > 1.1 ? 14 : 12;
    if (s < 0.14) return;
    c.font = `600 ${big}px ${BODY}`;
    const last = new Map<number, number>();
    for (const i of this.order) {
      const l = this.atlas.lines[i];
      if (this.atlas.length[l[0]] < need || (last.get(l[0]) ?? 0) > 5) continue;
      const n = this.atlas.names[l[0]], w = c.measureText(n).width + 8;
      let run = 340;
      for (let j = 1; j + 3 < l.length; j += 2) {
        const ax = X(l[j]), ay = Z(l[j + 1]), bx = X(l[j + 2]), by = Z(l[j + 3]), L = Math.hypot(bx - ax, by - ay);
        if (L < w) { run += L; continue; }
        if (Math.max(ax, bx) < 0 || Math.max(ay, by) < 0 || Math.min(ax, bx) > W || Math.min(ay, by) > H) { run = 340; continue; }
        const ux = (bx - ax) / L, uy = (by - ay) / L;
        for (let d = Math.max(w / 2, 340 - run + w / 2); d + w / 2 <= L; d += 60) {
          const x = ax + ux * d, y = ay + uy * d, ew = Math.abs(ux) * w + 12, eh = Math.abs(uy) * w + 12;
          if (x < 20 || y < 20 || x > W - 20 || y > H - 20 || !this.base.world.inPlay(...this.world(x, y)) || !free(x - ew / 2, y - eh / 2, ew, eh)) continue;
          let a = Math.atan2(uy, ux);
          if (a > Math.PI / 2 + 0.01) a -= Math.PI; else if (a < -Math.PI / 2 + 0.01) a += Math.PI;
          c.save(); c.translate(x, y); c.rotate(a); halo(c, n, 0, 1, 'center', '#3c4a53', 3); c.restore();
          last.set(l[0], (last.get(l[0]) ?? 0) + 1);
          d += 420;
        }
        run = 0;
      }
    }
  }
}

function swatch(cls: string) { return el('i', `sw ${cls}`); }
/** A button with a picture and a name for whoever cannot see it. */
function icon(d: string, name: string, act: () => void, cls = '') { const b = button('', act, cls); b.append(glyph(d)); b.setAttribute('aria-label', name); b.title = name; return b; }
function cross(act: () => void) { const x = button('×', act, 'x'); x.setAttribute('aria-label', 'Close'); return x; }
