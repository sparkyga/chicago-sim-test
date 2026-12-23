/** The actors of the film, drawn with rubber-hose arms and legs in ink on grey paper. */
export type C = CanvasRenderingContext2D;
export const INK = '#141414', PAPER = '#f3f1e8', GREY = '#a9a79f', DARK = '#3d3c3a';
const { sin, cos, PI, max, min, abs } = Math;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const seg = (t: number, a: number, b: number) => min(1, max(0, (t - a) / (b - a)));
export const soft = (t: number, a: number, b: number) => { const k = seg(t, a, b); return k * k * (3 - 2 * k); };
/** Quick start, a little too far, then back: how things arrive in a cartoon. */
export const snap = (t: number, a: number, b: number) => { const k = seg(t, a, b); return k === 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; };

/** Bendy limb between two points. */
export function hose(c: C, x0: number, y0: number, x1: number, y1: number, bend: number, w: number, color = INK) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 - (dy / l) * bend, (y0 + y1) / 2 + (dx / l) * bend, x1, y1); c.stroke();
}
/** Several shapes that share one outline. */
function inked(c: C, fill: string, shapes: (() => void)[], w = 8) {
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w;
  for (const s of shapes) { c.beginPath(); s(); c.stroke(); }
  c.fillStyle = fill;
  for (const s of shapes) { c.beginPath(); s(); c.fill(); }
}
export const oval = (c: C, x: number, y: number, a: number, b: number, r = 0) => c.ellipse(x, y, a, b, r, 0, 7);
/** Pie-cut eye. */
function eye(c: C, x: number, y: number, a: number, b: number, lx: number, ly: number, shut: number) {
  if (shut > 0.5) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y - b * 0.3, a, 0.35, PI - 0.35); c.stroke(); return; }
  inked(c, '#fff', [() => oval(c, x, y, a, b)], 4.5);
  const px = x + lx * a * 0.42, py = y + ly * b * 0.4;
  c.fillStyle = INK; c.beginPath(); c.moveTo(px, py); c.ellipse(px, py, a * 0.58, b * 0.62, 0, -0.35, PI * 1.62); c.fill();
}

export interface Goat {
  x: number; y: number; s?: number;
  /** 1 faces right, -1 left. */
  dir?: number;
  /** Walk phase in radians, or nothing when standing. */
  walk?: number;
  /** Head moved from where it normally is. */
  nx?: number; ny?: number;
  tilt?: number; jaw?: number; lx?: number; ly?: number; shut?: number; hop?: number; belly?: number; turn?: number; sit?: number; ear?: number;
  holds?: 'ticket' | 'ball' | 'plank' | 'flower';
}

