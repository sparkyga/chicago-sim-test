import { abs, cos, type Fabric, hypot, INK, lerp, max, min, type Pen, PI, type Q, RED, SHADE, sin } from './cloth';

/** What a sock is knitted from. */
export interface Kind {
  body: Fabric;
  /** Toe and heel. */
  tip?: Fabric;
  /** Stripes around the leg: from where to where, 0 at the cuff and 1 at the heel. */
  band?: Fabric; bands?: readonly (readonly [number, number])[];
  /** Colour of the eyes, and of the thread they hang on. */
  eye?: string; thread?: string;
  /** Grown old: a hole in the toe, a darn at the heel. */
  old?: boolean;
}
/** The pair. */
export const PAIR: Kind = { body: 'sock', tip: 'red', band: 'red', bands: [[0.22, 0.42], [0.58, 0.78]] };

/** How a sock stands: a leg on its cuff, a heel for a neck and a foot for a face. No arms, no mouth. */
export interface Sock {
  /** Middle of the cuff. */
  x: number; y: number; s: number;
  /** 1 looks right, -1 left. */
  dir: number;
  /** The whole of it turned about the cuff. */
  turn: number;
  /** Length of leg and foot, 1 as knitted. */
  leg: number; foot: number;
  /** Lean of the leg where it stands, and at the heel: the difference bends it. Forward is up from 0. */
  lean: number; bow: number;
  /** The foot from the heel on: 0 is level, up is more, also when it hangs. And its toe on top of that. */
  nod: number; curl: number;
  fat: number;
  /** 1 turns the face to us; half of that is halfway. */
  face: number;
  /** Eyes: 1 shut, -1 shut for joy. */
  shut: number;
  /** Where the loose eye swings to. */
  ex: number; ey: number;
  /** Buttons cannot open any wider, but they can grow. 1 is a fright. */
  wide: number;
  /** How far the cuff gapes. */
  gape: number;
  /** 1 when it hangs from its cuff: then the eyes sit on the instep, or it would look at the world upside down. */
  hung: number;
}
/** Whoever turns from one side to the other looks at us on the way, for one picture. Without it a head flips like a page. */
export function faced(o: Sock): Sock { const d = o.dir; o.dir = d < 0 ? -1 : 1; if (abs(d) < 0.9) o.face = 1; return o; }
export const SOCK_AT_REST: Sock = { x: 0, y: 0, s: 1, dir: 1, turn: 0, leg: 1, foot: 1, lean: 0, bow: 0.04, nod: 0, curl: 0.1, fat: 1, face: 0, shut: 0, ex: 0, ey: 0, wide: 0, gape: 0, hung: 0 };

const LEG = 88, HEEL = 31, FOOT = 64, A = 9, H = 6, F = 8;
/** One place along the sock: where, which way, how wide to the back and to the front. */
interface Knot { x: number; y: number; dx: number; dy: number; o: number; i: number }

function spine(o: Sock, us: boolean): Knot[] {
  const f = o.fat, turn = us ? 0 : max(0, min(1, o.face)), out: Knot[] = [], up = PI / 2, leg = LEG * o.leg, foot = FOOT * o.foot * lerp(1, 0.55, turn), hung = o.hung > 0.5 ? -1 : 1, nod = hung * o.nod - 0.55 * turn, curl = hung * o.curl;
  let x = 0, y = 0;
  const put = (q: number, l: number, w: number, back = 0) => { const dx = cos(q), dy = -sin(q); x += dx * l; y += dy * l; out.push({ x, y, dx, dy, o: w + back, i: w }); };
  const q0 = up - o.lean, q1 = up - o.bow;
  put(q0, 0, 27 * f);
  for (let k = 1; k <= A; k++) { const u = k / A; put(lerp(q0, q1, u), leg / A, lerp(25, 23.5, u) * f + (u < 0.18 ? 1.5 : 0)); }
  if (us) { for (let k = 1; k <= H; k++) put(q1, 34 / H, lerp(24, 28, min(1, (k * 1.6) / H)) * f); return out; }
  for (let k = 1; k <= H; k++) { const u = (k - 0.5) / H, e = u * u * (3 - 2 * u); put(lerp(q1, nod, e), HEEL / H, lerp(23.5, 25.5, u) * f, 8 * sin(u * PI) * f); }
  for (let k = 1; k <= F; k++) { const u = k / F; put(nod + curl * u * u * 1.6, foot / F, (25.5 + turn * 2) * f); }
  return out;
}

