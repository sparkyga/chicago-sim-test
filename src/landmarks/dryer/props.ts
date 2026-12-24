import { abs, cos, type Fabric, folds, hypot, INK, lerp, max, min, type Pen, PI, type Q, sin, SIZE, sqrt, THREAD } from './cloth';

/** The sun is a button too. */
export function cloud(p: Pen, x: number, y: number, s: number) {
  p.at(x, y, 0, s, s, () => { p.piece([[-64, 14], [-62, -10], [-40, -16], [-30, -38], [-2, -40], [10, -22], [34, -30], [56, -14], [66, 8], [50, 24], [0, 26], [-48, 26]], p.of('white'), 5, 'rgba(120,150,200,0.55)'); });
}

/** A rope across the picture. `at(x)` is its height there. */
export function rope(p: Pen, at: (x: number) => number, x0 = -14, x1 = 526) {
  const o: Q[] = []; for (let i = 0; i <= 12; i++) { const x = lerp(x0, x1, i / 12); o.push([x, at(x)]); }
  p.cord(o, 5.5, '#f3d9a4', 3.4, 0.5);
  const { c } = p; c.strokeStyle = 'rgba(29,23,51,0.45)'; c.lineWidth = 1.6; c.beginPath(); for (let x = x0 + 8; x < x1; x += 13) { const y = at(x); c.moveTo(x, y + 2.6); c.lineTo(x + 5, y - 2.6); } c.stroke();
}

/** One shirt of the sea: shoulders for a wave, a white collar for foam. Its collar button is at 0, 0. */
function shirt(p: Pen, w: number, cloth: Fabric, collar: Fabric, line: number, pocket: boolean) {
  const { c } = p, k = w / 170, o: Q[] = [[-0.62 * w, 0.42 * w], [-0.5 * w, 0.2 * w], [-0.27 * w, 0.035 * w], [-0.1 * w, -0.055 * w, 1], [0.1 * w, -0.055 * w, 1], [0.27 * w, 0.035 * w], [0.5 * w, 0.2 * w], [0.62 * w, 0.42 * w], [0.62 * w, 300, 1], [-0.62 * w, 300, 1]];
  p.piece(o, p.of(cloth), line);
  c.strokeStyle = 'rgba(29,23,51,0.42)'; c.lineWidth = 2.4; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 9 * k, 6); c.lineTo(s * 9 * k, 200); c.moveTo(s * 0.4 * w, 0.14 * w); c.quadraticCurveTo(s * 0.34 * w, 0.4 * w, s * 0.42 * w, 0.8 * w); } c.stroke();
  for (let y = 26 * k; y < 150; y += 36 * k) { p.oval(0, y, 4.6 * k, 4.6 * k); c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); }
  if (pocket) p.piece([[0.15 * w, 0.23 * w, 1], [0.33 * w, 0.22 * w, 1], [0.33 * w, 0.4 * w, 1], [0.24 * w, 0.46 * w, 1], [0.15 * w, 0.41 * w, 1]], p.of(cloth), 3, 'rgba(255,255,255,0.5)');
  for (const s of [-1, 1]) p.piece([[0, 3 * k, 1], [s * 0.075 * w, -0.085 * w, 1], [s * 0.2 * w, -0.02 * w], [s * 0.155 * w, 0.15 * w, 1]], p.of(collar), line * 0.8, 'rgba(60,110,190,0.5)', INK, 0.8);
}

