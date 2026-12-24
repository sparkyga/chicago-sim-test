import type { Input, Key } from '../core/input';
import { EMOTES } from '../game/emotes';
import { el, glyph, noClick, press, show } from './dom';

const MAP = 'M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4zM9 4v13M15 6.5v13', RIDE = 'M5.5 18.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM18.5 18.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5.5 15l4-7h6l3 7M9.5 8l3.4 7H5.5M8 8h3M15.5 8l-.9-2.6H17', MENU = 'M4 7h16M4 12h16M4 17h16';

/** Buttons that end something. */
const LEAVES = new Set(['KeyE', 'Leave']);

/** Thumb stick, drag-to-look and round buttons for phones and tablets.
 *  Left half of the screen moves, right half looks. */
export class Touch {
  readonly root = el('div', 'touch');
  private ring = el('div', 'stick'); private knob = el('i');
  private pads = el('div', 'pads');
  private bar = el('div', 'topkeys');
  private line = '';
  private run = false;
  private runBtn: HTMLButtonElement | null = null;
  private home: [number, number] = [0, 0];

  constructor(private input: Input, surface: HTMLElement, open: (t: 'map' | 'garage' | 'help' | 'gestures') => void) {
    this.ring.append(this.knob);
    for (const [name, d, t] of [['Map', MAP, 'map'], ['Rides', RIDE, 'garage'], ['Wave', EMOTES[0].icon, 'gestures'], ['Menu', MENU, 'help']] as const) { const b = el('button', '', glyph(d), el('span', '', name)); b.type = 'button'; press(b, () => open(t)); if (t === 'gestures') b.setAttribute('aria-label', 'Gestures'); this.bar.append(b); }
    this.root.append(this.ring, this.pads, this.bar);
    this.root.hidden = !input.touch;
    document.body.classList.toggle('is-touch', input.touch);
    this.gestures(surface);
  }

  /** Follow the last used input: finger or mouse. */
  mode(on: boolean) { show(this.root, on); document.body.classList.toggle('is-touch', on); if (!on) this.sprint(false); }

  private sprint(on: boolean) { if (on === this.run) return; this.run = on; this.input.set('ShiftLeft', on); this.runBtn?.classList.toggle('on', on); this.runBtn?.setAttribute('aria-pressed', String(on)); }

