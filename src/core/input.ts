import { codeOf } from './keys';
import { handheld } from './settings';

/** A control worth showing: physical key code, the name printed on the key, and what it does.
 *  On phones each one becomes a round button. */
export interface Key { code: string; name: string; label: string }
export const key = (code: string, name: string, label: string): Key => ({ code, name, label });

const PAD: [number, string][] = [[0, 'Space'], [1, 'KeyC'], [2, 'KeyE'], [3, 'KeyV'], [4, 'KeyH'], [5, 'KeyF'], [6, 'KeyC'], [7, 'Space'], [8, 'KeyM'], [9, 'Escape'], [10, 'ShiftLeft'], [11, 'KeyR'], [12, 'KeyG'], [13, 'KeyJ'], [14, 'KeyL'], [15, 'KeyT']];

/** Is somebody writing in a text field? A slider is an input too, but takes no letters. */
export const typing = (t: EventTarget | null) => t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement || (t instanceof HTMLInputElement && t.type !== 'range');

/** Keyboard, mouse, touch and gamepad state. Keys go by their code. WASD sits in the same place on every
 *  layout, the other letters are where they are printed (core/keys.ts). */
export class Input {
  private down = new Set<string>();
  /** What each physical key was taken for when it went down. */
  private as = new Map<string, string>();
  private edge = new Set<string>();
  private dx = 0;
  private dy = 0;
  private dragging = false;
  private pad = new Set<string>();
  /** Controller keys that were down when everything was let go. They count again after they come up. */
  private spent = new Set<string>();
  /** Keys that were taken away while held: a locked phone, a call, a window that lost the keyboard, a menu. */
  private lost = new Set<string>();
  private padAxis: [number, number] = [0, 0];
  private buttons = new Set<number>();
  /** Which controller is in use: the one that moved last. Some computers report one that nobody holds. */
  private which = -1;
  /** Pressing the left stick once keeps running until one stops, since nobody can hold it down while steering with it. Seconds it is on, and held. */
  private sprint = { on: false, held: 0, rest: 0 };
  /** The last input came from a controller. */
  padded = false;
  /** When the controller last did anything. */
  padAt = -Infinity;
  /** A controller is connected. */
  sees = false;
  private levels: number[] = [];
  /** Left stick of the controller: right and up, each -1 to 1. Also while a menu is open. */
  get sticks(): [number, number] { return this.padAxis; }
  /** How far a button of the controller is pressed, 0 to 1. */
  trigger(i: number) { return this.levels[i] ?? 0; }
  /** Controller buttons that went down in this frame, by their number in the standard layout. Also while a menu is open. */
  readonly pressed = new Set<number>();
  /** Thumb stick on phones: right and forward, each -1 to 1. */
  stick: [number, number] = [0, 0];
  /** Phones: the left and the right half of the picture are these two keys, for an act with `halves`. */
  halves: readonly [string, string] | null = null;
  /** Pixels scrolled since the last frame. */
  wheel = 0;
  /** When false (menus open) movement keys are ignored. */
  active = false;
  /** Photo mode: the mouse stays free and looks around only while a button is held, and Tab, arrows and Space work on what has the focus. */
  loose = false;
  /** The last input was a finger rather than a mouse or a keyboard. */
  touch = handheld();
  onLockChange: (locked: boolean) => void = () => {};
  onTouch: (on: boolean) => void = () => {};
  /** The browser would not hand over the mouse, twice. */
  onRefused: () => void = () => {};
  /** Escape is down: Chrome takes the mouse away with this very press, so asking for it has to wait until the key comes up. */
  private escape = false;
  /** When a key last went down or up, in milliseconds as events have them, when this frame began, and how long it is. */
  private times = new Map<string, number>(); private now = 0; private step = 0;
  private wanted = false;
  private again = 0;