/** A row of shirts that heave as a sea does. `y` is its mean height, `t` its time, `amp` how high the sea goes. */
export interface Swell { y: number; w: number; t: number; amp: number; cloth: Fabric; drift?: number; line?: number; phase?: number }
export const swell = (o: Swell, x: number) => sin(x * 0.0125 + o.t * 1.5 + (o.phase ?? 0)) * o.amp + sin(x * 0.031 - o.t * 0.9 + (o.phase ?? 0) * 2) * o.amp * 0.35;
/** Widths in which shirts are kept ready, and their mean colour. */
const CUT = [84, 122, 196], FLAT: Partial<Record<Fabric, string>> = { far: '#2461b0', pin: '#5c9ee4', shirt: '#2f78cf', far2: '#223f86', pin2: '#4767b8', shirt2: '#2a4f9e' };
export function shirts(p: Pen, o: Swell) {
  const gap = o.w * 1.02, off = (((o.drift ?? 0) % gap) + gap) % gap, n0 = Math.floor((o.drift ?? 0) / gap), base = CUT.reduce((a, b) => (abs(b - o.w) < abs(a - o.w) ? b : a)), k = o.w / base, deep = base < 100 ? 96 : base < 150 ? 200 : 172;
  p.c.fillStyle = FLAT[o.cloth] ?? '#2f78cf'; p.c.fillRect(0, o.y + 0.34 * o.w, SIZE, SIZE); // what shows between two of them
  // The ones farther from the middle lie behind.
  const all: [number, number][] = []; for (let i = -1; i < SIZE / gap + 2; i++) all.push([i * gap - gap * 0.4 + off, i - n0]);
  all.sort((a, b) => abs(b[0] - 256) - abs(a[0] - 256));
  for (const [x, i] of all) {
    if (x < -0.6 * o.w || x > SIZE + 0.6 * o.w) continue;
    const lean = (swell(o, x + 30) - swell(o, x - 30)) / 60, tilt = abs(lean) < 0.012 ? 0 : lean, pocket = ((i % 7) + 7) % 3 === 1;
    p.at(x, o.y + swell(o, x), tilt * 0.9, k, k, () => p.stamp(`shirt ${o.cloth} ${base} ${pocket}`, -0.66 * base, -0.13 * base, 1.32 * base, deep, (q) => shirt(q, base, o.cloth, 'cuff', o.line ?? 5, pocket)));
  }
}

/** An empty sleeve that waves: from its elbow in the sea at x, y up to the cuff. `up` 0 to 1 is how far it has come out, `wave` its swing. */
export function cuff(p: Pen, x: number, y: number, up: number, wave: number, s = 1, cloth: Fabric = 'pin', flip = 1) {
  if (up <= 0.01) return;
  const { c } = p, l = 128 * up;
  p.at(x, y, 0, s * flip, s, () => {
    // It bends at the elbow; the wrist comes after.
    const a = wave * 0.32, b = wave * 0.95, ex = sin(a) * l * 0.5, ey = -cos(a) * l * 0.5, wx = ex + sin(b) * l * 0.5, wy = ey - cos(b) * l * 0.5;
    p.cord([[0, 40], [0, 8], [ex * 0.7, ey * 0.8], [lerp(ex, wx, 0.55), lerp(ey, wy, 0.55)], [wx, wy]], 37, p.of(cloth), 5, 0.8);
    c.strokeStyle = 'rgba(29,23,51,0.3)'; c.lineWidth = 3; c.beginPath(); c.moveTo(ex - 17, ey + 4); c.quadraticCurveTo(ex - 4, ey - 2, ex + 7, ey + 5); c.stroke();
    p.at(wx, wy, b * 1.08, 1, 1, () => {
      p.piece([[-21, 12, 1], [-25, -24, 1], [0, -28], [25, -24, 1], [21, 12, 1], [0, 15]], p.of('cuff'), 5.5, 'rgba(60,110,190,0.6)');
      p.oval(0, -25, 22.5, 7.5); c.fillStyle = '#26406f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      p.oval(12, -3, 4.6, 4.6); c.fillStyle = '#ffd35e'; c.fill(); c.lineWidth = 2; c.stroke();
    });
  });
}