/** The goat. Its feet stand at (x, y). */
export function goat(c: C, o: Goat) {
  const s = o.s ?? 1, w = o.walk, hop = o.hop ?? 0, bob = w === undefined ? 0 : abs(sin(w)) * 6, sit = o.sit ?? 0, belly = o.belly ?? 1, by = -64 - bob;
  c.save(); c.translate(o.x, o.y - hop); c.scale((o.dir ?? 1) * s, s);
  if (o.turn) { c.translate(0, -60); c.rotate(o.turn); c.translate(0, 60); }
  const leg = (hx: number, ph: number, far: boolean) => {
    let fx = hx + (hx > 0 ? 4 : -4), fy = 0, k = hx > 0 ? -7 : 8;
    if (w !== undefined) { const a = w + ph; fx = hx + cos(a) * 25; fy = -max(0, sin(a)) * 19; k = (hx > 0 ? -1 : 1) * (7 + max(0, sin(a)) * 10); } else if (hop > 2) { fx = hx + (hx > 0 ? 20 : -20); fy = -6; k *= 1.6; }
    if (sit && hx < 0) { fx = lerp(fx, 14, sit); k = lerp(k, 34, sit); }
    const top = by + 18 + (hx < 0 ? sit * 34 : 0);
    hose(c, hx, top, fx, fy - 8, k, 7.5, far ? DARK : INK);
    c.fillStyle = far ? DARK : INK; c.beginPath(); c.moveTo(fx - 8, fy); c.lineTo(fx - 5, fy - 12); c.lineTo(fx + 5, fy - 12); c.lineTo(fx + 10, fy); c.fill();
  };
  leg(30, PI + 0.5, true); leg(-26, 0.5, true);
  // Tail.
  c.save(); c.translate(-44, by - 12 + sit * 30); c.rotate(-0.7 + sin((w ?? 0) * 2) * 0.3); inked(c, PAPER, [() => { c.moveTo(4, 6); c.quadraticCurveTo(-20, 4, -22, -14); c.quadraticCurveTo(-6, -10, 6, -6); }], 7); c.restore();
  // Body and neck in one outline.
  const nx = 60 + (o.nx ?? 0), ny = by - 56 + (o.ny ?? 0);
  c.save(); if (sit) { c.translate(30, by); c.rotate(-0.5 * sit); c.translate(-30, -by); }
  inked(c, PAPER, [() => oval(c, 0, by, 46, 29 * belly)], 8.5);
  c.restore();
  const bx = 32, b0 = by - 8;
  hose(c, bx, b0, nx - 4, ny + 8, 10, 31); hose(c, bx, b0, nx - 4, ny + 8, 10, 22, PAPER);
  c.fillStyle = PAPER; c.beginPath(); oval(c, bx - 3, b0 + 6, 17, 16); c.fill();
  // Patch on the back.
  c.fillStyle = GREY; c.beginPath(); oval(c, -14, by - 8 + sit * 14, 17, 12, 0.2); c.fill();
  leg(-34, PI, false); leg(22, 0, false);
  // Head.
  c.save(); c.translate(nx, ny); c.rotate(o.tilt ?? 0);
  for (const [a, b] of [[-9, 0.86], [-1, 1]] as const) { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(a, -14); c.quadraticCurveTo(a - 2, -40 * b, a - 26, -44 * b); c.stroke(); c.strokeStyle = GREY; c.lineWidth = 3.5; c.stroke(); }
  const jaw = o.jaw ?? 0;
  if (jaw > 0.02) { c.save(); c.translate(14, 10); c.rotate(jaw * 0.62); c.fillStyle = '#5a1f1f'; c.fillStyle = DARK; inked(c, PAPER, [() => oval(c, 14, 2, 17, 7)], 7); c.restore(); c.fillStyle = INK; c.beginPath(); c.moveTo(14, 8); c.lineTo(35, 8); c.lineTo(34, 8 + jaw * 16); c.fill(); }
  // Beard.
  c.fillStyle = GREY; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(8, 14 + jaw * 9); c.quadraticCurveTo(8, 32, 1, 38 + jaw * 6); c.quadraticCurveTo(20, 34, 21, 16 + jaw * 11); c.closePath(); c.fill(); c.stroke();
  inked(c, PAPER, [() => oval(c, 0, 0, 20, 18), () => oval(c, 21, 6, 19, 11.5, 0.12)], 8);
  c.fillStyle = INK; c.beginPath(); oval(c, 36, 1, 4.6, 3.4); c.fill();
  if (jaw <= 0.02) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(37, 9); c.quadraticCurveTo(26, 16, 13, 10); c.stroke(); }
  eye(c, 7, -7, 7, 9.5, o.lx ?? 0.5, o.ly ?? 0, o.shut ?? 0);
  // Ear.
  c.save(); c.translate(-12, -6); c.rotate(0.35 + (o.ear ?? 0)); inked(c, GREY, [() => { c.moveTo(4, -4); c.quadraticCurveTo(-18, -14, -31, 2); c.quadraticCurveTo(-14, 10, 4, 5); }], 6); c.restore();
  // Whatever is in the mouth.
  if (o.holds === 'ticket') { c.save(); c.translate(38, 10); c.rotate(0.15); inked(c, '#fff', [() => c.rect(-4, -9, 38, 19)], 5); c.fillStyle = INK; c.font = '700 9px Georgia, serif'; c.textAlign = 'center'; c.fillText('ADMIT', 15, -1); c.fillText('ONE', 15, 8); c.restore(); }
  if (o.holds === 'ball') { inked(c, '#fff', [() => oval(c, 38, 9, 10, 10)], 5); c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.arc(30, 9, 9, -0.8, 0.8); c.moveTo(43, 2); c.arc(47, 9, 9, PI - 0.8, PI + 0.8); c.stroke(); }
  if (o.holds === 'plank') { c.save(); c.translate(34, 10); c.rotate(0.2); inked(c, GREY, [() => c.rect(-3, -34, 11, 66)], 5); c.restore(); }
  if (o.holds === 'flower') daisy(c, 42, 12, 0.9);
  c.restore();
  c.restore();
}