/** Outline of a sock from its spine: up the back, over the heel, around the toe and down the front. */
function outline(K: Knot[]): { all: Q[]; crook: Q | null } {
  const back: Q[] = K.map((k) => [k.x + k.dy * k.o, k.y - k.dx * k.o]), e = K[K.length - 1], tip: Q[] = [];
  for (const [a, b] of [[0.62, 0.74], [0.98, 0], [0.62, -0.74]]) tip.push([e.x + e.dx * e.i * a * 1.06 + e.dy * e.o * b, e.y + e.dy * e.i * a * 1.06 - e.dx * e.o * b]);
  // On the inside of a bend the line would make a loop. It is cut off where the two sides meet.
  let inner: Q[] = K.map((k) => [k.x - k.dy * k.i, k.y + k.dx * k.i]), crook: Q | null = null;
  const n = inner.length;
  cut: for (let i = 1; i < n - 3; i++) for (let j = n - 2; j > i + 1; j--) {
    const [ax, ay] = inner[i], [bx, by] = inner[i + 1], [cx, cy] = inner[j], [dx, dy] = inner[j + 1], d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
    if (abs(d) < 1e-6) continue;
    const u = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d;
    if (u >= 0 && u <= 1 && v >= 0 && v <= 1) { crook = [ax + (bx - ax) * u, ay + (by - ay) * u, 1]; inner = [...inner.slice(0, i + 1), crook, ...inner.slice(j + 1)]; break cut; }
  }
  const down = [...inner].reverse(), l = down.length - 1;
  return { all: [[back[0][0], back[0][1], 1], ...back.slice(1), ...tip, ...down.slice(0, l), [down[l][0], down[l][1], 1]], crook };
}

/** An eye: a dark button that shines, as on a bear. `shut` 1 closes it, -1 closes it for joy. */
export function look(p: Pen, x: number, y: number, r: number, shut: number, color: string, turn = 0, glint: readonly [number, number] = [-0.42, -0.45]) {
  const { c } = p;
  if (abs(shut) > 0.7) { c.strokeStyle = INK; c.lineWidth = r * 0.42; c.beginPath(); if (shut > 0) c.arc(x, y - r * 0.35, r * 0.82, 0.35, PI - 0.35); else c.arc(x, y + r * 0.55, r * 0.82, PI + 0.35, -0.35); c.stroke(); return; }
  p.at(x, y, 0, 1, 1 - abs(shut) * 0.9, () => {
    p.oval(0, 0, r, r); c.fillStyle = color; c.fill(); c.strokeStyle = INK; c.lineWidth = r * 0.2; c.stroke();
    p.oval(0, 0, r * 0.72, r * 0.72); c.strokeStyle = 'rgba(255,255,255,0.2)'; c.lineWidth = r * 0.12; c.stroke();
    c.fillStyle = 'rgba(255,243,214,0.62)'; for (let i = 0; i < 4; i++) { const q = turn + PI / 4 + (i * PI) / 2; c.beginPath(); c.arc(cos(q) * r * 0.27, sin(q) * r * 0.27, r * 0.1, 0, 7); c.fill(); }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(glint[0] * r, glint[1] * r, r * 0.25, 0, 7); c.fill();
  });
}