/** A sleeve of pyjamas, striped like somebody he knows: shoulder, elbow and wrist. While its elbow is all that one sees, it might be a heel. */
export function sleeve(p: Pen, sh: Q, el: Q, wr: Q, w = 46) {
  const { c } = p, o: [number, number, number][] = [], n = 26; // round at the elbow, along two lines
  for (let i = 0; i <= n; i++) { const u = i / n, k = 1 - u, bend = 2 * u * k, x = k * k * sh[0] + bend * (2 * el[0] - (sh[0] + wr[0]) / 2) + u * u * wr[0], y = k * k * sh[1] + bend * (2 * el[1] - (sh[1] + wr[1]) / 2) + u * u * wr[1]; o.push([x, y, o.length ? o[o.length - 1][2] + hypot(x - o[o.length - 1][0], y - o[o.length - 1][1]) : 0]); }
  const run = (a: number, b: number) => { c.beginPath(); let on = false; for (const [x, y, d] of o) { if (d < a || d > b) continue; if (on) c.lineTo(x, y); else c.moveTo(x, y); on = true; } c.stroke(); }, L = o[n][2];
  c.lineCap = 'butt'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = w + 13; run(-1, L + 1); c.strokeStyle = p.of('sock'); c.lineWidth = w; run(-1, L + 1);
  // Rings, each between two edges of ink.
  const at = (d: number): [number, number] => { let i = 1; while (i < n && o[i][2] < d) i++; const f = (d - o[i - 1][2]) / (o[i][2] - o[i - 1][2] || 1); return [lerp(o[i - 1][0], o[i][0], f), lerp(o[i - 1][1], o[i][1], f)]; }, ring = (a: number, b: number) => { c.beginPath(); for (let i = 0; i <= 4; i++) { const q = at(max(0, min(L, a + ((b - a) * i) / 4))); if (i) c.lineTo(...q); else c.moveTo(...q); } c.stroke(); };
  for (let d = L - 34; d > 4; d -= 44) { c.strokeStyle = INK; c.lineWidth = w; ring(d - 11.5, d + 11.5); c.strokeStyle = p.of('red'); ring(d - 9, d + 9); }
  c.lineCap = 'round';
  const [x0, y0] = at(L - 20), a = Math.atan2(o[n][0] - x0, y0 - o[n][1]);
  p.at(o[n][0], o[n][1], a, 1, 1, () => {
    const h = w / 2 + 4; p.piece([[-h + 3, 10, 1], [-h, -24, 1], [0, -28], [h, -24, 1], [h - 3, 10, 1], [0, 14]], p.of('red'), 6, 'rgba(255,235,220,0.8)');
    p.oval(0, -25, h - 2, 8); c.fillStyle = '#6b1420'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4.5; c.stroke(); p.oval(h * 0.5, -3, 5.4, 5.4); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 2.2; c.stroke();
  });
}

/** The flat cap, upside down, afloat. Its rim is at x, y. `inside` draws whoever sits in it. */
export function cap(p: Pen, x: number, y: number, turn: number, s: number, inside?: () => void) {
  p.at(x, y, turn, s, s, () => {
    // Far side with the lining.
    p.stamp('cap in', -124, -28, 252, 48, (q) => { q.piece([[-116, 2], [-100, -13], [0, -21], [96, -15], [118, 0], [60, 12], [-60, 12]], q.of('lining'), 5.5); });
    inside?.();
    p.stamp('cap out', -126, -34, 326, 120, hull);
  });
}
function hull(p: Pen) {
    const { c } = p;
    // Peak: as wide as the head it was made for, stiff, with rows of stitches along its edge.
    p.piece([[72, -20, 1], [112, -27], [160, -25], [190, -10], [191, 8], [168, 24], [128, 32], [88, 32, 1]], p.of('tweed'), 6.5);
    c.strokeStyle = 'rgba(255,230,180,0.75)'; c.lineWidth = 2.6; c.setLineDash([7, 5]); for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(118 - k * 4, -18 + k * 5); c.bezierCurveTo(186 - k * 22, -20 + k * 5, 186 - k * 22, 18 - k * 5, 124 - k * 4, 23 - k * 4); c.stroke(); } c.setLineDash([]);
    p.piece([[-118, 0, 1], [-60, 13], [0, 16], [60, 14], [116, 0, 1], [118, 22], [100, 52], [52, 74], [-10, 78], [-74, 66], [-112, 36]], p.of('tweed'), 6.5);
    c.strokeStyle = 'rgba(255,230,180,0.75)'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(-110, 12); c.quadraticCurveTo(0, 34, 110, 12); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(29,23,51,0.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, 18); c.quadraticCurveTo(-22, 48, -12, 77); c.moveTo(-72, 14); c.quadraticCurveTo(-78, 40, -62, 66); c.moveTo(60, 15); c.quadraticCurveTo(62, 46, 44, 74); c.stroke();
}