export function daisy(c: C, x: number, y: number, s: number) { c.save(); c.translate(x, y); c.scale(s, s); hose(c, 0, 0, -6, 16, 3, 2.5); inked(c, '#fff', Array.from({ length: 6 }, (_, i) => () => oval(c, cos(i * 1.047) * 7, sin(i * 1.047) * 7, 4.6, 4.6)), 3.5); c.fillStyle = GREY; c.beginPath(); oval(c, 0, 0, 4.4, 4.4); c.fill(); c.restore(); }

export interface Keeper {
  x: number; y: number; s?: number; dir?: number; lean?: number;
  /** Hands from the shoulders, near and far one. */
  a?: [number, number]; b?: [number, number];
  /** -1 furious, 0 stern, 1 sad or kind. */
  mood?: number;
  lx?: number; ly?: number; shut?: number; cap?: boolean; flower?: boolean; kick?: number; sit?: number; hop?: number; steam?: number; mouth?: number; walk?: number;
  /** Dressed for the home side instead: stripes and no moustache. */
  team?: boolean;
}

/** The man at the gate: a barrel, a moustache and a cap. */
export function keeper(c: C, o: Keeper) {
  const m = o.mood ?? 0, sit = o.sit ?? 0, hop = o.hop ?? 0, w = o.walk;
  c.save(); c.translate(o.x, o.y - hop); c.scale((o.dir ?? -1) * (o.s ?? 1), o.s ?? 1);
  const hy = -56 + sit * 22, foot = (hx: number, fx: number, fy: number, k: number) => { hose(c, hx, hy, fx, fy - 7, k, 10); c.fillStyle = INK; c.beginPath(); c.ellipse(fx + 9, fy - 5, 19, 9, 0, PI, 0); c.fill(); c.fillRect(fx - 10, fy - 6, 38, 6); };
  const st = w === undefined ? 0 : cos(w) * 18, up = w === undefined ? 0 : max(0, sin(w)) * 10, up2 = w === undefined ? 0 : max(0, -sin(w)) * 10;
  foot(-12, sit ? 24 : -16 - st, -up2, sit ? 26 : -4);
  if (o.kick) foot(12, lerp(18, 128, o.kick), lerp(0, -52, o.kick), 16 * o.kick); else foot(12, sit ? 46 : 14 + st, -up, sit ? 26 : 4);
  c.rotate(o.lean ?? 0);
  const y = -98 + sit * 22, sh: [number, number] = [0, y - 22];
  const arm = (p: [number, number], far: boolean) => { const hx = sh[0] + (far ? 12 : -8) + p[0], hy2 = sh[1] + p[1]; hose(c, sh[0] + (far ? 16 : -10), sh[1] + 4, hx, hy2, p[0] > 0 ? 12 : -12, 11, far ? '#2a2a29' : INK); inked(c, '#fff', [() => oval(c, hx, hy2, 9.5, 9), () => oval(c, hx + 7 * Math.sign(p[0] || 1), hy2 - 5, 4.5, 4.5)], 5); c.strokeStyle = INK; c.lineWidth = 2; for (const k of [-3, 1, 5]) { c.beginPath(); c.moveTo(hx + k * 0.9, hy2 + 2); c.lineTo(hx + k, hy2 + 7); c.stroke(); } };
  if (o.b) arm(o.b, true);
  // Coat with brass buttons.
  const coat = o.team ? '#e6e3d8' : m < -0.5 ? '#2c2b2a' : '#4c4b48';
  inked(c, coat, [() => oval(c, 0, y, 35, 46)], 8);
  c.fillStyle = INK; c.fillRect(-34, y + 14, 68, 9); c.fillStyle = PAPER; c.fillRect(-3, y + 13, 13, 11);
  if (o.team) { c.strokeStyle = GREY; c.lineWidth = 2.5; for (const k of [-20, -8, 4, 16]) { c.beginPath(); c.moveTo(k, y - 38 + abs(k - 2) * 0.4); c.lineTo(k * 1.15, y + 12); c.moveTo(k * 1.1, y + 26); c.lineTo(k * 0.9, y + 38 - abs(k) * 0.3); c.stroke(); } }
  else for (let i = 0; i < 3; i++) for (const k of [2, 19]) { c.beginPath(); oval(c, k, y - 27 + i * 14, 3.4, 3.4); c.fill(); }
  if (o.flower) daisy(c, 27, y - 22, 0.85);
  // Head.
  c.save(); c.translate(4, y - 62); c.rotate(-(o.lean ?? 0) * 0.5);
  inked(c, m < -0.5 ? '#8b8982' : '#d9d6cb', [() => oval(c, 0, 0, 23, 26), () => oval(c, -20, 4, 5, 8)], 8);
  eye(c, 1, -8, 6, 8, o.lx ?? 0.5, o.ly ?? 0, o.shut ?? 0); eye(c, 16, -8, 5.5, 8, o.lx ?? 0.5, o.ly ?? 0, o.shut ?? 0);
  c.strokeStyle = INK; c.lineWidth = 6; const e = m * 6; c.beginPath(); c.moveTo(-7, -20 + (m > 0 ? 3 : -4) * abs(m)); c.lineTo(5, -20 - e); c.moveTo(12, -20 - e); c.lineTo(23, -20 + (m > 0 ? 3 : -4) * abs(m)); c.stroke();
  if (o.mouth) { c.fillStyle = INK; c.beginPath(); oval(c, 12, 18, 9, 7 * o.mouth); c.fill(); }
  if (o.team) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(14, m < 0 ? 22 : 13, 7, m < 0 ? PI + 0.4 : 0.4, m < 0 ? -0.4 : PI - 0.4); c.stroke(); }
  c.fillStyle = INK; const q = m > 0.5 ? 8 : 0; if (!o.team) { c.beginPath(); c.moveTo(12, 5); c.bezierCurveTo(-4, 1, -14, 10 + q, -24, 5 + q * 1.8); c.bezierCurveTo(-18, 22 + q, 2, 21, 12, 13); c.bezierCurveTo(22, 21, 38, 21 + q, 42, 4 + q * 1.8); c.bezierCurveTo(34, 10 + q, 26, 1, 12, 5); c.fill(); }
  inked(c, m < -0.5 ? '#6d6b66' : '#c4c1b6', [() => oval(c, 14, 1, 8.5, 7.5)], 5);
  if (o.cap !== false) { inked(c, coat, [() => { c.moveTo(-24, -20); c.lineTo(-28, -38); c.quadraticCurveTo(0, -48, 30, -38); c.lineTo(25, -20); c.closePath(); }], 7); c.fillStyle = INK; c.beginPath(); c.moveTo(-6, -23); c.quadraticCurveTo(24, -27, 40, -15); c.quadraticCurveTo(20, -14, -4, -15); c.fill(); c.fillStyle = PAPER; c.beginPath(); oval(c, 8, -32, 5, 5.5); c.fill(); }
  else { c.strokeStyle = INK; c.lineWidth = 3; for (const k of [-6, 0, 6]) { c.beginPath(); c.moveTo(k, -26); c.quadraticCurveTo(k + 2, -36, k + 9, -36); c.stroke(); } }
  if (o.steam) for (const k of [1, -1]) for (let i = 0; i < 3; i++) { const f = (o.steam * 2 + i / 3) % 1; c.globalAlpha = 1 - f; inked(c, '#fff', [() => oval(c, k * (28 + f * 34), 0 - f * 18, 5 + f * 9, 5 + f * 8)], 4); c.globalAlpha = 1; }
  c.restore();
  if (o.a) arm(o.a, false);
  c.restore();
}

