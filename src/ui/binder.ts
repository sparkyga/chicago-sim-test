import { button, el } from './dom';
import type { Desk, Section, Sections } from './pages';

/** A page of the menu with many sections, like a ring binder: their names at the side (on a narrow screen in a row above), one of them open. */
export class Binder<D extends Desk> {
  /** The open section. It stays the same until another one is chosen, also while the menu is closed. */
  at = '';
  private nav = el('nav', 'sections'); private leaf = el('div', 'leaf');
  private shown: Section<D> | null = null;

  constructor(readonly pane: HTMLElement, name: string, private src: Sections<D>, private desk: (again: () => void) => D) {
    pane.classList.add('binder');
    this.nav.setAttribute('aria-label', name);
    this.leaf.tabIndex = -1;
    pane.append(this.nav, this.leaf);
    // Arrow keys walk along the names.
    this.nav.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      this.step(d);
      this.nav.querySelector<HTMLElement>('.on')?.focus();
    });
  }

  /** Open a section, or the one the player is busy with, or the last one. */
  open(id?: string) {
    const l = this.src.list, s = (id ? l.find((q) => q.id === id || this.src.parts(q.id).some((p) => p.id === id)) : l.find((q) => this.src.asks(q, 'now', false)) ?? l.find((q) => q.id === this.at)) ?? l[0];
    if (!s) return;
    this.at = s.id;
    this.names();
    this.fill(s);
    this.leaf.scrollTop = 0;
    if (id && id !== s.id) this.leaf.querySelector(`[data-part="${id}"]`)?.scrollIntoView();
  }
  /** The next section, or the one before. */
  step(d: number) { const l = this.src.list, i = l.findIndex((s) => s.id === this.at); this.open(l[(i + d + l.length) % l.length].id); }
  /** The menu closes or shows another page. */
  shut() { this.left(); this.shown = null; }

  private left() { const s = this.shown; if (s) for (const q of [s, ...this.src.parts(s.id)]) try { q.leave?.(); } catch (e) { console.error(`section ${q.id}`, e); } }

  private names() {
    const had = this.nav.contains(document.activeElement), x = this.nav.scrollLeft, y = this.nav.scrollTop;
    this.nav.replaceChildren(...this.src.list.map((s) => {
      const b = button('', () => this.open(s.id), s.id === this.at ? 'on' : ''), n = this.count(s);
      b.append(el('span', '', s.title));
      if (n) b.append(el('small', '', n.replace(' of ', '/').replace(/[^\d/,.].*$/, '')));
      if (s.id === this.at) b.setAttribute('aria-current', 'true');
      return b;
    }));
    this.nav.scrollLeft = x; this.nav.scrollTop = y;
    const on = this.nav.querySelector<HTMLElement>('.on');
    on?.scrollIntoView({ inline: 'center', block: 'nearest' });
    if (had) on?.focus({ preventScroll: true });
  }

  private count(s: Section<D>) { try { return s.count?.() ?? ''; } catch (e) { console.error(`section ${s.id}`, e); return ''; } }

  /** One section that fails must not take the others down with it. */
  private make(s: Section<D>, again: () => void): HTMLElement { try { return s.build(this.desk(again)); } catch (e) { console.error(`section ${s.id}`, e); return el('p', 'empty', 'This page did not come out right. The others still work.'); } }

  private fill(s: Section<D>) {
    if (this.shown && this.shown !== s) this.left();
    this.shown = s;
    const again = () => this.again(s.id), n = this.count(s), body = this.make(s, again), own = !!body.firstElementChild?.matches('h2, h3');
    this.leaf.replaceChildren(...[own ? null : el('h3', '', n ? `${s.title}, ${n}` : s.title), body, ...this.src.parts(s.id).map((q) => { const m = this.count(q), e = this.make(q, again), box = el('section', 'extra', e.firstElementChild?.matches('h2, h3') ? null : el('h3', '', m ? `${q.title}, ${m}` : q.title), e); box.dataset.part = q.id; return box; })].filter((e) => !!e));
  }

  /** Build the open section again. The keyboard and the page keep their place. */
  again(id = this.at) {
    if (!this.shown || (id !== this.at && !this.src.parts(this.at).some((p) => p.id === id))) return;
    const L = this.leaf, all = () => [...L.querySelectorAll<HTMLElement>('button, input, textarea, a')], i = all().indexOf(document.activeElement as HTMLElement), y = L.scrollTop, s = this.src.get(this.at);
    if (!s) return;
    this.fill(s);
    this.names();
    L.scrollTop = y;
    if (i >= 0) all()[i]?.focus({ preventScroll: true });
  }
}
