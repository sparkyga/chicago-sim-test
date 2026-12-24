// The bridge jump: two leaves of 24.5 m, hinged at the banks. Start line 70 m before the hinge.
const L = 24.5, FT = 3.28084, D = Math.PI / 180;
const V: Record<string, { a: number; top: number }> = { bike: { a: 4.5, top: 12.5 }, scooter: { a: 6, top: 12 }, moped: { a: 5.5, top: 17 }, cab: { a: 6, top: 27 }, hotdog: { a: 6.5, top: 29 }, bus: { a: 3.4, top: 22 }, goat: { a: 9, top: 17 } };
const angle = (t: number, w: number) => Math.min(62, Math.max(0, t < 2 ? w * t * t / 4 : w * (t - 1))) * D; // eases in over two seconds
function run(v: { a: number; top: number }, delay: number, o: { w: number; S: number; G: number; k: number }) {
  let t = delay, x = -o.S, s = 0; const h = 1 / 240;
  while (x < 0) { s += v.a * Math.max(0.12, Math.min(1, ((v.top - s) / v.top) * 2.2)) * h; x += s * h; t += h; if (t > 80) return null; }
  // on the leaf: along it, pulled back by its slope
  let d = 0; while (d < L) { const th = angle(t, o.w); s += (v.a * Math.max(0.12, Math.min(1, ((v.top - s) / v.top) * 2.2)) - o.k * o.G * Math.sin(th)) * h; if (s <= 0.5) return { t, gap: 0, over: -99, s: 0, th, air: 0 }; d += s * h; t += h; }
  const th = angle(t, o.w), gap = 2 * L * (1 - Math.cos(th)), top = L * Math.sin(th);
  // flight: lands on the far leaf, a slope going down from (gap, top) at angle th (which goes on rising)
  let px = 0, py = top, vx = s * Math.cos(th), vy = s * Math.sin(th), air = 0, max = py;
  while (true) { vy -= o.G * h; px += vx * h; py += vy * h; air += h; max = Math.max(max, py); const q = angle(t + air, o.w), g2 = 2 * L * (1 - Math.cos(q)), far = L * (1 - Math.cos(th)) + L * (1 - Math.cos(q)); if (px >= far) { const line = L * Math.sin(q) - (px - far) * Math.tan(q); if (py <= line) return { t, gap, over: (px - far) , s, th, air, high: max - top, hit: Math.hypot(vx, vy) }; if (px > far + L * Math.cos(q)) return { t, gap, over: 99, s, th, air, high: max - top }; } if (py < top - 0.6 && px < far) return { t, gap, over: px - far, s, th, air, high: max - top }; if (air > 6) return null; }
}
for (const o of [{ w: 1.8, S: 70, G: 12, k: 0.45 }, { w: 1.8, S: 70, G: 14, k: 0.6 }, { w: 2.2, S: 60, G: 12, k: 0.35 }]) {
  console.log('\nrise', o.w, 'deg/s, run-up', o.S, 'm, gravity', o.G, 'slope share', o.k);
  for (const [n, v] of Object.entries(V)) {
    let best: any = null; for (let d = 0; d < 45; d += 0.05) { const r = run(v, d, o); if (r && r.over >= 0 && r.over < 90 && (!best || r.gap > best.r.gap)) best = { d, r }; }
    // how much slack: gap when leaving one second earlier, and what happens one second later
    if (best) { const e = run(v, best.d - 1, o)!, r = best.r; console.log(n.padEnd(8), `best wait ${best.d.toFixed(1)} s, leaf ${(r.th / D).toFixed(0)} deg, gap ${(r.gap * FT).toFixed(0)} ft (${r.gap.toFixed(1)} m), speed at the tip ${(r.s * 3.6).toFixed(0)} km/h, air ${r.air.toFixed(1)} s, ${r.high?.toFixed(1)} m above the tip; one second earlier ${(e.gap * FT).toFixed(0)} ft`); } else console.log(n, 'never');
  }
}
