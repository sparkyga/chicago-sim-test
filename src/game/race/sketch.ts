import { layout, type Course } from '../race';

/** Where one drives at each gate: the middle of a pair, a little beside a single buoy. */
const through = (c: Course) => layout(c).map((l) => { const k = l.mark === 'left' ? 9 : l.mark === 'right' ? -9 : (l.a + l.b) / 2; return [l.x + l.rx * k, l.z + l.rz * k] as [number, number]; });

/** The way round as points, smooth from gate to gate: `n` for each stretch. A round comes back to where it began. */
export function bends(c: Course, n: number): [number, number][] {
  const loop = (c.laps ?? 1) > 1, q = [...(loop ? [] : [[c.start.x, c.start.z] as [number, number]]), ...through(c)], N = q.length, g = (i: number) => (loop ? q[(i + N) % N] : q[Math.max(0, Math.min(N - 1, i))]), out: [number, number][] = [];
  for (let i = 0; i < (loop ? N : N - 1); i++) {
    const [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)], L = Math.hypot(d[0] - b[0], d[1] - b[1]), tan = (u: number[], v: number[], w: number[]) => { const x = (v[0] - u[0]) / (Math.hypot(v[0] - u[0], v[1] - u[1]) || 1) + (w[0] - v[0]) / (Math.hypot(w[0] - v[0], w[1] - v[1]) || 1), z = (v[1] - u[1]) / (Math.hypot(v[0] - u[0], v[1] - u[1]) || 1) + (w[1] - v[1]) / (Math.hypot(w[0] - v[0], w[1] - v[1]) || 1), l = Math.hypot(x, z) || 1; return [(x / l) * L, (z / l) * L]; }, s = tan(a, b, d), t = tan(b, d, e);
    for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2; out.push([h0 * b[0] + h1 * s[0] + h2 * d[0] + h3 * t[0], h0 * b[1] + h1 * s[1] + h2 * d[1] + h3 * t[1]]); }
  }
  if (!loop) out.push(g(N - 1));
  return out;
}

/** The course as a line on a board or a page, fitted into a box and turned if it fits better lying down. */
export function sketch(c: CanvasRenderingContext2D, course: Course, x: number, y: number, w: number, h: number, ink: string, dots: string) {
  const loop = (course.laps ?? 1) > 1, p = bends(course, 10), X = p.map((q) => q[0]), Z = p.map((q) => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), turn = (x1 - x0) / (z1 - z0 || 1) < 0.8 !== w / h < 0.8, W = turn ? z1 - z0 : x1 - x0, H = turn ? x1 - x0 : z1 - z0, s = Math.min(w / Math.max(20, W), h / Math.max(20, H));
  const at = ([a, b]: number[]): [number, number] => { const u = turn ? b - (z0 + z1) / 2 : a - (x0 + x1) / 2, v = turn ? -(a - (x0 + x1) / 2) : b - (z0 + z1) / 2; return [x + w / 2 + u * s, y + h / 2 + v * s]; };
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = Math.max(3, Math.min(w, h) * 0.04);
  c.beginPath(); p.forEach((q) => c.lineTo(...at(q))); if (loop) c.closePath(); c.stroke();
  c.fillStyle = dots;
  layout(course).forEach((l) => { const [u, v] = at([l.x, l.z]); c.beginPath(); c.arc(u, v, c.lineWidth * (l.last ? 1.4 : 0.8), 0, 7); c.fill(); });
}
