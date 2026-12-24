import type { Game } from '../../game/game';
import { el, show } from '../../ui/dom';
import { draw } from './draw';
import './echo.css';
import type { Page } from './edition';

/** The page, large, over the picture: a sheet where there is room for one, else a column to scroll. */
export class Sheet {
  readonly root = el('div', 'echo');
  private paper = el('div');
  private page: Page | null = null; private size = ''; private gone = 0;
  constructor(private g: Game) { this.root.hidden = true; this.root.setAttribute('role', 'document'); this.root.append(this.paper); g.hud.root.prepend(this.root); }
  get on() { return !!this.page; }

  /** How it fits this window: its form, its width in points of the page and on the screen, and its least height. */
  static fit(w: number, h: number): { form: 'sheet' | 'column'; w: number; px: number; h: number } {
    if (w >= 900 && h >= 560) { const px = Math.min(w * 0.94, (h * 0.94 * 1200) / 790, 1560); return { form: 'sheet', w: 1200, px, h: 790 }; }
    const px = Math.min(w - 16, 470); return { form: 'column', w: Math.min(px, 420), px, h: 0 };
  }

  open(page: Page) {
    this.page = page; this.gone = 0; this.size = ''; this.lay(); show(this.root, true); this.root.scrollTop = 0;
    this.root.setAttribute('aria-label', [`The North Side Echo, ${page.date}.`, page.main.head, page.main.story, ...page.more.flatMap((m) => [m.head, m.story]), 'Small ads:', ...page.ads, 'Correction:', page.correction].join(' '));
    void this.root.offsetWidth; this.root.classList.add('on'); this.g.hud.root.classList.add('reading');
  }
  private lay() {
    const p = this.page; if (!p) return;
    const key = `${innerWidth},${innerHeight}`; if (key === this.size) return; this.size = key;
    const f = Sheet.fit(innerWidth, innerHeight), k = (f.px / f.w) * Math.min(2, Math.max(1, globalThis.devicePixelRatio || 1)), e = draw(p, f.form, f.w, k, f.h);
    e.style.width = `${Math.round(f.px)}px`; e.style.height = 'auto';
    // The list of keys has the lower right corner: a little to the left there is room for both.
    const edge = (innerWidth - f.px) / 2; this.paper.style.marginLeft = f.form === 'sheet' ? `${-2 * Math.round(Math.max(0, Math.min(edge - 14, 212 - edge)))}px` : '';
    this.root.classList.toggle('long', f.form === 'column'); this.paper.replaceChildren(e);
  }
  /** `by`: keys that scroll, from -1 to 1. */
  update(dt: number, by: number) { if (this.page) { this.lay(); if (by) this.root.scrollTop += by * dt * 900; } else if (this.gone > 0 && (this.gone -= dt) <= 0) this.away(); }
  private away() { this.gone = 0; show(this.root, false); this.paper.replaceChildren(); }
  close(now = false) { if (!this.page && !this.gone) return; this.page = null; this.root.classList.remove('on'); this.g.hud.root.classList.remove('reading'); if (now) this.away(); else this.gone = 0.32; }
}
