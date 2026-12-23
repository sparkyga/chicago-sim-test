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

/** Set text only when it changed, so the browser does no layout work. */
export function text(e: HTMLElement, t: string) { if (e.textContent !== t) e.textContent = t; }
export function show(e: HTMLElement, on: boolean) { if (e.hidden === on) e.hidden = !on; }
