// Film strips of animals: N moments in a row from the side and from three quarters, the ground with marks that stand still, the paths of the feet, and
// which foot carries weight when. Works on anything that can say where its skin and its feet are. Used by tests/tools/creatures.mjs.
import { Board, view } from './film.mjs';

const INK = 0x33312d, PALE = 0xb9b3a5, FEET = [0xc8372d, 0x2f6db5, 0xe59a1f, 0x3f8f4f, 0x8a4fa3, 0x555555], BG = 0xf4f2ec;

/** One row of a sheet.
 *  o.title, o.frames: [{ t, x, y, z, a, feet: [[x, y, z, down]], marks: [[x, y, z]], skin() }] in even steps of time; a: 0 faces +x
 *  o.n moments between o.from and o.to (indices), o.reach metres seen in one cell, o.high metres up, o.low below the ground. */
export function row(B, X, Y, W, o) {
  const { frames: F, n = 8 } = o, i0 = o.from ?? 0, i1 = o.to ?? F.length - 1, cw = W / n, reach = o.reach, k = cw / reach, high = o.high ?? reach * 0.62, low = o.low ?? reach * 0.10, h = (high + low) * k, turns = o.turns ?? [0, 0.62], bars = o.bars === false ? 0 : 7 * (F[0].feet?.length ?? 0) + 6, trail = o.trail === false || !F[0].feet?.length ? 0 : Math.min(90, h * 0.8);
  B.text(X + 4, Y + 3, o.title, INK);
  if (o.note) B.text(X + 4 + o.title.length * 6 + 12, Y + 3, o.note, 0x8a5a2a);
  Y += 13;
  turns.forEach((turn, v) => {
    const top = Y + v * h, tip = v ? 0.28 : 0.0;
    for (let c = 0; c < n; c++) {
      const f = F[Math.round(i0 + ((i1 - i0) * c) / Math.max(1, n - (o.loop ? 0 : 1)))], x0 = X + c * cw, cell = [x0, top, x0 + cw, top + h], gy = o.hang ? f.y - (o.sink ?? 0) : o.ground ?? 0, V = view({ x: f.x + (o.ahead ?? 0) * Math.cos(o.face ?? 0), y: gy, z: f.z - (o.ahead ?? 0) * Math.sin(o.face ?? 0), sx: x0 + cw / 2, sy: top + high * k, k, turn: turn + (o.face ?? 0), tip });
      // Ground: a line, and marks fixed to it.
      if (!o.air) {
        const step = o.mark ?? nice(reach / 5), a = Math.floor((f.x - reach) / step), b = Math.ceil((f.x + reach) / step);
        if (!v) B.line(x0, top + high * k, x0 + cw, top + high * k, PALE, 0.4, cell);
        for (let i = a; i <= b; i++) { const p = V.at(i * step, gy, f.z), q = V.at(i * step, gy, f.z + (v ? reach * 0.25 : 0)), p2 = V.at(i * step, gy, f.z - (v ? reach * 0.25 : 0)); if (v) B.line(p2[0], p2[1], q[0], q[1], i % 5 ? 0xddd8cb : PALE, 0.4, cell); else B.line(p[0], p[1], p[0], p[1] + (i % 5 ? 3 : 7), i % 5 ? PALE : INK, 0.4, cell); }
      }
      for (const m of [f.skin()].flat()) B.mesh(m, V, cell);
      if (f.feet && !v && o.dots !== false) f.feet.forEach((p, i) => { if (p[3]) { const q = V.at(p[0], p[1], p[2]); B.dot(q[0], top + high * k + 5, 1.6, FEET[i], cell); } });
      if (c) B.line(x0, top, x0, top + h, 0xe6e1d5, 0.3);
      if (!v) B.text(x0 + 3, top + 2, (f.t - F[i0].t).toFixed(2), PALE);
      if (f.say && !v) B.text(x0 + 30, top + 2, f.say, 0x8a5a2a);
    }
  });
  Y += turns.length * h + 2;
  if (trail) {
    // From the side in one piece: where each foot, the head and the hips went.
    const x0 = Math.min(...F.map((f) => f.x)) - reach * 0.4, x1 = Math.max(...F.map((f) => f.x)) + reach * 0.4, kk = Math.min(W / (x1 - x0), trail / (high + low)), at = (p) => [X + (p[0] - x0) * kk, Y + high * kk - (p[1] - (o.ground ?? 0)) * kk], cell = [X, Y, X + W, Y + trail];
    B.line(X, Y + high * kk, X + (x1 - x0) * kk, Y + high * kk, PALE, 0.4, cell);
    F[0].feet.forEach((_, i) => { for (let j = 1; j < F.length; j++) { const p = at(F[j - 1].feet[i]), q = at(F[j].feet[i]); B.line(p[0], p[1], q[0], q[1], FEET[i], F[j].feet[i][3] ? 1.1 : 0.4, cell); } });
    F[0].marks?.forEach((_, i) => { for (let j = 1; j < F.length; j++) { const p = at(F[j - 1].marks[i]), q = at(F[j].marks[i]); B.line(p[0], p[1], q[0], q[1], i ? 0x9a8f7a : 0x222222, 0.45, cell); if (!i && j % Math.max(1, Math.round(0.05 / (F[1].t - F[0].t))) === 0) B.dot(q[0], q[1], 1.1, 0x222222, cell); } });
    Y += trail + 2;
  }
  if (bars) {
    const T = F.length, w = W - 34, names = o.names ?? ['RF', 'LF', 'RH', 'LH', '', ''];
    F[0].feet.forEach((_, i) => { B.text(X + 4, Y + i * 7, names[i] ?? '', FEET[i]); for (let j = 0; j < T; j++) if (F[j].feet[i][3]) B.fill(X + 30 + (j * w) / T, Y + i * 7 + 1, w / T + 0.5, 5, FEET[i]); });
    for (let s = 0; s <= F[T - 1].t - F[0].t; s += o.beat ?? 0.5) { const x = X + 30 + (s / (F[T - 1].t - F[0].t || 1)) * w; B.line(x, Y, x, Y + F[0].feet.length * 7, 0xcfc8b8, 0.3); }
    Y += bars;
  }
  return Y;
}
/** Height that a row will take. */
export const tall = (W, o) => { const n = o.n ?? 8, k = W / n / o.reach, h = ((o.high ?? o.reach * 0.62) + (o.low ?? o.reach * 0.10)) * k, feet = o.frames[0].feet?.length ?? 0; return 13 + (o.turns?.length ?? 2) * h + 2 + (o.trail === false || !feet ? 0 : Math.min(90, h * 0.8) + 2) + (o.bars === false ? 0 : 7 * feet + 6) + 5; };
const nice = (v) => { const p = 10 ** Math.floor(Math.log10(v)), m = v / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };

/** Rows below one another in one picture. */
export function sheet(file, rows, W = 1400) {
  const H = Math.ceil(rows.reduce((s, r) => s + tall(W, r), 4)), B = new Board(W, H, BG);
  let y = 2;
  for (const r of rows) { row(B, 0, y, W, r); y += tall(W, r); B.line(0, y - 3, W, y - 3, 0xd6d0c2, 0.4); }
  const [w, h] = B.png(file);
  console.log(`${file} ${w}x${h}`);
}

/** How well the feet hold: for every foot the way it slides while it is down, per stance; how long it is down; and in which order they land. */
export function steps(F) {
  const n = F[0].feet.length, slides = [], lands = [], share = [], sink = [];
  for (let i = 0; i < n; i++) {
    let slide = 0, down = 0, on = false, first = true;
    for (let j = 1; j < F.length; j++) {
      const p = F[j - 1].feet[i], q = F[j].feet[i];
      if (q[3]) down++;
      if (q[3] && p[3]) slide += Math.hypot(q[0] - p[0], q[2] - p[2]);
      if (q[3] && !p[3]) { lands.push([F[j].t, i]); on = true; slide = 0; first = false; }
      if (!q[3] && p[3]) { if (on && !first) slides.push(slide); on = false; }
      sink.push(q[1]);
    }
    share.push(down / (F.length - 1));
  }
  slides.sort((a, b) => a - b);
  lands.sort((a, b) => a[0] - b[0]);
  return { slide: slides.length ? slides[slides.length >> 1] : null, worst: slides.at(-1) ?? null, stances: slides.length, share, lands, low: Math.min(...sink) };
}