/** Stick, hanger and handkerchief: the rig of the cap. The foot of the mast is at x, y. `wind` 0 hangs, 1 is full. */
export function sail(p: Pen, x: number, y: number, h: number, wind: number, flap: number, s = 1, bare = false, gone = 0) {
  const { c } = p, top = -h, w = 86, b = 40 * wind;
  p.at(x, y, 0, s, s, () => {
    p.cord([[0, 0], [1, top * 0.5], [0, top + 2]], 6.5, '#d8a25a', 3.6, 0.4);
    // The hanger: a hook, two shoulders, a bar.
    const wire = () => { c.beginPath(); c.arc(1, top - 17, 9, PI * 0.9, PI * 2.35); c.moveTo(4, top - 9); c.lineTo(0, top + 1); c.lineTo(-w, top + 25); c.lineTo(w, top + 25); c.lineTo(0, top + 1); c.stroke(); };
    c.strokeStyle = INK; c.lineWidth = 9; wire(); c.strokeStyle = '#c4cde0'; c.lineWidth = 3.6; wire();
    if (bare) return;
    // With `gone` the storm takes it: up, around, and away.
    if (gone > 0) { c.translate(gone * gone * 330, -30 * gone - 240 * gone * gone); c.translate(0, top + 60); c.rotate(gone * 1.5); c.scale(1 - 0.35 * gone, 1 - 0.2 * gone); c.translate(0, -top - 60); }
    const f = flap * 5, o: Q[] = [[-w + 4, top + 25, 1], [-w * 0.4, top + 28], [w * 0.4, top + 28], [w - 4, top + 25, 1], [w + b * 1.05, top + 72 + f], [w - 2 + b * 0.5, top + 118 - f, 1], [w * 0.35 + b * 0.35, top + 128 + f], [-w * 0.3 + b * 0.2, top + 123 - f], [-w + 6 + b * 0.35, top + 114 + f, 1], [-w + b * 0.75, top + 70 - f]];
    p.piece(o, p.of('hanky'), 6, 'rgba(20,110,90,0.75)');
    folds(p, [[-w + 16, top + 34, -w * 0.4 + b * 0.5, top + 116, -10, 14], [w * 0.2, top + 30, w * 0.45 + b * 0.5, top + 120, -18, 16]]);
    if (!gone) for (const q of [-1, 1]) p.at(q * (w - 14), top + 27, 0, 0.62, 0.62, () => { p.piece([[-7, 24, 1], [7, 24, 1], [8, -30, 1], [-8, -30, 1]], '#f2c57c', 5, '', INK, 0.4); });
  });
}

/** An umbrella, drawn from its tip at x, y: `w` half its width, `h` how deep it is, `n` panels. `lift` lets its edge flap. */
export function umbrella(p: Pen, x: number, y: number, w: number, h: number, lift = 0, n = 8) {
  const { c } = p, X = (i: number) => sin((i / n - 0.5) * PI) * w, Y = (i: number) => h * (0.86 + 0.14 * cos((i / n - 0.5) * PI)) + lift * sin(i * 2.1) * 9;
  const curve = (i: number) => { const a = X(i), b = Y(i); c.bezierCurveTo(a * 0.5, h * 0.02 - 2, a * 0.96, h * 0.34, a, b); };
  p.at(x, y, 0, 1, 1, () => {
    for (const i of Array.from({ length: n }, (_, k) => k).sort((a, b) => abs(b - n / 2 + 0.5) - abs(a - n / 2 + 0.5))) {
      const a0 = X(i), b0 = Y(i), a1 = X(i + 1), b1 = Y(i + 1);
      c.beginPath(); c.moveTo(0, 0); curve(i); c.quadraticCurveTo((a0 + a1) / 2, min(b0, b1) - 0.1 * h * (1 + lift * 0.3 * sin(i * 3)), a1, b1); c.bezierCurveTo(a1 * 0.96, h * 0.34, a1 * 0.5, h * 0.02 - 2, 0, 0); c.closePath();
      c.fillStyle = p.of(i % 2 ? 'black' : 'black2'); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
      c.strokeStyle = 'rgba(190,180,240,0.35)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(a0 * 0.5, h * 0.02 + 5, a0 * 0.955, h * 0.36, a0 * 0.985, b0 - 8); c.stroke();
    }
    for (let i = 0; i <= n; i++) { p.oval(X(i), Y(i) + 2, 6, 6); c.fillStyle = '#e8e4f4'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); }
    p.piece([[-7, 6, 1], [-5, -20, 1], [5, -20, 1], [7, 6, 1]], '#c4cde0', 4.5);
  });
}

/** The same, open over the whole sky. Its edge flaps now and then. */
export const sky = (p: Pen, t: number) => p.stamp('sky', -80, -40, 672, 290, (q) => umbrella(q, 256, -14, 330, 236, [0.5, -0.4, 0.05][(q.two - 3) / 17]), [0, 0, 2, 1, 1, 2][((Math.floor(t * 1.6) % 6) + 6) % 6]);

