/** The field from above on the result card, with a mark for every ball. */
export interface Dot { /** Metres from home toward centre field and to the right. */ f: number; r: number; color: string; big?: boolean }
export const DOTS = { homer: '#ffc83a', hit: '#ffffff', out: '#9fb3a8', foul: '#9fb3a866', gold: '#ffc83a' };
/** `line` is the fence or the far line, left to right; `infield` the distance between the bags. */
export function overhead(c: CanvasRenderingContext2D, w: number, h: number, line: readonly (readonly [number, number])[], infield: number, dots: readonly Dot[], beyond = 14) {
  const far = Math.max(...line.map(([f]) => f)) + beyond, wide = Math.max(...line.map(([, r]) => Math.abs(r))) + beyond * 0.8, k = Math.min((h - 16) / far, (w - 12) / (2 * wide)), X = (r: number) => w / 2 + r * k, Y = (f: number) => h - 11 - f * k, b = infield * Math.SQRT1_2;
  c.fillStyle = '#24563a'; c.fillRect(0, 0, w, h);
  const path = (p: readonly (readonly [number, number])[]) => { c.beginPath(); p.forEach(([f, r], i) => (i ? c.lineTo(X(r), Y(f)) : c.moveTo(X(r), Y(f)))); c.closePath(); };
  path([[0, 0], ...line]); c.fillStyle = '#3f8a55'; c.fill();
  c.strokeStyle = '#143526'; c.lineWidth = 6; c.beginPath(); line.forEach(([f, r], i) => (i ? c.lineTo(X(r), Y(f)) : c.moveTo(X(r), Y(f)))); c.stroke();
  c.beginPath(); c.moveTo(X(0), Y(0)); c.arc(X(0), Y(0), infield * 1.42 * k, -Math.PI * 0.75, -Math.PI * 0.25); c.closePath(); c.fillStyle = '#b98a5e'; c.fill();
  path([[2, 0], [b, b - 1.6], [2 * b - 2, 0], [b, 1.6 - b]]); c.fillStyle = '#4c9a62'; c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2; for (const e of [line[0], line[line.length - 1]]) { c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(e[1]), Y(e[0])); c.stroke(); }
  c.fillStyle = '#fff'; for (const [f, r] of [[0, 0], [b, b], [2 * b, 0], [b, -b]]) c.fillRect(X(r) - 3, Y(f) - 3, 6, 6);
  for (const d of dots) { const x = Math.min(w - 7, Math.max(7, X(d.r))), y = Math.min(h - 7, Math.max(7, Y(d.f))); c.beginPath(); c.arc(x, y, d.big ? 6.5 : 4.5, 0, 7); c.fillStyle = d.color; c.fill(); c.strokeStyle = 'rgba(20,37,47,0.55)'; c.lineWidth = 1.5; c.stroke(); }
}