/** Draws one. Gives where its face is and the end of its toe, for whatever happens to them. */
export function sock(p: Pen, o: Sock, kind: Kind = PAIR, line = 7): { x: number; y: number; toe: [number, number] } {
  const { c } = p, us = o.face > 0.75, K = spine(o, us), { all, crook } = outline(K), f = o.fat, turn = us ? 0 : max(0, min(1, o.face)), n = K.length - 1, tip = kind.tip && p.of(kind.tip);
  const cos1 = cos(o.turn), sin1 = sin(o.turn), out = (x: number, y: number): [number, number] => { const X = x * o.dir * o.s, Y = y * o.s; return [o.x + X * cos1 - Y * sin1, o.y + X * sin1 + Y * cos1]; };
  /** The place `u` of the way along the spine, in knots. */
  const at = (u: number): Knot => { const i = max(0, min(n - 1, Math.floor(u))), k = u - i, a = K[i], b = K[i + 1]; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), dx: lerp(a.dx, b.dx, k), dy: lerp(a.dy, b.dy, k), o: lerp(a.o, b.o, k), i: lerp(a.i, b.i, k) }; };
  const side = (k: Knot, s: number, w = 1.15): [number, number] => { const q = s > 0 ? k.o : k.i; return [k.x + s * k.dy * q * w, k.y - s * k.dx * q * w]; };
  /** A stripe around it. It hangs a little in the middle, as things around a tube do. Everything on the sock ends exactly at its edge, so that nothing has to be cut off: that is what costs. */
  const band = (u0: number, u1: number) => {
    const a = at(u0), b = at(u1); c.moveTo(...side(a, 1, 1)); c.quadraticCurveTo(a.x - a.dx * 12, a.y - a.dy * 12, ...side(a, -1, 1)); c.lineTo(...side(b, -1, 1)); c.quadraticCurveTo(b.x - b.dx * 12, b.y - b.dy * 12, ...side(b, 1, 1)); c.closePath();
  };
  c.save(); c.translate(o.x, o.y); c.rotate(o.turn); c.scale(o.dir * o.s, o.s);
  const path = p.path(all, true, 1), fat = line * 2 - 2, thin = 2.6;
  c.strokeStyle = INK; c.lineWidth = fat; c.stroke(path);
  if (o.gape > 0.02) { p.oval(0, 1, 27 * f, 11 * o.gape); c.stroke(); } // the dark inside of an empty cuff
  c.fillStyle = p.of(kind.body); c.fill(path);
  c.strokeStyle = INK; c.lineWidth = thin;
  if (kind.band && kind.bands) { c.fillStyle = p.of(kind.band); c.beginPath(); for (const [u0, u1] of kind.bands) band(u0 * A, u1 * A); c.fill(); c.stroke(); }
  if (tip && us) { const e = K[n], q = p.path([[...side(at(n - 1.6), 1, 1), 1], side(K[n], 1, 1), [e.x + e.dy * e.o * 0.74 + e.dx * e.i * 0.66, e.y - e.dx * e.o * 0.74 + e.dy * e.i * 0.66], [e.x + e.dx * e.i * 1.04, e.y + e.dy * e.i * 1.04], [e.x - e.dy * e.o * 0.74 + e.dx * e.i * 0.66, e.y + e.dx * e.o * 0.74 + e.dy * e.i * 0.66], side(K[n], -1, 1), [...side(at(n - 1.6), -1, 1), 1], [e.x, e.y]], true, 0.4); c.fillStyle = tip; c.fill(q); c.stroke(q); }
  else if (tip) {
    // Heel: along the outside, and back in a bow. Toe: as the outline goes, with an edge that hangs like a stripe.
    const h: Q[] = [[...side(at(A - 0.7), 1, 1), 1]]; for (let k = A; k <= A + H - 1; k++) h.push(side(K[k], 1, 1)); h.push([...side(at(A + H - 0.4), 1, 1), 1], side(at(A + H * 0.62), 1, 0.22), side(at(A + H * 0.16), 1, 0.2));
    const e = K[n], u = A + H + F * lerp(0.6, 0.42, turn), a = at(u), T: Q[] = [[...side(a, 1, 1.03), 1]], L: Q[] = [];
    for (let k = Math.ceil(u + 0.2); k <= n; k++) { T.push(side(K[k], 1, 1.04)); L.unshift(side(K[k], -1, 1.03)); } for (const [i, j] of [[0.62, 0.74], [0.98, 0], [0.62, -0.74]]) T.push([e.x + e.dx * e.i * i * 1.06 + e.dy * e.o * j, e.y + e.dy * e.i * i * 1.06 - e.dx * e.o * j]);
    const both = p.path(h, true, 0.4); both.addPath(p.path([...T, ...L, [...side(a, -1, 1), 1], [a.x - a.dx * 9, a.y - a.dy * 9]], true, 0.4)); c.fillStyle = tip; c.fill(both); c.stroke(both);
  }
  // The side away from the light, and the ribs of the cuff.
  { c.fillStyle = SHADE; c.beginPath(); const bent = (k: number) => !!crook && k > A && k < A + H; for (let k = 0; k <= n; k++) if (!bent(k)) c.lineTo(...side(K[k], -1, 1)); for (let k = n; k >= 0; k--) if (!bent(k)) c.lineTo(...side(K[k], -1, 0.52)); c.closePath(); c.fill(); }
  c.strokeStyle = 'rgba(29,23,51,0.5)'; c.lineWidth = 2; c.beginPath(); { const a = K[0], b = at(1.3); for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) { c.moveTo(...side(a, 1, k)); c.lineTo(...side(b, 1, k)); } const q = at(1.5); c.moveTo(...side(q, 1, 1)); c.quadraticCurveTo(q.x - q.dx * 8, q.y - q.dy * 8, ...side(q, -1, 1)); } c.stroke();
  if (crook) { const h = K[A + 3], x = h.x - crook[0], y = h.y - crook[1], l = hypot(x, y) || 1; c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.moveTo(crook[0], crook[1]); c.lineTo(crook[0] + (x / l) * 11, crook[1] + (y / l) * 11); c.stroke(); } // a crease
  if (kind.old && !us) { const h = K[A + 3], [x, y] = side(h, 1, 0.5); c.strokeStyle = '#d8b13c'; c.lineWidth = 2.4; c.beginPath(); for (const d of [-8, -3, 2, 7]) { c.moveTo(x - 11, y + d); c.lineTo(x + 11, y + d); c.moveTo(x + d, y - 11); c.lineTo(x + d, y + 11); } c.stroke(); const [ex, ey] = side(at(A + H + F * 0.82), 1, 0.25); p.oval(ex, ey, 9, 7.5, 0.3); c.fillStyle = INK; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.6; c.stroke(); }
  if (o.gape > 0.02) { p.oval(0, 1, 25 * f, 9.5 * o.gape); c.fillStyle = '#4a2f55'; c.fill(); }
  // Seen from the front, the foot points at us and its toe is all there is of it.
  const top = K[n], nose: [number, number] = [top.x + o.curl * 4, top.y + (o.hung > 0.5 ? 3 + o.nod * 16 : 19 - o.nod * 16) * f];
  if (us) {
    p.oval(nose[0], nose[1], 29.5 * f, 27 * f); c.strokeStyle = INK; c.lineWidth = fat; c.stroke(); c.fillStyle = p.of(kind.body); c.fill();
    p.oval(nose[0], nose[1] + 2, 24 * f, 21.5 * f); c.fillStyle = tip ?? p.of(kind.body); c.fill(); c.strokeStyle = INK; c.lineWidth = thin; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 4.5; c.beginPath(); c.arc(nose[0], nose[1] + 2, 15 * f, -2.5, -1.6); c.stroke();
  }
  // Two buttons. The one in front hangs on a longer thread.
  const hung = o.hung > 0.5;
  const steep = hung ? max(0, min(1, (o.nod - 0.3) / 0.4)) : 0; // a foot bent up to the leg has its face farther out
  let [ax, ay] = hung ? side(at(A + H + F * lerp(0.16, -0.14, steep)), -1, lerp(0.66, -0.12, steep)) : side(at(A + H * 0.72), 1, 0.62), [bx, by] = hung ? side(at(A + H + F * lerp(0.56, 0.24, steep)), -1, lerp(0.74, 0.12, steep)) : side(at(A + H + F * 0.3), 1, 0.74);
  if (us) { ax = nose[0] - 15 * f; bx = nose[0] + 15 * f; ay = by = nose[1] + (hung ? 35 : -35) * f; }
  const R = 13.6 * (1 + 0.3 * o.wide), hang: [number, number] = [bx + 1 + o.ex, by + (hung ? -2.5 : 2.5) + o.ey], ink = kind.eye ?? '#2b2350';
  if (hypot(hang[0] - bx, hang[1] - by) > 7) { c.strokeStyle = kind.thread ?? RED; c.lineWidth = 2.6; c.beginPath(); c.moveTo(bx, by); c.lineTo(hang[0], hang[1]); c.stroke(); }
  // Light comes from the upper left, however the sock is turned. A thread lets the button hang down, whatever is down.
  const glint: [number, number] = [(o.dir < 0 ? -1 : 1) * (-0.42 * cos1 - 0.45 * sin1), 0.42 * sin1 - 0.45 * cos1], lid = hung ? -o.shut : o.shut;
  look(p, ax, ay, R, lid, ink, 0.3, glint); look(p, hang[0], hang[1], R * 1.04, lid, ink, -0.5 + o.ex * 0.06, glint);
  c.restore();
  const g = out((ax + bx) / 2, (ay + by) / 2), e = us ? { x: nose[0], y: nose[1], dx: 0, dy: 1, i: 27 * f } : K[n];
  return { x: g[0], y: g[1], toe: out(e.x + e.dx * e.i, e.y + e.dy * e.i) };
}