/** The zipper that is the lightning. `o` is its way, `k` how far the slider has come. Behind it the cloth gapes and lets the light in. */
export function zipper(p: Pen, o: readonly Q[], k: number, gap = 17, glow = 1) {
  const { c } = p, cum = [0]; for (let i = 1; i < o.length; i++) cum.push(cum[i - 1] + hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]));
  const L = cum[cum.length - 1], at = (d: number) => { let i = 1; while (i < o.length - 1 && cum[i] < d) i++; const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1]); return { x: lerp(o[i - 1][0], o[i][0], f), y: lerp(o[i - 1][1], o[i][1], f), a: Math.atan2(o[i][1] - o[i - 1][1], o[i][0] - o[i - 1][0]) }; }, D = L * k, m = 26, open: Q[] = [], low: Q[] = [];
  const wide = (d: number) => gap * sqrt(max(0, min(1, (D - d) / 60))) * min(1, 0.25 + d / 50);
  for (let i = 0; i <= m; i++) { const d = (D * i) / m, q = at(d), w = wide(d); open.push([q.x + sin(q.a) * w, q.y - cos(q.a) * w]); low.unshift([q.x - sin(q.a) * w, q.y + cos(q.a) * w]); }
  const trace = (l: readonly Q[]) => { l.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); };
  // Still shut ahead of the slider.
  if (k < 1) { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); let first = true; for (let d = D; d <= L + 1; d += 8) { const q = at(min(L, d)); if (first) c.moveTo(q.x, q.y); else c.lineTo(q.x, q.y); first = false; } c.stroke(); c.strokeStyle = '#c4cde0'; c.lineWidth = 6; c.setLineDash([3, 4]); c.stroke(); c.setLineDash([]); }
  if (k > 0.01) {
    c.beginPath(); trace([...open, ...low]); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 20; c.stroke(); c.strokeStyle = '#4a4368'; c.lineWidth = 14; c.stroke();
    // Teeth on both sides, light in between.
    c.fillStyle = glow > 0.4 ? '#ffffff' : '#ffe04f'; c.fill(); c.strokeStyle = '#e4eaf7'; c.lineWidth = 4.4; c.lineCap = 'butt'; c.beginPath(); for (let d = 5; d < D - 4; d += 8.5) { const q = at(d), w = wide(d); for (const s of [1, -1]) { const u = q.x + s * sin(q.a) * w, v = q.y - s * cos(q.a) * w; c.moveTo(u + s * sin(q.a) * 5, v - s * cos(q.a) * 5); c.lineTo(u - s * sin(q.a) * 4.5, v + s * cos(q.a) * 4.5); } } c.stroke(); c.lineCap = 'round';
  }
  const q = at(D);
  p.at(q.x, q.y, q.a, 1, 1, () => { p.piece([[-16, -13, 1], [10, -9, 1], [16, 0], [10, 9, 1], [-16, 13, 1]], '#c4cde0', 5); p.at(4, 0, -q.a + 0.35 + (k < 1 ? 0.7 : 0), 1, 1, () => { p.piece([[-6, 0, 1], [6, 0, 1], [9, 34], [0, 42], [-9, 34]], '#ffd84a', 4.5); p.oval(0, 29, 4, 5); c.fillStyle = INK; c.fill(); }); });
}

/** Thread, loose between two places. */
export function thread(p: Pen, x0: number, y0: number, x1: number, y1: number, sag: number, w = 5, color = THREAD) {
  const { c } = p, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag, go = (dx: number, dy: number, color: string, w: number) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x0 + dx, y0 + dy); c.quadraticCurveTo(mx + dx, my + dy, x1 + dx, y1 + dy); c.stroke(); };
  go(2, 3, 'rgba(8,6,36,0.4)', w); go(0, 0, color, w);
}
/** Thread in the air: from the seam down and up again to the eye of the needle. */
export function loop(p: Pen, x0: number, y0: number, x1: number, y1: number, low: number, w = 5.5, color = THREAD) {
  const { c } = p, dx = (x1 - x0) * 0.2, go = (d: number, color: string, w: number) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x0 + d, y0 + d); c.bezierCurveTo(x0 + dx * 0.4 + d, y0 + low + d, x1 - dx + d, y1 + low * 1.15 + d, x1 + d, y1 + d); c.stroke(); };
  go(2.4, 'rgba(8,6,36,0.4)', w); go(0, color, w);
}