  constructor(private el: HTMLElement) {
    addEventListener('keydown', (e) => { if (e.key === 'Escape') this.escape = true; }, true);
    addEventListener('keyup', (e) => { if (e.key === 'Escape') { this.escape = false; if (this.wanted && this.active) this.lock(); } }, true);
    // It is also refused for a second or so after the player let go of it.
    document.addEventListener('pointerlockerror', () => {
      if (!this.active || this.touch || this.locked) return;
      if (this.again++) { this.onRefused(); return; }
      setTimeout(() => { if (this.active && !this.locked && !this.touch) this.ask(); }, 1400);
    });
    addEventListener('keydown', (e) => {
      if (typing(e.target)) return;
      if (e.metaKey || e.altKey || (e.ctrlKey && e.code !== 'ControlLeft')) return;
      if ((this.active && !this.loose && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) || e.code === 'F3') e.preventDefault(); // F3 would open the search of the browser, which takes the keyboard away
      const code = codeOf(e), was = this.as.get(e.code);
      if (was && was !== code) this.down.delete(was); // the layout was changed while it was held
      this.as.set(e.code, code);
      this.padded = false;
      if (!e.repeat) { this.edge.add(code); this.times.set(code, e.timeStamp); }
      this.down.add(code);
      this.lost.delete(code);
      this.mode(false);
    });
    addEventListener('keyup', (e) => {
      const code = this.as.get(e.code) ?? e.code;
      this.times.set(code, e.timeStamp);
      this.down.delete(code);
      // A Mac says nothing about keys that come up while Command is held. Let go of them all, or one would walk on for ever.
      if (e.key === 'Meta') for (const c of this.down) this.cancel(c);
    });
    addEventListener('blur', () => { for (const c of this.down) this.cancel(c); this.stick = [0, 0]; this.escape = false; });
    addEventListener('pointerdown', (e) => this.mode(e.pointerType === 'touch'), true);
    addEventListener('mousemove', (e) => {
      if (!this.locked && !this.dragging) return;
      // Some browsers report one huge delta right after pointer lock starts.
      if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return;
      this.dx += e.movementX;
      this.dy += e.movementY;
    });
    el.addEventListener('mousedown', (e) => {
      if (!this.active || this.touch) return;
      if (!this.locked) { this.dragging = true; if (!this.loose) this.lock(); } else if (e.button === 0 || e.button === 2) { const c = e.button ? 'Mouse2' : 'Mouse0'; this.edge.add(c); this.down.add(c); this.lost.delete(c); this.times.set(c, e.timeStamp); }
    });
    addEventListener('mouseup', (e) => { this.dragging = false; const c = e.button ? 'Mouse2' : 'Mouse0'; if (e.button !== 1 && this.down.delete(c)) this.times.set(c, e.timeStamp); });
    // The buttons at the side of a mouse mean back and forward, which would leave the game.
    for (const t of ['mousedown', 'mouseup', 'auxclick'] as const) addEventListener(t, (e) => { if (e.button > 2) e.preventDefault(); }, true);
    el.addEventListener('wheel', (e) => { if (this.active) this.wheel += e.deltaY; }, { passive: true });
    document.addEventListener('pointerlockchange', () => {
      // The browser can grant the mouse late, when a menu is already open again.
      if (this.locked && (!this.active || this.loose)) { this.unlock(); return; }
      // On a busy computer the notice that a menu has let go of the mouse comes seconds later, when the menu is closed again and the mouse asked for anew.
      const own = (this.freed || this.asking > 0) && !this.locked;
      this.freed = false;
      if (!own) this.onLockChange(this.locked);
    });
  }

  private mode(touch: boolean) { if (touch !== this.touch) { this.touch = touch; if (!touch) this.stick = [0, 0]; this.onTouch(touch); } }

  get locked() { return document.pointerLockElement === this.el; }

  /** Ask for the mouse. Falls back to drag-to-look when the browser refuses. */
  lock() {
    this.wanted = this.escape;
    if (this.touch || this.escape) return;
    this.again = 0;
    this.ask();
  }
  private ask() {
    const n = ++this.asking, done = () => setTimeout(() => { if (n === this.asking) this.asking = 0; }, 400);
    try {
      const p = this.el.requestPointerLock() as unknown as Promise<void> | undefined;
      if (p?.then) p.then(done, done); else setTimeout(done, 600);
    } catch { done(); /* drag to look still works */ }
  }

  unlock() { if (this.locked) { this.freed = true; document.exitPointerLock(); } }
  /** The game itself let go of the mouse, so the coming notice is no surprise. */
  private freed = false;
  /** Not 0 while the browser has not answered whether it gives the mouse, and for a moment after. */
  private asking = 0;

  held(...codes: string[]) { return this.active && codes.some((c) => this.down.has(c) || this.pad.has(c)); }

  /** Movement wish from keys, thumb stick or gamepad: forward and right, at most 1 long. */
  move(arrows = true): [number, number] {
    if (!this.active) return [0, 0];
    let f = (this.held('KeyW') || (arrows && this.held('ArrowUp')) ? 1 : 0) - (this.held('KeyS') || (arrows && this.held('ArrowDown')) ? 1 : 0), r = (this.held('KeyD') ? 1 : 0) - (this.held('KeyA') ? 1 : 0);
    f += this.stick[1] + this.padAxis[1]; r += this.stick[0] + this.padAxis[0];
    const l = Math.hypot(f, r);
    return l > 1 ? [f / l, r / l] : [f, r];
  }

