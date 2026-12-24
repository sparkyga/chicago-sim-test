import { clockText, dayText, sunDay } from '../core/clock';
import type { Live, Weather } from '../core/live';
import type { Settings } from '../core/settings';
import { moonAt } from '../core/sun';
import { LAT, LON } from '../render/atmosphere';
import { el, press, show, text } from './dom';

const NS = 'http://www.w3.org/2000/svg';
function svg(tag: string, a: Record<string, string | number>, ...kids: SVGElement[]) { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, String(a[k])); e.append(...kids); return e; }
const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const CLOUD = 'M6.2 17.5h10.6a4 4 0 0 0 .6-7.95 5.6 5.6 0 0 0-10.8-1.2A4.6 4.6 0 0 0 6.2 17.5z';

/** Sky condition as a small line icon. */
export function icon(kind: Weather['kind'], night: boolean) {
  const g = svg('svg', { viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
  const p = (d: string, o = {}) => g.append(svg('path', { d, ...o }));
  if (kind === 'clear') { if (night) p('M19.5 14.3A8 8 0 1 1 9.7 4.5a6.4 6.4 0 0 0 9.8 9.8z'); else { g.append(svg('circle', { cx: 12, cy: 12, r: 4.2 })); p('M12 2.6v2M12 19.4v2M2.6 12h2M19.4 12h2M5.4 5.4l1.4 1.4M17.2 17.2l1.4 1.4M5.4 18.6l1.4-1.4M17.2 6.8l1.4-1.4'); } return g; }
  const up = kind === 'cloudy' ? 0 : kind === 'partly' ? 1.5 : -3.2;
  if (kind === 'partly') p('M15.5 6.2a4 4 0 0 1 4.3 6M17 2.8v1M21.4 5.2l-.8.8M23 10h-1');
  p(CLOUD, { transform: `translate(0 ${up})` });
  if (kind === 'rain') p('M8 17.4l-1 3M12 17.4l-1 3M16 17.4l-1 3');
  if (kind === 'snow') p('M8 18.4v.01M12 20.4v.01M16 18.4v.01M10 22v.01M14.4 22v.01', { 'stroke-width': 2.6 });
  if (kind === 'storm') p('M12.6 15.4l-2.4 3.4h3l-2 3.2');
  if (kind === 'fog') p('M5 18.4h12M8 21.4h10');
  return g;
}

/** Corner card: Chicago time, where the sun is, weather, air, lake and the Cubs. */
export class LiveWidget {
  readonly el = el('section', 'live');
  private time = el('b', 'clock'); private day = el('span', 'day');
  private sunLine = el('span', 'sunline');
  private ico = el('span', 'ico'); private temp = el('b', 'temp'); private sky = el('span', 'skytext');
  private wind = el('span'); private arrow: SVGElement; private windT = el('span'); private air = el('span'); private waves = el('span');
  private cubs = el('div', 'cubs'); private tag = el('div', 'tag');
  private dot: SVGElement; private moon: SVGElement; private ray: SVGElement; private done: SVGElement;
  /** On a phone, what N does on a keyboard. */
  private light = el('button', 'daylit', 'Daylight'); onLight: () => void = () => {};
  private last = -1e9; private kind = '';
  /** When the open card closes by itself; 0 while it is small. */
  private until = 0;

  constructor() {
    this.el.setAttribute('aria-label', 'Chicago right now');
    // Small on phones; a tap opens the rest. Any other tap closes it again, or nine seconds: it covers the buttons.
    press(this.el, () => { this.until = this.el.classList.toggle('open') ? performance.now() + 9000 : 0; });
    press(this.light, () => { this.onLight(); this.last = -1e9; });
    for (const t of ['pointerdown', 'pointerup', 'click']) this.light.addEventListener(t, (e) => { e.stopPropagation(); if (this.until) this.until = performance.now() + 9000; }); // the card stays open
    addEventListener('pointerdown', (e) => { if (this.until && !this.el.contains(e.target as Node)) this.shut(); }, true);
    const arc = 'M8 33A38 30 0 0 1 84 33';
    this.done = svg('path', { d: arc, stroke: '#ffd166', 'stroke-width': 2.4, 'stroke-dasharray': '0 200' });
    this.ray = svg('circle', { r: 5.4, fill: '#ffd166', stroke: 'none' });
    this.moon = svg('path', { fill: '#f7f5ee', stroke: 'none' });
    this.dot = svg('g', {}, this.ray, this.moon);
    const g = svg('svg', { viewBox: '0 0 92 40', width: 92, height: 40, fill: 'none', 'aria-hidden': 'true' }, svg('path', { d: arc, stroke: '#f7f5ee59', 'stroke-width': 1.6 }), this.done, svg('path', { d: 'M2 33.8H90', stroke: '#f7f5ee99', 'stroke-width': 1.4 }), this.dot);
    this.arrow = svg('svg', { viewBox: '0 0 12 12', width: 11, height: 11, 'aria-hidden': 'true' }, svg('path', { d: 'M6 0.6L10 11.2 6 8.8 2 11.2z', fill: 'currentColor' }));
    this.wind.append(this.arrow, this.windT);
    this.el.append(el('div', 'top', el('div', '', this.time, this.day), el('div', 'sun', g as unknown as Node, this.sunLine)), el('div', 'wx', this.ico, this.temp, this.sky), el('div', 'more', this.wind, this.air, this.waves), this.cubs, this.tag, this.light);
  }

  private shut() { this.until = 0; this.el.classList.remove('open'); }

  update(now: Date, shown: Date, live: Live, s: Settings) {
    if (this.until && performance.now() > this.until) this.shut();
    if (Math.abs(now.getTime() - this.last) < 1000) return;
    this.last = now.getTime();
    text(this.time, clockText(now));
    text(this.day, dayText(now));
    // Sun by day, moon by night, both moving left to right.
    const sun = sunDay(now), t = now.getTime(), day = t >= sun.rise && t < sun.set, D = 86400000, from = day ? sun.rise : t < sun.rise ? sun.set - D : sun.set, to = day ? sun.set : t < sun.rise ? sun.rise : sun.rise + D, f = Math.min(1, Math.max(0, (t - from) / (to - from)));
    const a = Math.PI * (1 - f), x = 46 + 38 * Math.cos(a), y = 33 - 30 * Math.sin(a);
    this.dot.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    this.done.setAttribute('stroke-dasharray', `${(day ? f * 108 : 0).toFixed(1)} 200`);
    this.ray.setAttribute('visibility', day ? 'inherit' : 'hidden'); // not 'visible', or it would stay when P hides the rest
    this.moon.setAttribute('visibility', day ? 'hidden' : 'inherit');
    if (!day) { const { lit, waxing } = moonAt(now, LAT, LON), r = 5.2, k = (1 - 2 * lit) * r; this.moon.setAttribute('d', lit > 0.97 ? `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}z` : `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(k).toFixed(2)} ${r} 0 0 ${k > 0 ? 0 : 1} 0 ${-r}z`); this.moon.setAttribute('transform', waxing ? '' : 'scale(-1 1)'); }
    text(this.sunLine, day ? `Sets ${clockText(new Date(sun.set))}` : `Rises ${clockText(new Date(to))}`);

    const w = live.data.weather, d = live.data, fresh = live.age < 180;
    show(this.temp, !!w && fresh);
    if (w && fresh) {
      const key = w.kind + day;
      if (key !== this.kind) { this.kind = key; this.ico.replaceChildren(icon(w.kind, !day)); }
      text(this.temp, `${Math.round(w.temp)}°`);
      text(this.sky, Math.abs(w.feels - w.temp) >= 4 ? `${w.text}, feels ${Math.round(w.feels)}°` : w.text);
      this.arrow.style.transform = `rotate(${w.from + 180}deg)`;
      text(this.windT, w.wind < 1 ? 'Calm' : `${Math.round(w.wind)} mph ${DIRS[Math.round(w.from / 22.5) % 16]}`);
    } else text(this.sky, live.tried ? 'Weather is offline' : 'Getting the weather');
    show(this.ico, !!w && fresh); show(this.wind, !!w && fresh);
    show(this.air, d.aqi !== null && fresh); if (d.aqi !== null) text(this.air, `Air ${d.aqi}`);
    show(this.waves, d.waves !== null && fresh); if (d.waves !== null) text(this.waves, `Waves ${d.waves < 0.5 ? 'flat' : `${Math.round(d.waves)} ft`}`);
    show(this.cubs, !!d.cubs); if (d.cubs) text(this.cubs, d.cubs.text);
    const over = [s.time !== 'live' ? `time: ${s.time === 'noon' ? 'daylight' : s.time}` : '', s.weather !== 'live' ? `weather: ${s.weather}` : '', s.season !== 'live' ? `season: ${s.season}` : ''].filter(Boolean).join(', ');
    show(this.tag, !!over); if (over) text(this.tag, `Outside is set to ${over}`);
    text(this.light, s.time === 'live' ? 'Daylight' : 'Chicago time');
    void shown;
  }
}
