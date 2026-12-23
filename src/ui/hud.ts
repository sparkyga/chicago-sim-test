const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
};

export class Hud {
  private start = el('div', 'start');
  private go: HTMLButtonElement;
  private debug = el('pre', 'debug');
  private note = el('div', 'note');
  onStart: () => void = () => {};

  constructor(host: HTMLElement) {
    this.start.innerHTML = `
      <div class="card">
        <h1>Chicago walk sim</h1>
        <p>Western Avenue to the lake, Irving Park Road to Oak Street. Built from OpenStreetMap and city footprints.</p>
        <button class="go" disabled>Loading map</button>
        <dl class="keys">
          <dt>W A S D</dt><dd>Walk</dd>
          <dt>Mouse</dt><dd>Look. Arrow keys turn too.</dd>
          <dt>Shift</dt><dd>Run</dd>
          <dt>Space</dt><dd>Jump</dd>
          <dt>F3</dt><dd>Position and chunk readout</dd>
          <dt>Esc</dt><dd>Release the mouse</dd>
        </dl>
      </div>`;
    this.go = this.start.querySelector('.go')!;
    this.go.onclick = () => this.onStart();
    this.debug.hidden = true;
    this.note.hidden = true;
    host.append(el('div', 'dot'), this.debug, this.note, this.start);
  }

  ready() { this.go.disabled = false; this.go.textContent = 'Start walking'; this.go.focus(); }
  progress(text: string) { this.go.textContent = text; }
  fail(text: string) { this.go.disabled = true; this.go.textContent = 'Could not load'; this.start.querySelector('p')!.textContent = text; }
  showStart(on: boolean) { this.start.hidden = !on; if (on) { this.go.textContent = 'Keep walking'; this.go.focus(); } }
  toggleDebug() { this.debug.hidden = !this.debug.hidden; }
  get debugOpen() { return !this.debug.hidden; }
  setDebug(t: string) { this.debug.textContent = t; }
  message(t: string | null) { this.note.hidden = !t; if (t) this.note.textContent = t; }
}
