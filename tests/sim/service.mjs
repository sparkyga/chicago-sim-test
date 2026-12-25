/** Do two vehicles overlap by more than a hand's breadth? */
const box = (c) => { const l = c.len / 2 - 0.08, w = c.hw - 0.08; return [[l, w], [l, -w], [-l, -w], [-l, w]].map(([a, b]) => [c.x + c.hx * a - c.hz * b, c.z + c.hz * a + c.hx * b]); };
export const beside = (a, b) => {
  if (Math.abs(a.x - b.x) > 13 || Math.abs(a.z - b.z) > 13 || Math.abs(a.y - b.y) > 2.5) return false; const A = box(a), B = box(b);
  for (const c of [a, b]) for (const [ux, uz] of [[c.hx, c.hz], [-c.hz, c.hx]]) { const f = (Q) => { const d = Q.map(([x, z]) => x * ux + z * uz); return [Math.min(...d), Math.max(...d)]; }, [a0, a1] = f(A), [b0, b1] = f(B); if (a1 < b0 || b1 < a0) return false; }
  return true;
};
