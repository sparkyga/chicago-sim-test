/** Create an element. Strings become text, never HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', ...kids: (Node | string | null | undefined | false)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const k of kids) if (k) e.append(k);
  return e;
}

export function button(label: string, act: () => void, cls = '') {
  const b = el('button', cls, label);
  b.type = 'button';
  b.onclick = act;
  return b;
}

/** Line icon drawn on a 24 by 24 grid. */
export function glyph(d: string) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'glyph');
  p.setAttribute('d', d);
  s.append(p);
  return s;
}

/** Make an element react to its own presses only. A finger that came down somewhere else does nothing, so the tap that
 *  opened a box cannot also press what appears in it, and a second finger works too, which gets no click on Android. */
export function press(b: HTMLElement, act: () => void) {
  let id = -1;
  b.addEventListener('pointerdown', (e) => { if (!e.button) id = e.pointerId; });
  b.addEventListener('pointerup', (e) => {
    if (e.pointerId !== id) return;
    id = -1;
    const r = b.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) act();
  });
  b.addEventListener('pointercancel', () => { id = -1; });
  b.addEventListener('click', (e) => { if (!e.detail) act(); }); // from a keyboard
  noClick(b);
}
/** No click after a touch: by then something else may lie under the finger. */
export function noClick(e: HTMLElement) { e.addEventListener('touchend', (t) => { if (t.cancelable) t.preventDefault(); }, { passive: false }); }

/** Set text only when it changed, so the browser does no layout work. */
export function text(e: HTMLElement, t: string) { if (e.textContent !== t) e.textContent = t; }
export function show(e: HTMLElement, on: boolean) { if (e.hidden === on) e.hidden = !on; }