  private gestures(s: HTMLElement) {
    let move = -1, look = -1, lx = 0, ly = 0;
    /** Fingers on the halves of the picture, and the key each of them holds down. */
    const on = new Map<number, string>(), free = (id: number, e?: PointerEvent) => { const c = on.get(id); if (!c) return; on.delete(id); if ([...on.values()].includes(c)) return; if (e?.type === 'pointerup') this.input.set(c, false, e.timeStamp); else this.input.cancel(c); };
    const R = 56, put = (x: number, y: number) => { this.ring.style.left = `${x}px`; this.ring.style.top = `${y}px`; this.ring.classList.add('held'); }, reset = () => { this.ring.style.left = this.ring.style.top = ''; this.ring.classList.remove('held'); this.knob.style.transform = ''; this.input.stick = [0, 0]; };
    const tilt = (x: number, y: number) => {
      let dx = x - this.home[0], dy = y - this.home[1];
      const d = Math.hypot(dx, dy);
      // The ring follows a thumb that wanders off, so the stick never runs out of room.
      if (d > R * 1.5) { this.home[0] += dx * (1 - (R * 1.5) / d); this.home[1] += dy * (1 - (R * 1.5) / d); put(...this.home); dx = x - this.home[0]; dy = y - this.home[1]; }
      const l = Math.hypot(dx, dy) || 1, m = Math.min(1, l / R), q = m < 0.12 ? 0 : (m - 0.12) / 0.88;
      this.knob.style.transform = `translate(${(dx / l) * m * R}px, ${(dy / l) * m * R}px)`;
      this.input.stick = [(dx / l) * q, (-dy / l) * q];
    };
    s.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' || !this.input.active) return;
      e.preventDefault();
      const h = this.input.halves; if (h) { const c = h[e.clientX < innerWidth / 2 ? 0 : 1]; on.set(e.pointerId, c); this.input.set(c, true, e.timeStamp); return; }
      if (e.clientX < innerWidth * 0.46 && e.clientY > innerHeight * 0.3 && move < 0) { move = e.pointerId; this.home = [e.clientX, e.clientY]; put(...this.home); tilt(e.clientX, e.clientY); } else if (look < 0) { look = e.pointerId; lx = e.clientX; ly = e.clientY; }
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerId === move) tilt(e.clientX, e.clientY);
      else if (e.pointerId === look) { const k = 2.5; this.input.turn((e.clientX - lx) * k, (e.clientY - ly) * k); lx = e.clientX; ly = e.clientY; }
    });
    const up = (e: PointerEvent) => { free(e.pointerId, e); if (e.pointerId === move) { move = -1; reset(); } else if (e.pointerId === look) look = -1; };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('blur', () => { for (const id of [...on.keys()]) free(id); move = look = -1; reset(); });
  }

  private made = new Map<string, HTMLButtonElement>();
  /** Which place in the row every button has, and for how many seconds a way out that has just changed its own does not listen. */
  private places = new Map<string, number>(); private deaf = 0;
  tick(dt: number) { this.deaf -= dt; }

  /** Round buttons for what can be done right now, the most used one nearest the thumb.
   *  A button that stays keeps its element, so a finger holding it does not lose it. */
  keys(list: Key[], run: string) {
    // A menu or a locked phone lets go of all keys. Run stays on until it is tapped again.
    if (this.run && !this.input.held('ShiftLeft')) this.input.set('ShiftLeft', true);
    const half = this.input.halves; if (half) list = list.filter((k) => !half.includes(k.code));
    const id = list.map((k) => k.code + k.label).join() + run;
    if (id === this.line) return;
    this.line = id;
    const want: [string, string][] = list.map((k) => [k.code, k.label]);
    // Getting off is never the big button while something is moving.
    if (run) want.splice(want[0]?.[0] === 'Leave' ? 0 : 1, 0, ['run', run]);
    // The rows fill from the right, so what is for the left hand comes after what is for the right one.
    const a = want.findIndex(([c]) => c === 'KeyA'), d = want.findIndex(([c]) => c === 'KeyD');
    // Where a row ends between the two it is the other way round. That is seen once they are there, and remembered, so that no button moves away under a finger.
    const pair = a >= 0 && d >= 0, set = `${want.map(([c]) => c).join()} ${innerWidth}`;
    if (pair && a < d !== this.turned.has(set)) [want[a], want[d]] = [want[d], want[a]];
    for (const c of [...this.places.keys()]) if (!want.some(([w]) => w === c)) this.places.delete(c);
    for (const [c, b] of this.made) if (!want.some(([w]) => w === c)) { b.dispatchEvent(new Event('drop')); b.remove(); this.made.delete(c); }
    want.forEach(([code, label], i) => {
      let b = this.made.get(code);
      if (!b) { b = this.make(code); this.made.set(code, b); }
      if (b.textContent !== label) { b.textContent = label; b.classList.toggle('many', /\S{9}/.test(label)); } // not `long`: that is hidden on phones
      b.classList.toggle('big', i === 0);
      // The list got shorter or longer, and the way out slides to where the thumb has just been busy: for a moment it does not listen.
      if (LEAVES.has(code)) { const was = this.places.get(code); if (was !== undefined && was !== i) this.deaf = 0.35; }
      this.places.set(code, i);
      if (this.pads.children[i] !== b) this.pads.insertBefore(b, this.pads.children[i] ?? null);
    });
    if (pair && !this.turned.has(set) && this.made.get('KeyA')!.offsetLeft > this.made.get('KeyD')!.offsetLeft) { this.turned.add(set); this.line = ''; this.keys(list, run); return; }
    if (!run && this.run) this.sprint(false);
  }
  /** Sets of buttons, on a screen this wide, in which left and right change places. */
  private turned = new Set<string>();

  private make(code: string) {
    const b = el('button');
    b.type = 'button';
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    noClick(b);
    if (code === 'run') { b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.sprint(!this.run); }); b.setAttribute('aria-pressed', 'false'); this.runBtn = b; return b; }
    // Let go only of what this button pressed: the same key may be held on a keyboard.
    // A cancelled touch, as when the phone rings, is not the same as letting go.
    const off = (e: Event) => { if (b.classList.contains('down')) { b.classList.remove('down'); if (e.type === 'pointerup' || e.type === 'drop') this.input.set(code, false, e.timeStamp); else this.input.cancel(code); } };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (LEAVES.has(code) && this.deaf > 0) return; try { b.setPointerCapture(e.pointerId); } catch { /* a synthetic event */ } b.classList.add('down'); this.input.set(code, true, e.timeStamp); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture', 'drop']) b.addEventListener(t, off);
    return b;
  }
}