/** People who are let in. */
export function guest(c: C, x: number, y: number, walk: number, lady: boolean, dir = 1, sad = 0) {
  c.save(); c.translate(x, y); c.scale(dir, 1);
  const a = cos(walk) * 17, u = max(0, sin(walk)) * 9, v = max(0, -sin(walk)) * 9, b = abs(sin(walk)) * 4 - sad * 6;
  hose(c, -4, -52, -6 - a, -6 - v, -4, 8, DARK); hose(c, 6, -52, 6 + a, -6 - u, 4, 8);
  c.fillStyle = INK; for (const [q, h] of [[-6 - a, v], [6 + a, u]]) { c.beginPath(); c.ellipse(q + 6, -h - 1, 13, 7, 0, PI, 0); c.fill(); }
  if (lady) inked(c, GREY, [() => { c.moveTo(-10, -110 - b); c.lineTo(12, -110 - b); c.quadraticCurveTo(14, -70, 30, -34); c.quadraticCurveTo(0, -26, -28, -34); c.quadraticCurveTo(-12, -72, -10, -110 - b); }], 7); else inked(c, '#5b5a56', [() => oval(c, 0, -84 - b, 21, 32)], 7);
  hose(c, 2, -104 - b, 18 - a * 0.7, -66 - b, 8, 7);
  c.save(); c.translate(3, -130 - b); c.rotate(sad * 0.4);
  inked(c, '#dedbd0', [() => oval(c, 0, 0, 16, 18), () => oval(c, 16, 3, 5, 4.5)], 7);
  eye(c, 6, -4, 4, 6, 0.4, sad * 0.6, 0);
  c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); if (sad) c.arc(8, 14, 5, PI + 0.4, -0.4); else c.arc(7, 6, 6, 0.3, 2.3); c.stroke();
  if (lady) { inked(c, PAPER, [() => oval(c, -2, -17, 27, 7, -0.12), () => oval(c, -3, -23, 14, 9)], 6); daisy(c, 12, -24, 0.6); } else { c.fillStyle = INK; c.fillRect(-20, -17, 41, 5); c.beginPath(); c.moveTo(-14, -16); c.quadraticCurveTo(-14, -36, 1, -36); c.quadraticCurveTo(15, -36, 15, -16); c.fill(); }
  c.restore();
  c.restore();
}

