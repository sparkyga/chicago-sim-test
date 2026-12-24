import type { Input } from '../core/input';
import type { Hud } from './hud';
import type { Menu, Tab } from './menu';

const ORDER: Tab[] = ['map', 'garage', 'journal', 'look', 'settings', 'help'];

/** The start card and the menu with a controller: cross or left stick moves, A presses, the shoulder buttons turn the page, the triggers
 *  go through the sections of the journal and the settings, B closes. On the map the stick moves the map, the triggers zoom and A drops a pin in the middle. */
export class PadMenu {
  /** Seconds until a held stick moves on again. */
  private rest = 0;
  private was = false;

  constructor(private menu: Menu, private hud: Hud, private input: Input) {
    // A mouse or a key takes over again.
    for (const t of ['pointerdown', 'keydown'] as const) addEventListener(t, () => document.body.classList.remove('pad'), true);
  }

  private get root(): HTMLElement { return this.menu.isOpen ? this.menu.root : this.hud.start; }
  private items() { return [...this.root.querySelectorAll<HTMLElement>('button:not(:disabled), input, canvas[tabindex]')].filter((e) => e.getClientRects().length && !e.closest('[hidden]')); }
  private get at(): HTMLElement | null { const a = document.activeElement; return a instanceof HTMLElement && this.root.contains(a) && a.getClientRects().length ? a : null; }

  private focus(e?: HTMLElement) {
    if (!e) return;
    document.body.classList.add('pad');
    e.focus({ preventScroll: true });
    if (!(e instanceof HTMLCanvasElement)) e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  /** Go to the nearest button on that side. */
  private move(dx: number, dy: number) {
    const a = this.at, all = this.items();
    if (!a) { this.focus(this.first()); return; }
    if (a instanceof HTMLInputElement && a.type === 'range' && dx) { if (dx > 0) a.stepUp(); else a.stepDown(); a.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const r = a.getBoundingClientRect(), gap = (a0: number, a1: number, b0: number, b1: number) => Math.max(0, b0 - a1, a0 - b1);
    let best: HTMLElement | undefined, cost = Infinity;
    for (const e of all) {
      if (e === a || e instanceof HTMLCanvasElement) continue;
      const q = e.getBoundingClientRect(), ahead = dx > 0 ? q.left - r.right : dx < 0 ? r.left - q.right : dy > 0 ? q.top - r.bottom : r.top - q.bottom;
      if (ahead < -4) continue;
      const side = dx ? gap(r.top, r.bottom, q.top, q.bottom) : gap(r.left, r.right, q.left, q.right), off = dx ? Math.abs(q.top + q.bottom - r.top - r.bottom) : Math.abs(q.left - r.left), c = Math.max(0, ahead) + side * 2.5 + off * 0.02;
      if (c < cost) { cost = c; best = e; }
    }
    this.focus(best);
  }

  /** Where one starts on a page: the map itself, the vehicle one has, the first button of the page. */
  private first(): HTMLElement | undefined {
    const all = this.items();
    if (!this.menu.isOpen) return all[0];
    if (this.menu.tab === 'map') return all.find((e) => e instanceof HTMLCanvasElement);
    return all.find((e) => e.matches('.sections .on')) ?? all.find((e) => !e.closest('.tabs')) ?? all[0];
  }

  /** One frame. Returns true if the controller belongs to the menu or the start card right now. */
  update(dt: number, started: boolean): boolean {
    const { input: I, menu: M } = this, down = I.pressed, open = M.isOpen;
    if (open && !this.was && I.padded) this.focus(this.first());
    this.was = open;
    if (!open && started) return false;
    const on = (...b: number[]) => b.some((i) => down.has(i)), [sx, sy] = I.sticks, map = open && M.tab === 'map' && this.at instanceof HTMLCanvasElement;
    if (open && on(1, 8, 9)) { M.close(); return true; }
    if (open && on(4, 5)) { const i = (ORDER.indexOf(M.tab) + (on(5) ? 1 : ORDER.length - 1)) % ORDER.length; M.open(ORDER[i]); this.focus(this.first()); return true; }
    if (open && M.binder && on(6, 7)) { M.binder.step(on(7) ? 1 : -1); this.focus(this.first()); return true; }
    if (map) { M.map.steer(sx, -sy, (I.trigger(7) - I.trigger(6)) * dt, dt); if (on(12, 13, 14, 15)) { this.focus(this.items().find((e) => e.closest('.spot')) ?? this.items().find((e) => e.closest('.zoom'))); return true; } }
    else {
      const x = on(15) ? 1 : on(14) ? -1 : 0, y = on(13) ? 1 : on(12) ? -1 : 0;
      this.rest -= dt;
      if (x || y) this.move(x, y);
      else if (Math.hypot(sx, sy) < 0.5) this.rest = 0;
      else if (this.rest <= 0) { this.rest = 0.24; if (Math.abs(sx) > Math.abs(sy)) this.move(Math.sign(sx), 0); else this.move(0, -Math.sign(sy)); }
    }
    if (on(0) || (!open && on(9))) {
      const a = this.at;
      if (!a) this.focus(this.first());
      if (a instanceof HTMLCanvasElement) { a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); this.focus(this.items().find((e) => e.closest('.spot'))); } else (a ?? (open ? null : this.first()))?.click();
      if (open && M.isOpen && !this.at) this.focus(this.first());
    }
    return true;
  }
}
