import type { Settings } from '../core/settings';
import type { Compass } from './compass';
import { el } from './dom';
import type { Hud } from './hud';
import type { MiniMap } from './map';
import type { Screen } from './screen';

/** What a small copy of the screen is made from. main.ts puts it together. */
export interface Mirror {
  hud: Hud; screen: Screen; mini: MiniMap; compass: Compass;
  /** Draw the compass anew, whether it is on or not. */
  aim(): void;
  /** What the camera sees, without the interface, this many pixels wide. */
  still(width: number): HTMLCanvasElement;
  /** Another small map, at its real size. */
  map(): MiniMap;
}

/** The whole screen in small, as the settings leave it: a copy of the real interface over a still of the street. It is laid out at full size and
 *  only then made small, so it is right for every window and every phone. Whatever does not show at this moment gets a sample. */
export class Preview {
  readonly el = el('div', 'preview');
  private street = el('div', 'street');
  private taken = -1e9;
  /** The switch that was moved last: its part lights up, and rare ones only show then. */
  private touched = ''; private touchT = 0;
  private asked = false;

  constructor(private m: Mirror, private s: Settings) {
    this.el.setAttribute('aria-hidden', 'true');
    this.el.inert = true; // its buttons are only a picture of buttons
    this.el.append(this.street);
    new ResizeObserver(() => this.draw()).observe(this.el);
  }

  touch(key: string) { this.touched = key; this.touchT = performance.now(); this.draw(); }

  /** Make the copy anew, once per frame at most. */
  draw() { if (this.asked) return; this.asked = true; requestAnimationFrame(() => { this.asked = false; this.now(); }); }
  private now() {
    const w = this.el.clientWidth, m = this.m, s = this.s, now = performance.now();
    if (!w || !this.el.isConnected) return;
    const f = w / innerWidth;
    this.el.style.height = `${Math.round(innerHeight * f)}px`;
    // The street stays the same while one tries things, but not from one visit to the next.
    if (now - this.taken > 60000 || !this.street.firstChild) { this.taken = now; this.street.replaceChildren(m.still(Math.min(1200, Math.round(w * Math.min(2, devicePixelRatio || 1))))); }

    const real = m.hud.root, H = real.cloneNode(true) as HTMLDivElement, one = <T extends HTMLElement = HTMLElement>(q: string) => H.querySelector<T>(q), put = (q: string, t: string) => { const e = one(q); if (e) { e.hidden = false; if (t && !e.textContent) e.textContent = t; } return e; };
    H.hidden = false; H.classList.remove('under'); H.removeAttribute('id');
    m.screen.apply(H);
    H.style.cssText += `;position:absolute;inset:auto;left:0;top:0;width:${innerWidth}px;height:${innerHeight}px;transform:scale(${f});transform-origin:0 0`;
    for (const q of ['.wheel', '.ask', '.racelights', '.racearrow', '.catch', '.gains > *', '.notes > *', '.mid > .note']) H.querySelectorAll(q).forEach((e) => e.remove());
    // Samples for what is not there right now.
    put('.sign', ''); if (!one('.sign b')?.textContent) { one('.sign b')!.textContent = 'N Clark St'; one('.sign span')!.textContent = '3500 N'; }
    put('.placeline', 'Wrigley Field'); if (!one('.area')?.textContent) one('.area')!.textContent = 'Wrigleyville';
    if (one('.way')?.hidden) { one('.way')!.hidden = false; one('.way b')!.textContent = 'Music Box Theatre'; one('.way span')!.textContent = '0.5 mi, 2 min'; }
    one('.notes')?.append(el('div', 'note speech', el('b', '', 'Rosa'), 'The ivy turns red in October.'), el('div', 'note', 'New in Look: Navy tee'));
    if (one('.prompt')?.hidden) { one('.prompt')!.hidden = false; one('.prompt kbd')!.textContent = m.hud.name('KeyE', 'E'); one('.prompt span')!.textContent = 'Ride the bike'; }
    one('.dot')!.hidden = false;
    // A vehicle's panel and the key hints share a corner. A title is rare.
    const ride = this.touched === 'showRide' || !s.hints || m.hud.touch, R = one('.ride')!;
    if (ride && R.hidden) { R.hidden = false; one('.ride b')!.textContent = 'Bike'; const n = one('.ride .num')!; n.hidden = false; n.textContent = '14 mph'; one('.ride .alt')!.hidden = true; one('.ridenote')!.hidden = true; if (!m.hud.touch) one('.ride .keysline')!.replaceChildren(...[['Space', 'Hop'], ['E', 'Get off'], ['H', 'Bell']].map(([k, t]) => el('span', '', el('kbd', '', k), t))); }
    if (!ride) R.hidden = true;
    if (one('.hintline')) one('.hintline')!.hidden = ride;
    const A = one('.arrive')!; A.hidden = this.touched !== 'showTitles'; if (!A.hidden) { A.classList.remove('out', 'soft'); A.replaceChildren(el('strong', '', 'Wrigleyville'), el('span', '', 'New neighborhood, 3 of 18'), el('em', '', '+100 XP')); }
    // Pictures do not come along with a copy.
    if (s.minimap) m.mini.draw();
    if (s.showCompass) m.aim();
    for (const [q, from] of [['.mini canvas', m.mini.el.firstElementChild], ['.strip canvas', m.compass.el.firstElementChild]] as const) { const c = one<HTMLCanvasElement>(q), o = from as HTMLCanvasElement | null; if (one('.mini')) one('.mini')!.hidden = false; if (c && o?.width) { c.width = o.width; c.height = o.height; c.getContext('2d')!.drawImage(o, 0, 0); } }
    const lit = PARTS[this.touched];
    if (lit && now - this.touchT < 1500) H.querySelectorAll(lit).forEach((e) => e.classList.add('lit'));
    this.el.querySelector('.hud')?.remove();
    this.el.append(H);
    m.screen.room(H);
  }
  /** Which element belongs to which switch, set by the settings page. */
  static parts(p: Record<string, string>) { Object.assign(PARTS, p); }
}
const PARTS: Record<string, string> = {};