/** Stars, dust and the smaller tricks. */
export function stars(c: C, x: number, y: number, k: number, n = 6) { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + 0.4, d = 14 + k * 58; c.save(); c.translate(x + cos(a) * d, y + sin(a) * d * 0.8); c.rotate(k * 3 + i); c.globalAlpha = 1 - k * k; c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 5 : 12, b = (j / 10) * 6.283; c.lineTo(cos(b) * r, sin(b) * r); } c.closePath(); c.fill(); c.stroke(); c.restore(); } }
export function puff(c: C, x: number, y: number, k: number, s = 1) { c.globalAlpha = 1 - k; for (let i = 0; i < 5; i++) inked(c, PAPER, [() => oval(c, x + (i - 2) * 17 * s * (0.6 + k), y - abs(sin(i * 2.1)) * 15 * s * k - 6, (9 + 11 * k) * s, (8 + 8 * k) * s)], 5); c.globalAlpha = 1; }
export function sweat(c: C, x: number, y: number, t: number) { for (let i = 0; i < 3; i++) { const f = (t * 1.6 + i / 3) % 1, a = -0.9 - i * 0.55; c.save(); c.translate(x + cos(a) * (18 + f * 24), y + sin(a) * (18 + f * 18) + f * f * 16); c.rotate(a + 1.57); inked(c, '#fff', [() => { c.moveTo(0, -8); c.quadraticCurveTo(6, 2, 0, 5); c.quadraticCurveTo(-6, 2, 0, -8); }], 3.5); c.restore(); } }