  /** True once per key press, whether or not movement is active. */
  hit(code: string) { return this.edge.has(code); }

  /** Use up a key press so nothing else reacts to it this frame. */
  eat(code: string) { this.edge.delete(code); }

  /** Take a key away. For whoever acts when a key is let go: ask `slipped` first, since this was not the player's wish. */
  cancel(code: string) { if (this.down.delete(code)) this.lost.add(code); }
  /** Did the last hold of this key end by being taken away? */
  slipped(code: string) { return this.lost.has(code); }

  /** Let go of everything, for menus and pauses. */
  clear() { for (const c of [...this.down, ...this.pad]) this.lost.add(c); this.down.clear(); this.edge.clear(); this.stick = [0, 0]; this.dx = this.dy = 0; for (const c of this.pad) this.spent.add(c); this.pad.clear(); }

  look(): [number, number] {
    const r: [number, number] = [this.dx, this.dy];
    this.dx = this.dy = 0;
    return r;
  }
  /** Turn the view by this many mouse counts. */
  turn(dx: number, dy: number) { this.dx += dx; this.dy += dy; }

  /** For on-screen buttons and tests. `at` is when it happened, as events have it. */
  set(code: string, on: boolean, at?: number) {
    if (at === undefined) this.times.delete(code); else this.times.set(code, at);
    if (on) { if (!this.down.has(code)) this.edge.add(code); this.down.add(code); this.lost.delete(code); } else this.down.delete(code);
  }

  /** Seconds between the moment a key went down or up and the beginning of this frame. A game sees it only now, but whatever goes by time should count from then: at 30 frames
   *  a second that is up to 33 ms. 0 for a controller, which tells no time. */
  late(code: string) { const t = this.times.get(code); return t === undefined || !this.now ? 0 : Math.min(this.step, Math.max(0, (this.now - t) / 1000)); }
  /** A frame of so many seconds begins. */
  clock(now: number, dt: number) { this.now = now; this.step = dt; }

  /** Read a controller, if one is connected. Standard layout: left stick moves, right stick looks. */
  poll(dt: number) {
    this.clock(performance.now(), dt);
    let g: Gamepad | null | undefined;
    try {
      const all = navigator.getGamepads?.().filter((p) => !!p && p.mapping === 'standard' && p.connected) as Gamepad[] | undefined, live = all?.find((p) => p.buttons.some((b) => b.pressed) || p.axes.some((v) => Math.abs(v) > 0.5));
      if (live) this.which = live.index;
      g = all?.find((p) => p.index === this.which) ?? all?.[0];
    } catch { /* not allowed on this page */ }
    this.pressed.clear();
    this.sees = !!g;
    if (!g) { this.padded = false; for (const c of this.pad) this.lost.add(c); this.pad.clear(); this.padAxis = [0, 0]; this.buttons.clear(); return; }
    const dead = (v: number) => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84);
    this.padAxis = [dead(g.axes[0]), -dead(g.axes[1])];
    this.levels = g.buttons.map((b) => b.value || (b.pressed ? 1 : 0));
    if (this.levels.some((v) => v > 0.4) || this.padAxis.some((v) => v) || dead(g.axes[2]) || dead(g.axes[3])) { this.padded = true; this.padAt = performance.now(); }
    const lx = dead(g.axes[2]), ly = dead(g.axes[3]);
    this.dx += lx * Math.abs(lx) * 1500 * dt; this.dy += ly * Math.abs(ly) * 1000 * dt;
    const now = new Set<string>();
    g.buttons.forEach((b, i) => { if (!b.pressed) this.buttons.delete(i); else if (!this.buttons.has(i)) { this.buttons.add(i); this.pressed.add(i); } });
    for (const [i, c] of PAD) if (g.buttons[i]?.pressed) now.add(c);
    const S = this.sprint, down = !!g.buttons[10]?.pressed;
    if (this.pressed.has(10)) { S.on = !S.on; S.held = 0; } else if (down) S.held += dt; else if (S.held > 0.35) { S.on = false; S.held = 0; }
    S.rest = Math.hypot(...this.padAxis) > 0.1 || down ? 0 : S.rest + dt;
    if (S.rest > 0.3 || !this.active) S.on = false;
    if (S.on) now.add('ShiftLeft'); else now.delete('ShiftLeft');
    for (const c of this.spent) if (!now.delete(c)) this.spent.delete(c);
    for (const c of now) if (!this.pad.has(c)) { this.edge.add(c); this.lost.delete(c); this.times.delete(c); }
    for (const c of this.pad) if (!now.has(c)) this.times.delete(c);
    this.pad = now;
  }

  endFrame() { this.edge.clear(); this.wheel = 0; }
}
