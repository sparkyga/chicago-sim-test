// A pretend browser, just enough of one to run the whole game in Node without drawing. Import it before anything else.
import { readFileSync } from 'node:fs';

const G = globalThis, none = () => {}, NONE = new Proxy({}, { get: () => none }), data = new URL('public/data/', `file://${process.env.SIM_ROOT}/`);
class ClassList {
  s = new Set();
  add(...c) { for (const q of c) this.s.add(q); }
  remove(...c) { for (const q of c) this.s.delete(q); }
  contains(c) { return this.s.has(c); }
  toggle(c, on = !this.s.has(c)) { if (on) this.s.add(c); else this.s.delete(c); return on; }
}
/** A drawing surface that takes every call and draws nothing. */
const pen = () => new Proxy({}, {
  get(t, p) {
    if (p in t) return t[p];
    if (p === 'measureText') return (s) => ({ width: String(s).length * 10, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 });
    if (p === 'getImageData' || p === 'createImageData') return (a, b, w = a, h = b) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h });
    if (/^create(Linear|Radial|Conic)Gradient$|^createPattern$/.test(p)) return () => ({ addColorStop: none });
    return none;
  },
  set(t, p, v) { t[p] = v; return true; },
});
export function element(tag = 'div') {
  const on = {};
  return {
    tagName: tag.toUpperCase(), classList: new ClassList(), dataset: {}, children: [], hidden: false, width: 300, height: 150, clientWidth: 1280, clientHeight: 720, textContent: '', isConnected: true,
    style: new Proxy({}, { get: (t, p) => (p in t ? t[p] : p === 'setProperty' ? none : ''), set: (t, p, v) => { t[p] = v; return true; } }),
    append(...k) { this.children.push(...k); }, prepend(...k) { this.children.unshift(...k); }, replaceChildren(...k) { this.children = k; }, appendChild(k) { this.children.push(k); return k; }, insertBefore(k) { this.children.push(k); return k; },
    remove: none, removeChild: none, setAttribute: none, getAttribute: () => null, removeAttribute: none, toggleAttribute: none, focus: none, blur: none, scrollIntoView: none,
    addEventListener(t, f) { (on[t] ??= []).push(f); }, removeEventListener: none, dispatchEvent(e) { for (const f of on[e.type] ?? []) f(e); return true; }, click() { this.dispatchEvent({ type: 'click', detail: 1 }); },
    querySelector: () => null, querySelectorAll: () => [], closest: () => null, contains: () => false, getContext: () => pen(), requestPointerLock: none, animate: () => ({ finished: Promise.resolve(), cancel: none, onfinish: null }),
    getBoundingClientRect: () => ({ x: 0, y: 0, left: 0, top: 0, right: 100, bottom: 100, width: 100, height: 100 }),
    get firstElementChild() { return this.children[0] ?? null; }, get lastElementChild() { return this.children.at(-1) ?? null; }, get offsetWidth() { return 100; },
  };
}
G.document = { createElement: element, createElementNS: (_, t) => element(t), createTextNode: (t) => ({ textContent: t }), body: element('body'), documentElement: element('html'), addEventListener: none, removeEventListener: none, hidden: false, pointerLockElement: null, exitPointerLock: none, getElementById: () => element(), querySelector: () => null, querySelectorAll: () => [], fonts: { load: async () => [], ready: Promise.resolve(), check: () => true, add: none } };
Object.assign(G, { window: G, addEventListener: none, removeEventListener: none, location: { href: 'http://localhost/', origin: 'http://localhost', reload: none }, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, screen: { width: 1280, height: 720 }, matchMedia: () => ({ matches: false, addEventListener: none }), requestAnimationFrame: () => 0, cancelAnimationFrame: none, AudioContext: undefined, Path2D: class { constructor() { return NONE; } } });
for (const n of ['HTMLElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'HTMLSelectElement', 'HTMLCanvasElement', 'ImageBitmap', 'Node']) G[n] ??= class {};
const kept = new Map();
Object.defineProperty(G, 'localStorage', { configurable: true, value: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, String(v)); }, removeItem: (k) => { kept.delete(k); } } });

// Only the map data can be fetched. No test talks to the network.
G.fetch = async (url) => {
  const f = String(url).replace(/^http:\/\/localhost/, '').replace(/^\/?data\//, '');
  try { return new Response(readFileSync(new URL(f, data)), { headers: { 'content-type': f.endsWith('.json') ? 'application/json' : 'application/octet-stream' } }); } catch { return new Response('not here', { status: 404 }); }
};

// The map workers run in this same process.
const jobs = new Map();
let handler = none, n = 0;
G.Worker = class {
  onmessage = null; onerror = null;
  postMessage(m) { const id = ++n; jobs.set(id, [this, m.id]); setImmediate(() => handler({ data: { ...m, id } })); }
  terminate() {}
};
G.self = {
  postMessage(m) { const [w, id] = jobs.get(m.id); jobs.delete(m.id); w.onmessage?.({ data: { ...m, id } }); },
  set onmessage(f) { handler = f; }, get onmessage() { return handler; },
};