/** The sign of the two: toes that cross like this are a heart. One alone makes half of it, and whoever has seen the other half understands. */
export const HEART = { nod: 0.86, curl: 0.12, foot: 1.2, bow: 0.02 };
/** Two who are glad. Their feet cross in the middle, `x`, on a line that leans as they do, and what is red beyond it is half a heart each. */
export function heart(p: Pen, left: Sock, right: Sock, x: number, lean = 0, kind: Kind = PAIR, line = 7) {
  const { c } = p; sock(p, right, kind, line); sock(p, left, kind, line);
  for (const [o, s] of [[left, 1], [right, -1]] as const) {
    c.save(); { const y0 = (left.y + right.y) / 2, X = (y: number) => x - (y - y0) * Math.tan(lean); c.beginPath(); c.moveTo(X(-90), -90); c.lineTo(X(650), 650); c.lineTo(x + s * 700, 650); c.lineTo(x + s * 700, -90); c.closePath(); c.clip(); }
    c.translate(o.x, o.y); c.rotate(o.turn); c.scale(o.dir * o.s, o.s);
    // Only the foot: the legs are far from the middle, but the clip lies in the picture and not in the sock.
    const path = p.path(outline(spine(o, false).slice(A + H - 1)).all, true, 0.5); c.strokeStyle = INK; c.lineWidth = line * 2 - 2; c.stroke(path); c.fillStyle = p.of(kind.tip ?? 'red'); c.fill(path);
    c.restore();
  }
}
/** The half that is missing, in stitches: where the toe of the other one would be, with the middle between the two at `x`. `k` 0 to 1 is how much of the seam there is. */
export function missing(p: Pen, o: Sock, x: number, k = 1) {
  if (k <= 0.02) return;
  const { c } = p, X = 2 * x - o.x, dir = -o.dir, cs = cos(o.turn), sn = -sin(o.turn), side = o.x < x ? -1 : 1, all = outline(spine({ ...o, face: 0 }, false).slice(A + H - 1)).all.map(([a, b]): [number, number] => [X + a * dir * o.s * cs - b * o.s * sn, o.y + a * dir * o.s * sn + b * o.s * cs]);
  // Along its edge from one crossing of the middle to the other, in stitches as long as those of the title.
  const seam: [number, number][] = [];
  for (let i = 0; i < all.length; i++) { const a = all[i], b = all[(i + 1) % all.length], u = (a[0] - x) * side > 0, v = (b[0] - x) * side > 0; if (u && !seam.length) continue; if (u !== v) { const f = (x - a[0]) / (b[0] - a[0]); seam.push([x, a[1] + (b[1] - a[1]) * f]); if (u) break; } if (v) seam.push(b); }
  const long = [0]; for (let i = 1; i < seam.length; i++) long.push(long[i - 1] + hypot(seam[i][0] - seam[i - 1][0], seam[i][1] - seam[i - 1][1]));
  const L = long[long.length - 1] ?? 0, at = (d: number): [number, number] => { let i = 1; while (i < seam.length - 1 && long[i] < d) i++; const f = (d - long[i - 1]) / (long[i] - long[i - 1] || 1); return [lerp(seam[i - 1][0], seam[i][0], f), lerp(seam[i - 1][1], seam[i][1], f)]; };
  if (seam.length < 2) return;
  // Not a stitch of it on himself: there it would only be scribbled over his face.
  const me = outline(spine({ ...o, face: 0 }, false)).all.map(([a, b]): [number, number] => [o.x + a * o.dir * o.s * cs + b * o.s * sn, o.y - a * o.dir * o.s * sn + b * o.s * cs]), on = ([x, y]: [number, number]) => { let q = false; for (let i = 0, j = me.length - 1; i < me.length; j = i++) if (me[i][1] > y !== me[j][1] > y && x < ((me[j][0] - me[i][0]) * (y - me[i][1])) / (me[j][1] - me[i][1]) + me[i][0]) q = !q; return q; };
  const free: number[] = []; for (let d = 5; d < L * k - 3; d += 19) if (!on(at(d)) && !on(at(d + 9.5))) free.push(d);
  for (const [w, color] of [[9.5, INK], [5.2, '#ffffff']] as const) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); for (const d of free) { c.moveTo(...at(d)); c.lineTo(...at(min(L * k, d + 9.5))); } c.stroke(); }
}
