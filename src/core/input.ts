/** Keyboard and mouse state. Keys are physical codes, so WASD sits in the same
 *  place on every layout. */
export class Input {
  private down = new Set<string>();
  private edge = new Set<string>();
  private dx = 0;
  private dy = 0;
  private dragging = false;
  /** Pixels scrolled since the last frame. */
  wheel = 0;
  /** When false (menus open) movement keys are ignored. */
  active = false;
  onLockChange: (locked: boolean) => void = () => {};

  constructor(private el: HTMLElement) {
    addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.metaKey || e.altKey || (e.ctrlKey && e.code !== 'ControlLeft')) return;
      if (this.active && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.edge.add(e.code);
      this.down.add(e.code);
    });
    addEventListener('keyup', (e) => this.down.delete(e.code));
    addEventListener('blur', () => this.down.clear());
    addEventListener('mousemove', (e) => {
      if (!this.locked && !this.dragging) return;
      // Some browsers report one huge delta right after pointer lock starts.
      if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return;
      this.dx += e.movementX;
      this.dy += e.movementY;
    });
    el.addEventListener('mousedown', (e) => {
      if (!this.active) return;
      if (!this.locked) { this.dragging = true; this.lock(); } else if (e.button === 0) this.edge.add('Mouse0');
    });
    addEventListener('mouseup', () => { this.dragging = false; });
    el.addEventListener('wheel', (e) => { if (this.active) this.wheel += e.deltaY; }, { passive: true });
    document.addEventListener('pointerlockchange', () => this.onLockChange(this.locked));
  }

  get locked() { return document.pointerLockElement === this.el; }

  /** Ask for the mouse. Falls back to drag-to-look when the browser refuses. */
  lock() {
    try {
      const p = this.el.requestPointerLock() as unknown as Promise<void> | undefined;
      p?.catch?.(() => {});
    } catch { /* drag to look still works */ }
  }

  unlock() { if (this.locked) document.exitPointerLock(); }

  held(...codes: string[]) { return this.active && codes.some((c) => this.down.has(c)); }

  /** True once per key press, whether or not movement is active. */
  hit(code: string) { return this.edge.has(code); }

  /** Use up a key press so nothing else reacts to it this frame. */
  eat(code: string) { this.edge.delete(code); }

  /** Let go of everything, for menus and pauses. */
  clear() { this.down.clear(); this.edge.clear(); this.dx = this.dy = 0; }

  look(): [number, number] {
    const r: [number, number] = [this.dx, this.dy];
    this.dx = this.dy = 0;
    return r;
  }

  /** For tests and on-screen buttons. */
  set(code: string, on: boolean) {
    if (on) { if (!this.down.has(code)) this.edge.add(code); this.down.add(code); } else this.down.delete(code);
  }

  endFrame() { this.edge.clear(); this.wheel = 0; }
}
